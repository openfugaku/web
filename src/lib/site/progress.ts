/**
 * How far along OpenFugaku is, for the progress board on the home page.
 * Public text: plain words only, never stock addresses or internal details.
 * Update `updated` and the milestones together.
 */
export type StageState = "done" | "now" | "next" | "later";

export type Milestone = { text: string; done: boolean };

export type Stage = {
  name: string;
  text: string;
  state: StageState;
  /** Only the current stage lists milestones; its fill comes from them. */
  milestones?: readonly Milestone[];
};

/** ISO date of the last update to this file's facts. */
export const updated = "2026-12-09";

export const stages: readonly Stage[] = [
  {
    name: "Research",
    text: "How the cameras boot, draw their screens and keep their settings, worked out from the firmware.",
    state: "done",
  },
  {
    name: "Prototypes",
    text: "Clarity, film looks and subject autofocus, proven as mods on real cameras.",
    state: "done",
  },
  {
    name: "Foundation",
    text: "One firmware in Rust that loads from the SD card on top of the camera's own.",
    state: "now",
    milestones: [
      {
        text: "Boots from the SD card in the emulator, on two camera generations",
        done: true,
      },
      {
        text: "Finds what it needs in each stock firmware by itself",
        done: true,
      },
      {
        text: "Settings declared once; menus, docs and checks follow",
        done: true,
      },
      { text: "Verified on real cameras", done: false },
      {
        text: "Safe storage on the card, with a way back from bad settings",
        done: false,
      },
    ],
  },
  {
    name: "Interface",
    text: "A camera-style menu and overlay, and first-run setup on the camera.",
    state: "next",
  },
  {
    name: "Product",
    text: "Features land one by one, and more camera models follow.",
    state: "later",
  },
];

/** Share of the current stage's milestones that are done, 0 to 100. */
export function stageProgress(stage: Stage): number {
  const all = stage.milestones ?? [];
  if (all.length === 0) return stage.state === "done" ? 100 : 0;
  return Math.round((all.filter((m) => m.done).length / all.length) * 100);
}
