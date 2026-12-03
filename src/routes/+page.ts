import type { PageLoad } from "./$types";

// Per-page SEO lives next to the page. Empty = site defaults (home page).
export const load: PageLoad = () => ({
  seo: {
    jsonLd: { "@type": "WebSite", name: "OpenFugaku" },
  },
});
