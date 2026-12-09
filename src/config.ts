import { DISCORD_URL } from "$app/env/public";

/** Site configuration: fixed values plus what `src/env.ts` reads from the environment. */
export const config = {
  githubUrl: "https://github.com/openfugaku",
  /** Undefined until `DISCORD_URL` is set. */
  discordUrl: DISCORD_URL,
} as const;
