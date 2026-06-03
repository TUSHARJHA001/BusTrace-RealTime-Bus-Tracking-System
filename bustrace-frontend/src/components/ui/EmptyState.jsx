export default function EmptyState({
  icon = "🚌",
  title = "Nothing here",
  message = "",
  action,
}) {
  return (
    <div className="glass-light rounded-2xl p-8 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="font-mono text-white text-sm font-bold mb-1">{title}</div>
      {message && <div className="text-gray-600 text-xs mb-4">{message}</div>}
      {action && (
        <button
          onClick={action.onClick}
          className="text-xs text-brand-400 border border-brand-500 border-opacity-40 px-3 py-1.5 rounded-lg hover:bg-brand-500 hover:bg-opacity-10 transition-all font-mono"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
