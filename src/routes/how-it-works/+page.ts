import { m } from "#lib/i18n/index.ts";

import type { PageLoad } from "./$types";

export const load: PageLoad = () => ({
  seo: {
    title: m.how__title(),
    description: m.how__seo_description(),
  },
});
