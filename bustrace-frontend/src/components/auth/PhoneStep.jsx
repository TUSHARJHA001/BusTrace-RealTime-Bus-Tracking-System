export default function PhoneStep({ phone, setPhone, loading, onSend }) {
  return (
    <div>
      <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
        Phone Number
      </label>
      <div className="flex gap-2 mb-4">
        <div className="glass-light rounded-xl px-3 py-3 text-sm text-gray-400 font-mono whitespace-nowrap">
          +91
        </div>
        <input
          type="tel"
          maxLength={10}
          placeholder="9876543210"
          value={phone}
          onChange={(e) =>
            setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          onKeyDown={(e) => e.key === "Enter" && onSend()}
          className="flex-1 bg-surface-700 text-white text-sm rounded-xl px-4 py-3 border border-surface-500 font-mono placeholder-gray-600 transition-all"
        />
      </div>
      <button
        onClick={onSend}
        disabled={loading}
        className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-black font-semibold py-3 rounded-xl transition-all font-mono text-sm"
      >
        {loading ? "SENDING..." : "SEND OTP"}
      </button>
    </div>
  );
}
