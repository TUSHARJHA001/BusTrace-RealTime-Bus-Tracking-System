const { generateOTP, verifyOTP } = require("../services/otpService");
const { validatePhone } = require("../utils/validators");
const { authLog } = require("../utils/authLogger");

const DEMO_MODE = process.env.DEMO_MODE === "true";

function makeDemoUser(phone) {
  return {
    id: "demo-user-001",
    phone,
    name: "Demo User",
    role: "user",
  };
}

function getUserModel() {
  return require("../models/User");
}

/**
 * POST /api/auth/send-otp
 */
async function sendOTP(req, res, next) {
  try {
    const { phone } = req.body;

    authLog("OTP REQUEST", {
      phone: phone || "Not Provided",
      ip: req.ip,
    });

    if (!validatePhone(phone)) {
      authLog("INVALID PHONE", {
        phone,
        ip: req.ip,
      });

      return res.status(400).json({
        success: false,
        message:
          "Invalid phone number. Enter a valid 10-digit Indian mobile number.",
      });
    }

    const result = generateOTP(phone);

    if (!result.success) {
      return res.status(429).json({
        success: false,
        message: result.message,
        cooldownRemaining: result.cooldownRemaining,
      });
    }

    authLog("OTP SENT", {
      phone,
      cooldown: "30 Seconds",
    });

    return res.json({
      success: true,
      message: "OTP generated successfully.",
      cooldownRemaining: result.cooldownRemaining,
    });
  } catch (err) {
    authLog("OTP ERROR", {
      error: err.message,
    });

    next(err);
  }
}

/**
 * POST /api/auth/verify-otp
 */
async function verifyOTPHandler(req, res, next) {
  try {
    const { phone, otp } = req.body;

    authLog("VERIFY REQUEST", {
      phone,
    });

    if (!validatePhone(phone) || !otp) {
      authLog("VERIFY FAILED", {
        phone,
        reason: "Missing Phone or OTP",
      });

      return res.status(400).json({
        success: false,
        message: "Phone and OTP are required.",
      });
    }

    const result = verifyOTP(phone, otp.toString().trim());

    if (!result.success) {
      authLog("VERIFY FAILED", {
        phone,
        code: result.code,
      });

      return res.status(401).json({
        success: false,
        message: result.message,
        code: result.code,
        remainingAttempts: result.remainingAttempts,
      });
    }

    /**
     * DEMO MODE
     */
    if (DEMO_MODE) {
      const demoUser = makeDemoUser(phone);

      req.session.regenerate((err) => {
        if (err) return next(err);

        req.session.userId = demoUser.id;
        req.session.phone = demoUser.phone;
        req.session.role = demoUser.role;
        req.session.isDemo = true;
        req.session.loginTime = Date.now();

        authLog("LOGIN SUCCESS", {
          phone,
          role: demoUser.role,
          session: req.sessionID,
          mode: "DEMO",
          loginTime: new Date().toLocaleTimeString(),
        });

        return res.json({
          success: true,
          message: "Login successful.",
          user: demoUser,
        });
      });

      return;
    }

    /**
     * DATABASE MODE
     */
    const User = getUserModel();

    let user = await User.findOne({ phone });

    if (!user) {
      user = await User.create({
        phone,
        name: "BusTrace User",
        role: "user",
        isVerified: true,
        lastLogin: new Date(),
      });

      authLog("NEW USER CREATED", {
        phone,
      });
    } else {
      user.isVerified = true;
      user.lastLogin = new Date();
      await user.save();
    }

    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.userId = user._id.toString();
      req.session.phone = user.phone;
      req.session.role = user.role;
      req.session.loginTime = Date.now();

      authLog("LOGIN SUCCESS", {
        phone,
        role: user.role,
        session: req.sessionID,
        mode: "DATABASE",
        loginTime: new Date().toLocaleTimeString(),
      });

      return res.json({
        success: true,
        message: "Login successful.",
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
        },
      });
    });
  } catch (err) {
    authLog("LOGIN ERROR", {
      error: err.message,
    });

    next(err);
  }
}

/**
 * POST /api/auth/logout
 */
async function logout(req, res, next) {
  try {
    const sessionDuration = req.session?.loginTime
      ? Math.floor((Date.now() - req.session.loginTime) / 1000)
      : "Unknown";

    authLog("LOGOUT", {
      phone: req.session?.phone || "Unknown",
      duration:
        sessionDuration === "Unknown" ? "Unknown" : `${sessionDuration}s`,
      logoutTime: new Date().toLocaleTimeString(),
    });

    req.session.destroy((err) => {
      if (err) return next(err);

      res.clearCookie("connect.sid");

      res.json({
        success: true,
        message: "Logged out successfully.",
      });
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/auth/me
 */
async function getMe(req, res, next) {
  try {
    if (!req.session?.userId) {
      authLog("UNAUTHENTICATED ACCESS", {
        endpoint: "/api/auth/me",
        ip: req.ip,
      });

      return res.status(401).json({
        success: false,
        message: "Not authenticated.",
      });
    }

    authLog("SESSION CHECK", {
      phone: req.session.phone,
      session: req.sessionID,
    });

    if (DEMO_MODE || req.session.isDemo) {
      return res.json({
        success: true,
        user: {
          id: req.session.userId,
          phone: req.session.phone,
          role: req.session.role,
          name: "Demo User",
        },
      });
    }

    const User = getUserModel();

    const user = await User.findById(req.session.userId).select("-__v");

    if (!user) {
      authLog("USER NOT FOUND", {
        id: req.session.userId,
      });

      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.json({
      success: true,
      user,
    });
  } catch (err) {
    authLog("GETME ERROR", {
      error: err.message,
    });

    next(err);
  }
}

module.exports = {
  sendOTP,
  verifyOTPHandler,
  logout,
  getMe,
};
