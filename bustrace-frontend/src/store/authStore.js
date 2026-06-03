import { create } from "zustand";
import { authService } from "../services/authService.js";

export const useAuthStore = create((set) => ({
  user: null,
  showLoginModal: false,

  setUser: (user) => set({ user }),
  setShowLoginModal: (show) => set({ showLoginModal: show }),

  checkSession: async () => {
    try {
      const res = await authService.getMe();
      if (res.success) set({ user: res.user });
    } catch {
      set({ user: null });
    }
  },
}));
