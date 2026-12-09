import { m } from "#lib/i18n/index.ts";

import type { PageLoad } from "./$types";

export const load: PageLoad = () => ({
  seo: {
    title: m.cameras__title(),
    description: m.cameras__seo_description(),
  },
});
