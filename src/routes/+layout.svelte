<script lang="ts">
import "../app.css";

import { Seo } from "#lib/seo/index.ts";
import { page } from "$app/state";

let { children } = $props();
</script>

<!-- The only place SEO tags are rendered: pages just return `seo` from their load. -->
<Seo {...page.data.seo} />

{@render children()}
