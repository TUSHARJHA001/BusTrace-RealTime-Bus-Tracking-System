import { motion } from "framer-motion";

export default function StatsRow({
  activeBuses = 0,
  stopCount = 0,
  routeCount = 3,
}) {
  const stats = [
    {
      id: "active",
      label: "Active Buses",
      value: activeBuses,
      color: "text-brand-400",
    },
    {
      id: "stops",
      label: "Total Stops",
      value: stopCount || "—",
      color: "text-white",
    },
    { id: "routes", label: "Routes", value: routeCount, color: "text-white" },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map(({ id, label, value, color }, i) => (
        <motion.div
          key={id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.08 }}
          className="glass-light rounded-xl p-3 text-center"
        >
          <div className={`font-mono font-bold text-2xl ${color}`}>{value}</div>
          <div className="text-gray-600 text-xs mt-0.5">{label}</div>
        </motion.div>
      ))}
    </div>
  );
}
