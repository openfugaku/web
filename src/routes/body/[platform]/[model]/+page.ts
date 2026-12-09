import { error } from "@sveltejs/kit";

import { bodyParams, findBody } from "#lib/data/bodies.ts";
import { cameras } from "#lib/data/cameras.data.ts";
import { m } from "#lib/i18n/index.ts";

import type { EntryGenerator, PageLoad } from "./$types";

// One prerendered page per camera, at the firmware repository's platform and body id.
export const entries: EntryGenerator = () => cameras.map(bodyParams);

export const load: PageLoad = ({ params }) => {
  const camera = findBody(params.platform, params.model);
  if (!camera) error(404, "No such camera");
  return {
    camera,
    seo: {
      title: camera.model,
      description: m.body__seo_description({ model: camera.model }),
    },
  };
};
