/**
 * The only door to Paraglide: UI code imports `m`, the locale helpers and formatters from
 * here, never `#i18n` directly (hooks are the one other place). Messages live in
 * `messages/{locale}.json` (ICU MessageFormat 1, `en` is the base).
 *
 * Links inside the site go through `href` and `navigate`, never `resolve` or `goto` directly
 * (ESLint enforces it): they keep resolve()'s typed routes and add the language prefix.
 */

/** A path inside the site in the current language: `href("/body/[platform]/[model]", params)`. */
export function href<T extends Target>(...args: Parameters<typeof resolve<T>>) {
  return localizeHref(resolve<T>(...args));
}

/** A path without the language prefix, for comparing against the current page. */
export function path<T extends Target>(...args: Parameters<typeof resolve<T>>) {
  return resolve<T>(...args);
}

/** Client navigation to a path from `href`. */
export const navigate = (to: string, options?: Parameters<typeof goto>[1]) =>
  goto(to, options);
import { localizeHref } from "#i18n/runtime";
import { goto } from "$app/navigation";
import { resolve } from "$app/paths";
import type {
  PathnameWithSearchOrHash,
  RouteIdWithSearchOrHash,
} from "$app/types";

type Target = RouteIdWithSearchOrHash | PathnameWithSearchOrHash;

export { m } from "#i18n";
export {
  baseLocale,
  deLocalizeHref,
  getLocale,
  type Locale,
  locales,
  localizeHref,
} from "#i18n/runtime";

/** A language's own name (`Deutsch` for `de`), falling back to the code. */
export function languageLabel(code: string): string {
  return new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code;
}

/** Calendar dates are ISO days (UTC midnight), so they format in UTC. */
export function formatCalendarDate(iso: string, locale: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  });
}

/** Plain number with the locale's grouping separators. */
export function formatNumber(value: number, locale: string): string {
  return new Intl.NumberFormat(locale).format(value);
}
