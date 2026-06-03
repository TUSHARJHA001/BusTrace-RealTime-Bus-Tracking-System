import api from "./api.js";

export const routeService = {
  searchRoutes: ({ srcLat, srcLng, dstLat, dstLng }) =>
    api
      .get("/routes/search", { params: { srcLat, srcLng, dstLat, dstLng } })
      .then((r) => r.data),

  getAllStops: () => api.get("/routes/stops").then((r) => r.data),
};
