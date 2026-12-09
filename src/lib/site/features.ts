import { m } from "#lib/i18n/index.ts";

/** What OpenFugaku adds to a camera, in the order the panel lists them. Call the texts when rendering. */
export type Feature = {
  id: string;
  name: () => string;
  text: () => string;
};

export const features: readonly Feature[] = [
  {
    id: "clarity",
    name: m.feature__clarity_name,
    text: m.feature__clarity_text,
  },
  { id: "film", name: m.feature__film_name, text: m.feature__film_text },
  { id: "af", name: m.feature__af_name, text: m.feature__af_text },
  { id: "focal", name: m.feature__focal_name, text: m.feature__focal_text },
];
