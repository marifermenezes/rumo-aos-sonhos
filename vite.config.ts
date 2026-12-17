import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["bunny.png", "icon-192.png", "icon-512.png"],
      manifest: {
        name: "Rumo aos Sonhos",
        short_name: "Sonhos",
        description: "Hábitos, metas e evolução rumo aos seus sonhos.",
        start_url: "./",
        scope: "./",
        display: "standalone",
        background_color: "#fde6ee",
        theme_color: "#5f0d27",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        cleanupOutdatedCaches: true,
        globPatterns: ["**/*.{js,css,html,png,svg,ico,json}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});
