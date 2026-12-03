// Read by `bun fmt` (Prettier-compatible, svelte plugin built in).
export default {
  semi: true,
  singleQuote: false,
  tabWidth: 2,
  useTabs: false,
  trailingComma: "all",
  endOfLine: "lf",
  proseWrap: "always",
  htmlWhitespaceSensitivity: "ignore",
  plugins: ["prettier-plugin-svelte"],
  overrides: [
    {
      files: "*.svelte",
      options: {
        parser: "svelte",
        svelteSortOrder: "options-scripts-styles-markup",
        svelteIndentScriptAndStyle: false,
      },
    },
  ],
};
