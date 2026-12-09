<script lang="ts">
import {
  baseLocale,
  deLocalizeHref,
  getLocale,
  locales,
  localizeHref,
  m,
} from "#lib/i18n/index.ts";
import { page } from "$app/state";

import { jsonLdTag } from "./jsonld.ts";
import { site } from "./site.ts";
import type { Seo } from "./types.ts";

let {
  title,
  description = m.seo__site_description(),
  image = site.image,
  noindex = false,
  canonical,
  type = "website",
  jsonLd,
}: Seo = $props();

const fullTitle = $derived(title ? `${title} – ${site.name}` : site.name);
const url = $derived(canonical ?? site.origin + page.url.pathname);
const abs = (path?: string) =>
  path && (path.startsWith("http") ? path : site.origin + path);
const img = $derived(abs(image));
const ld = $derived([jsonLd ?? []].flat());

// This page in every language, for search engines (hreflang) and og:locale.
const ogLocale: Record<string, string> = {
  en: "en_US",
  de: "de_DE",
  fr: "fr_FR",
  es: "es_ES",
  ja: "ja_JP",
  zh: "zh_CN",
};
const path = $derived(deLocalizeHref(page.url.pathname));
const alternates = $derived(
  locales.map((l) => ({
    locale: l,
    href: site.origin + localizeHref(path, { locale: l }),
  })),
);
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="description" content={description} />
  <meta name="theme-color" content={site.themeColor} />
  <meta
    name="robots"
    content={noindex ? "noindex, nofollow" : "index, follow"}
  />
  <link rel="canonical" href={url} />

  <meta property="og:site_name" content={site.name} />
  <meta property="og:locale" content={ogLocale[getLocale()] ?? site.locale} />
  {#each alternates as a (a.locale)}
    <link rel="alternate" hreflang={a.locale} href={a.href} />
  {/each}
  <link
    rel="alternate"
    hreflang="x-default"
    href={site.origin + localizeHref(path, { locale: baseLocale })}
  />
  <meta property="og:type" content={type} />
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={url} />
  {#if img}<meta property="og:image" content={img} />{/if}

  <meta name="twitter:card" content={img ? "summary_large_image" : "summary"} />
  {#if site.twitter}<meta name="twitter:site" content={site.twitter} />{/if}
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={description} />
  {#if img}<meta name="twitter:image" content={img} />{/if}

  <!-- eslint-disable-next-line svelte/no-at-html-tags -- serialised by jsonLdTag, "<" escaped -->
  {#each ld as o, i (i)}{@html jsonLdTag(o)}{/each}
</svelte:head>
