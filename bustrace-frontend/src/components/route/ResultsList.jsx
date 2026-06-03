import { X } from "lucide-react";
import BusCard from "../bus/BusCard.jsx";
import { BusCardSkeleton } from "../ui/Skeleton.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import ErrorState from "../ui/ErrorState.jsx";

export default function ResultsList({
  results,
  loading,
  error,
  onSelectBus,
  onClear,
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-gray-500 uppercase tracking-wider">
            Searching...
          </span>
        </div>
        {[1, 2, 3].map((n) => (
          <BusCardSkeleton key={n} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={onClear} />;
  }

  if (!results || results.length === 0) {
    return (
      <EmptyState
        icon="🚌"
        title="No buses found"
        message="Try a different route or check back later"
      />
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-gray-500 uppercase tracking-wider">
          {results.length} bus{results.length !== 1 ? "es" : ""} found
        </span>
        <button
          onClick={onClear}
          className="text-xs text-gray-600 hover:text-gray-400 transition-colors font-mono flex items-center gap-1"
        >
          <X size={12} /> Clear
        </button>
      </div>
      <div className="flex flex-col gap-3 max-h-[420px] overflow-y-auto pr-1">
        {results.map((bus, i) => (
          <BusCard
            key={bus.busId}
            bus={bus}
            index={i}
            onClick={() => onSelectBus(bus)}
          />
        ))}
      </div>
    </div>
  );
}
