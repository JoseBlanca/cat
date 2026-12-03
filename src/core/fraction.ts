/**
 * Exact fractions of safe integers, for the proportions of a cross: 3/16
 * is what a student checks against their Punnett square, and 0.1875 is
 * not (`docs/specs/core/cross.md`, section 2).
 *
 * Every numerator and denominator, and every intermediate value of the
 * arithmetic, is an integer no larger than `Number.MAX_SAFE_INTEGER`, the
 * largest up to which a JavaScript number holds every integer exactly. A
 * value past it is a defect, thrown, never a rounded number. The largest
 * denominator a cross makes is 200² × 4⁹ = 10,485,760,000: the unit of
 * KIT and L, whose parental chromosomes have probability 73/200, times
 * 1/4 at each of nine more loci (`docs/designs/cross-simulator.md`, D2).
 */

/** A fraction in lowest terms, its denominator positive: 3/16 is `{ num: 3, den: 16 }`. */
export interface Fraction {
  /** The numerator, a safe integer, negative only for a negative fraction. */
  readonly num: number;
  /** The denominator, a positive safe integer, with no factor in common with `num`. */
  readonly den: number;
}

/**
 * The fraction num/den in lowest terms, its sign on the numerator. Throws
 * a defect when either is not a safe integer or `den` is 0.
 */
export function fraction(num: number, den: number): Fraction {
  checked(num);
  checked(den);
  if (den === 0) {
    throw new Error(`cat_coat defect: the fraction ${String(num)}/0`);
  }
  const divisor = gcd(num, den) * (den < 0 ? -1 : 1);
  // 0/den is 0/1, since gcd(0, den) is |den|; "+ 0" turns a -0 into 0.
  return { num: num / divisor + 0, den: den / divisor };
}

/**
 * a + b, exact. The denominators are divided by their greatest common
 * divisor before they multiply; throws a defect when a value on the way
 * passes the largest safe integer.
 */
export function add(a: Fraction, b: Fraction): Fraction {
  const common = gcd(a.den, b.den);
  const den = checked((a.den / common) * b.den);
  const num = checked(
    checked(a.num * (b.den / common)) + checked(b.num * (a.den / common)),
  );
  return fraction(num, den);
}

/**
 * a × b, exact. Each numerator is divided by its common factor with the
 * other's denominator before they multiply, so the product is already in
 * lowest terms; throws a defect when it passes the largest safe integer.
 */
export function multiply(a: Fraction, b: Fraction): Fraction {
  const aNumBDen = gcd(a.num, b.den);
  const bNumADen = gcd(b.num, a.den);
  const num = checked((a.num / aNumBDen) * (b.num / bNumADen));
  const den = checked((a.den / bNumADen) * (b.den / aNumBDen));
  return fraction(num, den);
}

/** The fraction as a number, for arithmetic that need not be exact: 3/16 is 0.1875. */
export function toNumber(f: Fraction): number {
  return f.num / f.den;
}

/**
 * The percentage 100 × f rounded to a whole number, half away from zero,
 * in integer arithmetic: 29/200, 14.5 %, gives 15, where floating point,
 * 29/200 × 100 = 14.499999999999998, would give 14. For f ≥ 0 it is
 * (200 × num + den) ÷ (2 × den), taken down.
 */
export function wholePercent(f: Fraction): number {
  if (f.num < 0) return -wholePercent({ num: -f.num, den: f.den });
  const dividend = checked(checked(200 * f.num) + f.den);
  const divisor = checked(2 * f.den);
  return (dividend - (dividend % divisor)) / divisor;
}

/**
 * Fractions written over one denominator: the numerators, one per
 * fraction in its order, and the denominator they share. Not a `Fraction`,
 * which is in lowest terms: 12/16 is not.
 */
export interface OverCommonDenominator {
  /** Each fraction's numerator over `denominator`, in the order given. */
  readonly numerators: readonly number[];
  /** The least common multiple of the fractions' denominators; 1 for none. */
  readonly denominator: number;
}

/**
 * `fs` over their least common denominator, the form in which a table of
 * a cross writes its proportions, so that 3/4, 3/16 and 1/16 are 12/16,
 * 3/16 and 1/16, the 12:3:1 of a Punnett square (decided by the owner on 3
 * December 2026; `docs/specs/core/cross.md`, section 1, "The proportions
 * of one table"). Throws a defect when a value on the way passes the
 * largest safe integer.
 */
export function overCommonDenominator(
  fs: readonly Fraction[],
): OverCommonDenominator {
  const denominator = fs.reduce(
    (lcm, f) => checked((lcm / gcd(lcm, f.den)) * f.den),
    1,
  );
  return {
    numerators: fs.map((f) => checked(f.num * (denominator / f.den))),
    denominator,
  };
}

/** The greatest common divisor of |a| and |b|; gcd(0, b) is |b|. */
function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) [x, y] = [y, x % y];
  return x;
}

/** `value` itself, or a defect thrown when it is not a safe integer. */
function checked(value: number): number {
  if (!Number.isSafeInteger(value)) {
    throw new Error(
      `cat_coat defect: ${String(value)} is not a safe integer, so a fraction would not be exact`,
    );
  }
  return value;
}
