import { site } from "#lib/seo/site.ts";
import { resolve } from "$app/paths";

import type { RequestHandler } from "./$types";

export const prerender = true;

export const GET: RequestHandler = () =>
  new Response(
    `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}${resolve("/sitemap.xml")}\n`,
    { headers: { "content-type": "text/plain; charset=utf-8" } },
  );
