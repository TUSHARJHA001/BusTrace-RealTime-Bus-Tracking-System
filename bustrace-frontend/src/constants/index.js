export const MAP_DEFAULT_CENTER = [77.209, 28.6139];
export const MAP_DEFAULT_ZOOM = 11;
export const RESEND_COOLDOWN = 30;
export const MAX_OTP_ATTEMPTS = 5;
export const OTP_LENGTH = 6;

export const CROWD_COLORS = {
  green: "text-green-400",
  yellow: "text-yellow-400",
  red: "text-red-400",
};

export const CROWD_DOT_CLASSES = {
  green: "dot-green",
  yellow: "dot-yellow",
  red: "dot-red",
};

export const CROWD_BAR_COLORS = {
  green: "#2bef88",
  yellow: "#fbbf24",
  red: "#f87171",
};

export const CROWD_LABELS = {
  green: "Empty",
  yellow: "Moderate",
  red: "Full",
};

export const BUS_TYPE_STYLES = {
  AC: "text-xs bg-blue-500 bg-opacity-20 text-blue-400 border border-blue-500 border-opacity-30 px-1.5 py-0.5 rounded font-mono",
  Electric:
    "text-xs bg-green-500 bg-opacity-20 text-green-400 border border-green-500 border-opacity-30 px-1.5 py-0.5 rounded font-mono",
  "Non-AC":
    "text-xs bg-surface-600 text-gray-400 border border-surface-500 px-1.5 py-0.5 rounded font-mono",
};

export const REVIEW_TAGS = [
  "clean",
  "punctual",
  "comfortable",
  "safe",
  "crowded",
  "rude_driver",
];
export const REVIEW_TAG_LABELS = {
  clean: "✓ Clean",
  punctual: "⏱ Punctual",
  comfortable: "💺 Comfortable",
  safe: "🛡 Safe",
  crowded: "👥 Crowded",
  rude_driver: "⚠ Rude Driver",
};

export const NAV_LINKS = [
  { path: "/", label: "Home" },
  { path: "/routes", label: "Routes" },
  { path: "/track", label: "Live Track" },
  { path: "/reviews", label: "Reviews" },
];
