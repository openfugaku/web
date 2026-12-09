import type { Handle } from "@sveltejs/kit/hooks";

import { paraglideMiddleware } from "#i18n/server";

// Runs for every prerendered page: sets the request's language and writes it into
// `<html lang>` (app.html `%lang%`).
export const handle: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ locale }) =>
    resolve(event, {
      transformPageChunk: ({ html }) => html.replace("%lang%", locale),
    }),
  );
