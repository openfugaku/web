import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import ts from "typescript-eslint";

export default ts.config(
  js.configs.recommended,
  ...ts.configs.recommended,
  prettier,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "no-undef": "off",
      eqeqeq: ["error", "smart"],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "separate-type-imports" },
      ],
    },
  },
  {
    files: ["**/*.ts", "**/*.js", "**/*.svelte", "**/*.svelte.ts"],
    plugins: { simpleImportSort },
    rules: {
      "simpleImportSort/imports": "error",
      "simpleImportSort/exports": "error",
    },
  },
  ...svelte.configs.recommended,
  ...svelte.configs.prettier,
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: {
      parserOptions: { parser: ts.parser, extraFileExtensions: [".svelte"] },
    },
  },
  {
    // Internal links carry the language: they go through href()/navigate() from #lib/i18n,
    // which wrap resolve()/goto() (same typed routes). That replaces Svelte's resolve rule.
    rules: {
      "svelte/no-navigation-without-resolve": "off",
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "$app/paths",
              importNames: ["resolve"],
              message: "Use href() or path() from #lib/i18n.",
            },
            {
              name: "$app/navigation",
              importNames: ["goto"],
              message: "Use navigate() with href() from #lib/i18n.",
            },
          ],
        },
      ],
    },
  },
  {
    // The wrappers themselves, and endpoints that list base-language URLs.
    files: [
      "src/lib/i18n/**",
      "src/routes/sitemap.xml/**",
      "src/routes/robots.txt/**",
    ],
    rules: { "no-restricted-imports": "off" },
  },
  { ignores: ["**/node_modules", "build", ".svelte-kit", ".generated"] },
);
