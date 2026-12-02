import { describe, expect, test } from "vitest";
import {
  isSeed,
  mulberry32,
  nextBelow,
  nextUnit,
  type Purpose,
  type Stream,
  stream,
  weightedIndex,
} from "./rng.ts";

/** The first `count` values of a stream. */
function first(s: Stream, count: number): number[] {
  return Array.from({ length: count }, () => s.next());
}

/** A stream that gives the values listed, in order, for a draw known in advance. */
function fixed(values: readonly number[]): Stream {
  const queue = [...values];
  return {
    next(): number {
      const value = queue.shift();
      if (value === undefined) throw new Error("the fixed stream ran out");
      return value;
    },
  };
}

describe("the generator, pinned (phenotype.md, section 5)", () => {
  test("raw mulberry32 from state 1 gives 2693262067, 11749833, 2265367787", () => {
    expect(first(mulberry32(1), 3)).toEqual([2693262067, 11749833, 2265367787]);
  });

  test.each<[Purpose, readonly number[]]>([
    ["whiteGrade", [1690131144, 1996882351, 2470819177]],
    ["eyes", [2469920746, 1997741575, 2787710548]],
    ["tortiePatches", [2395068123, 1979679278, 3169222511]],
    ["whiteEdge", [4033141382, 4005074341, 3542595689]],
    ["warmth", [1665468388, 1957395770, 1264071409]],
    ["litter", [2341493822, 1908160950, 278860851]],
  ])(
    "the stream of seed 1 for %s gives its pinned values",
    (purpose, values) => {
      expect(first(stream(1, purpose), 3)).toEqual(values);
    },
  );
});

describe("stream", () => {
  test("the same seed and purpose give the same values", () => {
    for (const seed of [0, 1, 12345, 0xffffffff]) {
      expect(first(stream(seed, "eyes"), 5)).toEqual(
        first(stream(seed, "eyes"), 5),
      );
    }
  });

  test("two purposes of one seed give different values", () => {
    expect(first(stream(7, "eyes"), 3)).not.toEqual(
      first(stream(7, "whiteGrade"), 3),
    );
  });

  test("every value is an integer in [0, 2**32)", () => {
    for (const value of first(stream(0xffffffff, "litter"), 1000)) {
      expect(isSeed(value)).toBe(true);
    }
  });

  test.each([-1, 0x1_0000_0000, 1.5, Number.NaN])(
    "throws a defect on %s, which is not a seed",
    (seed) => {
      expect(() => stream(seed, "eyes")).toThrow(/^cat_coat defect:/);
    },
  );
});

describe("isSeed", () => {
  test("takes the integers from 0 to 2**32 - 1 and nothing else", () => {
    expect([0, 1, 0xffffffff].map(isSeed)).toEqual([true, true, true]);
    expect([-1, 0x1_0000_0000, 0.5, Infinity].map(isSeed)).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });
});

describe("nextUnit", () => {
  test("is the value divided by 2**32", () => {
    expect(nextUnit(fixed([0, 0x8000_0000, 0xffffffff]))).toBe(0);
    expect(nextUnit(fixed([0x8000_0000]))).toBe(0.5);
    expect(nextUnit(fixed([0xffffffff]))).toBeLessThan(1);
  });
});

describe("nextBelow", () => {
  test("maps the value onto [0, n) by floor(r * n / 2**32)", () => {
    expect(nextBelow(fixed([0]), 10_000)).toBe(0);
    expect(nextBelow(fixed([0x8000_0000]), 10_000)).toBe(5000);
    expect(nextBelow(fixed([0xffffffff]), 10_000)).toBe(9999);
    expect(nextBelow(fixed([0xffffffff]), 1)).toBe(0);
  });

  test.each([0, -3, 2.5, 0x10_0001])("throws a defect on n = %s", (n) => {
    expect(() => nextBelow(fixed([0]), n)).toThrow(/^cat_coat defect:/);
  });
});

describe("weightedIndex", () => {
  test("gives the first index whose running sum exceeds the draw", () => {
    // weights 8, 0, 2: total 10; the draw is floor(r * 10 / 2**32).
    const weights = [8, 0, 2];
    expect(weightedIndex(fixed([0]), weights)).toBe(0);
    // r = 0.79 * 2**32 draws 7, still index 0.
    expect(weightedIndex(fixed([0xca3d70a3]), weights)).toBe(0);
    // r = 0.8 * 2**32 draws 8, past the first weight and the zero.
    expect(weightedIndex(fixed([0xcccccccd]), weights)).toBe(2);
    expect(weightedIndex(fixed([0xffffffff]), weights)).toBe(2);
  });

  test("never gives an index of weight zero", () => {
    const s = stream(3, "litter");
    for (let draw = 0; draw < 1000; draw += 1) {
      expect(weightedIndex(s, [0, 5, 0, 5, 0])).toSatisfy(
        (index: number) => index === 1 || index === 3,
      );
    }
  });

  test("throws a defect when no weight is positive", () => {
    expect(() => weightedIndex(fixed([0]), [0, 0, 0])).toThrow(
      /^cat_coat defect:/,
    );
    expect(() => weightedIndex(fixed([0]), [])).toThrow(/^cat_coat defect:/);
  });

  test("throws a defect on a weight that is negative or not an integer", () => {
    expect(() => weightedIndex(fixed([0]), [3, -1])).toThrow(
      /^cat_coat defect:/,
    );
    expect(() => weightedIndex(fixed([0]), [1.5, 2])).toThrow(
      /^cat_coat defect:/,
    );
  });
});
