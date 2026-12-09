/**
 * Lookups derived from cameras.data.ts. A body is addressed the way the firmware repository
 * names it: platform (= processor generation id) and body id (`bodies/<id>`).
 */
import type { GenerationId } from "./camera-types.ts";
import { cameras, generations } from "./cameras.data.ts";

export type Camera = (typeof cameras)[number];

/** Body id as the firmware repository names it: "X-T30 II" → "xt30ii", "GFX 50R" → "gfx50r". */
export const bodyId = (model: string) =>
  model.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Route params of a camera's page, /body/[platform]/[model]. */
export const bodyParams = (camera: Camera) => ({
  platform: camera.generation,
  model: bodyId(camera.model),
});

export const findBody = (platform: string, id: string): Camera | undefined =>
  cameras.find((c) => c.generation === platform && bodyId(c.model) === id);

export const generationName = (id: GenerationId) =>
  generations.find((g) => g.id === id)?.name ?? id;
