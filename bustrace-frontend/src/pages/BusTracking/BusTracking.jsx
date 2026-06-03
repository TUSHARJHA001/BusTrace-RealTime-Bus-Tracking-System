import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Wifi, WifiOff, Bus } from "lucide-react";
import { routeService } from "../../services/routeService.js";
import { useBusStore } from "../../store/busStore.js";
import { useSocket } from "../../hooks/useSocket.js";
import MapContainer from "../../components/map/MapContainer.jsx";
import BusDetailModal from "../../components/bus/BusDetailModal.jsx";
import ReviewModal from "../../components/review/ReviewModal.jsx";
import { CROWD_BAR_COLORS, CROWD_LABELS } from "../../constants/index.js";

export default function BusTracking() {
  const { stops, setStops, liveBuses } = useBusStore();
  const { connected } = useSocket();
  const [selectedBus, setSelectedBus] = useState(null);
  const [reviewBusId, setReviewBusId] = useState(null);
  const [mapUtils, setMapUtils] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (stops.length > 0) return;
    routeService
      .getAllStops()
      .then((r) => {
        if (r.success) setStops(r.data);
      })
      .catch(() => {});
  }, [stops.length, setStops]);

  const activeBusList = Object.values(liveBuses).filter(
    (b) => b.status !== "inactive" && (filter === "all" || b.type === filter),
  );

  const handleSelectBus = (bus) => {
    setSelectedBus(bus);
    if (mapUtils && bus.lat && bus.lng) mapUtils.flyTo(bus.lat, bus.lng, 15);
  };

  const handleMapReady = useCallback((utils) => setMapUtils(utils), []);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* ── Left panel: live bus list ── */}
      <div className="w-full lg:w-[380px] flex-shrink-0 flex flex-col gap-4">
        {/* Status header */}
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="font-mono font-bold text-white text-base">
                Live Tracking
              </h2>
              <p className="text-gray-500 text-xs mt-0.5">
                Real-time bus positions
              </p>
            </div>
            <div
              className={`flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg ${
                connected
                  ? "text-brand-400 bg-brand-500 bg-opacity-10"
                  : "text-red-400 bg-red-500 bg-opacity-10"
              }`}
            >
              {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
              {connected ? "LIVE" : "OFFLINE"}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              {
                label: "Active Buses",
                value: activeBusList.length,
                color: "text-brand-400",
              },
              {
                label: "Total Stops",
                value: stops.length || "—",
                color: "text-white",
              },
              {
                label: "Connection",
                value: connected ? "Live" : "Off",
                color: connected ? "text-green-400" : "text-red-400",
              },
            ].map(({ label, value, color }) => (
              <div
                key={label}
                className="glass-light rounded-lg p-2 text-center"
              >
                <div className={`font-mono font-bold text-lg ${color}`}>
                  {value}
                </div>
                <div className="text-gray-600 text-xs">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Filter chips */}
        <div className="flex gap-2 flex-wrap">
          {["all", "AC", "Non-AC", "Electric"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-mono px-3 py-1.5 rounded-lg transition-colors ${
                filter === f
                  ? "bg-brand-500 bg-opacity-10 text-brand-400 border border-brand-500 border-opacity-30"
                  : "text-gray-500 hover:text-white border border-surface-600"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Bus cards */}
        <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto pr-1">
          {activeBusList.length === 0 ? (
            <div className="glass-light rounded-xl p-6 text-center">
              <Bus size={28} className="text-gray-600 mx-auto mb-2" />
              <p className="text-gray-500 text-sm font-mono">
                {connected
                  ? "No buses active right now"
                  : "Connecting to live feed..."}
              </p>
            </div>
          ) : (
            activeBusList.map((bus, i) => {
              const ratio = (bus.seatsAvailable ?? 0) / (bus.capacity || 1);
              const crowd =
                ratio > 0.6 ? "green" : ratio >= 0.3 ? "yellow" : "red";
              const barColor = CROWD_BAR_COLORS[crowd];

              return (
                <motion.div
                  key={bus.busId}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: Math.min(i * 0.03, 0.4) }}
                  onClick={() => handleSelectBus(bus)}
                  className="glass-light rounded-xl p-3 cursor-pointer hover:border-brand-500 hover:border-opacity-40 transition-all border border-transparent"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="font-mono font-bold text-white text-sm">
                        {bus.busId}
                      </span>
                      <span className="text-gray-500 text-xs ml-2 font-mono">
                        {bus.routeId}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span
                        className="w-1.5 h-1.5 rounded-full inline-block"
                        style={{
                          background: barColor,
                          boxShadow: `0 0 6px ${barColor}`,
                        }}
                      />
                      <span className="text-xs" style={{ color: barColor }}>
                        {CROWD_LABELS[crowd]}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                    <span>🚌 {bus.type}</span>
                    <span>⚡ {Math.round(bus.speed || 0)} km/h</span>
                    <span>
                      💺 {bus.seatsAvailable ?? "—"}/{bus.capacity}
                    </span>
                  </div>
                  <div className="h-1 bg-surface-600 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.round(((bus.seatsAvailable ?? 0) / (bus.capacity || 1)) * 100)}%`,
                        background: barColor,
                      }}
                    />
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right panel: map ── */}
      <div className="flex-1 flex flex-col gap-4">
        <div
          className="relative rounded-2xl overflow-hidden"
          style={{ height: "520px" }}
        >
          <MapContainer stops={stops} onMapUtils={handleMapReady} />
        </div>

        {/* Legend */}
        <div className="glass rounded-xl p-3">
          <div className="flex items-center gap-6 text-xs font-mono text-gray-500 flex-wrap">
            {[
              { cls: "dot-green", label: "Empty seats" },
              { cls: "dot-yellow", label: "Moderate" },
              { cls: "dot-red", label: "Nearly full" },
            ].map(({ cls, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full inline-block ${cls}`} />
                {label}
              </div>
            ))}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-500 inline-block" />
              Bus stop
            </div>
          </div>
        </div>
      </div>

      {selectedBus && (
        <BusDetailModal
          bus={selectedBus}
          onClose={() => setSelectedBus(null)}
          onWriteReview={(id) => {
            setSelectedBus(null);
            setReviewBusId(id);
          }}
        />
      )}
      {reviewBusId && (
        <ReviewModal busId={reviewBusId} onClose={() => setReviewBusId(null)} />
      )}
    </div>
  );
}
