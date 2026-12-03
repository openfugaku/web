<script lang="ts">
import { page } from "$app/state";

import { jsonLdTag } from "./jsonld.ts";
import { site } from "./site.ts";
import type { Seo } from "./types.ts";

let {
  title,
  description = site.description,
  image = site.image,
  noindex = false,
  canonical,
  type = "website",
  jsonLd,
}: Seo = $props();

const fullTitle = $derived(title ? `${title} · ${site.name}` : site.name);
const url = $derived(canonical ?? site.origin + page.url.pathname);
const abs = (path?: string) =>
  path && (path.startsWith("http") ? path : site.origin + path);
const img = $derived(abs(image));
const ld = $derived([jsonLd ?? []].flat());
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
  <meta property="og:locale" content={site.locale} />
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
