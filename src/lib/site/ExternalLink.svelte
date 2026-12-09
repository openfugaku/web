<script lang="ts">
import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
import type { Snippet } from "svelte";
import type { ClassValue, HTMLAnchorAttributes } from "svelte/elements";

import { m } from "#lib/i18n/index.ts";

// A link that leaves the site: its content plus a small, heavy red arrow raised like a superscript.
// Every external link opens in a new tab (noopener, no referrer), and says so to screen readers.
// Use it for every external link. The caller's `class` adds layout and colours; `arrowClass`
// recolours the arrow where red would vanish (on a red hover, say).
let {
  href,
  children,
  class: className,
  arrowClass,
  ...rest
}: HTMLAnchorAttributes & {
  href: string;
  children: Snippet;
  arrowClass?: ClassValue;
} = $props();
</script>

<!-- No whitespace inside the link: it would show as an underlined gap. -->
<!-- prettier-ignore -->
<a {href} target="_blank" rel="external noopener noreferrer" class={["whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-red", className]} {...rest}>{@render children()}<span class="sr-only"> {m.layout__new_tab()}</span><ArrowUpRight class={["ml-[0.1em] shrink-0 -translate-y-[0.35em] text-red", arrowClass]} size="0.8em" strokeWidth={3.25} aria-hidden="true" /></a>
