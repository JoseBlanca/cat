import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  add,
  fraction,
  multiply,
  overCommonDenominator,
  toNumber,
  wholePercent,
} from "./fraction.ts";

describe("fraction", () => {
  test("is kept in lowest terms with a positive denominator", () => {
    expect(fraction(6, 8)).toEqual({ num: 3, den: 4 });
    expect(fraction(3, -4)).toEqual({ num: -3, den: 4 });
    expect(fraction(0, 7)).toEqual({ num: 0, den: 1 });
    expect(fraction(0, -7)).toEqual({ num: 0, den: 1 });
  });

  test("a zero denominator, or a number that is not a safe integer, is a defect", () => {
    expect(() => fraction(1, 0)).toThrow("cat_coat defect");
    expect(() => fraction(0.5, 2)).toThrow("cat_coat defect");
    expect(() => fraction(2 ** 53, 3)).toThrow("cat_coat defect");
  });
});

describe("add and multiply", () => {
  test("1/4 + 1/2 is 3/4, and 3/4 × 3/4 is 9/16", () => {
    expect(add(fraction(1, 4), fraction(1, 2))).toEqual({ num: 3, den: 4 });
    expect(multiply(fraction(3, 4), fraction(3, 4))).toEqual({
      num: 9,
      den: 16,
    });
  });

  test("the largest denominator of a cross, 200² × 4⁹, is exact", () => {
    // (73/200)² for the unit of KIT and L, times 1/4 at each of nine loci.
    let product = multiply(fraction(73, 200), fraction(73, 200));
    for (let locus = 0; locus < 9; locus += 1) {
      product = multiply(product, fraction(1, 4));
    }
    expect(product).toEqual({ num: 5329, den: 10_485_760_000 });
  });

  test("a result past the largest safe integer is a defect, not a rounded number", () => {
    const large = fraction(1, 2 ** 30);
    expect(() => multiply(large, fraction(1, 2 ** 30 - 1))).toThrow(
      "cat_coat defect",
    );
    expect(() => add(large, fraction(1, 2 ** 30 - 1))).toThrow(
      "cat_coat defect",
    );
  });

  test("agree with the arithmetic of big integers, on random fractions up to the largest denominator of a cross", () => {
    const den = fc.oneof(
      fc.integer({ min: 1, max: 2 ** 25 }),
      fc.integer({ min: 1, max: 10_485_760_000 }),
    );
    const part = fc
      .tuple(den, fc.double({ min: 0, max: 1, noNaN: true }))
      .map(([d, share]) => fraction(Math.floor(share * d), d));
    fc.assert(
      fc.property(part, part, (a, b) => {
        const exact = (f: { num: number; den: number }): string =>
          `${String(f.num)}/${String(f.den)}`;
        const bigProduct = reduced(
          BigInt(a.num) * BigInt(b.num),
          BigInt(a.den) * BigInt(b.den),
        );
        const bigSum = reduced(
          BigInt(a.num) * BigInt(b.den) + BigInt(b.num) * BigInt(a.den),
          BigInt(a.den) * BigInt(b.den),
        );
        // Either the safe arithmetic gives the exact result, or it refuses.
        const tryExact = (op: () => { num: number; den: number }): string => {
          try {
            return exact(op());
          } catch {
            return "refused";
          }
        };
        const product = tryExact(() => multiply(a, b));
        const sum = tryExact(() => add(a, b));
        expect([bigProduct, "refused"]).toContain(product);
        expect([bigSum, "refused"]).toContain(sum);
        // Within the safe integers the result is never refused.
        if (fitsSafely(bigProduct)) expect(product).toBe(bigProduct);
        if (fitsSafely(bigSum) && a.den <= 2 ** 25 && b.den <= 2 ** 25) {
          expect(sum).toBe(bigSum);
        }
      }),
    );
  });
});

describe("toNumber", () => {
  test("3/16 is 0.1875", () => {
    expect(toNumber(fraction(3, 16))).toBe(0.1875);
  });
});

describe("wholePercent", () => {
  test.each([
    [29, 200, 15],
    [57, 200, 29],
    [113, 200, 57],
    [73, 200, 37],
    [27, 200, 14],
    [1, 16, 6],
    [1, 1, 100],
    [0, 1, 0],
  ])(
    "%i/%i is %i per cent, half rounded away from zero",
    (num, den, percent) => {
      expect(wholePercent(fraction(num, den))).toBe(percent);
    },
  );

  test("a negative fraction rounds away from zero too", () => {
    expect(wholePercent(fraction(-29, 200))).toBe(-15);
  });
});

/** num/den in lowest terms, written as text. */
function reduced(num: bigint, den: bigint): string {
  let a = num < 0n ? -num : num;
  let b = den;
  while (b !== 0n) [a, b] = [b, a % b];
  const divisor = a === 0n ? den : a;
  return `${String(num / divisor)}/${String(den / divisor)}`;
}

/** Whether both terms of a fraction written as text are safe integers. */
function fitsSafely(text: string): boolean {
  return text
    .split("/")
    .every((term) => BigInt(term) <= BigInt(Number.MAX_SAFE_INTEGER));
}

describe("overCommonDenominator (module spec, section 4)", () => {
  const over = (...pairs: [number, number][]) =>
    overCommonDenominator(pairs.map(([n, d]) => fraction(n, d)));

  test("3/4, 3/16, 1/16 are 12, 3 and 1 over 16: the 12:3:1 of W", () => {
    expect(over([3, 4], [3, 16], [1, 16])).toEqual({
      numerators: [12, 3, 1],
      denominator: 16,
    });
  });

  test("9/16, 3/16, 3/16, 1/16 keep 16; 1/2, 1/2 keep 2; 1 is 1 over 1", () => {
    expect(over([9, 16], [3, 16], [3, 16], [1, 16])).toEqual({
      numerators: [9, 3, 3, 1],
      denominator: 16,
    });
    expect(over([1, 2], [1, 2])).toEqual({
      numerators: [1, 1],
      denominator: 2,
    });
    expect(over([1, 1])).toEqual({ numerators: [1], denominator: 1 });
  });

  test("73/200, 27/200, 27/200, 73/200 keep 200; no fractions are over 1", () => {
    expect(over([73, 200], [27, 200], [27, 200], [73, 200])).toEqual({
      numerators: [73, 27, 27, 73],
      denominator: 200,
    });
    expect(over()).toEqual({ numerators: [], denominator: 1 });
  });

  test("each numerator over the denominator is the fraction given, and no smaller common denominator exists", () => {
    fc.assert(
      fc.property(
        fc.array(
          // Denominators of the kind a cross makes, 2^a × 5^b, as 200 and 4⁹.
          fc.tuple(
            fc.nat({ max: 1000 }),
            fc
              .tuple(fc.nat({ max: 20 }), fc.nat({ max: 4 }))
              .map(([a, b]) => 2 ** a * 5 ** b),
          ),
          { minLength: 1, maxLength: 6 },
        ),
        (pairs) => {
          const fs = pairs.map(([n, d]) => fraction(n, d));
          const { numerators, denominator } = overCommonDenominator(fs);
          fs.forEach((f, i) => {
            expect(fraction(numerators[i] ?? -1, denominator)).toEqual(f);
          });
          // The least common multiple: every denominator divides it, and
          // its quotients by them share no factor, so no smaller one does.
          const quotients = fs.map((f) => denominator / f.den);
          expect(quotients.every(Number.isInteger)).toBe(true);
          const gcd = (x: number, y: number): number =>
            y === 0 ? x : gcd(y, x % y);
          expect(quotients.reduce(gcd, 0)).toBe(1);
        },
      ),
      { numRuns: 200 },
    );
  });
});
