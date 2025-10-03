// src/api/axios.ts
import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  withCredentials: false,
});

// Intercepteur de requête : injecte le token si présent
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem("auth");
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      const token = parsed?.user?.token;
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (e) {
      console.error("Erreur parsing token utilisateur :", e);
    }
  }
  return config;
});

// Intercepteur de réponse : redirige vers /login si 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("auth");
      window.location.href = "/login";
    }
    console.error("Erreur dans la réponse de l'API :", err);
    return Promise.reject(err);
  }
);

export default api;
