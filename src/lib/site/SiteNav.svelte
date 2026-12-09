<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import type { Attachment } from "svelte/attachments";
import type { ClassValue } from "svelte/elements";

import { resolve } from "$app/paths";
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

let open = $state<string | undefined>(undefined);

const isCurrent = (href: NavLink["href"] | undefined) =>
  href !== undefined && page.url.pathname === resolve(href);
const groupCurrent = (item: NavItem) =>
  isCurrent(item.href) || (item.children ?? []).some((c) => isCurrent(c.href));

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

function closeOnFocusOut(event: FocusEvent, label: string) {
  const next = event.relatedTarget;
  const group = event.currentTarget;
  if (
    open === label &&
    group instanceof Element &&
    !(next instanceof Node && group.contains(next))
  )
    open = undefined;
}

function closeOnEscape(event: KeyboardEvent, label: string) {
  if (event.key !== "Escape" || open !== label) return;
  open = undefined;
  const toggle =
    event.currentTarget instanceof Element
      ? event.currentTarget.querySelector("button")
      : null;
  toggle?.focus();
}
/** Closing on pointer leave, focus leaving and Escape, wired on the group's list item. */
function groupEvents(label: string): Attachment<HTMLElement> {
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

<ul class={["flex flex-wrap gap-x-5", className]}>
  {#each items as item (item.label)}
    {#if item.children}
      {@const id = `nav-${item.label.toLowerCase().replaceAll(/\W+/g, "-")}`}
      <li
        class="group relative flex items-center"
        data-nav-group
        {@attach groupEvents(item.label)}
      >
        {#if item.href}
          <a
            class={pageLink}
            href={resolve(item.href)}
            aria-current={isCurrent(item.href) ? "page" : undefined}
          >
            {item.label}
          </a>
        {/if}
        <button
          type="button"
          class={[
            pageLink,
            "cursor-pointer gap-1",
            !item.href && groupCurrent(item) && "underline",
          ]}
          aria-expanded={open === item.label}
          aria-controls={id}
          onclick={() => (open = open === item.label ? undefined : item.label)}
        >
          {#if item.href}
            <span class="sr-only">{item.label} pages</span>
          {:else}
            {item.label}
          {/if}
          <ChevronDown
            class={[
              "transition-transform duration-150 group-hover:rotate-180 motion-reduce:transition-none",
              open === item.label && "rotate-180",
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
            open === item.label ? "block" : "hidden",
          ]}
        >
          <ul class="border-2 border-ink bg-paper py-1.5">
            {#each item.children as child (child.label)}
              <li>
                <a
                  class="block px-4 py-2 font-bold whitespace-nowrap decoration-red decoration-3 underline-offset-[0.4em] hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper aria-[current=page]:underline"
                  href={resolve(child.href)}
                  aria-current={isCurrent(child.href) ? "page" : undefined}
                >
                  {child.label}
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
          href={resolve(item.href)}
          aria-current={isCurrent(item.href) ? "page" : undefined}
        >
          {item.label}
        </a>
      </li>
    {/if}
  {/each}
</ul>
