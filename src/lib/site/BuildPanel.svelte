<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import { onMount } from "svelte";

import { archiveName, type Release } from "#lib/data/releases.data.ts";
import { formatCalendarDate, getLocale, m } from "#lib/i18n/index.ts";

import { config } from "../../config.ts";

/**
 * The camera page's sidebar: pick a build, download it, or put it on the SD card from the
 * browser through the File System Access API (pick the card's folder, check it is a camera
 * card, write). MOCK: the downloads do not exist yet and writing is disabled.
 */
let {
  model,
  body,
  builds,
}: { model: string; body: string; builds: readonly Release[] } = $props();

let version = $derived(builds[0]?.version);
const build = $derived(builds.find((b) => b.version === version));
const file = $derived(build ? archiveName(body, build) : undefined);

// MOCK: where release archives will be published.
const downloadUrl = $derived(
  build && file
    ? `${config.githubUrl}/openfugaku/releases/download/v${build.version}/${file}`
    : undefined,
);

const date = (iso: string) => formatCalendarDate(iso, getLocale());

type Card = { name: string; hasDcim: boolean; hasOurs: boolean };

// Folder access exists only in some browsers, and only in the browser: decided after mount.
let supported = $state<boolean>();
onMount(() => {
  supported = typeof window.showDirectoryPicker === "function";
});

let card = $state<Card>();
let problem = $state<string>();
let busy = $state(false);

async function chooseCard() {
  problem = undefined;
  busy = true;
  try {
    const dir = await window.showDirectoryPicker?.({
      id: "openfugaku-sd",
      mode: "readwrite",
    });
    if (!dir) return;
    let hasDcim = false;
    let hasOurs = false;
    for await (const entry of dir.values()) {
      if (entry.kind === "directory" && entry.name === "DCIM") hasDcim = true;
      if (entry.name === "OPENFGKU") hasOurs = true;
    }
    card = { name: dir.name, hasDcim, hasOurs };
  } catch (e) {
    // Closing the picker is not an error.
    if (!(e instanceof DOMException && e.name === "AbortError")) {
      problem = m.panel__card_error();
    }
  } finally {
    busy = false;
  }
}

const label = "text-xs font-bold tracking-[0.08em] text-mute uppercase";
const num =
  "flex size-6 shrink-0 items-center justify-center bg-ink text-xs font-bold text-paper tabular-nums";
const solid =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center bg-ink px-4 font-bold text-paper transition-colors duration-150 hover:bg-red disabled:cursor-not-allowed disabled:bg-ink/25";
const outline =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center border-2 border-ink px-4 font-bold transition-colors duration-150 hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-ink/25 disabled:text-ink/40 disabled:hover:bg-transparent";
</script>

<div class="border-2 border-ink">
  <h2 class="bg-ink px-5 py-3 text-lg leading-tight font-extrabold text-paper">
    {m.panel__title({ model })}
  </h2>

  {#if builds.length === 0 || !build}
    <p class="p-5 text-sm leading-normal text-mute">
      {m.panel__none({ model })}
    </p>
  {:else}
    <div class="p-5">
      <label for="build" class={label}>{m.panel__build()}</label>
      <div class="relative mt-2">
        <select
          id="build"
          bind:value={version}
          class="min-h-11 w-full cursor-pointer appearance-none border-2 border-ink bg-paper pr-10 pl-3 font-bold tabular-nums"
        >
          {#each builds as b, i (b.version)}
            <option value={b.version}>
              {i === 0 ? m.panel__latest({ version: b.version }) : b.version}
            </option>
          {/each}
        </select>
        <ChevronDown
          class="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
          size={18}
          strokeWidth={2.5}
          aria-hidden="true"
        />
      </div>
      <p class="mt-3 text-sm leading-normal">{build.notes}</p>
      <p class="mt-1 text-sm text-mute tabular-nums">
        {m.panel__dev_build({ date: date(build.date) })}
      </p>
    </div>

    <section class="border-t-2 border-ink p-5" aria-labelledby="sd-title">
      <h3 id="sd-title" class="font-extrabold">{m.panel__sd_title()}</h3>
      {#if supported === false}
        <p class="mt-2 text-sm leading-normal text-mute">
          {m.panel__sd_unsupported()}
        </p>
      {:else}
        <ol class="mt-4 flex flex-col gap-5">
          <li class="flex gap-3">
            <span class={num}>1</span>
            <div class="min-w-0 flex-1">
              <p class="text-sm leading-normal">
                {m.panel__sd_insert({ model })}
              </p>
              <button
                type="button"
                class={[solid, "mt-3"]}
                disabled={supported === undefined || busy}
                onclick={chooseCard}
              >
                {card ? m.panel__choose_again() : m.panel__choose()}
              </button>
              <div aria-live="polite">
                {#if card}
                  <p class="mt-3 text-sm font-bold break-words">
                    {m.panel__card({ name: card.name })}
                  </p>
                  <p class="mt-1 text-sm leading-normal text-mute">
                    {#if !card.hasDcim}
                      {m.panel__card_no_dcim()}
                    {:else if card.hasOurs}
                      {m.panel__card_updates()}
                    {:else}
                      {m.panel__card_ok()}
                    {/if}
                  </p>
                {/if}
                {#if problem}
                  <p class="mt-3 text-sm font-bold text-red">{problem}</p>
                {/if}
              </div>
            </div>
          </li>
          <li class="flex gap-3">
            <span class={num}>2</span>
            <div class="min-w-0 flex-1">
              <p class="text-sm leading-normal">
                {m.panel__sd_write({ version: build.version })}
              </p>
              <button type="button" class={[outline, "mt-3"]} disabled>
                {m.panel__write()}
              </button>
              <p class="mt-2 text-xs leading-normal text-mute">
                {m.panel__write_later()}
              </p>
            </div>
          </li>
        </ol>
      {/if}
    </section>

    <!-- The alternative: unpack the archive onto the card by hand. -->
    <section class="border-t border-ink/15 p-5" aria-labelledby="zip-title">
      <h3 id="zip-title" class="text-sm font-extrabold">
        {m.panel__zip_title()}
      </h3>
      <p class="mt-1 text-sm leading-normal text-mute">
        {m.panel__zip_text()}
      </p>
      <p class="mt-1 text-xs break-all text-mute tabular-nums">
        {m.panel__zip_file({ file: file ?? "", size: build.sizeKb })}
      </p>
      <a href={downloadUrl} class={[outline, "mt-3"]}>{m.panel__download()}</a>
    </section>

    <p
      class="border-t border-ink/15 px-5 py-3 text-xs leading-normal text-mute"
    >
      {m.panel__warning()}
    </p>
  {/if}
</div>
