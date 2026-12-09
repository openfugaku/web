<script lang="ts">
import type { ClassValue } from "svelte/elements";

import type { BodyShape } from "#lib/data/camera-types.ts";
import { type CameraModel, cameras } from "#lib/data/cameras.data.ts";

/**
 * A camera model's front-view outline, drawn from its millimetre dimensions. Every model shares
 * one canvas and baseline, so outlines compare true to size side by side. Hard corners, one
 * stroke, `currentColor`. Decorative: the model name is shown next to it.
 */
let { model, class: className }: { model: CameraModel; class?: ClassValue } =
  $props();

// Canvas wide and tall enough for the largest body (GFX 50R, GFX100S), in mm.
const W = 170;
const H = 112;
const BASE = 108;

const byModel = new Map<CameraModel, BodyShape>(
  cameras.map((c) => [c.model, c.shape]),
);
// Every CameraModel comes from the data, so the lookup always succeeds; the fallback only
// satisfies the type of Map.get.
const s: BodyShape = $derived(byModel.get(model) ?? cameras[0].shape);
const x0 = $derived((W - s.w) / 2);
const right = $derived(x0 + s.w);

// The top plate: the shoulders beside the hump, or the whole top of a flat body.
const plate = $derived(s.form === "slr" ? s.shoulder : s.h);
const top = $derived(BASE - plate);

const r = $derived(s.lens / 2);
const lensX = $derived(x0 + s.lensX);
// A little below the middle of the plate, and never closer than 4 mm to the base.
const lensY = $derived(BASE - Math.max(plate * 0.46, r + 4));

// A deep grip ends below the shoulder; the outline steps down over it.
const drop = $derived(s.form === "slr" ? (s.gripDrop ?? 0) : 0);

const outline = $derived.by(() => {
  if (s.form !== "slr") return `M${x0} ${BASE}V${top}H${right}V${BASE}Z`;
  const humpTop = BASE - s.h;
  const [hb, ht] = s.hump;
  return [
    `M${x0} ${BASE}V${top + drop}`,
    drop > 0 ? `H${x0 + s.grip}V${top}` : "",
    `H${lensX - hb / 2}L${lensX - ht / 2} ${humpTop}H${lensX + ht / 2}L${lensX + hb / 2} ${top}`,
    `H${right}V${BASE}Z`,
  ].join("");
});

// Rings inside the lens circle: one for an open mount, barrel and glass for a fixed lens.
const rings = $derived(s.fixed ? [0.74, 0.42] : [0.8]);
</script>

<svg
  viewBox="0 0 {W} {H}"
  class={["block", className]}
  fill="none"
  stroke="currentColor"
  stroke-width="1.5"
  stroke-linejoin="miter"
  aria-hidden="true"
  focusable="false"
>
  <path d={outline} vector-effect="non-scaling-stroke" />
  {#each s.top as [x, width, height] (x)}
    <rect
      x={x0 + x}
      y={top - height + (x < s.grip ? drop : 0)}
      {width}
      {height}
      vector-effect="non-scaling-stroke"
    />
  {/each}
  {#if s.grip > 0}
    <line
      x1={x0 + s.grip}
      y1={top + (drop > 0 ? 0 : 4)}
      x2={x0 + s.grip}
      y2={BASE - 4}
      vector-effect="non-scaling-stroke"
    />
  {/if}
  {#if s.window}
    <rect
      x={x0 + s.window[0]}
      y={top + 5}
      width={s.window[1]}
      height={s.window[2]}
      vector-effect="non-scaling-stroke"
    />
  {/if}
  <circle cx={lensX} cy={lensY} {r} vector-effect="non-scaling-stroke" />
  {#each rings as k (k)}
    <circle
      cx={lensX}
      cy={lensY}
      r={r * k}
      vector-effect="non-scaling-stroke"
    />
  {/each}
</svg>
