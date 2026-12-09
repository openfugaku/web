import { onMount } from "svelte";
import { MediaQuery } from "svelte/reactivity";

/**
 * Light, dark, or whatever the system says (the default). The choice lives in localStorage
 * under `storageKey`; app.html reads the same key before paint so a page never flashes the
 * wrong theme, and `watchTheme` keeps <html> in step afterwards.
 */
export const themeModes = ["system", "light", "dark"] as const;
export type ThemeMode = (typeof themeModes)[number];

/** Keep in step with the inline script in src/app.html. */
export const storageKey = "openfugaku/theme";

const prefersDark = new MediaQuery("(prefers-color-scheme: dark)");

const isMode = (value: unknown): value is ThemeMode =>
  themeModes.some((mode) => mode === value);

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

class Theme {
  /** The reader's choice. Starts at "system" so the first client render matches the HTML. */
  mode = $state<ThemeMode>("system");

  /** What is shown: the choice, or the system's when the choice is "system". */
  get dark(): boolean {
    return this.mode === "system" ? prefersDark.current : this.mode === "dark";
  }

  set(mode: ThemeMode) {
    this.mode = mode;
    // "system" is the default, so it is stored as no choice at all.
    if (mode === "system") storage()?.removeItem(storageKey);
    else storage()?.setItem(storageKey, mode);
  }

  load() {
    const stored = storage()?.getItem(storageKey);
    this.mode = isMode(stored) ? stored : "system";
  }
}

export const theme = new Theme();

/**
 * Call once from the root layout: reads the stored choice after hydration, follows changes
 * from other tabs, and applies the theme to <html>.
 */
export function watchTheme() {
  onMount(() => {
    theme.load();
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) theme.load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  });

  $effect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme.dark);
    root.style.colorScheme = theme.dark ? "dark" : "light";
  });
}
