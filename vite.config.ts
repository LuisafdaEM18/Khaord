import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The web client calls /api/…; in development Vite forwards it to khaord-server, so the browser
    // sees one origin and the server needs no CORS setup.
    proxy: {
      "/api": {
        target: process.env.KHAORD_API_URL ?? "http://127.0.0.1:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
})
