//Format seconds into a mm:ss countdown string
export function formatCountdown(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, "0")}` : `${s}s`;
}

//Validate a 10-digit Indian mobile number (starts with 6–9)
export function validatePhone(phone) {
  const cleaned = (phone || "")
    .toString()
    .replace(/\s/g, "")
    .replace(/^\+91/, "");
  return /^[6-9]\d{9}$/.test(cleaned);
}

//Escape HTML special chars for safe rendering
export function escapeHtml(str) {
  if (str == null) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

//Format a date to a readable local date string
export function formatDate(dateString) {
  try {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

//Get user's current geolocation as a promise
export function getCurrentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolocation not supported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      timeout: 8000,
    });
  });
}

//Debounce a function
export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

//Build star rating display string
export function buildStars(n) {
  return "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
}
