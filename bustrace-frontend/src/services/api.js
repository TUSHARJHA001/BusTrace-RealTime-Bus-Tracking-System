import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message || err.message || "Request failed";
    const status = err.response?.status;
    const code = err.response?.data?.code;

    const error = new Error(message);
    error.status = status;
    error.code = code;
    error.data = err.response?.data;
    return Promise.reject(error);
  },
);

export default api;
