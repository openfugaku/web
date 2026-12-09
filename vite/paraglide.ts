import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { compile } from "@inlang/paraglide-js";
import type { Plugin } from "vite";

import settings from "../project.inlang/settings.json" with { type: "json" };

// GitHub Pages project sites live under /<repo>; CI passes BASE_PATH (unset locally).
const base = process.env.BASE_PATH ?? "";
const origin = ":protocol://:domain(.*)::port?";

/**
 * The language is the first path segment after the base (`/de/cameras`); English, the base
 * locale, has none. URL only: the site is static, so every language is its own prerendered
 * page, and the base path must sit in front of the locale segment.
 */
const urlPatterns = [
  {
    pattern: `${origin}${base}/:path(.*)?`,
    localized: [
      ...settings.locales
        .filter((l) => l !== settings.baseLocale)
        .map((l): [string, string] => [l, `${origin}${base}/${l}/:path(.*)?`]),
      [settings.baseLocale, `${origin}${base}/:path(.*)?`] as [string, string],
    ],
  },
];

/**
 * The one place that decides how `.generated/i18n` is written. Vite (`paraglideVitePlugin`)
 * and `bun run sync` (`vite/compile-i18n.ts`) both use these options. A second layout would
 * leave `_index.js` importing files the other writer removed.
 */
export const paraglideOptions = {
  // Absolute, like the Vite plugin resolves it: a relative path makes every sync recompile.
  project: fileURLToPath(new URL("../project.inlang", import.meta.url)),
  outdir: "./.generated/i18n",
  emitTsDeclarations: true,
  outputStructure: "locale-modules",
  // Do not wipe the folder first: a running dev server keeps reading it.
  cleanOutdir: false,
  strategy: ["url", "baseLocale"],
  urlPatterns,
} satisfies Parameters<typeof compile>[0];

/**
 * The production build writes message modules virtually, so the client bundle splits messages
 * per route instead of shipping every language in one chunk. It goes to its own folder so
 * `check` and `sync` keep the physical files in `.generated/i18n` (vite.config.ts aliases
 * `#i18n*` to it).
 */
export const paraglideBuildOptions = {
  ...paraglideOptions,
  outdir: "./.generated/i18n-build",
  outputStructure: "virtual-modules",
} satisfies Parameters<typeof compile>[0];

const OUTPUT_FILES = ["messages/_index.js", "messages/_index.d.ts"].map(
  (file) => join(paraglideOptions.outdir, file),
);

const INPUT_PATHS = [
  "project.inlang/settings.json",
  "vite/paraglide.ts",
  "bun.lock",
  "messages",
];

function mtimes(path: string): number[] {
  if (!existsSync(path)) return [];
  if (!statSync(path).isDirectory()) return [statSync(path).mtimeMs];
  return readdirSync(path).flatMap((name) => mtimes(join(path, name)));
}

/** Compile `.generated/i18n` unless every input is older than the output, like `make`. */
export async function compileI18n() {
  const outputs = OUTPUT_FILES.flatMap(mtimes);
  if (outputs.length === OUTPUT_FILES.length) {
    const newestInput = Math.max(...INPUT_PATHS.flatMap(mtimes));
    if (newestInput < Math.min(...outputs)) return;
  }
  await compile(paraglideOptions);
}

/**
 * Kit loads route modules (they import `#i18n`) before Paraglide's `buildStart` compile, so a
 * clean `.generated/i18n` fails `bun run dev`. Compile up front only when the output is missing.
 */
export function paraglideCompileBeforeServe(): Plugin {
  return {
    name: "paraglide-compile-before-serve",
    apply: "serve",
    async configResolved() {
      if (OUTPUT_FILES.every((file) => existsSync(file))) return;
      await compileI18n();
    },
  };
}
