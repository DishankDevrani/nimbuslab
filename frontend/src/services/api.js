import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000",
  headers: {
    "Content-Type": "application/json"
  },
  timeout: 90000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("nimbuslab_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    const url = error.config?.url || "";

    if (
      error.response?.status === 401 &&
      !url.includes("/api/auth/login") &&
      !url.includes("/api/auth/register")
    ) {
      localStorage.removeItem("nimbuslab_token");
      window.dispatchEvent(new Event("nimbuslab:logout"));
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  login: data => api.post("/api/auth/login", data),
  register: data => api.post("/api/auth/register", data),
  getProfile: () => api.get("/api/auth/me")
};

export const hostAPI = {
  getAll: () => api.get("/api/hosts"),
  consolidate: () => api.post("/api/hosts/consolidate"),
  powerOn: () => api.post("/api/hosts/power-on")
};

export const vmAPI = {
  getAll: () => api.get("/api/vms"),
  getById: id => api.get(`/api/vms/${id}`),
  create: data => api.post("/api/vms", data),
  start: id =>
    api.patch(`/api/vms/${id}`, { action: "start" }),
  stop: id =>
    api.patch(`/api/vms/${id}`, { action: "stop" }),
  terminate: id =>
    api.patch(`/api/vms/${id}`, { action: "terminate" }),
  migrate: (id, targetHostId) =>
    api.patch(`/api/vms/${id}`, {
      action: "migrate",
      targetHostId
    })
};

export const tenantAPI = {
  getAll: () => api.get("/api/tenants"),
  getById: id => api.get(`/api/tenants/${id}`),
  getBill: id => api.get(`/api/tenants/${id}/bill`),
  getAllBills: () => api.get("/api/tenants/bills")
};

export const eventAPI = {
  getAll: (params = {}) =>
    api.get("/api/events", { params })
};

export const settingsAPI = {
  get: () => api.get("/api/settings"),
  updatePolicy: placementPolicy =>
    api.patch("/api/settings/placement-policy", {
      placementPolicy
    })
};

export default api;