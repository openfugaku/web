# What this repo formats

`project.inlang/settings.json` loads `@inlang/plugin-icu1@1.3.8`. Import calls
`@messageformat/parser` with `{ strict: false }`. Paraglide compiles the
imported message and formats it with `Intl` when `m.key(...)` runs.

The string you write is ICU-1. The plugin’s import shape (selectors, locals,
`icu:pound`) is an implementation detail. Keep writing ICU-1 in
`messages/{locale}.json`.

## Parser mode

`strict: false` means three relaxations relative to the ICU spec:

- A simple type may be any lowercase identifier that does not start with a
  digit, not only `number`, `date`, `time`, `spellout`, `ordinal`, `duration`.
- A style is stored as raw text. Strict mode would require apostrophe quoting
  and balanced braces inside the style.
- `#` is special inside nested arguments as well as in the plural branch itself.
  Escape a literal nested hash as `'#'`.

`strictPluralKeys` stays at its default, on. A `plural` or `selectordinal`
keyword must be `zero`, `one`, `two`, `few`, `many`, `other`, or an exact `=n`.
A `select` keyword may be any legal argument name. `choice` is not a complex
type in the lexer, so `{n, choice, …}` is not a choice format.

`offset` and `=n` are non-negative integers. `offset` must precede the first
case. `select` plus `offset` is a parse error.

Export is canonicalized. A later inlang write may change whitespace and still
mean the same message. JSON key `$schema` is not a message.

## Import mapping

| ICU                                     | Imported as                                 | Paraglide                                                      |
| --------------------------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| `{n, plural, …}`                        | local `{n}Plural = n: plural`               | `Intl.PluralRules` cardinal                                    |
| `{n, plural, offset:1 …}`               | `n: plural offset=1`                        | category of `n - 1`; `=n` still compares `n`                   |
| `{n, plural, =0 {…} one {…} other {…}}` | exact selector before the plural selector   | exact match beats the category, including French `one` for `0` |
| `{n, selectordinal, …}`                 | local `{n}Ordinal = n: plural type=ordinal` | `Intl.PluralRules` `{ type: "ordinal" }`                       |
| `#`                                     | `{n :icu:pound}`                            | locale number, same as `{n, number}`                           |
| `#` with offset                         | `{n :icu:pound offset=1}`                   | locale number of `n - offset`                                  |
| `{n, number}`                           | `n: number`                                 | `Intl.NumberFormat`                                            |
| `{n, number, percent}`                  | `number style=percent`                      | percent                                                        |
| `{n, number, integer}`                  | `number style=integer`                      | `maximumFractionDigits=0`                                      |
| `{d, date}`                             | `date`                                      | `dateStyle=medium`                                             |
| `{d, date, short\|medium\|long\|full}`  | `date style=…`                              | `dateStyle`                                                    |
| `{d, time}`                             | `time`                                      | `timeStyle=medium`                                             |
| `{d, time, short\|medium\|long\|full}`  | `time style=…`                              | `timeStyle`                                                    |
| `{gender, select, …}`                   | a string selector                           | exact match, `other` is the catchall                           |

A plural whose only branch is `other` and whose only token is `#`, and which has
a non-zero offset, imports as `icu:pound` alone. That is how a lone
offset-adjusted number survives.

## Styles the runtime drops

Unknown formatters are ignored with a warning. The value is interpolated with no
formatting. A style `Intl` cannot express is ignored the same way.

Dropped in this repo:

- `{n, number, currency}` (no currency code to give `Intl`)
- every `::` skeleton, number or date (`{n, number, ::currency/EUR}`,
  `{d, date, ::yyyyMMdd}`)
- decimal patterns (`{n, number, #,##0.00}`)
- date and time patterns (`{d, date, yyyy-MM-dd}`)
- `spellout`, `ordinal`, `duration`, and any other custom type name
- `choice`

`{d, date, ::yyyyMMdd}` therefore formats like `{d, date}`.

`{n, number, integer}` rounds halves away from zero, because that is
`Intl.NumberFormat` (`2.5` → `3`). ICU integer format rounds halves to even
(`2.5` → `2`).

## Values at the call site

Pass raw numbers and `Date` values (or a parseable date string) into
`{n, number}`, `{d, date}`, and `{d, time}`. A value that was already formatted
in the caller will not be reformatted per locale.

`#` and `{n, number}` require a number or a numeric string. `"abc"`, `"1,234"`,
`null`, and `undefined` are inserted as text, and the offset is not subtracted.

`percent` multiplies by 100. Pass `0.25` for 25%, not `25`.

Date and time defaults when the style is omitted are medium. Set a time zone in
application code if a formatted date must be stable across machines;
`{d, date, short}` does not take an ICU time-zone argument that Paraglide
honors.

Bare `{name}` is string concatenation. It does not apply ICU’s Java rule that a
`Number` gets a number format and a `Date` gets a date format.

## Checks

`bun run sync` compiles the catalogs to `.generated/i18n`. `bun run check` runs
`svelte-check`. `bun run i18n:check` reports missing translations, empty
variants, missing and unknown variables, and missing selectors or variants. A
target that drops a branch the base locale has, or that cannot switch on an
input the base locale switches on, fails that check. Extra CLDR categories in a
target locale are allowed. `other` covers a category you did not write.
