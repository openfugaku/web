<script lang="ts">
import "../app.css";

import { siDiscord, siGithub } from "simple-icons";

import { href, m } from "#lib/i18n/index.ts";
import { Seo } from "#lib/seo/index.ts";
import BrandIcon from "#lib/site/BrandIcon.svelte";
import ExternalLink from "#lib/site/ExternalLink.svelte";
import LocaleMenu from "#lib/site/LocaleMenu.svelte";
import { sections } from "#lib/site/nav.ts";
import SiteNav from "#lib/site/SiteNav.svelte";
import ThemeMenu from "#lib/site/ThemeMenu.svelte";
import TypeMenu from "#lib/site/TypeMenu.svelte";
import WipBadge from "#lib/site/WipBadge.svelte";
import { watchTheme } from "#lib/theme/index.svelte.ts";
import { watchType } from "#lib/theme/type.svelte.ts";
import { page } from "$app/state";

import { config } from "../config.ts";

let { children } = $props();

watchTheme();
watchType();

// Leaving the site: lighter grey with the brand logo, plus ExternalLink's red arrow.
const outLink =
  "flex min-h-11 items-center gap-[0.4em] text-sm font-medium text-mute hover:text-ink lg:min-h-9";
const shell = "mx-auto w-full max-w-[100rem] px-5 sm:px-10 lg:px-14";
</script>

<!-- The only place SEO tags are rendered: pages just return `seo` from their load. -->
<!-- Error pages carry no page data: give them a title and keep them out of search. -->
<Seo
  {...page.error
    ? {
        title: m.error__seo_title({
          kind: page.status === 404 ? "not_found" : "other",
        }),
        noindex: true,
      }
    : page.data.seo}
/>

{#snippet outbound(cls: string)}
  <ul class={["flex gap-3 sm:gap-4", cls]}>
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
{/snippet}

<!-- App shell: header and footer stay put; only the part between their black rules scrolls. The
     scroller spans the full width so its scrollbar sits at the window edge. -->
<div class="flex h-dvh flex-col">
  <div class={[shell, "shrink-0"]}>
    <header class="relative z-20 pt-4 sm:pt-6">
      <!-- Wordmark with the status raised beside it like a superscript; on wide screens the
           outbound links sit in the top-right corner. The word is ~5.5x its font size wide; sized
           to about 85% of the room so the status has space. -->
      <div class="flex items-start gap-2 sm:gap-3">
        <!-- The wordmark is red at rest. Hover: a thin ink stripe sweeps across diagonally, solid ink right behind it.
           The gradient is 3.2x the word's width; sliding it right to left plays both sweeps. It sits
           on an inline span because the block link's tight line-height would clip the descender. -->
        <a
          class="group text-[min(calc((100vw-2.5rem-5.5rem)/6.5),6rem)] font-logo leading-[0.88] font-extrabold tracking-[-0.06em] sm:text-[min(calc((100vw-5rem-11rem)/6.5),6rem)] lg:text-[clamp(3.75rem,6.5vw,4.25rem)] lg:leading-[0.86]"
          href={href("/")}
        >
          <span
            class="bg-[linear-gradient(115deg,var(--color-ink)_0_42%,var(--color-red)_42%_47%,var(--color-ink)_47%_53%,var(--color-red)_53%)] [background-size:320%_100%] [background-position:100%_0] bg-clip-text text-transparent transition-[background-position] duration-450 ease-[cubic-bezier(0.65,0,0.25,1)] group-hover:[background-position:0_0] group-focus-visible:[background-position:0_0] motion-reduce:transition-none"
          >
            OpenFugaku
          </span>
        </a>
        <WipBadge class="mt-[0.15rem] shrink-0 lg:mt-1.5" />
        {@render outbound("ml-auto hidden shrink-0 lg:flex")}
      </div>

      <!-- The site's pages, directly above the rule, with theme and language on the right. Below lg
           the outbound links join them (logos only on phones); wrap-reverse keeps the pages on the
           bottom row if they don't fit. -->
      <nav
        class="mt-1 flex flex-wrap-reverse items-center gap-x-3 sm:gap-x-5 border-b-8 border-ink pb-1 text-[0.9375rem] lg:mt-2 lg:border-b-10 lg:pb-1.5"
        aria-label={m.nav__label()}
      >
        {#if sections.length > 0}
          <SiteNav items={sections} />
        {/if}
        <div class="ml-auto flex gap-3 sm:gap-4">
          <ul class="flex gap-3 sm:gap-4">
            <li><TypeMenu /></li>
            <li><ThemeMenu /></li>
            <li><LocaleMenu /></li>
          </ul>
          {@render outbound("lg:hidden")}
        </div>
      </nav>
    </header>
  </div>

  <main class="relative min-h-0 flex-1 overflow-y-auto [container-type:size]">
    <div class={shell}>
      {@render children()}
      <div class="h-12 lg:h-16"></div>
    </div>
  </main>

  <div class={[shell, "shrink-0"]}>
    <footer
      class="flex gap-6 border-t-8 border-ink pt-2.5 pb-4 text-[0.8125rem] leading-[1.4] text-mute sm:pb-5 lg:border-t-10 lg:pt-3 lg:text-sm"
    >
      <span>
        {m.layout__footer()}
      </span>
    </footer>
  </div>
</div>
