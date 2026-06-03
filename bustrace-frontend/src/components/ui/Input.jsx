export default function Input({
  label,
  error,
  className = "",
  hint,
  ...props
}) {
  return (
    <div className={className}>
      {label && (
        <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
          {label}
        </label>
      )}
      <input
        {...props}
        className={`w-full bg-surface-700 text-white text-sm rounded-xl px-4 py-3 border transition-all placeholder-gray-600 font-mono ${
          error ? "border-red-500" : "border-surface-500"
        } ${props.className || ""}`}
      />
      {hint && !error && (
        <p className="text-xs text-gray-600 mt-1 font-mono">{hint}</p>
      )}
      {error && <p className="text-xs text-red-400 mt-1 font-mono">{error}</p>}
    </div>
  );
}
