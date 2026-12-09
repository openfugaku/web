import { m } from "#lib/i18n/index.ts";

/**
 * How far along OpenFugaku is, for the progress board on the home page. Texts are messages
 * (call them when rendering). Public text: plain words only, never stock addresses or internal
 * details. Update `updated` and the milestones together.
 */
export type StageState = "done" | "now" | "next" | "later";

export type Milestone = { id: string; text: () => string; done: boolean };

export type Stage = {
  id: string;
  name: () => string;
  text: () => string;
  state: StageState;
  /** Only the current stage lists milestones; its fill comes from them. */
  milestones?: readonly Milestone[];
};

/** ISO date of the last update to this file's facts. */
export const updated = "2026-12-09";

export const stages: readonly Stage[] = [
  {
    id: "research",
    name: m.stage__research_name,
    text: m.stage__research_text,
    state: "done",
  },
  {
    id: "prototypes",
    name: m.stage__prototypes_name,
    text: m.stage__prototypes_text,
    state: "done",
  },
  {
    id: "foundation",
    name: m.stage__foundation_name,
    text: m.stage__foundation_text,
    state: "now",
    milestones: [
      { id: "boots", text: m.milestone__boots, done: true },
      { id: "locates", text: m.milestone__locates, done: true },
      { id: "settings", text: m.milestone__settings, done: true },
      { id: "verified", text: m.milestone__verified, done: false },
      { id: "storage", text: m.milestone__storage, done: false },
    ],
  },
  {
    id: "interface",
    name: m.stage__interface_name,
    text: m.stage__interface_text,
    state: "next",
  },
  {
    id: "product",
    name: m.stage__product_name,
    text: m.stage__product_text,
    state: "later",
  },
];

/** Share of the current stage's milestones that are done, 0 to 100. */
export function stageProgress(stage: Stage): number {
  const all = stage.milestones ?? [];
  if (all.length === 0) return stage.state === "done" ? 100 : 0;
  return Math.round((all.filter((s) => s.done).length / all.length) * 100);
}
