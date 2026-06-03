const variants = {
  green:
    "bg-green-500 bg-opacity-20 text-green-400 border border-green-500 border-opacity-30",
  yellow:
    "bg-yellow-500 bg-opacity-20 text-yellow-400 border border-yellow-500 border-opacity-30",
  red: "bg-red-500 bg-opacity-20 text-red-400 border border-red-500 border-opacity-30",
  blue: "bg-blue-500 bg-opacity-20 text-blue-400 border border-blue-500 border-opacity-30",
  gray: "bg-surface-600 text-gray-400 border border-surface-500",
  brand:
    "bg-brand-500 bg-opacity-10 text-brand-400 border border-brand-500 border-opacity-30",
};

export default function Badge({ children, variant = "gray", className = "" }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
