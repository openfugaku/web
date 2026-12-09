<script lang="ts">
import { siDiscord, siGithub } from "simple-icons";

import BrandIcon from "#lib/site/BrandIcon.svelte";
import EmulatorSlot from "#lib/site/EmulatorSlot.svelte";
import ExternalLink from "#lib/site/ExternalLink.svelte";
import { features } from "#lib/site/features.ts";
import { sections } from "#lib/site/nav.ts";
import ProgressBoard from "#lib/site/ProgressBoard.svelte";
import SiteNav from "#lib/site/SiteNav.svelte";
import WipBadge from "#lib/site/WipBadge.svelte";
import { resolve } from "$app/paths";

import { config } from "../config.ts";

// Class lists used more than once.
// Leaving the site: lighter grey with the brand logo, plus ExternalLink's red arrow.
const outLink =
  "flex min-h-11 items-center gap-[0.4em] text-sm font-medium text-mute hover:text-ink lg:min-h-9";
const label =
  "mb-2 text-xs font-bold tracking-[0.12em] text-paper/60 uppercase";
const cta =
  "inline-flex min-h-12 items-center justify-center border-2 border-paper px-4 font-bold transition-colors duration-150 lg:min-h-11";
</script>

<div class="mx-auto max-w-[100rem] px-5 sm:px-10 lg:px-14">
  <!-- The first screen: on wide screens header and stage fill exactly one viewport. -->
  <div
    class="flex flex-col gap-3.5 pt-4 pb-10 sm:gap-5 sm:pt-6 sm:pb-12 lg:min-h-dvh lg:gap-4 lg:pt-6 lg:pb-6"
  >
    <header class="flex flex-col">
      <!-- Red at rest. Hover: a thin ink stripe sweeps across diagonally, solid ink right behind it.
         The gradient is 3.2x the word's width; sliding it right to left plays both sweeps. It sits
         on an inline span because the block link's tight line-height would clip the descender. -->
      <a
        class="group border-b-8 border-ink pb-2 text-[min(calc((100vw-2.5rem)/5.5),7.25rem)] sm:text-[min(calc((100vw-5rem)/5.5),7.25rem)] leading-[0.88] font-extrabold tracking-[-0.06em] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-red lg:border-b-10 lg:pb-3 lg:text-[clamp(4.5rem,8vw,8rem)] lg:leading-[0.86]"
        href={resolve("/")}
      >
        <span
          class="bg-[linear-gradient(115deg,var(--color-ink)_0_42%,var(--color-red)_42%_47%,var(--color-ink)_47%_53%,var(--color-red)_53%)] [background-size:320%_100%] [background-position:100%_0] bg-clip-text text-transparent transition-[background-position] duration-450 ease-[cubic-bezier(0.65,0,0.25,1)] group-hover:[background-position:0_0] group-focus-visible:[background-position:0_0] motion-reduce:transition-none"
        >
          OpenFugaku
        </span>
      </a>

      <!-- Status, then the site's pages, then outbound links pushed to the end. On phones the
         pages wrap onto their own row; below 640px the outbound links keep only their logos. -->
      <nav
        class="flex flex-wrap items-center gap-x-5 text-[0.9375rem]"
        aria-label="Site"
      >
        <WipBadge />
        {#if sections.length > 0}
          <SiteNav
            items={sections}
            class="order-last basis-full sm:order-none sm:basis-auto"
          />
        {/if}
        <ul class="ml-auto flex gap-4">
          {#if config.discordUrl}
            <li>
              <ExternalLink class={outLink} href={config.discordUrl}>
                <BrandIcon icon={siDiscord} />
                <span class="max-sm:sr-only">Discord</span>
              </ExternalLink>
            </li>
          {/if}
          <li>
            <ExternalLink class={outLink} href={config.githubUrl}>
              <BrandIcon icon={siGithub} />
              <span class="max-sm:sr-only">GitHub</span>
            </ExternalLink>
          </li>
        </ul>
      </nav>
    </header>

    <main
      class="flex flex-col gap-3.5 sm:gap-5 lg:grid lg:min-h-0 lg:flex-1 lg:grid-cols-12 lg:gap-x-5"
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
            Open research, mods and firmware for X-series cameras.
          </h1>
          <p class="leading-[1.4] text-paper/75">
            Runs from the SD card, on top of the camera's own firmware. Nothing
            is flashed.
          </p>
        </div>

        <div>
          <h2 class={label}>What it adds</h2>
          <ol class="border-t border-paper/25">
            {#each features as f (f.name)}
              <li
                class="border-b border-paper/25 py-[0.55rem] text-[0.9375rem] leading-[1.4] lg:py-[0.4rem] lg:text-sm"
              >
                <p class="text-paper/80">
                  <strong class="text-paper">{f.name}.</strong>
                  {f.text}
                </p>
              </li>
            {/each}
          </ol>
        </div>

        <div>
          <h2 class={label}>Follow along</h2>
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
    </main>
  </div>

  <ProgressBoard />

  <footer
    class="mt-12 mb-5 flex sm:mb-7 lg:mt-16 lg:mb-6 gap-6 border-t-4 border-ink pt-2.5 text-[0.8125rem] leading-[1.4] text-mute lg:pt-3 lg:text-sm"
  >
    <span>
      Independent project, not affiliated with any camera manufacturer.
    </span>
  </footer>
</div>
