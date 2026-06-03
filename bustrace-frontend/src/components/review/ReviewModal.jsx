import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Star } from "lucide-react";
import { reviewService } from "../../services/reviewService.js";
import { useAuthStore } from "../../store/authStore.js";
import { toast } from "sonner";

const TAGS = ["clean", "punctual", "comfortable", "safe", "crowded"];
const TAG_LABELS = {
  clean: "✓ Clean",
  punctual: "⏱ Punctual",
  comfortable: "💺 Comfortable",
  safe: "🛡 Safe",
  crowded: "👥 Crowded",
};

export default function ReviewModal({ busId: initialBusId = "", onClose }) {
  const { user, setShowLoginModal } = useAuthStore();
  const [busId, setBusId] = useState(initialBusId);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [tags, setTags] = useState(new Set());
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleTag = (tag) => {
    setTags((prev) => {
      const next = new Set(prev);
      next.has(tag) ? next.delete(tag) : next.add(tag);
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!user) {
      onClose();
      setShowLoginModal(true);
      return;
    }
    if (!busId) {
      setError("Please enter a Bus ID");
      return;
    }
    if (!rating) {
      setError("Please select a rating");
      return;
    }

    setLoading(true);
    setError("");
    try {
      await reviewService.createReview({
        busId,
        rating,
        comment,
        tags: [...tags],
      });
      toast.success("Review submitted! Thank you 🙏");
      onClose();
    } catch (err) {
      setError(err.message || "Failed to submit review.");
    } finally {
      setLoading(false);
    }
  };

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
          className="glass rounded-2xl p-8 w-full max-w-sm relative max-h-[90vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white"
          >
            <X size={20} />
          </button>

          <h2 className="font-mono font-bold text-white text-xl mb-1">
            Write a Review
          </h2>
          <p className="text-gray-500 text-sm mb-5">
            Help others choose better
          </p>

          <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
            Bus ID
          </label>
          <input
            type="text"
            placeholder="BUS-001"
            value={busId}
            onChange={(e) => setBusId(e.target.value.toUpperCase())}
            className="w-full bg-surface-700 text-white text-sm rounded-xl px-4 py-3 border border-surface-500 placeholder-gray-600 mb-4 transition-all font-mono"
          />

          <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
            Rating
          </label>
          <div className="flex gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onMouseEnter={() => setHoverRating(n)}
                onMouseLeave={() => setHoverRating(0)}
                onClick={() => setRating(n)}
                className={`text-3xl cursor-pointer transition-all hover:scale-110 ${
                  n <= (hoverRating || rating) ? "star-filled" : "star-empty"
                }`}
              >
                ★
              </button>
            ))}
          </div>

          <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-4">
            {TAGS.map((tag) => (
              <button
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`text-xs border px-3 py-1.5 rounded-full cursor-pointer transition-all ${
                  tags.has(tag)
                    ? "border-brand-500 text-brand-400"
                    : "border-surface-500 text-gray-400 hover:border-brand-500"
                }`}
              >
                {TAG_LABELS[tag]}
              </button>
            ))}
          </div>

          <label className="text-xs text-gray-500 font-mono uppercase tracking-wider mb-2 block">
            Comment
          </label>
          <textarea
            rows={3}
            placeholder="Share your experience..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full bg-surface-700 text-white text-sm rounded-xl px-4 py-3 border border-surface-500 placeholder-gray-600 resize-none mb-4 transition-all"
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-black font-semibold py-3 rounded-xl transition-all font-mono text-sm"
          >
            {loading ? "SUBMITTING..." : "SUBMIT REVIEW"}
          </button>

          {error && (
            <p className="mt-3 text-red-400 text-sm text-center font-mono">
              {error}
            </p>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
