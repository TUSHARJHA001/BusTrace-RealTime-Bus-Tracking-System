import api from "./api.js";

export const reviewService = {
  getReviews: ({ busId, routeId } = {}) =>
    api.get("/reviews", { params: { busId, routeId } }).then((r) => r.data),

  createReview: (data) => api.post("/reviews", data).then((r) => r.data),
};
