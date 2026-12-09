---
name: i18n
description: >-
  Add or change copy on the OpenFugaku website: a new message key, a reworded
  string, a link, or a new page's text, across en, de, fr, es, ja and zh. Use
  whenever UI text is added or edited in a Svelte component, route or data file.
  ICU grammar lives in icu-messageformat-1; catalog cleanup in
  clean-up-translations.
---

# Add or change copy

Catalogs: `messages/{locale}.json` for `en` (base), `de`, `fr`, `es`, `ja`, `zh`
(see `project.inlang/settings.json`). Keys are `area__name`. Paraglide JS
compiles them to `.generated/i18n`; UI code reaches them only through
`#lib/i18n/index.ts` (`m`, `href`, `path`, `navigate`, `getLocale`,
`localizeHref`, `languageLabel`, `formatCalendarDate`).

## Procedure

1. Add the key to `en.json` and to every other locale in the same change. Reuse
   an existing area (`nav`, `home`, `cameras`, `panel`, `error`, …).
2. Call `m.key()` while rendering (in `$derived` or the template), never at
   module top level in a component, so it follows the active locale. Data files
   (`src/lib/site/features.ts`, `progress.ts`, `src/lib/data/cameras.data.ts`)
   hold message functions or stable ids, not strings.
3. Use `href()` for every internal link. ESLint forbids raw `resolve`/`goto`.
4. Run `bun run i18n:check` (must report no findings; every `select` needs a
   non-empty `other`) and `bun run verify`.
5. Write the new locales' text yourself; no machine-translation tooling exists
   here. Keep OpenFugaku, OPENFGKU, DCIM, X-Processor names and camera model
   names untranslated.

## Notes

- Language names come from `languageLabel()`, not messages.
- Non-base locales are prefixed (`/de/cameras`) and every language is
  prerendered. `LocaleMenu.svelte` links every language so the prerenderer finds
  them, and `Seo.svelte` emits hreflang alternates.
- Run `bun run sync` after editing catalogs to recompile.
- Message grammar (plural, select, `#`, per-locale categories) is in the
  `icu-messageformat-1` skill.
