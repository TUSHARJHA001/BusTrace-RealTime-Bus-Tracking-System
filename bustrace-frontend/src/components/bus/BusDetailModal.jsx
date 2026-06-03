import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

const crowdBg = {
  green: "bg-green-500",
  yellow: "bg-yellow-500",
  red: "bg-red-500",
};
const crowdLabel = {
  green: "Plenty of seats",
  yellow: "Moderately full",
  red: "Almost full",
};

export default function BusDetailModal({ bus, onClose, onWriteReview }) {
  if (!bus) return null;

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
          className="glass rounded-2xl p-6 w-full max-w-md relative"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white"
          >
            <X size={20} />
          </button>

          <div className="flex items-start justify-between mb-5">
            <div>
              <h2 className="font-mono font-bold text-white text-xl">
                {bus.busId}
              </h2>
              <div className="text-gray-500 text-sm font-mono">
                {bus.registrationNumber} · {bus.type}
              </div>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-mono font-bold text-black ${crowdBg[bus.crowdLevel]}`}
            >
              {crowdLabel[bus.crowdLevel]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="glass-light rounded-xl p-3 text-center">
              <div className="font-mono font-bold text-brand-400 text-2xl">
                {bus.eta?.label}
              </div>
              <div className="text-gray-500 text-xs mt-0.5">
                ETA to boarding
              </div>
            </div>
            <div className="glass-light rounded-xl p-3 text-center">
              <div className="font-mono font-bold text-white text-2xl">
                ₹{bus.fare?.amount}
              </div>
              <div className="text-gray-500 text-xs mt-0.5">
                Estimated fare{bus.fare?.isPeak ? " ⚡" : ""}
              </div>
            </div>
          </div>

          <div className="glass-light rounded-xl p-4 mb-4 space-y-2">
            {[
              ["Route", bus.routeId],
              ["From", bus.srcStop?.name || "—"],
              ["To", bus.dstStop?.name || "—"],
              ["Distance", `${bus.routeDistance} km`],
              ["Intermediate Stops", bus.numIntermediateStops],
              ["Current Speed", `${bus.speed} km/h`],
              ["Seats Available", `${bus.seatsAvailable} / ${bus.capacity}`],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-500">{label}</span>
                <span
                  className={`${label === "From" ? "text-brand-400" : label === "To" ? "text-red-400" : "text-white"} font-mono`}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {bus.fare?.isPeak && (
            <div className="bg-yellow-500 bg-opacity-10 border border-yellow-500 border-opacity-30 rounded-xl p-3 mb-4 flex items-center gap-2">
              <span className="text-yellow-400">⚡</span>
              <span className="text-yellow-300 text-xs">
                Peak hour pricing active (×{bus.fare.breakdown?.peakMultiplier})
              </span>
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 text-sm border border-surface-500 text-gray-300 hover:bg-surface-600 py-2.5 rounded-xl transition-all font-mono"
            >
              VIEW REVIEWS
            </button>
            <button
              onClick={() => onWriteReview(bus.busId)}
              className="flex-1 text-sm bg-brand-500 hover:bg-brand-600 text-black font-semibold py-2.5 rounded-xl transition-all font-mono"
            >
              WRITE REVIEW
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
