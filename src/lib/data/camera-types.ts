/**
 * Types for `cameras.data.ts`. The data file holds only literals; everything the site needs
 * (model names, filters, progress) is derived from it, so it can be edited by hand or written
 * by a script from the firmware repository without touching any component.
 */
export type GenerationId = "xp5" | "xp4" | "xpp" | "exr2";

/** A processor generation; its id is the firmware repo's platform name. */
export type Generation = { id: GenerationId; name: string };

/**
 * Front-view outline, in millimetres: public body dimensions plus the features that tell the
 * models apart. Seen from the front, so the grip is on the left and a rangefinder-style
 * viewfinder window on the right. Horizontal positions count from the body's left edge.
 * - `slr`: centre viewfinder hump over the lens (X-T, X-H, X-S, GFX 50S/100S).
 * - `flat`: flat top plate (X-Pro, X-E, X100, X-M, X-A, GFX 50R/100RF, the compacts).
 */
export type BodyShape = {
  /** Body width and overall height (including the hump). */
  w: number;
  h: number;
  /** Diameter of the mount ring or the lens barrel, and its centre. */
  lens: number;
  lensX: number;
  /** A fixed lens (barrel and glass) instead of an open mount. */
  fixed?: true;
  /** Width of the front grip, drawn as a line; 0 for none. */
  grip: number;
  /**
   * What stands on the top, as `[x, width, height]`: dials, a low slab for a top LCD, or the
   * shutter button on a lowered grip.
   */
  top: readonly (readonly [x: number, w: number, h: number])[];
  /** Optical viewfinder window on the front, as `[x, width, height]`. */
  window?: readonly [x: number, w: number, h: number];
} & (
  | {
      form: "slr";
      /** Height of the top plate beside the hump. */
      shoulder: number;
      /** Hump width at its base and at its top. */
      hump: readonly [base: number, top: number];
      /** How far the top of a deep grip sits below the shoulder. */
      gripDrop?: number;
    }
  | { form: "flat" }
);

export type CameraRecord = {
  model: string;
  generation: GenerationId;
  /** How many of the five `steps` this camera has reached. */
  reached: 0 | 1 | 2 | 3 | 4 | 5;
  /** Stock firmware version the work targets, where there is one. */
  firmware?: string;
  shape: BodyShape;
};
