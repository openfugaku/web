<script lang="ts">
import ArrowUpRight from "@lucide/svelte/icons/arrow-up-right";
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes } from "svelte/elements";

// A link that leaves the site: its content plus a small, heavy red arrow raised like a superscript.
// The caller's `class` adds layout and colours.
let {
  href,
  children,
  class: className,
  ...rest
}: HTMLAnchorAttributes & { href: string; children: Snippet } = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- the whole point: links that leave the site -->
<!-- No whitespace inside the link: it would show as an underlined gap. -->
<!-- prettier-ignore -->
<a {href} rel="external" class={["whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-red", className]} {...rest}>{@render children()}<ArrowUpRight class="ml-[0.1em] shrink-0 -translate-y-[0.35em] text-red" size="0.8em" strokeWidth={3.25} aria-hidden="true" /></a>
