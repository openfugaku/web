<script lang="ts">
import { siDiscord, siGithub } from "simple-icons";

import { m } from "#lib/i18n/index.ts";
import BrandIcon from "#lib/site/BrandIcon.svelte";
import EmulatorSlot from "#lib/site/EmulatorSlot.svelte";
import ExternalLink from "#lib/site/ExternalLink.svelte";
import { features } from "#lib/site/features.ts";
import ProgressBoard from "#lib/site/ProgressBoard.svelte";

import { config } from "../config.ts";

// Class lists used more than once.
const label =
  "mb-2 text-xs font-bold tracking-[0.12em] text-paper/60 uppercase";
const cta =
  "inline-flex min-h-12 items-center justify-center border-2 border-paper px-4 font-bold transition-colors duration-150 lg:min-h-11";
</script>

<!-- The first screen: on wide screens the stage fills exactly the visible scroll area. -->
<div
  class="flex flex-col gap-3.5 pt-3.5 pb-10 sm:gap-5 sm:pt-5 sm:pb-12 lg:grid lg:min-h-[100cqh] lg:grid-cols-12 lg:gap-x-5 lg:pt-4 lg:pb-6"
>
  <EmulatorSlot class="lg:col-span-8" />

  <section
    class="flex flex-col gap-3.5 bg-ink p-5 text-paper sm:gap-5 sm:p-7 lg:col-span-4 lg:justify-between lg:gap-4 lg:px-7 lg:py-6"
    aria-labelledby="intro"
  >
    <div class="flex flex-col gap-2.5">
      <h1
        id="intro"
        class="text-[1.375rem] leading-[1.1] font-extrabold tracking-[-0.025em] text-balance sm:text-[1.75rem] lg:text-[1.875rem] lg:leading-[1.05] lg:tracking-[-0.03em]"
      >
        {m.home__title()}
      </h1>
      <p class="leading-[1.4] text-paper/75">
        {m.home__lede()}
      </p>
    </div>

    <div>
      <h2 class={label}>{m.home__adds()}</h2>
      <ol class="border-t border-paper/25">
        {#each features as f (f.id)}
          <li
            class="border-b border-paper/25 py-[0.55rem] text-[0.9375rem] leading-[1.4] lg:py-[0.4rem] lg:text-sm"
          >
            <p class="text-paper/80">
              <strong class="text-paper">
                {m.home__feature_name({ name: f.name() })}
              </strong>
              {f.text()}
            </p>
          </li>
        {/each}
      </ol>
    </div>

    <div>
      <h2 class={label}>{m.home__follow()}</h2>
      <!-- Equal side-by-side buttons; one button alone takes half the width. -->
      <div class="grid grid-cols-2 gap-2">
        <ExternalLink
          class={[cta, "bg-paper text-ink hover:bg-ink hover:text-paper"]}
          href={config.githubUrl}
        >
          <BrandIcon icon={siGithub} class="mr-[0.5em]" />GitHub
        </ExternalLink>
        {#if config.discordUrl}
          <ExternalLink
            class={[cta, "text-paper hover:bg-paper hover:text-ink"]}
            href={config.discordUrl}
          >
            <BrandIcon icon={siDiscord} class="mr-[0.5em]" />Discord
          </ExternalLink>
        {/if}
      </div>
    </div>
  </section>
</div>

<ProgressBoard />
