// src/services/api/axiosInstance.ts
// Centralized Axios client configured to talk to the API Gateway
import axios from "axios";

//Prefer Vite env var for gateway URL, fallback to localhost
const baseURL =
  import.meta.env.VITE_API_GATEWAY_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:4000";

//Create a single Axios instance used across the app
export const apiClient = axios.create({
  baseURL: String(baseURL).replace(/\/$/, ""),
  headers: { "Content-Type": "application/json" },
});

// Read token from common storage keys (kept for backward compatibility)
function readToken(): string | null {
  return (
    localStorage.getItem("authToken") ||
    localStorage.getItem("token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("jwt") ||
    sessionStorage.getItem("authToken") ||
    sessionStorage.getItem("token") ||
    sessionStorage.getItem("accessToken") ||
    sessionStorage.getItem("jwt") ||
    null
  );
}

// Attach Authorization header on every request if a token exists
apiClient.interceptors.request.use(
  (config) => {
    const token = readToken();

    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    } else if (config.headers) {
      // Ensure we don't accidentally send a stale header
      delete (config.headers as any).Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Optional response interceptor to help debug auth issues in dev
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If API returns 401, it usually means missing/expired token
    return Promise.reject(error);
  }
);
