<script lang="ts">
import type { Snippet } from "svelte";

// Title and lede at the top of an inner page.
let { title, children }: { title: string; children?: Snippet } = $props();
</script>

<div class="max-w-3xl pt-8 pb-10 lg:pt-12 lg:pb-14">
  <h1
    class="text-[clamp(2.5rem,8vw,5.5rem)] leading-[0.92] font-display font-heading tracking-head-lg text-balance"
  >
    {title}
  </h1>
  {#if children}
    <p class="mt-5 max-w-[60ch] text-lg leading-[1.45] text-mute lg:text-xl">
      {@render children()}
    </p>
  {/if}
</div>
