# Plural categories for this catalog

Locales in `project.inlang/settings.json`: `en` (base), `de`, `fr`, `es`, `ja`,
`zh`. Categories and samples follow CLDR language plural rules.
`Intl.PluralRules` is the runtime. Operands below:

- `n` absolute value of the number
- `i` integer digits
- `v` count of visible fraction digits (`1.0` has `v = 1`)
- `e` exponent in scientific notation

`other` exists in every locale even when the table omits a rule for it. It is
whatever the other rules do not match.

A category you do not write falls through to `other`. Add `many` in French or
Spanish only when the million-form wording differs. Keep a `one` branch in `ja`
and `zh` when `en` has one, so the variant check stays quiet; their cardinals
never select it.

## Cardinal

| Locale | Categories             | Rule that matters when writing copy                                                                                                                        |
| ------ | ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `en`   | `one`, `other`         | `one` is integer 1 only (`i = 1` and `v = 0`). `0`, `2`, and `1.0` are `other`                                                                             |
| `de`   | `one`, `other`         | same as English: integer 1 is `one`; `1.0` is `other`                                                                                                      |
| `zh`   | `other`                | no cardinal split. `one` is never selected                                                                                                                 |
| `es`   | `one`, `many`, `other` | `one` is exactly 1 (`n = 1`), so `1.0` is `one` and `0` is `other`. `many` is a non-zero multiple of 1,000,000, or a number whose exponent is outside 0..5 |
| `fr`   | `one`, `many`, `other` | `one` is integer digits 0 or 1 (`i = 0,1`): `0`, `0.5`, `1`, and `1.5` are `one`. `2` is `other`. `many` matches the Spanish million rule                  |
| `ja`   | `other`                | no cardinal split. `one` is never selected                                                                                                                 |

`=0` is the way to give zero its own sentence in French. Without it, zero uses
the `one` branch. English and German already treat zero as `other`, so `=0` is
for copy such as “No items”, not because the category is wrong.

`1.0` is a visible decimal in English and German (`other`) and an exact 1 in
Spanish (`one`). Integer counts from this app hit `one` in all three. The split
shows up when a formatted fraction of 1.0 is passed through.

## Ordinal (`selectordinal`)

| Locale | Categories                   | Samples                                                                                       |
| ------ | ---------------------------- | --------------------------------------------------------------------------------------------- |
| `en`   | `one`, `two`, `few`, `other` | 1st, 2nd, 3rd, 4th. `11`, `12`, `13` are `other`. `21` is `one`, `22` is `two`, `23` is `few` |
| `de`   | `other`                      | every ordinal uses the same ending (`.`)                                                      |
| `zh`   | `other`                      | no ordinal split                                                                              |
| `es`   | `other`                      | no ordinal split (`ª` / `º` is not selected by category here)                                 |
| `fr`   | `one`, `other`               | `1` is `one` (`1re`); everything else is `other` (`2e`)                                       |
| `ja`   | `other`                      | no ordinal split                                                                              |

English `selectordinal` needs `one`, `two`, `few`, and `other`. Copying the
cardinal pair `one` / `other` leaves `2` and `3` on `other` (`2th`).

German, Spanish, Japanese, and Chinese ordinal messages only need `other`. A
`one` branch copied from English is unused there and harmless.

## Offset and exact matches

`offset` changes the category input and the number `#` prints. It does not
change `=n`.

`{count, plural, offset:1 =1 {only {guest}} other {and # others}}` with
`count = 2` in English: `=1` misses, `2 - 1 = 1` selects `one`, there is no
`one` branch, so `other` runs and `#` is `1`.

Write `=0` and `=1` when those counts are special sentences. Write `one` for the
grammatical singular that remains after those exact rows, so French `0` and
`1.5` still have a singular sentence when you did not use `=0`.
