import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Dois jeitos de publicar o frontend:
// - "vite build --mode pages": GitHub Pages em /central-de-leads/, modo demonstração (.env.pages, sem API);
// - "vite build": servido pela própria API Node em "/" (Docker/Render), com dados no SQLite.
export default defineConfig(({ mode }) => {
  const base = mode === "pages" ? "/central-de-leads/" : "/";
  return {
    root: "web",
    envDir: "..",
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: "autoUpdate",
        includeAssets: ["icon.svg"],
        manifest: {
          name: "Central de Leads",
          short_name: "Central",
          description: "Quadro de leads e follow-ups para SDRs (dados fictícios).",
          lang: "pt-BR",
          start_url: base,
          scope: base,
          display: "standalone",
          theme_color: "#2f5bea",
          background_color: "#ffffff",
          icons: [
            { src: "icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "icon-512.png", sizes: "512x512", type: "image/png" },
            { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
          ],
        },
        // A API nunca vai para o cache do service worker: só a casca do app.
        workbox: { globPatterns: ["**/*.{js,css,html,svg,png}"], navigateFallbackDenylist: [/^\/api\//] },
      }),
    ],
    resolve: { dedupe: ["react", "react-dom"] },
    build: { outDir: "../dist/web", emptyOutDir: true },
    server: {
      port: 5173,
      proxy: { "/api": "http://localhost:3333" },
    },
    preview: { port: 4173, strictPort: true },
  };
});
