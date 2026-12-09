<script lang="ts">
import ChevronDown from "@lucide/svelte/icons/chevron-down";
import { onMount } from "svelte";

import { archiveName, type Release } from "#lib/data/releases.data.ts";
import { formatCalendarDate, getLocale, m } from "#lib/i18n/index.ts";

import { config } from "../../config.ts";
import ExternalLink from "./ExternalLink.svelte";

/**
 * The camera page's sidebar: pick a build, then put it on the SD card from the browser (the
 * default tab) or download the .zip (the other tab). The card goes through the File System
 * Access API: pick the card's folder, check it is a camera card, write. MOCK: the downloads
 * do not exist yet and writing is disabled.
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
  // Without folder access the .zip is the only way, so open on it.
  if (!supported) method = "zip";
});

const methods = ["sd", "zip"] as const;
let method = $state<(typeof methods)[number]>("sd");

// Tabs pattern: arrow keys, Home and End move between the two and focus the new tab.
function onTabKey(e: KeyboardEvent) {
  const next =
    e.key === "ArrowRight" || e.key === "ArrowLeft"
      ? method === "sd"
        ? "zip"
        : "sd"
      : e.key === "Home"
        ? "sd"
        : e.key === "End"
          ? "zip"
          : undefined;
  if (!next) return;
  e.preventDefault();
  method = next;
  document.getElementById(`tab-${next}`)?.focus();
}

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
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center bg-ink px-4 font-bold text-paper transition-colors duration-150 hover:bg-red hover:text-on-red disabled:cursor-not-allowed disabled:bg-ink/25";
const outline =
  "inline-flex min-h-11 w-full cursor-pointer items-center justify-center border-2 border-ink px-4 font-bold transition-colors duration-150 hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-ink/25 disabled:text-ink/40 disabled:hover:bg-transparent";
</script>

<div class="border-2 border-ink">
  <h2 class="slab px-5 py-3 text-lg leading-tight font-display font-heading">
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

    <!-- Two ways to install: the SD card from here (first, the default) or the .zip by hand. -->
    <div
      role="tablist"
      aria-label={m.panel__method()}
      class="grid grid-cols-2 border-t-2 border-ink"
    >
      {#each methods as id, i (id)}
        <button
          type="button"
          role="tab"
          id="tab-{id}"
          aria-controls="method-{id}"
          aria-selected={method === id}
          tabindex={method === id ? 0 : -1}
          class={[
            "min-h-12 cursor-pointer border-b-2 px-3 text-sm font-bold transition-colors duration-150",
            i === 0 && "border-r-2 border-r-ink",
            method === id
              ? "border-b-transparent bg-paper text-ink shadow-[inset_0_4px_0_var(--color-red)]"
              : "border-b-ink bg-ink/5 text-mute hover:text-ink",
          ]}
          onclick={() => (method = id)}
          onkeydown={onTabKey}
        >
          {id === "sd" ? m.panel__tab_sd() : m.panel__tab_zip()}
        </button>
      {/each}
    </div>

    <div
      role="tabpanel"
      id="method-sd"
      aria-labelledby="tab-sd"
      hidden={method !== "sd"}
      class="p-5"
    >
      {#if supported === false}
        <p class="text-sm leading-normal text-mute">
          {m.panel__sd_unsupported()}
        </p>
        <button
          type="button"
          class={[outline, "mt-3"]}
          onclick={() => (method = "zip")}
        >
          {m.panel__use_zip()}
        </button>
      {:else}
        <ol class="flex flex-col gap-5">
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
    </div>

    <div
      role="tabpanel"
      id="method-zip"
      aria-labelledby="tab-zip"
      hidden={method !== "zip"}
      class="p-5"
    >
      <p class="text-sm leading-normal">{m.panel__zip_text()}</p>
      <p class="mt-1 text-xs break-all text-mute tabular-nums">
        {m.panel__zip_file({ file: file ?? "", size: build.sizeKb })}
      </p>
      <ExternalLink
        href={downloadUrl ?? ""}
        class={["group", solid, "mt-3"]}
        arrowClass="group-hover:text-on-red"
      >
        {m.panel__download()}
      </ExternalLink>
    </div>

    <p
      class="border-t border-ink/15 px-5 py-3 text-xs leading-normal text-mute"
    >
      {m.panel__warning()}
    </p>
  {/if}
</div>
