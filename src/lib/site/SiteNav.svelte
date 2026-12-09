<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import type { Attachment } from "svelte/attachments";
import type { ClassValue } from "svelte/elements";

import { deLocalizeHref, href, m, path } from "#lib/i18n/index.ts";
import { afterNavigate } from "$app/navigation";
import { page } from "$app/state";

import { type NavItem, type NavLink } from "./nav.ts";

/**
 * The site's own pages. A group opens its sub-pages on hover (pointer devices) and on click or
 * Enter/Space through its toggle (touch and keyboard); Escape, clicking elsewhere or leaving
 * with the focus closes it. Disclosure pattern, not an ARIA menu.
 */
let {
  items,
  class: className,
}: { items: readonly NavItem[]; class?: ClassValue } = $props();

// Index of the open group.
let open = $state<number | undefined>(undefined);

// A followed link lands on a new page (or section): close the open group.
afterNavigate(() => {
  open = undefined;
});

const isCurrent = (href: NavLink["href"] | undefined) =>
  href !== undefined && deLocalizeHref(page.url.pathname) === path(href);
const groupCurrent = (item: NavItem) =>
  isCurrent(item.href) ||
  (item.children ?? []).some((c) => isCurrent(c.href)) ||
  (item.children !== undefined &&
    (item.routes ?? []).some((r) => r === page.route.id));

// Bold ink, a thick red underline on hover and on the current page (or group).
const pageLink =
  "flex min-h-11 items-center font-bold decoration-red decoration-3 underline-offset-[0.4em] hover:underline aria-[current=page]:underline data-[current]:underline lg:min-h-9";

function closeOnOutside(event: MouseEvent) {
  if (
    !(event.target instanceof Element) ||
    !event.target.closest("[data-nav-group]")
  )
    open = undefined;
}

function closeOnFocusOut(event: FocusEvent, label: number) {
  const next = event.relatedTarget;
  const group = event.currentTarget;
  if (
    open === label &&
    group instanceof Element &&
    !(next instanceof Node && group.contains(next))
  )
    open = undefined;
}

function closeOnEscape(event: KeyboardEvent, label: number) {
  if (event.key !== "Escape" || open !== label) return;
  open = undefined;
  const toggle =
    event.currentTarget instanceof Element
      ? event.currentTarget.querySelector("button")
      : null;
  toggle?.focus();
}
/** Closing on pointer leave, focus leaving and Escape, wired on the group's list item. */
function groupEvents(label: number): Attachment<HTMLElement> {
  return (node) => {
    const leave = () => {
      if (open === label) open = undefined;
    };
    const focusOut = (e: FocusEvent) => closeOnFocusOut(e, label);
    const key = (e: KeyboardEvent) => closeOnEscape(e, label);
    node.addEventListener("mouseleave", leave);
    node.addEventListener("focusout", focusOut);
    node.addEventListener("keydown", key);
    return () => {
      node.removeEventListener("mouseleave", leave);
      node.removeEventListener("focusout", focusOut);
      node.removeEventListener("keydown", key);
    };
  };
}
</script>

<svelte:window onclick={closeOnOutside} />

<ul class={["flex flex-wrap gap-x-4 sm:gap-x-5", className]}>
  {#each items as item, i (i)}
    {#if item.children}
      {@const id = `nav-group-${i}`}
      <li
        class="group relative flex items-center"
        data-nav-group
        {@attach groupEvents(i)}
      >
        {#if item.href}
          <a
            class={pageLink}
            href={href(item.href)}
            aria-current={isCurrent(item.href)
              ? "page"
              : groupCurrent(item)
                ? "true"
                : undefined}
            data-current={groupCurrent(item) || undefined}
          >
            {item.label()}
          </a>
        {/if}
        <button
          type="button"
          class={[
            pageLink,
            "cursor-pointer gap-1",
            !item.href && groupCurrent(item) && "underline",
          ]}
          aria-expanded={open === i}
          aria-controls={id}
          onclick={() => (open = open === i ? undefined : i)}
        >
          {#if item.href}
            <span class="sr-only">
              {m.nav__submenu({ label: item.label() })}
            </span>
          {:else}
            {item.label()}
          {/if}
          <ChevronDown
            class={[
              "transition-transform duration-150 group-hover:rotate-180 motion-reduce:transition-none",
              open === i && "rotate-180",
            ]}
            size="1em"
            strokeWidth={3}
            aria-hidden="true"
          />
        </button>

        <!-- pt-2 bridges the gap, so the pointer can travel from the label into the panel. -->
        <div
          {id}
          class={[
            "absolute top-full left-0 z-20 min-w-52 pt-2 group-hover:block",
            // The last group opens leftwards on phones so it stays on screen.
            i === items.length - 1 && "max-sm:right-0 max-sm:left-auto",
            open === i ? "block" : "hidden",
          ]}
        >
          <ul class="border-2 border-ink bg-paper py-1.5">
            {#each item.children as child (child.href)}
              <li>
                <a
                  class="block px-4 py-2 font-bold whitespace-nowrap decoration-red decoration-3 underline-offset-[0.4em] hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper aria-[current=page]:underline"
                  href={href(child.href)}
                  aria-current={isCurrent(child.href) ? "page" : undefined}
                >
                  {child.label()}
                </a>
              </li>
            {/each}
          </ul>
        </div>
      </li>
    {:else}
      <li>
        <a
          class={pageLink}
          href={href(item.href)}
          aria-current={isCurrent(item.href) ? "page" : undefined}
        >
          {item.label()}
        </a>
      </li>
    {/if}
  {/each}
</ul>
