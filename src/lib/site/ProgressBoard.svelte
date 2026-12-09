<script lang="ts">
import Check from "@lucide/svelte/icons/check";

import { formatCalendarDate, getLocale, m } from "#lib/i18n/index.ts";

import { type Stage, stageProgress, stages, updated } from "./progress.ts";

/**
 * "How far along we are": the stages as one track (a rail on phones, a line on wide screens).
 * Done stages are solid ink, the current one fills red up to its milestones with a pulsing
 * marker at the tip, the next is hatched, later ones are grey. Below, the current stage's
 * milestones with a big percentage.
 */
const nowIndex = stages.findIndex((s) => s.state === "now");
const now: Stage | undefined = stages[nowIndex];
const doneCount = now?.milestones?.filter((ms) => ms.done).length ?? 0;
const pad = (n: number) => String(n).padStart(2, "0");
const updatedText = formatCalendarDate(updated, getLocale());
</script>

<section aria-labelledby="progress" class="border-t-4 border-ink pt-6 lg:pt-8">
  <div
    class="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-10"
  >
    <h2
      id="progress"
      class="text-[clamp(1.75rem,5vw,3rem)] leading-none font-display font-heading tracking-head-md"
    >
      {m.progress__title()}
    </h2>
    <p class="text-sm text-mute sm:text-right">
      {#if now}
        <span class="block font-bold text-ink">
          {m.progress__stage_of({
            current: nowIndex + 1,
            total: stages.length,
          })}
        </span>
      {/if}
      <time datetime={updated}>
        {m.progress__updated({ date: updatedText })}
      </time>
    </p>
  </div>

  <ol class="grid gap-8 lg:grid-cols-5 lg:gap-5">
    {#each stages as stage, i (stage.id)}
      {@const pct = stageProgress(stage)}
      <li class="relative pl-7 lg:pt-9 lg:pl-0">
        <!-- The track: vertical on phones, horizontal from lg. -->
        <span
          class={[
            "absolute top-0 left-0 h-full w-2 lg:h-2.5 lg:w-full",
            stage.state === "done" && "bg-ink",
            stage.state === "now" &&
              "bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_1.5px,transparent_1.5px_7px)]",
            stage.state === "next" &&
              "bg-[repeating-linear-gradient(135deg,var(--color-ink)_0_1.5px,transparent_1.5px_7px)]",
            stage.state === "later" && "bg-field",
          ]}
          aria-hidden="true"
        >
          {#if stage.state === "now"}
            <span
              class="absolute inset-x-0 top-0 h-(--p) bg-red lg:inset-y-0 lg:right-auto lg:h-full lg:w-(--p)"
              style:--p="{pct}%"
            ></span>
            <!-- Marker at the tip of the fill. -->
            <span
              class="absolute top-(--p) left-1/2 size-4 -translate-1/2 lg:top-1/2 lg:left-(--p)"
              style:--p="{pct}%"
            >
              <span
                class="absolute inset-0 border-2 border-paper bg-red"
              ></span>
              <span
                class="absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 text-xs font-bold tracking-[0.12em] whitespace-nowrap text-red uppercase lg:block"
              >
                {m.progress__here()}
              </span>
            </span>
          {/if}
        </span>

        <div class="flex items-baseline gap-3">
          <span
            class={[
              "text-sm font-bold tabular-nums",
              stage.state === "now" ? "text-red" : "text-mute",
            ]}
          >
            {pad(i + 1)}
          </span>
          <h3
            class={[
              "text-xl font-display font-heading tracking-head-sm lg:text-2xl",
              stage.state === "later" && "text-mute",
            ]}
          >
            {stage.name()}
          </h3>
        </div>
        <p
          class={[
            "mt-1 inline-flex items-center gap-1 text-xs font-bold tracking-[0.08em] uppercase",
            stage.state === "now" ? "text-red" : "text-mute",
          ]}
        >
          {#if stage.state === "done"}<Check
              size="1.1em"
              strokeWidth={3}
              aria-hidden="true"
            />{/if}
          {stage.state === "now"
            ? m.progress__percent_done({ percent: pct })
            : m.progress__status({ state: stage.state })}
        </p>
        <p class="mt-2 text-[0.9375rem] leading-[1.45] text-mute">
          {stage.text()}
        </p>
      </li>
    {/each}
  </ol>

  {#if now?.milestones}
    <div
      class="slab mt-10 grid gap-6 p-6 sm:p-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10"
    >
      <div>
        <h3
          class="text-3xl font-display font-heading tracking-head-md lg:text-4xl"
        >
          {now.name()}
        </h3>
        <!-- One block per milestone: the meter is the milestone list at a glance. -->
        <div class="mt-5 flex gap-1.5" aria-hidden="true">
          {#each now.milestones as ms (ms.id)}
            <span
              class={[
                "h-4 flex-1",
                ms.done ? "bg-red" : "border-2 border-paper/30",
              ]}
            ></span>
          {/each}
        </div>
        <p class="mt-3 text-paper/75">
          {m.progress__milestones_done({
            done: doneCount,
            total: now.milestones.length,
          })}
        </p>
      </div>
      <ul class="self-end border-t border-paper/25">
        {#each now.milestones as ms (ms.id)}
          <li
            class="flex items-start gap-3 border-b border-paper/25 py-3 leading-[1.4]"
          >
            <span
              class={[
                "mt-[0.1em] flex size-5 shrink-0 items-center justify-center border-2",
                ms.done ? "border-paper bg-paper text-ink" : "border-paper/40",
              ]}
            >
              {#if ms.done}<Check
                  size="0.85rem"
                  strokeWidth={3.5}
                  aria-hidden="true"
                />{/if}
            </span>
            <span class={ms.done ? "text-paper" : "text-paper/60"}>
              <span class="sr-only">
                {m.progress__sr_milestone({ done: ms.done ? "yes" : "no" })}
              </span>
              {ms.text()}
            </span>
          </li>
        {/each}
      </ul>
    </div>
  {/if}
</section>
