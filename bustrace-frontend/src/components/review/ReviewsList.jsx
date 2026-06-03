import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { reviewService } from "../../services/reviewService.js";
import { buildStars, formatDate } from "../../utils/helpers.js";
import { ReviewSkeleton } from "../ui/Skeleton.jsx";

export default function ReviewsList({ busId, routeId }) {
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!busId && !routeId) return;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await reviewService.getReviews({ busId, routeId });
        setReviews(res.data || []);
        setAvgRating(res.avgRating);
      } catch (err) {
        setError(err.message || "Failed to load reviews");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [busId, routeId]);

  if (!busId && !routeId) {
    return (
      <div className="text-gray-600 text-sm text-center py-4 font-mono">
        Select a bus to see reviews
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        <ReviewSkeleton />
        <ReviewSkeleton />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-400 text-sm text-center py-4">{error}</div>;
  }

  if (!reviews.length) {
    return (
      <div className="text-gray-600 text-sm text-center py-4 font-mono">
        No reviews yet for {busId || routeId}
      </div>
    );
  }

  return (
    <div>
      {avgRating && (
        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono font-bold text-yellow-400 text-lg">
            {avgRating}
          </span>
          <span className="text-yellow-400 text-sm">
            {buildStars(avgRating)}
          </span>
          <span className="text-gray-600 text-xs">
            ({reviews.length} review{reviews.length !== 1 ? "s" : ""})
          </span>
        </div>
      )}
      {reviews.map((r, i) => (
        <motion.div
          key={r._id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="glass-light rounded-xl p-3 mb-2"
        >
          <div className="flex items-center justify-between mb-1">
            <span className="text-yellow-400 text-sm">
              {buildStars(r.rating)}
            </span>
            <span className="text-gray-600 text-xs font-mono">
              {formatDate(r.createdAt)}
            </span>
          </div>
          {r.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-1">
              {r.tags.map((t) => (
                <span key={t} className="text-xs text-brand-500 font-mono">
                  #{t}
                </span>
              ))}
            </div>
          )}
          {r.comment && <p className="text-gray-400 text-xs">{r.comment}</p>}
          <div className="text-gray-600 text-xs mt-1 font-mono">
            {r.userId?.phone || "Anonymous"}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
