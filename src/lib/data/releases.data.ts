// MOCK release data for the body pages, until real releases are published. Literals only, like
// cameras.data.ts, so a release script can write this file later.

export type Release = {
  version: string;
  /** ISO date. */
  date: string;
  channel: "development" | "stable";
  /** Body ids (firmware repository names) the release has a build for. */
  bodies: readonly string[];
  notes: string;
  /** Size of one body's archive, kilobytes. */
  sizeKb: number;
};

/** Newest first. */
export const releases = [
  {
    version: "0.1.0-dev.3",
    date: "2026-12-05",
    channel: "development",
    bodies: ["xt5", "x70"],
    notes: "Boots to the status page in the emulator.",
    sizeKb: 412,
  },
  {
    version: "0.1.0-dev.2",
    date: "2026-11-20",
    channel: "development",
    bodies: ["xt5", "x70"],
    notes: "Status page shows the stock firmware version.",
    sizeKb: 398,
  },
  {
    version: "0.1.0-dev.1",
    date: "2026-10-30",
    channel: "development",
    bodies: ["x70"],
    notes: "First build that boots in the emulator.",
    sizeKb: 371,
  },
] as const satisfies readonly Release[];

export const releasesFor = (body: string): readonly Release[] =>
  releases.filter((r) => r.bodies.some((b) => b === body));

/** Archive name of one body's build of a release. */
export const archiveName = (body: string, release: Release) =>
  `openfugaku-${body}-${release.version}.zip`;
