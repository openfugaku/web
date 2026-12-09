/** Site-wide SEO defaults. Edit here; pages only override what differs (see `Seo` in ./types.ts). */
const origin = (host?: string) =>
  host && !import.meta.env.DEV
    ? `https://${host}`
    : `http://${host ?? "localhost:5173"}`;

export const site = {
  name: "OpenFugaku",
  // The default description is the `seo__site_description` message (it follows the language).
  locale: "en_US",
  themeColor: "#d40f14",
  /** Absolute or root-relative path of the default social image (1200x630), e.g. "/og.png". Optional. */
  image: undefined as string | undefined,
  /** Twitter/X handle, e.g. "@openfugaku". Optional. */
  twitter: undefined as string | undefined,
  /** Public origin. VITE_BASE_HOST is a bare host (e.g. "openfugaku.org"); https in prod, http for dev/unset. */
  origin: origin(import.meta.env.VITE_BASE_HOST),
};
