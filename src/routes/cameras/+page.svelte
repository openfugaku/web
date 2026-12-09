<script lang="ts">
import { bodyParams } from "#lib/data/bodies.ts";
import type { GenerationId } from "#lib/data/camera-types.ts";
import { cameras, generations, steps } from "#lib/data/cameras.data.ts";
import { href, m, navigate } from "#lib/i18n/index.ts";
import CameraShape from "#lib/site/CameraShape.svelte";
import PageIntro from "#lib/site/PageIntro.svelte";
import StepBar from "#lib/site/StepBar.svelte";
import { page } from "$app/state";

/**
 * Every camera as one grid, filtered by processor generation. The filter lives in the URL
 * hash (`/cameras#xp5`), so the nav's Cameras submenu and shared links open it pre-filtered.
 * All data comes from cameras.data.ts.
 */
const isGen = (v: string): v is GenerationId =>
  generations.some((g) => g.id === v);

// The hash only exists in the browser; the prerendered page shows all cameras.
const gen = $derived.by(() => {
  const h = page.url.hash.slice(1);
  return isGen(h) ? h : undefined;
});
const shown = $derived(cameras.filter((c) => !gen || c.generation === gen));
const genName = (id: GenerationId) =>
  generations.find((g) => g.id === id)?.name ?? id;
const count = (id?: GenerationId) =>
  id ? cameras.filter((c) => c.generation === id).length : cameras.length;

function choose(id?: GenerationId) {
  // A real (hash-only) navigation, so page.url updates; shallow replaceState would not.
  void navigate(id ? href(`/cameras#${id}`) : href("/cameras"), {
    replace: true,
    reset: false,
  });
}

const chip =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 border-2 border-ink px-4 font-bold transition-colors duration-150 hover:bg-ink hover:text-paper aria-pressed:bg-ink aria-pressed:text-paper lg:min-h-10";
</script>

<PageIntro title={m.cameras__title()}>
  {m.cameras__lede({
    cameras: cameras.length,
    generations: generations.length,
  })}
</PageIntro>

<div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
  <div
    class="flex flex-wrap gap-2"
    role="group"
    aria-label={m.cameras__filter()}
  >
    <button
      type="button"
      class={chip}
      aria-pressed={!gen}
      onclick={() => choose()}
    >
      {m.cameras__all()}
      <span class="font-medium tabular-nums opacity-60">{count()}</span>
    </button>
    {#each generations as g (g.id)}
      <!-- The id lets /cameras#<gen> links (nav, shared) land on their filter. -->
      <button
        id={g.id}
        type="button"
        class={[chip, "scroll-mt-6"]}
        aria-pressed={gen === g.id}
        onclick={() => choose(g.id)}
      >
        {g.name}
        <span class="font-medium tabular-nums opacity-60">{count(g.id)}</span>
      </button>
    {/each}
  </div>

  <!-- The key to the bars: one segment per step, in order. -->
  <ol class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mute lg:justify-end">
    {#each steps as step, i (step)}
      <li class="flex items-baseline gap-1.5">
        <span class="font-bold text-ink tabular-nums">{i + 1}</span>
        {m.step__label({ step })}
      </li>
    {/each}
  </ol>
</div>

<p class="sr-only" aria-live="polite">
  {gen
    ? m.cameras__showing_generation({
        count: shown.length,
        generation: genName(gen),
      })
    : m.cameras__showing({ count: shown.length })}
</p>

<!-- Hairline grid: 1px gaps over an ink-tinted background draw the rules between tiles. -->
<ul
  class="mt-6 grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 sm:grid-cols-3 lg:mt-8 lg:grid-cols-4 xl:grid-cols-6"
>
  {#each shown as cam (cam.model)}
    <li class="flex bg-paper">
      <!-- The whole tile opens the camera's page. -->
      <a
        href={href("/body/[platform]/[model]", bodyParams(cam))}
        class="group flex w-full flex-col p-4 transition-colors duration-150 hover:bg-field lg:p-5"
      >
        <CameraShape
          model={cam.model}
          class={["w-full", cam.reached > 1 ? "text-ink" : "text-ink/45"]}
        />
        <h2
          class="mt-3 text-xl leading-none font-display font-heading tracking-head-md lg:text-2xl"
        >
          {cam.model}
        </h2>
        <p class="mt-1.5 text-sm text-mute">
          {genName(cam.generation)}{#if "firmware" in cam}<br />
            {m.cameras__firmware({ version: cam.firmware })}{/if}
        </p>
        <div class="mt-auto pt-4">
          <StepBar reached={cam.reached} />
        </div>
      </a>
    </li>
  {/each}
</ul>
