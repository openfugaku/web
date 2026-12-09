<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import Globe from "@lucide/svelte/icons/globe";
import type { ClassValue } from "svelte/elements";

import {
  deLocalizeHref,
  getLocale,
  languageLabel,
  locales,
  localizeHref,
  m,
} from "#lib/i18n/index.ts";
import { page } from "$app/state";

/**
 * The language menu: this page in every language. The links are always in the HTML (a closed
 * `<details>` only hides them), which is also how the prerenderer finds every language's pages.
 * Following one reloads, so every message renders in the new language.
 */
let { class: className }: { class?: ClassValue } = $props();

const current = $derived(getLocale());
const path = $derived(deLocalizeHref(page.url.pathname) + page.url.hash);

let menu = $state<HTMLDetailsElement>();

function closeOnOutside(event: MouseEvent) {
  if (
    menu?.open &&
    event.target instanceof Node &&
    !menu.contains(event.target)
  ) {
    menu.open = false;
  }
}
</script>

<svelte:window onclick={closeOnOutside} />

<details bind:this={menu} class={["group relative", className]}>
  <summary
    class="flex min-h-11 cursor-pointer list-none items-center gap-[0.35em] text-sm font-medium text-mute hover:text-ink lg:min-h-9 [&::-webkit-details-marker]:hidden"
  >
    <Globe
      size="1.05em"
      strokeWidth={2.25}
      class="max-sm:hidden"
      aria-hidden="true"
    />
    <span class="sr-only">{m.layout__language()}:</span>
    <span class="font-bold uppercase">{current}</span>
    <ChevronDown
      size="1em"
      strokeWidth={2.5}
      class="transition-transform duration-150 group-open:rotate-180"
      aria-hidden="true"
    />
  </summary>
  <ul
    class="absolute top-full right-0 z-30 mt-1 min-w-44 border-2 border-ink bg-paper py-1"
  >
    {#each locales as l (l)}
      <li>
        <a
          href={localizeHref(path, { locale: l })}
          hreflang={l}
          lang={l}
          data-sveltekit-reload
          aria-current={l === current ? "true" : undefined}
          class="flex min-h-10 items-center justify-between gap-4 px-3 text-sm font-bold hover:bg-ink hover:text-paper aria-[current=true]:text-red aria-[current=true]:hover:text-paper"
        >
          {languageLabel(l)}
          <span class="text-xs font-medium uppercase opacity-60">{l}</span>
        </a>
      </li>
    {/each}
  </ul>
</details>
