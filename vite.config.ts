import { paraglideVitePlugin } from "@inlang/paraglide-js";
import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

import { basePath as base } from "./vite/base-path.ts";
import {
  paraglideBuildOptions,
  paraglideCompileBeforeServe,
  paraglideOptions,
} from "./vite/paraglide.ts";

export default defineConfig(({ command }) => {
  const paraglide =
    command === "build" ? paraglideBuildOptions : paraglideOptions;
  const i18nDir = new URL(`${paraglide.outdir}/`, import.meta.url).pathname;
  return {
    plugins: [
      sveltekit({
        // 404.html = SPA fallback: GitHub Pages serves it for unknown paths, the client router takes over.
        adapter: adapter({ fallback: "404.html" }),
        // relative: false so resolve() yields absolute paths (needed for sitemap/canonical URLs)
        paths: { base, relative: false },
        // robots.txt / sitemap.xml are endpoints nothing links to, so list them for the prerenderer.
        // Other languages are reached through the language menu's links on every page.
        prerender: { entries: ["*", "/robots.txt", "/sitemap.xml"] },
      }),
      tailwindcss(),
      paraglideCompileBeforeServe(),
      paraglideVitePlugin(paraglide),
    ],
    resolve: {
      alias: [
        { find: /^#i18n$/, replacement: `${i18nDir}messages.js` },
        { find: /^#i18n\/runtime$/, replacement: `${i18nDir}runtime.js` },
        { find: /^#i18n\/server$/, replacement: `${i18nDir}server.js` },
      ],
    },
    // Lucide ships Svelte sources with HTML comments; Bun's runtime can't load them as external SSR modules.
    ssr: { noExternal: ["@lucide/svelte"] },
  };
});
