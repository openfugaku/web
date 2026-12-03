import type { Seo } from "#lib/seo/types.ts";

declare global {
  namespace App {
    interface PageData {
      /** Per-page SEO, returned from a `+page.ts` load (see src/routes/+page.ts). */
      seo?: Seo;
    }
  }
}

export {};
