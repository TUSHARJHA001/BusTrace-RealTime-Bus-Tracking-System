import { useState, useRef, useCallback } from "react";
import { authService } from "../services/authService.js";

const RESEND_COOLDOWN = 30;

export function useOtpFlow({ onSuccess }) {
  const [step, setStep] = useState("phone"); // 'phone' | 'otp'
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [devOtp, setDevOtp] = useState(null);
  const [cooldown, setCooldown] = useState(0);
  const timerRef = useRef(null);

  const startCooldown = useCallback(() => {
    setCooldown(RESEND_COOLDOWN);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const sendOTP = useCallback(async () => {
    if (!phone) {
      setError("Please enter your phone number.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError(
        "Enter a valid 10-digit Indian mobile number (starts with 6–9).",
      );
      return;
    }
    if (cooldown > 0) {
      setError(`Please wait ${cooldown}s before resending.`);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await authService.sendOTP(phone);
      if (res.success) {
        setStep("otp");
        setOtp("");
        if (res._devOtp) {
          setDevOtp(res._devOtp);
          console.log(
            "%c🔐 DEV OTP:",
            "color: #2bef88; font-weight: bold;",
            res._devOtp,
          );
        }
        startCooldown();
      } else {
        setError(res.message || "Could not send OTP.");
      }
    } catch (err) {
      if (err.status === 429)
        setError("Too many requests. Please wait before retrying.");
      else setError(err.message || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  }, [phone, cooldown, startCooldown]);

  const verifyOTP = useCallback(async () => {
    if (!otp || otp.length !== 6) {
      setError("Enter the 6-digit OTP.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await authService.verifyOTP(phone, otp);
      if (res.success) {
        onSuccess(res.user);
      } else {
        const attempts =
          typeof res.remainingAttempts === "number"
            ? ` ${res.remainingAttempts} attempt${res.remainingAttempts !== 1 ? "s" : ""} left.`
            : "";
        setError((res.message || "Invalid OTP.") + attempts);
        if (res.code === "MAX_ATTEMPTS" || res.remainingAttempts === 0) {
          setTimeout(() => {
            setStep("phone");
            setError("Too many attempts. Request a new OTP.");
          }, 1500);
        }
      }
    } catch (err) {
      if (err.status === 429)
        setError("Too many attempts. Please request a new OTP.");
      else setError(err.message || "Verification failed.");
    } finally {
      setLoading(false);
    }
  }, [phone, otp, onSuccess]);

  const resetToPhone = useCallback((clearNumber = true) => {
    setStep("phone");
    setOtp("");
    setError("");
    if (clearNumber) setPhone("");
    clearInterval(timerRef.current);
    setCooldown(0);
  }, []);

  return {
    step,
    phone,
    setPhone,
    otp,
    setOtp,
    loading,
    error,
    setError,
    devOtp,
    cooldown,
    sendOTP,
    verifyOTP,
    resetToPhone,
  };
}
