import api from "./api.js";

export const authService = {
  sendOTP: (phone) => api.post("/auth/send-otp", { phone }).then((r) => r.data),
  verifyOTP: (phone, otp) =>
    api.post("/auth/verify-otp", { phone, otp }).then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),
  getMe: () => api.get("/auth/me").then((r) => r.data),
};
