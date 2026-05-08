import axios from "axios";

const getApiBaseUrl = () =>
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const getServerOrigin = () => getApiBaseUrl().replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: getApiBaseUrl()
});

api.interceptors.request.use((config) => {
  if (typeof window === "undefined") {
    return config;
  }

  const rawStore = window.localStorage.getItem("peer-help-auth");

  if (!rawStore) {
    return config;
  }

  try {
    const parsedStore = JSON.parse(rawStore);
    const token = parsedStore?.state?.token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error("Could not read auth token from storage.", error);
  }

  return config;
});

export default api;

