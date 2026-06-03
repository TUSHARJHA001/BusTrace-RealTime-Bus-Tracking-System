export default function OtpStep({
  phone,
  otp,
  setOtp,
  loading,
  cooldown,
  devOtp,
  onVerify,
  onResend,
  onBack,
}) {
  return (
    <div>
      <div className="text-center mb-4">
        <div className="text-gray-400 text-sm">
          OTP sent to{" "}
          <span className="text-brand-400 font-mono">+91 {phone}</span>
        </div>
        <div className="text-gray-600 text-xs mt-0.5">Valid for 5 minutes</div>
        {devOtp && (
          <div className="mt-2 px-3 py-1.5 bg-brand-500 bg-opacity-10 border border-brand-500 border-opacity-30 rounded-lg">
            <span className="text-brand-400 text-xs font-mono">
              🔐 Dev OTP: {devOtp}
            </span>
          </div>
        )}
      </div>

      <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
        Enter OTP
      </label>
      <input
        type="text"
        maxLength={6}
        placeholder="••••••"
        value={otp}
        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
        onKeyDown={(e) => e.key === "Enter" && otp.length === 6 && onVerify()}
        autoFocus
        className="w-full bg-surface-700 text-white text-center text-2xl font-mono rounded-xl px-4 py-3 border border-surface-500 placeholder-gray-700 tracking-[0.5em] mb-4 transition-all"
      />
      <button
        onClick={onVerify}
        disabled={loading || otp.length !== 6}
        className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-black font-semibold py-3 rounded-xl transition-all font-mono text-sm"
      >
        {loading ? "VERIFYING..." : "VERIFY & LOGIN"}
      </button>

      <div className="flex justify-between mt-2">
        <button
          onClick={onBack}
          className="text-gray-500 hover:text-gray-300 text-sm py-2 transition-colors"
        >
          ← Change number
        </button>
        <button
          onClick={onResend}
          disabled={cooldown > 0 || loading}
          className="text-brand-400 hover:text-brand-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm py-2 transition-colors"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}
        </button>
      </div>
    </div>
  );
}
