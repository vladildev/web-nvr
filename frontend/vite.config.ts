import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 80,
    proxy: {
      "/api": {
        target: "http://localhost:8001/api", // Adresse de votre backend
        changeOrigin: true,
        secure: false, // Si votre backend utilise HTTPS, mettez cette option à true
        rewrite: (path) => path.replace(/^\/api/, ""), // Optionnel : supprime "/api" du chemin
      },
      "/go2rtc": {
        target: "http://localhost:1985",
        changeOrigin: true,
        secure: false,
        ws: true,
        // Ne pas réécrire le path ! On veut garder /go2rtc/stream.html
        // Ne pas inclure "rewrite" ici
      },
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
