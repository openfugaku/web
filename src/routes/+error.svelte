<script lang="ts">
import ArrowRight from "@lucide/svelte/icons/arrow-right";

import { bodyId, bodyParams } from "#lib/data/bodies.ts";
import { cameras } from "#lib/data/cameras.data.ts";
import { href, m } from "#lib/i18n/index.ts";
import { page } from "$app/state";

/**
 * Not found (and any other error). The camera's own words for an empty card, a lens ring as
 * the zero, and the way back. A mistyped camera address gets its camera offered.
 */
const notFound = $derived(page.status === 404);
const digits = $derived(String(page.status).split(""));

// "/body/xp4/xt5" or "/xt5": offer the camera whose body id is the last segment.
const guess = $derived.by(() => {
  const last = page.url.pathname.split("/").filter(Boolean).at(-1);
  return last
    ? cameras.find((c) => bodyId(c.model) === bodyId(last))
    : undefined;
});

const ways = [
  { label: m.nav__home, href: href("/") },
  { label: m.nav__cameras, href: href("/cameras") },
  { label: m.nav__how, href: href("/how-it-works") },
];
</script>

<div
  class="flex flex-col pt-8 pb-10 lg:grid lg:min-h-[100cqh] lg:grid-cols-12 lg:items-end lg:gap-x-5 lg:pt-6 lg:pb-6"
>
  <!-- The status as type, its zeros drawn as a lens ring. -->
  <p
    class="flex items-center text-[clamp(7rem,34vw,24rem)] lg:text-[min(21vw,22rem)] leading-[0.8] font-display font-heading tracking-head-2xl text-red lg:col-span-7"
    aria-hidden="true"
  >
    {#each digits as d, i (i)}
      {#if d === "0"}
        <svg
          viewBox="0 0 100 100"
          class="mx-[0.04em] h-[0.72em] w-[0.72em] shrink-0"
          fill="none"
          stroke="currentColor"
        >
          <circle cx="50" cy="50" r="44" stroke-width="12" />
          <circle cx="50" cy="50" r="22" stroke-width="5" />
        </svg>
      {:else}
        <span>{d}</span>
      {/if}
    {/each}
  </p>

  <div class="mt-8 lg:col-span-5 lg:mt-0 lg:pb-3">
    <p class="text-xs font-bold tracking-[0.14em] text-mute uppercase">
      {m.error__label({ status: page.status })}
    </p>
    <h1
      class="mt-3 text-[clamp(2.5rem,7vw,4.5rem)] leading-[0.92] font-display font-heading tracking-head-lg"
    >
      {m.error__title({ kind: notFound ? "not_found" : "other" })}
    </h1>
    {#if notFound}
      <p class="mt-4 max-w-[44ch] text-lg leading-[1.45] text-mute">
        {m.error__not_found_text()}
      </p>
      <p class="mt-3 font-bold break-all">{page.url.pathname}</p>
    {:else}
      <p class="mt-4 max-w-[44ch] text-lg leading-[1.45] text-mute">
        {page.error?.message ?? m.error__failed()}
        {m.error__retry()}
      </p>
    {/if}

    {#if notFound && guess}
      <a
        href={href("/body/[platform]/[model]", bodyParams(guess))}
        class="group mt-6 flex min-h-11 items-center justify-between gap-4 bg-red px-5 py-3 font-bold text-on-red transition-colors duration-150 hover:bg-ink hover:text-paper"
      >
        {m.error__guess({ model: guess.model })}
        <ArrowRight
          size={20}
          strokeWidth={2.5}
          class="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </a>
    {/if}

    <nav aria-label={m.error__ways()} class="mt-8">
      <ul class="border-t-2 border-ink">
        {#each ways as w (w.href)}
          <li>
            <a
              href={w.href}
              class="group flex min-h-14 items-center justify-between border-b border-ink/15 text-xl font-display font-heading tracking-head-sm transition-colors duration-150 hover:text-red"
            >
              {w.label()}
              <ArrowRight
                size={22}
                strokeWidth={2.5}
                class="shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </a>
          </li>
        {/each}
      </ul>
    </nav>
  </div>
</div>
