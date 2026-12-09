/** Site-wide SEO defaults. Edit here; pages only override what differs (see `Seo` in ./types.ts). */
const origin = (host?: string) =>
  host && !import.meta.env.DEV
    ? `https://${host}`
    : `http://${host ?? "localhost:5173"}`;

export const site = {
  name: "OpenFugaku",
  description:
    "Open research, mods and firmware for X-series cameras. The firmware runs from the SD card, on top of the camera's own. Independent project, not affiliated with any camera manufacturer.",
  locale: "en_US",
  themeColor: "#d40f14",
  /** Absolute or root-relative path of the default social image (1200x630), e.g. "/og.png". Optional. */
  image: undefined as string | undefined,
  /** Twitter/X handle, e.g. "@openfugaku". Optional. */
  twitter: undefined as string | undefined,
  /** Public origin. VITE_BASE_HOST is a bare host (e.g. "openfugaku.org"); https in prod, http for dev/unset. */
  origin: origin(import.meta.env.VITE_BASE_HOST),
};
