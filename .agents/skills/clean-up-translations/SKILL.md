---
name: clean-up-translations
description: >-
  Clean, deduplicate, and overhaul the Paraglide/ICU message catalogs of the
  OpenFugaku website. Use when removing unused translation keys, collapsing
  duplicate strings, converting noun-interpolation into ICU select/plural,
  fixing locale parity, or reviewing messages/*.json after UI copy changes.
---

# Clean up translations

Overhaul existing message catalogs. Do not use this skill to add a locale or to
add new copy (that is the `i18n` skill).

## Layout

| Path                                        | Role                                                               |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `project.inlang/settings.json`              | `baseLocale`, `locales`, ICU-1 + m-function-matcher plugins        |
| `messages/{locale}.json`                    | One file per locale (`en` base, `de`, `fr`, `es`, `ja`, `zh`)      |
| `src/lib/i18n/index.ts`                     | The only UI entry: `m`, `href`, `path`, `navigate`, `getLocale`, … |
| `vite/paraglide.ts`, `vite/compile-i18n.ts` | Compile the catalogs to `.generated/i18n`                          |

`en` is the base. Edit every registered locale file in the same change. Keys are
`area__name`; areas are `layout`, `nav`, `seo`, `emulator`, `home`, `feature`,
`progress`, `stage`, `milestone`, `how`, `cameras`, `step`, `body`, `panel`,
`error`.

## Checklist

1. **Unused keys.** Run:

   ```bash
   bun run i18n:check -- --unused-messages
   ```

   `@inlang/cli` is a dev dependency; run it with `bun run i18n:check`, never
   `npx`. If the report withholds the unused list, grep each `en` key under
   `src/` instead (a script that reads every key and searches the `src/` text
   finds them in seconds). Treat `m.key` and `m.key()` as uses; keys reached
   through data files (`features.ts`, `progress.ts`, `cameras.data.ts` hold
   message functions or ids) count as used. Do not delete a key that is only
   unused because a call site was missed.

2. **Parity.** Every `messages/*.json` must share the same key set as `en`.
   After edits:

   ```bash
   bun run i18n:check
   ```

   It must report no findings. Fix missing keys, empty values, empty `other {}`
   variants, and placeholder / plural mismatches.

3. **Duplicates.** Merge keys whose base-locale text is the same string and the
   **same UI job**. Retarget call sites to the survivor. Leave close but
   distinct copy alone. Do **not** merge shared English words that span
   different jobs (for example `Firmware` as a table label vs the
   `Firmware {version}` card line).

4. **ICU over pasted nouns.** Do not interpolate a translated noun into a
   sentence. For a closed set of subjects, use one ICU `select` with a stable id
   and a full phrase per branch (`step__label`, `progress__status`,
   `error__title`). Prefer `plural` (with `=0` when zero has special copy) over
   paired singular/plural keys (`cameras__showing`,
   `progress__milestones_done`). Keep existing `select` / `plural` shapes intact
   when only wording changes.

   ```bash
   rg 'm\.[a-zA-Z0-9_]+\(\{[^}]*m\.' src
   ```

   Review each hit: an open-text argument such as `nav__submenu({ label })` is
   fine; a translated noun inside a sentence is not. Shapes:
   `icu-messageformat-1` skill (**Labels vs sentences**).

5. **Prefix taxonomy.** Keys live under one of the areas above. Move strays to
   the area that renders them; do not invent a catch-all prefix.

6. **Language names.** Do not hand-maintain language names in `messages/*.json`;
   `languageLabel()` from `#lib/i18n/index.ts` (`Intl.DisplayNames`) provides
   them.

7. **Proper nouns.** Leave OpenFugaku, OPENFGKU, DCIM, X-Processor names and
   camera model names as in the base locale.

8. **Regenerate and verify.** After message edits:

   ```bash
   bun run sync
   bun run i18n:check
   bun run verify
   ```

   `sync` compiles the catalogs and syncs SvelteKit; `verify` runs the format
   check, lint, `check`, `i18n:check` and the build.

## Call-site rules

- UI code imports `m`, `href`, `path`, `navigate`, `getLocale`, `localizeHref`,
  `languageLabel` and `formatCalendarDate` from `#lib/i18n/index.ts`.
- Only that file and `src/hooks.ts` / `src/hooks.server.ts` import `#i18n`,
  `#i18n/runtime` or `#i18n/server`.
- Pass stable ICU branch ids (strings like `"reads_firmware"`), not translated
  labels, into `select` parameters.
- Data files hold message functions or stable ids, never strings.
- Internal links use `href()`; ESLint forbids raw `resolve` / `goto`.
