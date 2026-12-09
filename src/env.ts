import type { EnvVarConfig } from "@sveltejs/kit/env";
import { defineEnvVars } from "@sveltejs/kit/env";
import * as v from "valibot";

import { blankEnvAsUnset } from "#lib/env/blank.ts";

type EnvSchema<T> =
  v.GenericSchema<unknown, T> | ((value: string | undefined) => T);

function readEnv<T>(schema: EnvSchema<T>, value: string | undefined): T {
  const normalized = blankEnvAsUnset(value);
  if (typeof schema === "function" && !("~standard" in schema)) {
    return schema(normalized);
  }
  return v.parse(schema as v.GenericSchema<unknown, T>, normalized);
}

/** Wraps every schema so a blank value (`NAME=`) is read as unset. */
function defineAppEnvVars<T extends Record<string, EnvVarConfig<unknown>>>(
  variables: T,
) {
  const wrapped: Record<string, EnvVarConfig<unknown>> = {};
  for (const [name, config] of Object.entries(variables)) {
    const schema = config.schema;
    wrapped[name] = {
      ...config,
      schema:
        schema === undefined
          ? undefined
          : (value: string | undefined) =>
              readEnv(schema as EnvSchema<unknown>, value),
    };
  }
  return defineEnvVars(wrapped as T);
}

/** Blank or missing → undefined; otherwise it must be a URL. */
const optionalUrl = v.optional(v.pipe(v.string(), v.url()));

// The site is prerendered, so public values are static: read at build time and inlined.
export const variables = defineAppEnvVars({
  DISCORD_URL: {
    public: true,
    static: true,
    schema: optionalUrl,
    description: "Discord invite link. Blank hides the Discord link.",
  },
});
