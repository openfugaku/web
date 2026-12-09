---
name: icu-messageformat-1
description: >-
  Write and review ICU MessageFormat 1 strings in messages/*.json for this
  repo's @inlang/plugin-icu1 parser and Paraglide runtime. Use when adding or
  editing catalog copy, placeholders, plural, select, selectordinal, offset,
  exact =n matches, the # octothorpe, number/date/time styles, or brace
  escaping. Use even when the user only says message, translation, ICU, plural,
  or wording and the change belongs in messages/{locale}.json. Covers the full
  ICU-1 grammar and which forms this stack actually formats.
---

# ICU MessageFormat 1

Messages in `messages/{locale}.json` are ICU MessageFormat 1 strings (the
classic `{name, type, style}` pattern). `@inlang/plugin-icu1` (this repo pins
1.3.8) parses them with `@messageformat/parser` in non-strict `DOUBLE_OPTIONAL`
mode. Paraglide formats the result with `Intl`.

MessageFormat 2 (`{$count :plural}`) is a different language. FormatJS
`<tag>…</tag>` markup is not ICU. The plugin stores tags as plain text.

Read [references/syntax.md](references/syntax.md) for the full grammar. Read
[references/runtime.md](references/runtime.md) before using a style, skeleton,
`choice`, `spellout`, `ordinal`, or `duration`. Read
[references/locales.md](references/locales.md) before writing a plural for `en`,
`de`, `fr`, `es`, `ja`, or `zh`.

## Write a message

1. Put the whole sentence in one string. Translators reorder placeholders;
   concatenated fragments cannot.
2. Prefer one complex argument as the outermost structure, with a full sentence
   in every branch. Nest `select` outside `plural`. One plural is enough.
3. Choose the shape with **Labels vs sentences** below. Pass stable branch ids
   from code (`done`, `reads_firmware`). The id is not a translated word. Never
   nest one translated message into another's noun argument.
4. Name arguments with letters, digits, and `_`. Hyphens, dots, and other
   Unicode Pattern_Syntax characters are illegal (`{user-name}` does not parse).
   Names become Paraglide parameters, so match the call site.
5. Every `plural`, `select`, and `selectordinal` has an `other` branch.
6. Inside `plural` and `selectordinal`, show the number with `#`. `#` is the
   locale-formatted value minus `offset`. A plain `{count}` in that branch does
   not subtract the offset.
7. Add `=0` (and other exact integers) only when that number needs its own
   sentence. Exact matches win over category keywords and compare the original
   number, not the offset value. French treats `0` as `one`, so a special zero
   sentence needs `=0` or French will show the `one` copy.
8. Edit every locale in `project.inlang/settings.json` in the same change. Keep
   the same selectors. A target locale may add a CLDR category the base locale
   does not use (`many` in French). `other` is the fallback for any category you
   omit, so add `many` only when the wording changes.
9. After message edits, run `bun run sync`, then `bun run i18n:check`, then
   `bun run verify`. See the `i18n` skill for the full copy procedure.

Catalog overhauls (unused keys, duplicate strings, locale parity, prefix
taxonomy) stay on the `clean-up-translations` skill. Adding or changing copy
stays on the `i18n` skill. Language names come from `languageLabel()`
(`Intl.DisplayNames`), not from these files.

## Labels vs sentences

| Case                                                         | Do this                                                                                            | Do not                                    |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Bare label (nav item, heading, button)                       | One plain key (`m.nav__cameras()`), used alone                                                     | Nest into another message's noun argument |
| Text varies by a closed set (step, status, error kind)       | One `{id, select, ...}` with a **full phrase per branch**; code passes a stable id (`step__label`) | `m.foo({ x: m.nav__cameras() })`          |
| Count-dependent sentence                                     | One `plural` with `#` (`cameras__showing`, `progress__milestones_done`)                            | Paired singular/plural keys               |
| Open content (camera model, version, file name, a nav label) | Bare `{model}` / `{version}` / `{label}`                                                           | Invent a select for open text             |

Branch ids are stable strings from code or data (`builds`, `done`, `not_found`),
never translated words. Every select needs a non-empty `other`; an empty
`other {}` is an `i18n:check` finding.

```ts
// bad: translated noun pasted into another message; word order breaks per locale
m.nav__submenu({ label: m.nav__cameras().toLowerCase() });

// good: closed set, ids from data; each branch owns its whole phrase
m.step__label({ step: "reads_firmware" });
m.progress__status({ state: "done" });
m.error__title({ kind: "not_found" });

// good: open text passes through as one argument
m.nav__submenu({ label: m.nav__cameras() }); // "Show the pages under {label}"
```

Keys to copy from `messages/en.json`: `step__label`, `progress__status`
(select); `cameras__showing`, `progress__milestones_done` (plural);
`error__title`, `error__seo_title` (select on `kind`); `nav__submenu` (one
argument). Proper nouns (OpenFugaku, OPENFGKU, DCIM, X-Processor names, camera
model names) stay untranslated in every locale.

## Shapes that format here

```text
Hello {name}
{count, plural, one {# item} other {# items}}
{count, plural, =0 {No items} one {# item} other {# items}}
{count, plural, offset:1 =0 {No guests} =1 {{host} invites {guest}} other {{host} invites {guest} and # others}}
{gender, select, female {She arrived.} male {He arrived.} other {They arrived.}}
{step, select, builds {Builds} reads_firmware {Reads its firmware} other {Ready to use}}
{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}
{n, number}
{n, number, integer}
{n, number, percent}
{d, date}
{d, date, short}
{d, time, medium}
'{'count'}'
```

`percent` treats the value as a ratio (`0.25` → `25%`). `integer` rounds halves
away from zero (`2.5` → `3`). ICU itself rounds those halves to even.

## Parsed, then dropped at runtime

These are real ICU-1 forms. The plugin accepts them. Paraglide then ignores the
style or the unknown formatter and interpolates the raw value, with a warning.
Do not use them in this repo.

| ICU form                                            | What happens here                                    |
| --------------------------------------------------- | ---------------------------------------------------- |
| `{n, number, currency}`                             | No currency code. Style dropped                      |
| `{n, number, ::currency/USD}` and any `::` skeleton | Style dropped                                        |
| `{n, number, #,##0.00}` and other patterns          | Style dropped                                        |
| `{d, date, yyyy-MM-dd}` and other patterns          | Style dropped; formats as medium date                |
| `{n, spellout}`, `{n, ordinal}`, `{n, duration}`    | Formatter ignored                                    |
| `{n, choice, 0#none\|1#one}`                        | Not a complex type in this parser. Deprecated in ICU |

For money, write the currency in the sentence and format the amount with
`{amount, number}` (`{amount, number} USD`), so each locale can move both.

## Feature index

| Feature                           | Grammar                                 | This runtime                                 |
| --------------------------------- | --------------------------------------- | -------------------------------------------- |
| Literal text                      | any characters except unescaped `{` `}` | yes                                          |
| Bare argument `{name}`            | noneArg                                 | stringified; no Java number/date auto-format |
| `number`                          | simpleArg                               | default, `integer`, `percent` only           |
| `date`, `time`                    | simpleArg                               | none, `short`, `medium`, `long`, `full`      |
| `spellout`, `ordinal`, `duration` | simpleArg                               | parsed, not formatted                        |
| `::` skeletons                    | number, date, time                      | parsed, not formatted                        |
| Decimal / date pattern strings    | argStyleText                            | parsed, not formatted                        |
| `plural`                          | complexArg                              | yes, including `offset` and `=n`             |
| `select`                          | complexArg                              | yes; exact string match                      |
| `selectordinal`                   | complexArg                              | yes, via `Intl.PluralRules` `type=ordinal`   |
| `#`                               | inside plural / selectordinal text      | yes; `count - offset`, locale number         |
| `choice`                          | deprecated complexArg                   | not available                                |
| Apostrophe quoting                | `DOUBLE_OPTIONAL` only                  | yes                                          |
| Nested messages                   | any depth                               | yes                                          |
| Numbered `{0}`                    | argNumber                               | parses; prefer names                         |
| Rich-text tags                    | FormatJS, not ICU                       | literal text                                 |
