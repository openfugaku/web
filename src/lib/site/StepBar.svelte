<script lang="ts">
import { steps } from "#lib/data/cameras.data.ts";
import { m } from "#lib/i18n/index.ts";

/**
 * How far a camera is, as one segment per step: filled up to `reached`, the step reached last
 * in red. The label names that step; screen readers get "3 of 5 steps: …".
 */
let { reached }: { reached: number } = $props();

const lastStep = $derived(reached > 0 ? steps[reached - 1] : undefined);
const last = $derived(
  lastStep ? m.step__label({ step: lastStep }) : m.step__not_started(),
);
</script>

<div>
  <div class="flex gap-1" aria-hidden="true">
    {#each steps as step, i (step)}
      <span
        class={[
          "h-2 flex-1",
          i < reached - 1 && "bg-ink",
          i === reached - 1 && "bg-red",
          i >= reached && "bg-ink/12",
        ]}
      ></span>
    {/each}
  </div>
  <p class="mt-2 text-xs leading-[1.3] font-bold">
    <span class="sr-only">
      {m.step__sr_count({ reached, total: steps.length })}
    </span>
    {last}
  </p>
</div>
