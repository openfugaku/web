import type { PageRouteId } from "$app/types";

/** A page of this site. */
export type NavLink = {
  label: string;
  href: PageRouteId;
};

/**
 * An entry in the nav bar: a page, or a group with one level of sub-pages (shown on hover, or
 * on click and keyboard). A group may also be a page itself. Sub-pages have no children: the
 * type allows exactly one level.
 */
export type NavItem =
  | (NavLink & { children?: undefined })
  | { label: string; href?: PageRouteId; children: readonly NavLink[] };

/** Site pages, in nav order. Empty while the site is one page; the nav bar shows them once added. */
export const sections: readonly NavItem[] = [];
