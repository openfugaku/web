<script lang="ts">
import type { SimpleIcon } from "simple-icons";
import type { ClassValue } from "svelte/elements";

// A brand mark from simple-icons (Lucide has none), drawn in the current text colour.
let {
  icon,
  size = "1.1em",
  class: className,
}: { icon: SimpleIcon; size?: string; class?: ClassValue } = $props();
</script>

<svg
  viewBox="0 0 24 24"
  width={size}
  height={size}
  fill="currentColor"
  aria-hidden="true"
  focusable="false"
  class={["shrink-0", className]}
>
  <path d={icon.path} />
</svg>
