/**
 * New seeds from the browser's random source, for the builder's cats
 * (`docs/specs/apps/builder/screen.md`, section 9, "The seeds"). It is
 * the one place the site reads that source, so that a flow of Playwright
 * can fix it with an init script and know every seed.
 */
import type { Seed } from "../core/rng.ts";

/**
 * `count` seeds drawn uniformly from [0, 2**32), by one call of
 * `crypto.getRandomValues`, in the order it gives them: one call per
 * action of the user keeps the order of the seeds fixed.
 */
export function randomSeeds(count: number): Seed[] {
  return [...crypto.getRandomValues(new Uint32Array(count))];
}

/** One seed, as `randomSeeds(1)` draws it. */
export function randomSeed(): Seed {
  const [seed] = randomSeeds(1);
  if (seed === undefined) {
    throw new Error("cat_coat defect: getRandomValues gave no value.");
  }
  return seed;
}
