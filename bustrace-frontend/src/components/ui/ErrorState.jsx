export default function ErrorState({ message, onRetry }) {
  return (
    <div className="glass-light rounded-2xl p-6 border border-red-500 border-opacity-20">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-red-400">⚠</span>
        <span className="font-mono text-red-400 text-sm font-bold">Error</span>
      </div>
      <div className="text-gray-400 text-sm mb-3">{message}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-xs text-brand-400 border border-brand-500 border-opacity-40 px-3 py-1.5 rounded-lg hover:bg-brand-500 hover:bg-opacity-10 transition-all font-mono"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
