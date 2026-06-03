import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar.jsx";
import LoginModal from "../components/auth/LoginModal.jsx";
import { useAuthStore } from "../store/authStore.js";
import { useSocket } from "../hooks/useSocket.js";

/**
 * MainLayout wraps every page.
 * useSocket() is called here (once) so the Socket.IO connection is shared
 * across all pages — bus updates flow into busStore regardless of active page.
 */
export default function MainLayout() {
  const { showLoginModal, setShowLoginModal } = useAuthStore();
  useSocket(); // single global connection

  return (
    <div className="min-h-screen grid-bg">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Outlet />
      </main>
      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}
    </div>
  );
}
