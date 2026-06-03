import { motion } from "framer-motion";

export default function Card({
  children,
  className = "",
  onClick,
  hover = false,
  animate = false,
}) {
  const base = `glass-light rounded-xl ${hover ? "cursor-pointer hover:border-brand-500 hover:border-opacity-40 transition-all border border-transparent" : ""} ${className}`;

  if (animate) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={base}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={base} onClick={onClick}>
      {children}
    </div>
  );
}
