import type { Reroute } from "@sveltejs/kit/hooks";

import { deLocalizeUrl } from "#i18n/runtime";

// `/de/cameras` renders the `/cameras` route; Paraglide reads the language from the URL.
export const reroute: Reroute = ({ url }) => deLocalizeUrl(url).pathname;
