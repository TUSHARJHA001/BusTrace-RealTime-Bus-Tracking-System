import { Link, useLocation } from "react-router-dom";
import { Sun, Moon, Map, Search, Star, LogOut, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { useThemeStore } from "../../store/themeStore.js";
import { useAuthStore } from "../../store/authStore.js";
import { authService } from "../../services/authService.js";
import { toast } from "sonner";

const navLinks = [
  { path: "/", label: "Home", icon: Map },
  { path: "/routes", label: "Routes", icon: Search },
  { path: "/track", label: "Live Track", icon: Map },
  { path: "/reviews", label: "Reviews", icon: Star },
];

export default function Navbar() {
  const { theme, toggleTheme } = useThemeStore();
  const { user, setUser, setShowLoginModal } = useAuthStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      toast.success("Logged out successfully");
    } catch {
      setUser(null);
    }
  };

  return (
    <nav className="glass sticky top-0 z-50 px-4 md:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center">
            <span className="font-mono text-black font-bold text-sm">BT</span>
          </div>
          <span className="font-mono font-bold text-brand-400 tracking-tight text-lg hidden sm:block">
            BusTrace
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`px-3 py-1.5 rounded-lg text-sm transition-colors font-mono ${
                location.pathname === path
                  ? "bg-brand-500 bg-opacity-10 text-brand-400"
                  : "text-gray-400 hover:text-white hover:bg-surface-600"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="text-gray-400 hover:text-brand-400 transition-colors p-1.5 rounded-lg hover:bg-surface-600"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <span className="text-sm text-gray-400 font-mono">
                {user.phone}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-red-400 hover:text-red-300 transition-colors"
              >
                <LogOut size={15} />
                Logout
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => setShowLoginModal(true)}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Login
              </button>
              <button
                onClick={() => setShowLoginModal(true)}
                className="text-sm bg-brand-500 hover:bg-brand-600 text-black font-semibold px-3 py-1.5 rounded-lg transition-colors"
              >
                Sign Up
              </button>
            </div>
          )}

          <button
            className="md:hidden text-gray-400 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-surface-600 mt-3 pt-3 pb-2"
          >
            {navLinks.map(({ path, label }) => (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-mono mb-1 transition-colors ${
                  location.pathname === path
                    ? "bg-brand-500 bg-opacity-10 text-brand-400"
                    : "text-gray-400 hover:text-white hover:bg-surface-600"
                }`}
              >
                {label}
              </Link>
            ))}
            <div className="border-t border-surface-600 mt-2 pt-2">
              {user ? (
                <div className="flex items-center justify-between px-3 py-2">
                  <span className="text-sm text-gray-400 font-mono">
                    {user.phone}
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-red-400"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setMobileOpen(false);
                  }}
                  className="w-full text-sm bg-brand-500 text-black font-semibold px-3 py-2 rounded-lg"
                >
                  Sign In
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
