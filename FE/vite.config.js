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

        // The hero is the landing-page LCP. Start fetching it and its direct JS
        // dependencies from HTML parsing, in parallel with the app entry bundle.
        // Keep these preloads off non-landing routes so auth/app pages do not pay
        // for the animated hero.
        const entryFile = Object.values(bundle).find((asset) => asset.type === "chunk" && asset.isEntry)?.fileName;
        const criticalChunks = [...new Set([heroChunk.fileName, ...heroChunk.imports])].filter((fileName) => {
          const chunk = bundle[fileName];
          return fileName !== entryFile && chunk?.type === "chunk";
        });
        const script = `<script>if(location.pathname==="/"){for(const href of ${JSON.stringify(criticalChunks.map((fileName) => `/${fileName}`))}){const link=document.createElement("link");link.rel="modulepreload";link.href=href;document.head.append(link)}for(const href of ${JSON.stringify([...(heroChunk.viteMetadata?.importedCss ?? [])].map((fileName) => `/${fileName}`))}){const link=document.createElement("link");link.rel="preload";link.as="style";link.href=href;document.head.append(link)}}</script>`;
        // Vite injects the app stylesheet as a render-blocking link. Preload it
        // without applying it until downloaded; the React entry is still parsing
        // and fetching route chunks during that time. Keep a no-JS fallback.
        html = html.replace(
          /<link rel="stylesheet"([^>]*)href="(\/assets\/[^"]+)"([^>]*)>/g,
          (_match, beforeHref, href, afterHref) =>
            `<link rel="preload" as="style"${beforeHref}href="${href}"${afterHref} onload="this.onload=null;this.rel='stylesheet'"><noscript><link rel="stylesheet" href="${href}"></noscript>`
        );
        return html.replace("</head>", `${script}</head>`);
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
