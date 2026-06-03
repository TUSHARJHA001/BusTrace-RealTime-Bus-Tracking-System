import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MessageSquare } from "lucide-react";
import ReviewsList from "../../components/review/ReviewsList.jsx";
import ReviewModal from "../../components/review/ReviewModal.jsx";
import { useAuthStore } from "../../store/authStore.js";

export default function Reviews() {
  const { user, setShowLoginModal } = useAuthStore();
  const [busId, setBusId] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [prefillId, setPrefillId] = useState("");

  const handleSearch = () => {
    setActiveQuery(busId.trim().toUpperCase());
  };

  const handleWriteReview = () => {
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setPrefillId(busId);
    setShowModal(true);
  };

  return (
    <div className="max-w-2xl mx-auto flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-5"
      >
        <div className="flex items-center gap-2 mb-4">
          <MessageSquare size={18} className="text-brand-400" />
          <h1 className="font-mono font-bold text-white text-lg">
            Passenger Reviews
          </h1>
        </div>

        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="text"
              placeholder="Enter Bus ID (e.g. BUS-001)"
              value={busId}
              onChange={(e) => setBusId(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full bg-surface-700 text-white text-sm rounded-xl pl-8 pr-4 py-2.5 border border-surface-500 placeholder-gray-600 font-mono transition-all"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2.5 bg-surface-600 hover:bg-surface-500 text-white text-sm rounded-xl font-mono transition-colors"
          >
            Search
          </button>
          <button
            onClick={handleWriteReview}
            className="px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-black font-semibold text-sm rounded-xl font-mono transition-colors"
          >
            + Review
          </button>
        </div>

        {activeQuery && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono">
              Showing reviews for:
            </span>
            <span className="text-xs text-brand-400 font-mono font-bold">
              {activeQuery}
            </span>
            <button
              onClick={() => {
                setActiveQuery("");
                setBusId("");
              }}
              className="text-xs text-gray-600 hover:text-gray-400 ml-auto font-mono"
            >
              Clear
            </button>
          </div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-5"
      >
        <h2 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wider mb-4">
          {activeQuery ? `Reviews — ${activeQuery}` : "Recent Reviews"}
        </h2>
        <div className="max-h-[600px] overflow-y-auto">
          <ReviewsList busId={activeQuery || undefined} />
        </div>
      </motion.div>

      {/* Quick review cards for common buses */}
      {!activeQuery && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl p-5"
        >
          <h3 className="font-mono text-sm text-gray-400 uppercase tracking-wider mb-3">
            Quick Search
          </h3>
          <div className="flex flex-wrap gap-2">
            {["BUS-001", "BUS-002", "BUS-003", "BUS-004", "BUS-005"].map(
              (id) => (
                <button
                  key={id}
                  onClick={() => {
                    setBusId(id);
                    setActiveQuery(id);
                  }}
                  className="text-xs font-mono text-gray-400 border border-surface-500 px-3 py-1.5 rounded-lg hover:border-brand-500 hover:text-brand-400 transition-colors"
                >
                  {id}
                </button>
              ),
            )}
          </div>
        </motion.div>
      )}

      {showModal && (
        <ReviewModal busId={prefillId} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}
