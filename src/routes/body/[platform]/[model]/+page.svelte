<script lang="ts">
import { bodyId, generationName } from "#lib/data/bodies.ts";
import { steps } from "#lib/data/cameras.data.ts";
import { releasesFor } from "#lib/data/releases.data.ts";
import { href, m } from "#lib/i18n/index.ts";
import BuildPanel from "#lib/site/BuildPanel.svelte";
import CameraShape from "#lib/site/CameraShape.svelte";

import type { PageProps } from "./$types";

// One camera: what it is and how far it is; the sidebar has its builds and SD card setup.
let { data }: PageProps = $props();

const camera = $derived(data.camera);
const id = $derived(bodyId(camera.model));
const builds = $derived(releasesFor(id));

const facts = $derived([
  { term: m.body__processor(), value: generationName(camera.generation) },
  { term: m.body__platform(), value: camera.generation },
  { term: m.body__body(), value: id },
  {
    term: m.body__firmware(),
    value: "firmware" in camera ? camera.firmware : m.body__firmware_none(),
  },
]);

const label = "text-xs font-bold tracking-[0.08em] text-mute uppercase";
const h2 =
  "text-3xl leading-none font-extrabold tracking-[-0.03em] lg:text-4xl";
</script>

<nav aria-label={m.body__breadcrumb()} class="pt-6 text-sm lg:pt-8">
  <ol class="flex flex-wrap gap-x-2 text-mute">
    <li>
      <a class="font-bold text-ink hover:underline" href={href("/cameras")}>
        {m.nav__cameras()}
      </a>
      <span aria-hidden="true" class="ml-2">/</span>
    </li>
    <li>
      <a
        class="font-bold text-ink hover:underline"
        href={href(`/cameras#${camera.generation}`)}
      >
        {generationName(camera.generation)}
      </a>
      <span aria-hidden="true" class="ml-2">/</span>
    </li>
    <li aria-current="page">{camera.model}</li>
  </ol>
</nav>

<div class="grid gap-10 lg:grid-cols-12 lg:gap-x-5">
  <div class="lg:col-span-8">
    <!-- Identity: name and outline, then the facts in a hairline row. -->
    <div
      class="grid items-end gap-6 pt-6 pb-8 sm:grid-cols-[1fr_minmax(0,22rem)] lg:pt-8 lg:pb-10"
    >
      <h1
        class="text-[clamp(3rem,11vw,8rem)] leading-[0.88] font-extrabold tracking-[-0.05em]"
      >
        {camera.model}
      </h1>
      <CameraShape model={camera.model} class="w-full max-w-sm text-ink" />
    </div>

    <dl
      class="grid grid-cols-2 gap-px border border-ink/15 bg-ink/15 lg:grid-cols-4"
    >
      {#each facts as fact (fact.term)}
        <div class="bg-paper p-4 lg:p-5">
          <dt class={label}>{fact.term}</dt>
          <dd class="mt-1.5 text-lg font-bold tabular-nums">{fact.value}</dd>
        </div>
      {/each}
    </dl>

    <!-- Progress: one segment per step, every step named. -->
    <section class="mt-14 lg:mt-20" aria-labelledby="progress">
      <h2 id="progress" class={h2}>{m.body__progress()}</h2>
      <ol class="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-5 sm:gap-1">
        {#each steps as step, i (step)}
          {@const state =
            i < camera.reached - 1
              ? "done"
              : i === camera.reached - 1
                ? "now"
                : "open"}
          <li
            class="flex items-center gap-3 sm:flex-col sm:items-stretch sm:gap-0"
          >
            <span
              class={[
                "h-3 w-10 shrink-0 sm:w-auto",
                state === "done" && "bg-ink",
                state === "now" && "bg-red",
                state === "open" && "bg-ink/12",
              ]}
              aria-hidden="true"
            ></span>
            <span
              class={[
                "text-sm leading-tight sm:mt-2",
                state === "open" ? "text-mute" : "font-bold",
              ]}
            >
              <span class="tabular-nums">{i + 1}</span>
              {m.step__label({ step })}
              <span class="sr-only">{m.body__step_state({ state })}</span>
            </span>
            {#if state === "now"}
              <span
                class="ml-auto text-xs font-bold tracking-[0.08em] text-red uppercase sm:mt-1 sm:ml-0"
              >
                {m.body__here()}
              </span>
            {/if}
          </li>
        {/each}
      </ol>
    </section>
  </div>

  <aside
    class="self-start lg:sticky lg:top-6 lg:col-span-4 lg:mt-8"
    aria-label={m.body__builds()}
  >
    <BuildPanel model={camera.model} body={id} {builds} />
  </aside>
</div>
