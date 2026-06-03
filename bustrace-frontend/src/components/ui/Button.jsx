import { motion } from "framer-motion";

export default function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  loading = false,
}) {
  const base =
    "font-mono tracking-wider rounded-xl transition-all inline-flex items-center justify-center gap-2";

  const sizes = {
    sm: "px-3 py-1.5 text-xs",
    md: "px-4 py-2.5 text-sm",
    lg: "w-full py-3 text-sm",
  };

  const variants = {
    primary:
      "bg-brand-500 hover:bg-brand-600 text-black font-semibold disabled:opacity-60",
    secondary:
      "border border-surface-500 text-gray-300 hover:bg-surface-600 disabled:opacity-60",
    danger:
      "border border-red-500 border-opacity-40 text-red-400 hover:bg-red-500 hover:bg-opacity-10 disabled:opacity-60",
    ghost:
      "text-gray-400 hover:text-white hover:bg-surface-600 disabled:opacity-60",
  };

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      whileTap={{ scale: 0.97 }}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {loading ? (
        <>
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          {children}
        </>
      ) : (
        children
      )}
    </motion.button>
  );
}
