export default function LiveBadge({ connected }) {
  return (
    <div className="absolute top-3 right-3 z-10 glass text-xs font-mono text-brand-400 px-2 py-1 rounded-lg flex items-center gap-1.5">
      <span
        className={`w-1.5 h-1.5 rounded-full inline-block ${
          connected ? "bg-brand-400 animate-pulse" : "bg-red-400"
        }`}
      />
      {connected ? "LIVE" : "OFFLINE"}
    </div>
  );
}
