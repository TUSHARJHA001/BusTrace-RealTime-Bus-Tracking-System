import { create } from "zustand";

export const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem("theme") || "dark",

  toggleTheme: () => {
    const next = get().theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);
    set({ theme: next });
  },
}));
