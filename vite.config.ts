import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// GitHub Pages project sites live under /<repo>; CI passes BASE_PATH (unset locally).
const base = (process.env.BASE_PATH ?? "") as "" | `/${string}`;

export default defineConfig({
  plugins: [
    sveltekit({
      // 404.html = SPA fallback: GitHub Pages serves it for unknown paths, the client router takes over.
      adapter: adapter({ fallback: "404.html" }),
      // relative: false so resolve() yields absolute paths (needed for sitemap/canonical URLs)
      paths: { base, relative: false },
      // robots.txt / sitemap.xml are endpoints nothing links to, so list them for the prerenderer.
      prerender: { entries: ["*", "/robots.txt", "/sitemap.xml"] },
    }),
    tailwindcss(),
  ],
  // Lucide ships Svelte sources with HTML comments; Bun's runtime can't load them as external SSR modules.
  ssr: { noExternal: ["@lucide/svelte"] },
});
