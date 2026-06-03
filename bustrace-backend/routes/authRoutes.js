const express = require("express");

const {
  sendOTP,
  verifyOTPHandler,
  logout,
  getMe,
} = require("../controllers/authController");

const router = express.Router();

router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTPHandler);
router.post("/logout", logout);
router.get("/me", getMe);

module.exports = router;
