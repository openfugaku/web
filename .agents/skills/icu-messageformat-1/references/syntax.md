# ICU MessageFormat 1 grammar

Sources: ICU4J `MessageFormat`, `PluralFormat`, `SelectFormat`, and
`ChoiceFormat` (ICU 79); ICU User Guide “Formatting Messages”;
`@messageformat/parser` (the parser `@inlang/plugin-icu1` 1.3.8 calls with
`{ strict: false }`). Runtime limits are in [runtime.md](runtime.md). Plural
categories for this repo’s locales are in [locales.md](locales.md).

## Contents

1. Pattern
2. Argument names
3. Whitespace
4. Quoting
5. Bare arguments
6. Simple arguments
7. Plural
8. Select
9. Selectordinal
10. Choice
11. Nesting
12. Number skeletons
13. Date and time skeletons
14. What is not ICU-1

## Pattern

```text
message        = messageText (argument messageText)*
argument       = noneArg | simpleArg | complexArg
complexArg     = choiceArg | pluralArg | selectArg | selectordinalArg

noneArg        = '{' argNameOrNumber '}'
simpleArg      = '{' argNameOrNumber ',' argType [',' argStyle] '}'
choiceArg      = '{' argNameOrNumber ',' "choice" ',' choiceStyle '}'
pluralArg      = '{' argNameOrNumber ',' "plural" ',' pluralStyle '}'
selectArg      = '{' argNameOrNumber ',' "select" ',' selectStyle '}'
selectordinalArg = '{' argNameOrNumber ',' "selectordinal" ',' pluralStyle '}'

argNameOrNumber = argName | argNumber
argName        = [^[[:Pattern_Syntax:][:Pattern_White_Space:]]]+
argNumber      = '0' | ('1'..'9' ('0'..'9')*)

argType        = "number" | "date" | "time" | "spellout" | "ordinal" | "duration"
argStyle       = "short" | "medium" | "long" | "full" | "integer" | "currency"
               | "percent" | argStyleText | "::" argSkeletonText
```

`pluralStyle` and `selectStyle` are below. Keywords `plural`, `select`,
`selectordinal`, `choice`, and the `argType` names are case-sensitive.

A sub-message is itself a full pattern, so arguments nest.

## Argument names

`argName` is one or more characters that are neither Unicode Pattern_Syntax nor
Pattern_White_Space. Spaces, `{`, `}`, `#`, `-`, `.`, `:`, `/`, and most
punctuation are Pattern_Syntax or whitespace, so they cannot appear in a name.
`{user_name}` and `{count2}` are legal. `{user-name}` and `{user.name}` are not.

`argNumber` is `0` or an integer with no leading zero. `{0}` is the first
numbered argument. This repo uses names, because Paraglide turns each name into
a function parameter.

The same name may occur more than once, with different types:
`{when, time, short} on {when, date, long}`.

## Whitespace

Pattern whitespace between syntax tokens is ignored: around commas, around
`offset:`, and between a case keyword and its opening `{`.

Whitespace inside a branch is part of the message. `{one {# item}}` and
`{one{# item}}` render the same. `{one { # item}}` keeps the space before `#`.

## Quoting

ICU 4.8+ default is apostrophe mode `DOUBLE_OPTIONAL`. The parser implements
only that mode. JDK `MessageFormat` uses `DOUBLE_REQUIRED` (an apostrophe always
starts a quote). Do not double apostrophes in ordinary words.

An ASCII apostrophe `'` (U+0027) starts a quote only when the next character is
one that needs quoting:

- `{` and `}` in any message text
- `#` in message text that is directly inside a `plural` or `selectordinal`
- `|` in message text that is directly inside a `choice`

The quote runs until the next single apostrophe. A doubled apostrophe `''` is
always one literal apostrophe, including inside a quote.

| Source                     | Output               |
| -------------------------- | -------------------- |
| `don't`                    | don't                |
| `''`                       | '                    |
| `'{'`                      | {                    |
| `'}'`                      | }                    |
| `'{'count'}'`              | {count}              |
| `This '{isn''t}' obvious`  | This {isn't} obvious |
| `{n, plural, other {'#'}}` | #                    |

`'{'count}'` is a quote of `{count` followed by a stray `}`. It does not produce
the literal `{count}`. Write `'{'count'}'`.

In non-strict parser mode (what this plugin uses), `#` is also special inside
nested arguments, and `'#'` escapes it there too. Strict ICU treats `#` as
special only in the plural or selectordinal message text itself, not inside a
nested argument.

Prefer the typographic apostrophe `’` (U+2019) in human text. It is never
syntax, so French `aujourd’hui` needs no quotes. An ASCII `aujourd'hui` is also
literal under `DOUBLE_OPTIONAL`, because `'` is not followed by `{`, `}`, or a
quotable `#`.

In `argStyleText` (a decimal or date pattern), every ASCII apostrophe starts and
ends a quote, and unquoted braces must come in pairs. That stricter rule applies
to the style, not to message text.

## Bare arguments

`{name}` inserts the argument.

In ICU, a `Number` is formatted with the locale default number format, a `Date`
with the locale default date-time format, and anything else with `toString()`.
This stack stringifies the value. To get locale formatting, write a simple
argument.

## Simple arguments

```text
{name, type}
{name, type, style}
```

Legal `type` values and the styles ICU builds:

| type       | style                          | ICU formatter                                                              |
| ---------- | ------------------------------ | -------------------------------------------------------------------------- |
| `number`   | omitted                        | locale default number                                                      |
| `number`   | `integer`                      | locale integer                                                             |
| `number`   | `currency`                     | locale currency (locale default currency)                                  |
| `number`   | `percent`                      | locale percent; input is a ratio (`0.25` → `25%`)                          |
| `number`   | pattern                        | `DecimalFormat` pattern (`#,##0.00`)                                       |
| `number`   | `::` skeleton                  | `NumberFormatter` skeleton                                                 |
| `date`     | omitted                        | locale default date (medium)                                               |
| `date`     | `short` `medium` `long` `full` | `DateFormat` date instance                                                 |
| `date`     | pattern                        | `SimpleDateFormat` pattern (`yyyy-MM-dd`)                                  |
| `date`     | `::` skeleton                  | date skeleton (`::yMMMd`)                                                  |
| `time`     | omitted                        | locale default time (medium)                                               |
| `time`     | `short` `medium` `long` `full` | `DateFormat` time instance                                                 |
| `time`     | pattern                        | `SimpleDateFormat` pattern                                                 |
| `spellout` | optional ruleset name          | `RuleBasedNumberFormat` SPELLOUT (`123` → “one hundred twenty-three”)      |
| `ordinal`  | optional ruleset name          | `RuleBasedNumberFormat` ORDINAL (`3` → “3rd”). This is not `selectordinal` |
| `duration` | optional ruleset name          | `RuleBasedNumberFormat` DURATION (seconds, `123` → `2:03`)                 |

Other style combinations are illegal in ICU. In this parser’s non-strict mode,
any lowercase type that does not start with a digit is accepted as a function
name, and the style is taken as raw text. Strict mode restricts types to the six
names above and parses style text with the apostrophe and brace rules.

ICU recommends predefined styles or `::` skeletons. It discourages pattern
strings: a pattern is locale-sensitive, so a translator who localizes
`yyyy-MM-dd` can break the formatter, and an unlocalized pattern ignores CLDR.
Skeletons name the fields; ICU picks the locale’s pattern and field order.

`currency` with no code uses the locale’s default currency. It does not take an
ISO code in the style word. A code belongs in a skeleton:
`{n, number, ::currency/USD}`.

## Plural

```text
pluralStyle = [offsetValue] (selector '{' message '}')+
offsetValue = "offset:" number
selector    = explicitValue | keyword
explicitValue = '=' number
keyword     = zero | one | two | few | many | other
```

`other` is required. It is the fallback when the chosen keyword has no clause.

`offset:` is optional, defaults to 0, and must appear before any case. The
parser accepts only a non-negative integer (`offset:1`). ICU’s grammar allows a
general number; this parser does not accept `offset:1.5` or `offset:-1`.
`select` rejects `offset`.

There is no space in `=1`. The parser accepts only a non-negative integer (`=0`,
`=2`). `=1.5` and `=-1` do not parse. Do not write `=00`; matching is against
the numeric value `0`, and a padded key is a different key.

Selection order:

1. If the original number equals an `=n` clause, use that clause. The offset is
   not subtracted for this comparison.
2. Otherwise ask the locale’s cardinal plural rules for `(number - offset)` and
   use that keyword’s clause.
3. If that keyword was not written, use `other`.

An unquoted `#` in the chosen branch (not inside a nested argument, in strict
ICU) is replaced by `(number - offset)`, formatted with the locale’s default
number format. A nested `{count, number, integer}` does not subtract the offset.
With a non-zero offset and a custom format, ICU expects you to pass the
already-subtracted value as a separate argument.

```text
{count, plural, offset:1
  =0 {{host} has no guests.}
  =1 {{host} invites {guest}.}
  one {{host} invites {guest} and # other.}
  other {{host} invites {guest} and # others.}}
```

For `count = 2` and `offset:1`, step 1 misses `=2`, step 2 classifies `1` as
English `one`, and `#` prints `1`. If the English message already has exact
clauses through `=offset+1`, the English `one` clause is never selected. The
message still needs `other`. Other locales still need their own keywords.

Keyword order in the string does not matter. Duplicate keywords are an author
error; do not rely on which one wins.

`#` inside a plural is locale-formatted, so `1234` can render as `1,234` in `en`
and `1.234` in `de`.

## Select

```text
selectStyle = (keyword '{' message '}')+
keyword     = [^[[:Pattern_Syntax:][:Pattern_White_Space:]]]+
```

The argument is matched as a string, exactly, against the keywords. `other` is
required and is used when nothing matches. `other` is always the fallback
keyword, even if the runtime value is the string `"other"`.

Matching is case-sensitive. `female` does not match `Female`. Whitespace around
a keyword in the pattern is trimmed; whitespace you pass at runtime is not.
There is no pattern match and no plural category involved.

Keywords may be the words `plural`, `select`, or `one`. They are literal case
labels, not nested syntax.

Use `select` for a closed set the application passes (gender, status, list
kind). Write a full sentence in each branch so a language can change gender,
articles, and word order together.

## Selectordinal

Same grammar as `plural`, including `offset`, `=n`, and `#`. The keyword is
chosen with the locale’s ordinal plural rules (`1st`, `2nd`, `3rd`) instead of
the cardinal rules. `other` is required.

```text
{place, selectordinal, one {#st} two {#nd} few {#rd} other {#th}}
```

English ordinal categories are not “1, 2, 3, everything else”. `11`, `12`, and
`13` are `other` (`11th`), while `21` is `one` (`21st`). See
[locales.md](locales.md). German ordinal has only `other`, because every ordinal
ends in `.`.

`{n, ordinal}` is a different feature: it spell-formats the ordinal with
rule-based number format. `selectordinal` picks a message branch.

## Choice

Deprecated. ICU’s replacement is `plural` for quantities and `select` for a
fixed set.

```text
choiceStyle = number separator message ('|' number separator message)*
separator   = '<' | '#' | '≤'   (U+2264)
number      = ASCII double | ['-'] '∞'   (U+221E)
```

`#` and `≤` mean the boundary is included in this range. `<` means it belongs to
the previous range. Ranges cover the whole line from −∞ to +∞. A number picks
the first range whose upper bound it does not exceed. `NaN` picks the first
range. The first range’s limit is ignored while formatting.

```text
{n, choice, 0#no files|1#one file|1<{n, number} files}
```

`|` inside a choice message must be quoted. This parser does not treat `choice`
as a complex argument, so this form is not available in the catalog. See
[runtime.md](runtime.md).

## Nesting

Any branch or surrounding text may contain further arguments. ICU’s authoring
rule: put `select` outside and at most one `plural` inside, and give each branch
a complete sentence. A translator can then grow or shrink the part that depends
on number or gender. A plural wrapped around a single noun
(`{count, plural, one {item} other {items}}` spliced into another sentence)
hides that choice.

The party example from the ICU user guide is the shape to copy: outer `select`
on gender, inner `plural` with `offset:1`, exact `=0` `=1` `=2`, and `other`,
each branch a full sentence.

## Number skeletons

Prefix with `::` so ICU does not read the style as a `DecimalFormat` pattern.
Tokens are case-sensitive. A token is a stem plus optional `/` options. Long
form (`sign-always compact-short currency/GBP`) and concise form
(`+! K currency/GBP`) are both accepted. Message syntax:

```text
{amount, number, ::currency/USD .00}
```

Stems, grouped as in the ICU number-skeleton guide:

| Group             | Stems                                                                                                                                                                                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Notation          | `compact-short` / `K`, `compact-long` / `KK`, `notation-simple`, `scientific`, `engineering`. Concise scientific `E0`, `EE+!0`, and the `E` / `EE` family                                                                                                                     |
| Unit              | `percent` / `%`, `%x100`, `permille`, `base-unit`, `currency/XXX`, `measure-unit/type-subtype`, `unit/subtype` (including `unit/meter-per-second`)                                                                                                                            |
| Per unit          | `per-measure-unit/type-subtype`                                                                                                                                                                                                                                               |
| Unit width        | `unit-width-narrow`, `unit-width-short`, `unit-width-full-name`, `unit-width-iso-code`, `unit-width-hidden`                                                                                                                                                                   |
| Precision         | `precision-integer`, `precision-unlimited`, `precision-increment/dddd`, `precision-currency-standard`, `precision-currency-cash`. Blueprint: `.00`, `.00*`, `.##`, `.0#`, `@@@`, `@@@*`, `@##`, `@@#`. `/w` hides trailing zeros. `+` is the pre-ICU-67 wildcard, same as `*` |
| Rounding          | `rounding-mode-ceiling`, `floor`, `down`, `up`, `half-even`, `half-down`, `half-up`, `unnecessary`                                                                                                                                                                            |
| Integer width     | `integer-width/*000`, `integer-width/##0`, `integer-width-trunc`. Concise `000` is minimum integer digits                                                                                                                                                                     |
| Scale             | `scale/100`, `scale/1E2`, `scale/0.5`                                                                                                                                                                                                                                         |
| Grouping          | `group-off` / `,_`, `group-min2` / `,?`, `group-auto`, `group-on-aligned` / `,!`, `group-thousands`                                                                                                                                                                           |
| Symbols           | `latin`, `numbering-system/nnnn`                                                                                                                                                                                                                                              |
| Sign              | `sign-auto`, `sign-always` / `+!`, `sign-never` / `+_`, `sign-accounting` / `()`, `sign-accounting-always` / `()!`, `sign-except-zero` / `+?`, `sign-accounting-except-zero` / `()?`, `sign-negative` / `+-`, `sign-accounting-negative` / `()-`                              |
| Decimal separator | `decimal-auto`, `decimal-always`                                                                                                                                                                                                                                              |

`currency/XXX` needs an ISO 4217 code. That is the skeleton way to name a
currency. The predefined style `{n, number, currency}` cannot name one.

## Date and time skeletons

```text
{when, date, ::yMMMd}
{when, time, ::jmm}
```

A skeleton lists fields, not a picture of the output. Order and literals are
ignored; ICU matches the closest CLDR pattern for the locale. Repeat a letter to
ask for a width: `M` numeric, `MMM` abbreviated, `MMMM` wide, `MMMMM` narrow.
For numeric fields, skeleton length is a best-effort match, not a pad-to-width
demand. One field of each type. Canonical order follows the date field symbol
table (`y` then `M` then `d`).

Prefer `j` for “the locale’s hour cycle” (12-hour with a day period in `en`,
24-hour in `de`). Use `H` only to force a 24-hour clock. Stand-alone letters
`L`, `q`, `c` and the hour letters `K` and `k` are discouraged in skeletons.

Common skeleton letters:

| Letter      | Field                      |
| ----------- | -------------------------- |
| `G`         | era                        |
| `y`         | year                       |
| `M`         | month                      |
| `d`         | day of month               |
| `E`         | day of week                |
| `j`         | preferred hour cycle       |
| `h`         | 1–12 hour                  |
| `H`         | 0–23 hour                  |
| `m`         | minute                     |
| `s`         | second                     |
| `z`         | specific non-location zone |
| `a` `b` `B` | day period                 |

The pattern alphabet is larger (`Q` quarter, `w` week of year, `S` fractional
second, `Z` `O` `v` `V` `X` `x` zones, and others). Those letters are legal in a
`SimpleDateFormat` pattern. A pattern is not a skeleton: `{d, date, yyyy-MM-dd}`
is a pattern and prints with that literal order in every locale;
`{d, date, ::yMMMd}` is a skeleton.

Predefined widths, when a skeleton is unnecessary:

| Style    | Date, en-US               | Time, en-US                    |
| -------- | ------------------------- | ------------------------------ |
| `short`  | 1/1/26                    | 4:30 PM                        |
| `medium` | Jan 1, 2026               | 4:30:00 PM                     |
| `long`   | January 1, 2026           | 4:30:00 PM GMT                 |
| `full`   | Thursday, January 1, 2026 | 4:30:00 PM Greenwich Mean Time |

Examples vary by CLDR version. The widths are the stable contract.

## What is not ICU-1

- MessageFormat 2: `{$count :plural}`, `.input`, `.local`, `.match`, functions
  after a colon. A successor spec, not this catalog’s syntax.
- FormatJS rich-text tags: `Our price is <b>{price, number}</b>`. Those are a
  FormatJS extension. This parser keeps the angle brackets as characters.
- i18next `{{name}}` and `_plural` keys.
- Inlang message-format declarations (`local countPlural = count: plural`). That
  is the model the plugin imports into, not the string you write.
