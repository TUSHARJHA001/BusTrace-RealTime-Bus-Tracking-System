import { create } from "zustand";

export const useBusStore = create((set, get) => ({
  liveBuses: {},
  searchResults: [],
  stops: [],
  activeBusCount: 0,

  setLiveBuses: (buses) => set({ liveBuses: buses }),

  updateBus: (update) => {
    const buses = { ...get().liveBuses };
    buses[update.busId] = { ...(buses[update.busId] || {}), ...update };
    set({ liveBuses: buses });
  },

  removeBus: (busId) => {
    const buses = { ...get().liveBuses };
    if (buses[busId]) buses[busId].status = "inactive";
    set({ liveBuses: buses });
  },

  setBusesFromSnapshot: (snapshot) => {
    const map = {};
    snapshot.forEach((b) => {
      map[b.busId] = b;
    });
    set({
      liveBuses: map,
      activeBusCount: snapshot.filter((b) => b.status !== "inactive").length,
    });
  },

  setSearchResults: (results) => set({ searchResults: results }),
  setStops: (stops) => set({ stops }),
  setActiveBusCount: (count) => set({ activeBusCount: count }),
}));
