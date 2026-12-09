/**
 * `NAME=` (or whitespace only) counts as unset, so the variable's own default or `undefined` applies.
 * A non-empty value is returned unchanged.
 */
export function blankEnvAsUnset(value: string | undefined): string | undefined {
  if (value == null || value.trim() === "") return undefined;
  return value;
}
