<script lang="ts">
import type { ClassValue } from "svelte/elements";

import { m } from "#lib/i18n/index.ts";

// Status as a quiet superscript: a small red square that slowly pulses (still under reduced
// motion) beside "Work in progress" in small bold capitals; it wraps onto two lines on phones.
let { class: className }: { class?: ClassValue } = $props();
</script>

<span
  class={[
    "inline-flex items-start gap-[0.5em] text-[0.625rem] leading-[1.15] font-bold tracking-[0.14em] text-ink uppercase sm:text-xs sm:whitespace-nowrap lg:text-[0.8125rem]",
    className,
  ]}
>
  <span
    class="mt-[0.2em] size-[0.75em] shrink-0 animate-pulse bg-red motion-reduce:animate-none"
    aria-hidden="true"
  ></span>
  <span class="max-w-[7em] sm:max-w-none">{m.layout__wip()}</span>
</span>
