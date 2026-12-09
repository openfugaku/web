/** Per-page SEO. Everything is optional; omitted fields fall back to `site`. */
export interface Seo {
  /** Page title; rendered as "<title> – <site name>". Omit on the home page. */
  title?: string;
  description?: string;
  /** Social image, absolute or root-relative. */
  image?: string;
  /** Keep the page out of search results (also excluded from the sitemap by convention: don't link it). */
  noindex?: boolean;
  /** Override the canonical URL (absolute). Defaults to the current page. */
  canonical?: string;
  type?: "website" | "article";
  /** schema.org structured data, one object or a list. `@context` is added for you. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}
