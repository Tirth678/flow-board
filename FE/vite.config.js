import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name: "preload-landing-hero-chunk",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, context) {
        const bundle = context.bundle || {};
        const heroChunk = Object.values(bundle).find((asset) =>
          asset.type === "chunk" && asset.facadeModuleId?.endsWith("/src/components/skyline-freelance-hero-demo.tsx")
        );
        if (!heroChunk) return html;

        const heroPath = `/${heroChunk.fileName}`;
        // Discover the landing hero chunk from the initial HTML rather than waiting
        // for the app bundle to execute its dynamic import. This keeps the hero
        // available early without adding a JavaScript discovery hop to the LCP path.
        const preload = `<link rel="modulepreload" href="${heroPath}" />`;
        return html.replace("</head>", `${preload}</head>`);
      },
    },
  }],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 3000, allowedHosts: [".e2b.app"] },
});
