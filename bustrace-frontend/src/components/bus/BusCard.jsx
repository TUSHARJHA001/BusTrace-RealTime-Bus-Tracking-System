import { motion } from "framer-motion";

const crowdColors = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  red: "text-red-400",
};
const dotColors = { green: "dot-green", yellow: "dot-yellow", red: "dot-red" };
const crowdLabels = { green: "Empty", yellow: "Moderate", red: "Full" };

export default function BusCard({ bus, index, onClick }) {
  const typeTag =
    bus.type === "AC" ? (
      <span className="text-xs bg-blue-500 bg-opacity-20 text-blue-400 border border-blue-500 border-opacity-30 px-1.5 py-0.5 rounded font-mono">
        AC
      </span>
    ) : bus.type === "Electric" ? (
      <span className="text-xs bg-green-500 bg-opacity-20 text-green-400 border border-green-500 border-opacity-30 px-1.5 py-0.5 rounded font-mono">
        EV
      </span>
    ) : (
      <span className="text-xs bg-surface-600 text-gray-400 border border-surface-500 px-1.5 py-0.5 rounded font-mono">
        Non-AC
      </span>
    );

  const seatsPercent = 100 - (bus.occupancyPercent || 0);
  const barColor =
    { green: "#2bef88", yellow: "#fbbf24", red: "#f87171" }[bus.crowdLevel] ||
    "#9ca3af";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      onClick={onClick}
      className="glass-light rounded-xl p-4 cursor-pointer hover:border-brand-500 hover:border-opacity-40 transition-all border border-transparent"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono font-bold text-white text-sm">
              {bus.busId}
            </span>
            {typeTag}
            <span
              className={`w-1.5 h-1.5 rounded-full ${dotColors[bus.crowdLevel] || ""} inline-block`}
            />
          </div>
          <div className="text-xs text-gray-500 font-mono">
            {bus.registrationNumber}
          </div>
        </div>
        <div className="text-right">
          <div className="font-mono font-bold text-brand-400 text-lg">
            {bus.eta?.label}
          </div>
          <div className="text-xs text-gray-500">ETA arrival</div>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-3 text-xs">
        <span className="text-brand-400 font-mono">
          {bus.srcStop?.name || "—"}
        </span>
        <span className="text-gray-600 flex-1 border-t border-dashed border-gray-700 mx-1" />
        <span className="text-gray-500">
          {bus.numIntermediateStops} stop
          {bus.numIntermediateStops !== 1 ? "s" : ""}
        </span>
        <span className="text-gray-600 flex-1 border-t border-dashed border-gray-700 mx-1" />
        <span className="text-red-400 font-mono">
          {bus.dstStop?.name || "—"}
        </span>
      </div>

      <div className="mb-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-surface-600 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${seatsPercent}%`, background: barColor }}
            />
          </div>
          <span className="text-xs font-mono" style={{ color: barColor }}>
            {seatsPercent}% seats available
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <span>📍 {bus.distanceToBus} km away</span>
          <span>🛣 {bus.routeDistance} km</span>
          <span className={`${crowdColors[bus.crowdLevel] || ""} font-medium`}>
            {crowdLabels[bus.crowdLevel] || "—"}
          </span>
        </div>
        <div className="font-mono text-white font-semibold text-sm">
          ₹{bus.fare?.amount}
          {bus.fare?.isPeak && (
            <span className="text-xs text-yellow-500 ml-1">⚡peak</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
