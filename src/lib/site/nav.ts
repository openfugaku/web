import { generations } from "#lib/data/cameras.data.ts";
import { m } from "#lib/i18n/index.ts";
import type { PageRouteId } from "$app/types";

/** Pages without route parameters: the only ones a nav link can point at directly. */
type StaticRoute = Exclude<PageRouteId, `${string}[${string}`>;

/** A page of this site, or a section of one (`/page#id`). */
export type NavLink = {
  /** Message function (or a fixed name), called when rendering so it follows the language. */
  label: () => string;
  href: StaticRoute | `${StaticRoute}#${string}`;
};

/**
 * An entry in the nav bar: a page, or a group with one level of sub-pages (shown on hover, or
 * on click and keyboard). A group may also be a page itself. Sub-pages have no children: the
 * type allows exactly one level.
 */
export type NavItem =
  | (NavLink & { children?: undefined })
  | {
      label: () => string;
      href?: NavLink["href"];
      children: readonly NavLink[];
      /** Further routes that mark this group as current (pages reached from it). */
      routes?: readonly PageRouteId[];
    };

/** Site pages, in nav order. */
export const sections: readonly NavItem[] = [
  { label: m.nav__home, href: "/" },
  { label: m.nav__how, href: "/how-it-works" },
  {
    label: m.nav__cameras,
    href: "/cameras",
    routes: ["/body/[platform]/[model]"],
    // The generation filters of the cameras page.
    children: generations.map((g) => ({
      label: () => g.name,
      href: `/cameras#${g.id}` as const,
    })),
  },
];
