import { afterEach, describe, expect, test, vi } from "vitest";
import { randomSeeds } from "./randomSeed.ts";

describe("randomSeeds", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("five seeds come from one call of the random source, in its order", () => {
    const calls: number[] = [];
    vi.spyOn(crypto, "getRandomValues").mockImplementation((array) => {
      if (!(array instanceof Uint32Array)) throw new Error("not a Uint32Array");
      calls.push(array.length);
      array.set([7, 1, 0xffffffff, 0, 42].slice(0, array.length));
      return array;
    });
    expect(randomSeeds(5)).toEqual([7, 1, 0xffffffff, 0, 42]);
    expect(randomSeeds(4)).toEqual([7, 1, 0xffffffff, 0]);
    expect(calls).toEqual([5, 4]);
  });

  test("the browser's own source gives integers in [0, 2**32)", () => {
    const seeds = randomSeeds(4);
    expect(seeds).toHaveLength(4);
    for (const seed of seeds) {
      expect(Number.isInteger(seed)).toBe(true);
      expect(seed).toBeGreaterThanOrEqual(0);
      expect(seed).toBeLessThan(2 ** 32);
    }
  });
});
