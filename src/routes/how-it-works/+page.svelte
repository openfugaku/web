<script lang="ts">
import { m } from "#lib/i18n/index.ts";
import PageIntro from "#lib/site/PageIntro.svelte";

// The order matters here, so the steps keep their numbers. Texts are messages.
const steps = [
  { id: "copy", title: m.how__copy_title, text: m.how__copy_text },
  { id: "boot", title: m.how__boot_title, text: m.how__boot_text },
  { id: "remove", title: m.how__remove_title, text: m.how__remove_text },
];

const notes = [
  { id: "fitted", title: m.how__fitted_title, text: m.how__fitted_text },
  { id: "emulator", title: m.how__emulator_title, text: m.how__emulator_text },
  { id: "settings", title: m.how__settings_title, text: m.how__settings_text },
];
</script>

<PageIntro title={m.how__title()}>{m.how__lede()}</PageIntro>

<ol class="grid gap-px bg-ink lg:grid-cols-3">
  {#each steps as step, i (step.id)}
    <li class="bg-paper p-6 pt-5 lg:p-8 lg:pt-6">
      <span
        class="text-5xl font-display font-heading text-red tabular-nums lg:text-6xl"
      >
        {i + 1}
      </span>
      <h2 class="mt-4 text-2xl font-display font-heading tracking-head-sm">
        {step.title()}
      </h2>
      <p class="mt-2 max-w-[45ch] leading-[1.5] text-mute">{step.text()}</p>
    </li>
  {/each}
</ol>

<div
  class="mt-14 grid gap-10 border-t-4 border-ink pt-8 lg:mt-20 lg:grid-cols-3 lg:gap-8"
>
  {#each notes as note (note.id)}
    <section>
      <h2 class="text-xl font-display font-heading tracking-head-sm">
        {note.title()}
      </h2>
      <p class="mt-2 max-w-[50ch] leading-[1.5] text-mute">{note.text()}</p>
    </section>
  {/each}
</div>
