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
        const preload = `<script>if(location.pathname==="/"){const l=document.createElement("link");l.rel="modulepreload";l.href=${JSON.stringify(heroPath)};document.head.append(l)}</script>`;
        return html.replace("<title>", `${preload}<title>`);
      },
    },
  }],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: { port: 3000 },
});
