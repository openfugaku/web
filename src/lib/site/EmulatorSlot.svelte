<script lang="ts">
import type { Snippet } from "svelte";
import type { ClassValue } from "svelte/elements";

import { m } from "#lib/i18n/index.ts";

/**
 * Front-and-center slot for the in-browser camera emulator.
 *
 * The frame has a fixed shape (16:10 when stacked, fills the grid row on wide screens) and the
 * stage is absolutely positioned inside it, so whatever is rendered in `children` can never
 * change the page layout: make it fill 100% x 100%. Without children, a placeholder shows.
 */
let { children, class: className }: { children?: Snippet; class?: ClassValue } =
  $props();
</script>

<section
  class={[
    "relative aspect-[16/10] min-h-52 bg-field lg:aspect-auto lg:min-h-[26rem]",
    !children && "border-2 border-dashed border-ink",
    className,
  ]}
  aria-label={m.emulator__label()}
>
  {#if children}
    <div class="absolute inset-0 overflow-hidden">
      {@render children()}
    </div>
  {:else}
    <div
      class="absolute inset-0 flex flex-col items-center justify-center gap-[0.4rem] overflow-hidden p-4 text-center lg:gap-2.5"
    >
      <span
        class="text-[clamp(1.375rem,4.4vw,2.5rem)] leading-[1.05] font-display font-heading tracking-head-md text-balance"
      >
        {m.emulator__title()}
      </span>
      <span class="text-[0.8125rem] text-mute lg:text-sm">
        {m.emulator__text()}
      </span>
    </div>
  {/if}
</section>
