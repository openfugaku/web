import { onMount } from "svelte";

/**
 * TEMPORARY: type presets to compare directions on the live site. The choice is stored under
 * `typeStorageKey` and set as `data-type` on <html> (app.html does it before paint); app.css
 * holds each preset's fonts, heading weight and tracking. "swiss" is the default.
 */
export const typePresets = [
  { id: "swiss", label: "Swiss", note: "Inter Tight, tight headings" },
  { id: "neutral", label: "Neutral", note: "System font, normal spacing" },
  { id: "grotesk", label: "Grotesk", note: "Helvetica, slightly tight" },
  { id: "editorial", label: "Editorial", note: "Serif headings" },
  { id: "technical", label: "Technical", note: "Monospace headings" },
] as const;
export type TypePreset = (typeof typePresets)[number]["id"];

/** Keep in step with the inline script in src/app.html. */
export const typeStorageKey = "openfugaku/type";

const isPreset = (value: unknown): value is TypePreset =>
  typePresets.some((p) => p.id === value);

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

class Typography {
  /** Starts at the default so the first client render matches the HTML. */
  preset = $state<TypePreset>("swiss");

  set(preset: TypePreset) {
    this.preset = preset;
    if (preset === "swiss") storage()?.removeItem(typeStorageKey);
    else storage()?.setItem(typeStorageKey, preset);
  }

  load() {
    const stored = storage()?.getItem(typeStorageKey);
    this.preset = isPreset(stored) ? stored : "swiss";
  }
}

export const typography = new Typography();

/** Call once from the root layout, next to `watchTheme`. */
export function watchType() {
  onMount(() => {
    typography.load();
    const onStorage = (event: StorageEvent) => {
      if (event.key === typeStorageKey) typography.load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  });

  $effect(() => {
    document.documentElement.dataset.type = typography.preset;
  });
}
