import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base './' keeps the built site working from a GitHub Pages project path.
// In dev, /api is proxied to the Python backend on port 8000.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
      "/health": "http://localhost:8000",
    },
  },
});
