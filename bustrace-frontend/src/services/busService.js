import api from "./api.js";

export const busService = {
  getAllBuses: (routeId) =>
    api
      .get("/buses", { params: routeId ? { routeId } : {} })
      .then((r) => r.data),
  getBus: (busId) => api.get(`/buses/${busId}`).then((r) => r.data),
  updateLocation: (busId, data) =>
    api.patch(`/buses/${busId}/location`, data).then((r) => r.data),
};
