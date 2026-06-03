import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useOtpFlow } from "../../hooks/useOtpFlow.js";
import { useAuthStore } from "../../store/authStore.js";
import { toast } from "sonner";
import PhoneStep from "./PhoneStep.jsx";
import OtpStep from "./OtpStep.jsx";

export default function LoginModal({ onClose }) {
  const { setUser } = useAuthStore();

  const {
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
  } = useOtpFlow({
    onSuccess: (user) => {
      setUser(user);
      toast.success(`Welcome! Logged in as ${user.phone}`);
      onClose();
    },
  });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2 }}
          className="glass rounded-2xl p-8 w-full max-w-sm relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white text-xl transition-colors"
          >
            <X size={20} />
          </button>

          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-2xl bg-brand-500 flex items-center justify-center mx-auto mb-3">
              <span className="font-mono font-bold text-black text-xl">BT</span>
            </div>
            <h2 className="font-mono font-bold text-white text-xl">Sign In</h2>
            <p className="text-gray-500 text-sm mt-1">
              {step === "phone"
                ? "Enter your phone number to continue"
                : "OTP sent to your phone"}
            </p>
          </div>

          {step === "phone" ? (
            <PhoneStep
              phone={phone}
              setPhone={setPhone}
              loading={loading}
              onSend={sendOTP}
            />
          ) : (
            <OtpStep
              phone={phone}
              otp={otp}
              setOtp={setOtp}
              loading={loading}
              cooldown={cooldown}
              devOtp={devOtp}
              onVerify={verifyOTP}
              onResend={sendOTP}
              onBack={() => resetToPhone(false)}
            />
          )}

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 text-red-400 text-sm text-center font-mono"
            >
              {error}
            </motion.p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
