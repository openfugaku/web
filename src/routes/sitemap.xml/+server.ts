import { site } from "#lib/seo/site.ts";
import { resolve } from "$app/paths";

import type { RequestHandler } from "./$types";

export const prerender = true;

// Every static +page.svelte is listed automatically; dynamic ([param]) routes are skipped
// (add them to `extra` or generate them from your data). (groups) are stripped from the path.
const pages = Object.keys(import.meta.glob("/src/routes/**/+page.svelte"))
  .map((f) =>
    f
      .replace("/src/routes", "")
      .replace("/+page.svelte", "")
      .replace(/\/\([^/]+\)/g, ""),
  )
  .filter((p) => !p.includes("["))
  .map((p) => p || "/");

const extra: string[] = [];

export const GET: RequestHandler = () => {
  const urls = [...new Set([...pages, ...extra])]
    .sort()
    .map((p) => `  <url><loc>${site.origin}${resolve(p as "/")}</loc></url>`)
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "content-type": "application/xml; charset=utf-8" } },
  );
};
