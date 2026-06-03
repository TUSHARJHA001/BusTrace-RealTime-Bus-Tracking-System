import { useEffect, useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Zap, MapPin, Star } from "lucide-react";
import { routeService } from "../../services/routeService.js";
import { busService } from "../../services/busService.js";
import { useBusStore } from "../../store/busStore.js";
import MapContainer from "../../components/map/MapContainer.jsx";
import StatsRow from "../../components/ui/StatsRow.jsx";
import ReviewsList from "../../components/review/ReviewsList.jsx";
import ReviewModal from "../../components/review/ReviewModal.jsx";

const features = [
  {
    icon: Zap,
    title: "Real-Time Tracking",
    desc: "Live bus locations updated every 4 seconds via WebSocket.",
  },
  {
    icon: MapPin,
    title: "Smart Route Search",
    desc: "Find buses between any two stops with live ETA and fare.",
  },
  {
    icon: Star,
    title: "Passenger Reviews",
    desc: "Rate your journey and help others choose better.",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { stops, setStops, activeBusCount, setActiveBusCount } = useBusStore();
  const handleMapReady = useCallback((utils) => setMapUtils(utils), []);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [stopsRes, busesRes] = await Promise.all([
          routeService.getAllStops(),
          busService.getAllBuses(),
        ]);
        if (stopsRes.success) setStops(stopsRes.data);
        if (busesRes.success) setActiveBusCount(busesRes.count);
      } catch (e) {
        console.warn("Home data fetch:", e.message);
      }
    };
    load();
  }, [setStops, setActiveBusCount]);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* ── Left panel ── */}
      <div className="w-full lg:w-[420px] flex-shrink-0 flex flex-col gap-4">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-5"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
              <span className="font-mono text-black font-bold text-sm">BT</span>
            </div>
            <h1 className="font-mono font-bold text-brand-400 text-xl">
              BusTrace
            </h1>
          </div>
          <p className="text-gray-400 text-sm mb-4 leading-relaxed">
            Real-time bus tracking for Delhi NCR. Know exactly when your bus
            arrives, how crowded it is, and what it costs.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/routes")}
              className="flex-1 flex items-center justify-center gap-2 bg-brand-500 hover:bg-brand-600 text-black font-semibold py-2.5 rounded-xl transition-all font-mono text-sm"
            >
              Search Routes <ArrowRight size={14} />
            </button>
            <button
              onClick={() => navigate("/track")}
              className="flex-1 border border-surface-500 text-gray-300 hover:bg-surface-600 py-2.5 rounded-xl transition-all font-mono text-sm"
            >
              Live Map
            </button>
          </div>
        </motion.div>

        <StatsRow activeBuses={activeBusCount} stopCount={stops.length} />

        {/* Feature cards */}
        <div className="flex flex-col gap-3">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="glass-light rounded-xl p-4 flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-brand-500 bg-opacity-10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Icon size={15} className="text-brand-400" />
              </div>
              <div>
                <div className="font-mono text-white text-sm font-bold mb-0.5">
                  {title}
                </div>
                <div className="text-gray-500 text-xs leading-relaxed">
                  {desc}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col gap-4">
        <MapContainer stops={stops} />

        {/* Reviews widget */}
        <div className="glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wider">
              Recent Reviews
            </h3>
            <button
              onClick={() => setShowReviewModal(true)}
              className="text-xs text-brand-400 border border-brand-500 border-opacity-40 hover:bg-brand-500 hover:bg-opacity-10 px-3 py-1.5 rounded-lg transition-all font-mono"
            >
              + Write Review
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto">
            <ReviewsList />
          </div>
        </div>
      </div>

      {showReviewModal && (
        <ReviewModal onClose={() => setShowReviewModal(false)} />
      )}
    </div>
  );
}
