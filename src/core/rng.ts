/**
 * The seeded generator: mulberry32, with one stream per purpose
 * (`docs/specs/core/phenotype.md`, section 2; `.claude/skills/coding/core.md`,
 * "The seeded generator"; `docs/architecture.md`, section 13).
 *
 * Integer arithmetic only, `Math.imul`, `>>>` and the four operations on
 * values below 2**53, so that every engine gives the same value for the
 * same seed. No `Math.sin`, `exp`, `log` or `pow` lies on any path from a
 * seed to an outcome.
 */

/** A seed: an integer in [0, 2**32). */
export type Seed = number;

/** 2**32, the number of values of a 32-bit unsigned integer. */
const TWO_POW_32 = 0x1_0000_0000;

/** The largest total of weights for which `r * total` stays below 2**53. */
const MAX_WEIGHT_TOTAL = 0x10_0000;

/** Whether `n` is a seed: an integer in [0, 2**32). */
export function isSeed(n: number): n is Seed {
  return Number.isInteger(n) && n >= 0 && n < TWO_POW_32;
}

/** What a stream is used for; each gives values independent of the others. */
export type Purpose =
  "whiteGrade" | "eyes" | "tortiePatches" | "whiteEdge" | "warmth" | "litter";

/** A generator of 32-bit unsigned integers. Each call advances it. */
export interface Stream {
  /** The next value, an integer in [0, 2**32). */
  next(): number;
}

/**
 * The raw mulberry32 generator from a 32-bit state. Exported for the
 * test that pins it; the core draws through `stream`.
 */
export function mulberry32(state: number): Stream {
  let current = state >>> 0;
  return {
    next(): number {
      current = (current + 0x6d2b79f5) >>> 0;
      let t = current;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return (t ^ (t >>> 14)) >>> 0;
    },
  };
}

/** The 32-bit FNV-1a hash of an ASCII label. */
function fnv1a(label: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < label.length; index += 1) {
    hash ^= label.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/** The final mix of MurmurHash3, so that neighbouring inputs give unrelated outputs. */
function fmix32(value: number): number {
  let h = value >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/**
 * The stream of a seed for one purpose: mulberry32 from
 * `fmix32((seed ^ fnv1a(purpose)) >>> 0)`. Throws on a value that is not
 * a Seed: a defect.
 */
export function stream(seed: Seed, purpose: Purpose): Stream {
  if (!isSeed(seed)) {
    throw new Error(
      `cat_coat defect: a seed must be an integer in [0, 2**32), found ${String(seed)}`,
    );
  }
  return mulberry32(fmix32((seed ^ fnv1a(purpose)) >>> 0));
}

/** A number in [0, 1): the next value divided by 2**32. */
export function nextUnit(s: Stream): number {
  return s.next() / TWO_POW_32;
}

/**
 * An integer in [0, n), `Math.floor(r * n / 2**32)` from the next value
 * `r`, exact for `n` up to 2**20. Throws when `n` is not an integer in
 * [1, 2**20]: a defect.
 */
export function nextBelow(s: Stream, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > MAX_WEIGHT_TOTAL) {
    throw new Error(
      `cat_coat defect: nextBelow needs an integer in [1, 2**20], found ${String(n)}`,
    );
  }
  return Math.floor((s.next() * n) / TWO_POW_32);
}

/**
 * The index drawn with integer weights: the first whose running sum
 * exceeds `nextBelow(s, total)`. Throws when a weight is not a
 * non-negative integer, when none is positive, or when the total passes
 * 2**20: a defect.
 */
export function weightedIndex(s: Stream, weights: readonly number[]): number {
  let total = 0;
  for (const weight of weights) {
    if (!Number.isInteger(weight) || weight < 0) {
      throw new Error(
        `cat_coat defect: a weight must be a non-negative integer, found ${String(weight)}`,
      );
    }
    total += weight;
  }
  if (total === 0) {
    throw new Error("cat_coat defect: weightedIndex needs a positive weight");
  }
  const drawn = nextBelow(s, total);
  let running = 0;
  for (const [index, weight] of weights.entries()) {
    running += weight;
    if (running > drawn) return index;
  }
  throw new Error("cat_coat defect: weightedIndex ran past its weights");
}
