import axios from "axios";

const renderApiOrigin = import.meta.env.VITE_API_ORIGIN?.replace(/\/+$/, "");
const isLocalDevelopment = ["localhost", "127.0.0.1"].includes(
  window.location.hostname,
);
const localApiHost =
  window.location.hostname === "127.0.0.1" ? "127.0.0.1" : "localhost";
const defaultApiBase = renderApiOrigin
  ? `${renderApiOrigin}/api/v1`
  : isLocalDevelopment
    ? `http://${localApiHost}:8000/api/v1`
    : "/api/v1";

const publicAuthEndpoints = new Set([
  "/auth/login/",
  "/auth/register/",
  "/auth/verify-email/",
  "/auth/password/reset/",
  "/auth/password/reset/confirm/",
]);

const isPublicAuthRequest = (url?: string) =>
  publicAuthEndpoints.has(url?.split("?")[0] ?? "");

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    defaultApiBase,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  if (token && !isPublicAuthRequest(config.url)) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !isPublicAuthRequest(original.url)
    ) {
      original._retry = true;
      const refresh = localStorage.getItem("refresh");
      if (refresh) {
        try {
          const { data } = await axios.post(
            `${api.defaults.baseURL}/auth/token/refresh/`,
            { refresh },
          );
          localStorage.setItem("access", data.access);
          if (data.refresh) localStorage.setItem("refresh", data.refresh);
          original.headers.Authorization = `Bearer ${data.access}`;
          return api(original);
        } catch (refreshError) {
          if (
            axios.isAxiosError(refreshError) &&
            [400, 401].includes(refreshError.response?.status ?? 0)
          ) {
            localStorage.removeItem("access");
            localStorage.removeItem("refresh");
            window.location.href = "/login";
          } else {
            return Promise.reject(refreshError);
          }
        }
      }
    }
    return Promise.reject(error);
  },
);
export default api;
