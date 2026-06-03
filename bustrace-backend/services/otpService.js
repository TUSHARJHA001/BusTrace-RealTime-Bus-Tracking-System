const { randomInt } = require("crypto");
const { authLog } = require("../utils/authLogger");

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const SEND_COOLDOWN = 30 * 1000;
const OTP_LENGTH = 6;

const otpStore = new Map();

/**
 * Generate OTP
 */
function generateOTP(phone) {
  const existing = otpStore.get(phone);

  if (existing) {
    const elapsed = Date.now() - existing.lastSentAt;

    if (elapsed < SEND_COOLDOWN) {
      const wait = Math.ceil((SEND_COOLDOWN - elapsed) / 1000);

      authLog("OTP COOLDOWN", {
        phone,
        wait: `${wait}s`,
      });

      return {
        success: false,
        cooldownRemaining: wait,
        message: "Please wait before requesting another OTP.",
      };
    }
  }

  const otp = randomInt(10 ** (OTP_LENGTH - 1), 10 ** OTP_LENGTH).toString();

  otpStore.set(phone, {
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
    lastSentAt: Date.now(),
  });

  authLog("OTP GENERATED", {
    phone,
    otp,
    validFor: "5 Minutes",
    expiresAt: new Date(Date.now() + OTP_TTL_MS).toLocaleTimeString(),
    cooldown: "30 Seconds",
  });

  return {
    success: true,
    cooldownRemaining: 0,
    message: "OTP generated successfully.",
  };
}

/**
 * Verify OTP
 */
function verifyOTP(phone, enteredOtp) {
  if (!phone || !enteredOtp) {
    return {
      success: false,
      code: "MISSING_INPUT",
      message: "Phone and OTP are required.",
    };
  }

  const otp = enteredOtp.toString().trim();

  if (!/^\d{6}$/.test(otp)) {
    authLog("INVALID FORMAT", {
      phone,
      enteredOtp: otp,
    });

    return {
      success: false,
      code: "INVALID_FORMAT",
      message: "OTP must be exactly 6 digits.",
    };
  }

  const record = otpStore.get(phone);

  if (!record) {
    authLog("OTP NOT FOUND", {
      phone,
    });

    return {
      success: false,
      code: "NOT_FOUND",
      message: "No OTP found. Please request a new OTP.",
    };
  }

  if (Date.now() > record.expiresAt) {
    authLog("OTP EXPIRED", {
      phone,
    });

    otpStore.delete(phone);

    return {
      success: false,
      code: "EXPIRED",
      message: "OTP expired. Please request a new OTP.",
    };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    authLog("OTP BLOCKED", {
      phone,
      reason: "Maximum attempts reached",
    });

    otpStore.delete(phone);

    return {
      success: false,
      code: "MAX_ATTEMPTS",
      message: "Too many failed attempts.",
      remainingAttempts: 0,
    };
  }

  if (record.otp !== otp) {
    record.attempts++;

    const remainingAttempts = MAX_ATTEMPTS - record.attempts;

    authLog("INVALID OTP", {
      phone,
      enteredOtp: otp,
      remainingAttempts,
    });

    if (remainingAttempts <= 0) {
      authLog("OTP BLOCKED", {
        phone,
        reason: "Maximum attempts reached",
      });

      otpStore.delete(phone);

      return {
        success: false,
        code: "MAX_ATTEMPTS",
        message: "Incorrect OTP. No attempts remaining.",
        remainingAttempts: 0,
      };
    }

    return {
      success: false,
      code: "WRONG_OTP",
      message: `Incorrect OTP. ${remainingAttempts} attempt${
        remainingAttempts !== 1 ? "s" : ""
      } remaining.`,
      remainingAttempts,
    };
  }

  authLog("OTP VERIFIED", {
    phone,
    verifiedAt: new Date().toLocaleTimeString(),
  });

  otpStore.delete(phone);

  return {
    success: true,
    message: "OTP verified successfully.",
  };
}

/**
 * Cleanup expired OTPs
 */
function purgeExpiredOTPs() {
  const now = Date.now();

  for (const [phone, record] of otpStore.entries()) {
    if (now > record.expiresAt) {
      authLog("OTP PURGED", {
        phone,
      });

      otpStore.delete(phone);
    }
  }
}

setInterval(purgeExpiredOTPs, 10 * 60 * 1000);

module.exports = {
  generateOTP,
  verifyOTP,
};
