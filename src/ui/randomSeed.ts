/**
 * A new seed from the browser's random source, for the builder's first
 * cat and for each re-roll (`docs/specs/apps/builder/screen.md`, section
 * 1). It is the one place the site reads that source, so that a flow of
 * Playwright can fix it with an init script and know the seed.
 */
import type { Seed } from "../core/rng.ts";

/** A seed drawn uniformly from [0, 2**32), by `crypto.getRandomValues`. */
export function randomSeed(): Seed {
  const [seed] = crypto.getRandomValues(new Uint32Array(1));
  if (seed === undefined) {
    throw new Error("cat_coat defect: getRandomValues gave no value.");
  }
  return seed;
}
