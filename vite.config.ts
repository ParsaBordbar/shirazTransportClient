import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),

    VitePWA({
      registerType: "autoUpdate",

      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png"],

      manifest: {
        name: "Shiraz Transport",
        short_name: "ShirazTransport",
        description: "Shiraz metro and bus map, routes and timetables",
        id: "/",
        theme_color: "#0b1f4d",
        background_color: "#0b1f4d",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        lang: "fa",
        dir: "rtl",

        icons: [
          {
            src: "pwa-64x64.png",
            sizes: "64x64",
            type: "image/png",
          },
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },

      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,jpg,woff2}"],
        // The ~32 MB TinyASR model + wasm stay out of the precache (first
        // paint stays small) but are runtime-cached, so the on-device voice
        // input works offline after its first download.
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) =>
              sameOrigin && url.pathname.startsWith("/vendor/tinyasr/"),
            handler: "CacheFirst",
            options: {
              // v2: v1 got poisoned on devices that downloaded before the
              // model files existed on the server (SPA-fallback HTML 200s).
              // Bump on every model/runtime asset change.
              cacheName: "tinyasr-assets-v2",
              expiration: { maxEntries: 8, maxAgeSeconds: 60 * 60 * 24 * 180 },
              cacheableResponse: { statuses: [200] },
            },
          },
        ],
      },
    }),
  ],

  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          mui: ["@mui/material", "@mui/icons-material"],
          leaflet: ["leaflet", "react-leaflet"],
        },
      },
    },
  },
});
