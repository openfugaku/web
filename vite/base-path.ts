/**
 * The path the site is served under, from BASE_PATH at build time: "/web" on GitHub Pages
 * (the repo variable BASE_PATH, see .github/workflows/deploy.yml), "" locally and on a
 * custom domain. Normalized to "" or "/segment" with no trailing slash, as SvelteKit wants.
 */
const raw = (process.env.BASE_PATH ?? "").trim().replace(/\/+$/, "");

export const basePath = (
  raw === "" || raw.startsWith("/") ? raw : `/${raw}`
) as "" | `/${string}`;
