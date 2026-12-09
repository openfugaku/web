<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import Moon from "@lucide/svelte/icons/moon";
import Sun from "@lucide/svelte/icons/sun";
import SunMoon from "@lucide/svelte/icons/sun-moon";
import type { ClassValue } from "svelte/elements";

import { m } from "#lib/i18n/index.ts";
import { theme, type ThemeMode, themeModes } from "#lib/theme/index.svelte.ts";

/** The theme menu next to the language menu: match the system (default), light or dark. */
let { class: className }: { class?: ClassValue } = $props();

const options = {
  system: { icon: SunMoon, label: () => m.theme__system() },
  light: { icon: Sun, label: () => m.theme__light() },
  dark: { icon: Moon, label: () => m.theme__dark() },
} satisfies Record<ThemeMode, unknown>;

const Current = $derived(options[theme.mode].icon);

let menu = $state<HTMLDetailsElement>();

function choose(mode: ThemeMode) {
  theme.set(mode);
  if (menu) menu.open = false;
}

function closeOnOutside(event: MouseEvent) {
  if (
    menu?.open &&
    event.target instanceof Node &&
    !menu.contains(event.target)
  ) {
    menu.open = false;
  }
}

function closeOnEscape(event: KeyboardEvent) {
  if (event.key === "Escape" && menu?.open) {
    menu.open = false;
    menu.querySelector("summary")?.focus();
  }
}
</script>

<svelte:window onclick={closeOnOutside} onkeydown={closeOnEscape} />

<details bind:this={menu} class={["group relative", className]}>
  <summary
    class="flex min-h-11 cursor-pointer list-none items-center gap-[0.35em] text-sm font-medium text-mute hover:text-ink lg:min-h-9 [&::-webkit-details-marker]:hidden"
  >
    <Current size="1.1em" strokeWidth={2.25} aria-hidden="true" />
    <span class="sr-only">
      {m.theme__label()}: {options[theme.mode].label()}
    </span>
    <ChevronDown
      size="1em"
      strokeWidth={2.5}
      class="transition-transform duration-150 group-open:rotate-180"
      aria-hidden="true"
    />
  </summary>
  <ul
    class="absolute top-full right-0 z-30 mt-1 min-w-48 border-2 border-ink bg-paper py-1"
    aria-label={m.theme__label()}
  >
    {#each themeModes as mode (mode)}
      {@const Icon = options[mode].icon}
      <li>
        <button
          type="button"
          aria-pressed={theme.mode === mode}
          class="flex min-h-10 w-full cursor-pointer items-center gap-2.5 px-3 text-left text-sm font-bold hover:bg-ink hover:text-paper aria-pressed:text-red aria-pressed:hover:text-paper"
          onclick={() => choose(mode)}
        >
          <Icon size="1.05em" strokeWidth={2.25} aria-hidden="true" />
          <span class="flex-1">{options[mode].label()}</span>
          {#if theme.mode === mode}
            <Check size="1em" strokeWidth={2.75} aria-hidden="true" />
          {/if}
        </button>
      </li>
    {/each}
  </ul>
</details>
