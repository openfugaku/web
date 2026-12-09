<script lang="ts">
import Check from "@lucide/svelte/icons/check";
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import TypeIcon from "@lucide/svelte/icons/type";

import {
  type TypePreset,
  typePresets,
  typography,
} from "#lib/theme/type.svelte.ts";

/** TEMPORARY: switch between type presets while the direction is decided. English only. */
let menu = $state<HTMLDetailsElement>();

const current = $derived(
  typePresets.find((p) => p.id === typography.preset) ?? typePresets[0],
);

function choose(preset: TypePreset) {
  typography.set(preset);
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

<details bind:this={menu} class="group relative">
  <summary
    class="flex min-h-11 cursor-pointer list-none items-center gap-[0.35em] text-sm font-medium text-mute hover:text-ink lg:min-h-9 [&::-webkit-details-marker]:hidden"
  >
    <TypeIcon size="1.05em" strokeWidth={2.25} aria-hidden="true" />
    <span class="sr-only">Type: {current.label}</span>
    <ChevronDown
      size="1em"
      strokeWidth={2.5}
      class="transition-transform duration-150 group-open:rotate-180"
      aria-hidden="true"
    />
  </summary>
  <ul
    class="absolute top-full right-0 z-30 mt-1 min-w-60 border-2 border-ink bg-paper py-1"
    aria-label="Type"
  >
    {#each typePresets as preset (preset.id)}
      <li>
        <button
          type="button"
          aria-pressed={typography.preset === preset.id}
          class="group/item flex w-full cursor-pointer items-center gap-2.5 px-3 py-2 text-left hover:bg-ink hover:text-paper aria-pressed:text-red aria-pressed:hover:text-paper"
          onclick={() => choose(preset.id)}
        >
          <span class="flex-1">
            <span class="block text-sm font-bold">{preset.label}</span>
            <span
              class="block text-xs text-mute group-hover/item:text-paper/70"
            >
              {preset.note}
            </span>
          </span>
          {#if typography.preset === preset.id}
            <Check size="1em" strokeWidth={2.75} aria-hidden="true" />
          {/if}
        </button>
      </li>
    {/each}
  </ul>
</details>
