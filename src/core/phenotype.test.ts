import { describe, expect, test } from "vitest";
import type { Autosomes, Genotype } from "./genotype.ts";
import type { KitAllele } from "./loci.ts";
import {
  type Phenotype,
  type PhenotypeEyes,
  phenotype,
  type WhiteGrade,
} from "./phenotype.ts";
import { type ReactionNorm, reactionNorm } from "./reactionNorm.ts";
import { stream, weightedIndex } from "./rng.ts";

const WILD_AUTOSOMES: Autosomes = {
  A: ["A", "A"],
  B: ["B", "B"],
  C: ["C", "C"],
  D: ["D", "D"],
  I: ["i", "i"],
  T: ["TM", "TM"],
  Ti: ["Tiwt", "Tiwt"],
  Sp: ["sp", "sp"],
  KIT: ["wwt", "wwt"],
  L: ["L", "L"],
};

/** A genotype wild type but at the pairs given, an XY o male. */
function cat(changes: Partial<Autosomes>): Genotype {
  return {
    autosomes: { ...WILD_AUTOSOMES, ...changes },
    sexChromosomes: { complement: "XY", x: [{ O: "o" }] },
  };
}

/** The reaction norm of a cat wild type but at the pairs given. */
function norm(changes: Partial<Autosomes>): ReactionNorm {
  return reactionNorm(cat(changes));
}

/** The reaction norm of a cat wild type but at KIT. */
function kit(first: KitAllele, second: KitAllele): ReactionNorm {
  return norm({ KIT: [first, second] });
}

/** The phenotype of a norm for a seed. */
function of(reaction: ReactionNorm, seed: number): Phenotype {
  return phenotype(reaction, { seed });
}

/** The grade drawn for a norm and a seed; the test expects a graded white. */
function gradeOf(reaction: ReactionNorm, seed: number): WhiteGrade {
  const { white } = of(reaction, seed);
  if (white.kind !== "graded") {
    throw new Error(`expected a graded white, found ${white.kind}`);
  }
  return white.grade;
}

/** The eyes of a phenotype, which the test expects to be drawn under W. */
function drawnEyes(
  eyes: PhenotypeEyes,
): Extract<PhenotypeEyes, { kind: "drawnUnderW" }> {
  if (eyes.kind !== "drawnUnderW") {
    throw new Error(`expected eyes drawn under W, found ${eyes.kind}`);
  }
  return eyes;
}

/** The seeds 0 to 9,999, fixed, so that the statistical tests are deterministic. */
const SEEDS = Array.from({ length: 10_000 }, (_, seed) => seed);

/** The frequency of each value among the draws, keyed by value. */
function frequencies<T>(draws: readonly T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const draw of draws) counts.set(draw, (counts.get(draw) ?? 0) + 1);
  return new Map(
    [...counts].map(([value, count]) => [value, count / draws.length]),
  );
}

/** The value drawn most often. */
function mode<T>(freqs: Map<T, number>): T {
  const [first] = [...freqs].toSorted((a, b) => b[1] - a[1]);
  if (first === undefined) throw new Error("no draws");
  return first[0];
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

describe("the same seed gives the same phenotype", () => {
  const NORMS = {
    "S/S": kit("S", "S"),
    "S/w+": kit("S", "wwt"),
    "W/W": kit("W", "W"),
    "W/w+": kit("W", "wwt"),
  };

  test.each(Object.entries(NORMS))("for %s, two calls are equal", (_, n) => {
    for (const seed of [0, 1, 99, 0xffffffff]) {
      expect(of(n, seed)).toEqual(of(n, seed));
    }
  });

  const graded = (
    grade: WhiteGrade,
    share: number,
    nameClass: "low" | "bicolour" | "high",
  ): Phenotype["white"] => ({
    kind: "graded",
    grade,
    share,
    nameClass,
    certainty: "illustrative",
  });
  const goldEyes: PhenotypeEyes = { kind: "fixed", colour: "gold" };
  const underW = (
    outcome: "bothBlue" | "neitherBlue",
    colour: "blue" | "gold",
  ): PhenotypeEyes => ({
    kind: "drawnUnderW",
    outcome,
    left: colour,
    right: colour,
    certainty: "illustrative",
  });
  // Odd eyes: the viewer's left eye is gold, the right is blue.
  const oddEyes: PhenotypeEyes = {
    kind: "drawnUnderW",
    outcome: "odd",
    left: "gold",
    right: "blue",
    certainty: "illustrative",
  };

  // Written as literals once the code ran, on 1 December 2026, and pinned
  // (phenotype.md, section 5): a change is another cat for a shared seed.
  // S/w+ at seed 2^32 - 1 went from grade 7 to 8 with the tails widened on
  // 3 December 2026 (section 8).
  test.each([
    ["S/S", 0, graded(6, 54, "high"), goldEyes],
    ["S/S", 1, graded(7, 61, "high"), goldEyes],
    ["S/S", 0xffffffff, graded(10, 80, "high"), goldEyes],
    ["S/w+", 0, graded(2, 18, "low"), goldEyes],
    ["S/w+", 1, graded(3, 28, "bicolour"), goldEyes],
    ["S/w+", 0xffffffff, graded(8, 67, "high"), goldEyes],
    ["W/W", 0, { kind: "none" }, underW("bothBlue", "blue")],
    ["W/W", 1, { kind: "none" }, underW("bothBlue", "blue")],
    ["W/W", 4, { kind: "none" }, oddEyes],
    ["W/W", 0xffffffff, { kind: "none" }, underW("bothBlue", "blue")],
    ["W/w+", 0, { kind: "none" }, underW("neitherBlue", "gold")],
    ["W/w+", 1, { kind: "none" }, underW("neitherBlue", "gold")],
    ["W/w+", 0xffffffff, { kind: "none" }, underW("neitherBlue", "gold")],
  ] as const)("%s, seed %s, is pinned", (name, seed, white, eyes) => {
    const { white: drawnWhite, eyes: drawnEyesOf } = of(NORMS[name], seed);
    expect({ white: drawnWhite, eyes: drawnEyesOf }).toEqual({ white, eyes });
  });
});

describe("streams are independent", () => {
  test("the grade of an S/w+ cat is the grade drawn alone from its stream", () => {
    const n = kit("S", "wwt");
    // The weights of spottingLow, phenotype.md, section 1.
    const weights = [8, 18, 24, 20, 14, 8, 4, 2, 1, 1];
    for (let seed = 0; seed < 200; seed += 1) {
      const alone = GRADES[weightedIndex(stream(seed, "whiteGrade"), weights)];
      expect(gradeOf(n, seed)).toBe(alone);
    }
  });

  test("neighbouring seeds are unrelated: the same grade in at most 25% of 999 pairs", () => {
    const n = kit("S", "wwt");
    let same = 0;
    for (let seed = 0; seed < 999; seed += 1) {
      if (gradeOf(n, seed) === gradeOf(n, seed + 1)) same += 1;
    }
    expect(same / 999).toBeLessThanOrEqual(0.25);
  });
});

describe("the shapes of the distributions, over seeds 0 to 9,999", () => {
  test("spottingLow (S/w+): every grade 1 to 10, the mode in 2 to 4, each within 0.02 of its weight", () => {
    const n = kit("S", "wwt");
    const freqs = frequencies(SEEDS.map((seed) => gradeOf(n, seed)));
    expect([...freqs.keys()].toSorted((a, b) => a - b)).toEqual([...GRADES]);
    expect([2, 3, 4]).toContain(mode(freqs));
    const weights = [8, 18, 24, 20, 14, 8, 4, 2, 1, 1];
    for (const [index, grade] of GRADES.entries()) {
      expect(
        Math.abs((freqs.get(grade) ?? 0) - (weights[index] ?? NaN) / 100),
        `grade ${String(grade)}`,
      ).toBeLessThanOrEqual(0.02);
    }
  });

  test("spottingHigh (S/S): every grade 1 to 10, the mode in 6 to 9, each within 0.02 of its weight", () => {
    const n = kit("S", "S");
    const freqs = frequencies(SEEDS.map((seed) => gradeOf(n, seed)));
    expect([...freqs.keys()].toSorted((a, b) => a - b)).toEqual([...GRADES]);
    expect([6, 7, 8, 9]).toContain(mode(freqs));
    const weights = [2, 2, 2, 3, 8, 17, 20, 20, 17, 9];
    for (const [index, grade] of GRADES.entries()) {
      expect(
        Math.abs((freqs.get(grade) ?? 0) - (weights[index] ?? NaN) / 100),
        `grade ${String(grade)}`,
      ).toBeLessThanOrEqual(0.02);
    }
  });

  test.each([
    ["W", [70, 18, 12]],
    ["S", [18, 12, 70]],
    ["wwt", [18, 12, 70]],
    ["wg", [18, 12, 70]],
  ] as const)(
    "under W/%s, each outcome is within 0.02 of its weight",
    (partner, weights) => {
      const n = kit("W", partner);
      const freqs = frequencies(
        SEEDS.map((seed) => drawnEyes(of(n, seed).eyes).outcome),
      );
      const [bothBlue, odd, neitherBlue] = weights;
      expect(
        Math.abs((freqs.get("bothBlue") ?? 0) - bothBlue / 100),
      ).toBeLessThanOrEqual(0.02);
      expect(Math.abs((freqs.get("odd") ?? 0) - odd / 100)).toBeLessThanOrEqual(
        0.02,
      );
      expect(
        Math.abs((freqs.get("neitherBlue") ?? 0) - neitherBlue / 100),
      ).toBeLessThanOrEqual(0.02);
    },
  );

  test("more W/W cats than W/w+ cats have a blue eye", () => {
    const blueShare = (n: ReactionNorm): number =>
      SEEDS.filter(
        (seed) => drawnEyes(of(n, seed).eyes).outcome !== "neitherBlue",
      ).length / SEEDS.length;
    expect(blueShare(kit("W", "W"))).toBeGreaterThan(
      blueShare(kit("W", "wwt")),
    );
  });

  test("among odd eyes, the left eye is blue in 45% to 55%", () => {
    const n = kit("W", "W");
    const odd = SEEDS.map((seed) => drawnEyes(of(n, seed).eyes)).filter(
      (eyes) => eyes.outcome === "odd",
    );
    const leftBlue = odd.filter((eyes) => eyes.left === "blue").length;
    expect(odd.length).toBeGreaterThan(1000);
    expect(leftBlue / odd.length).toBeGreaterThanOrEqual(0.45);
    expect(leftBlue / odd.length).toBeLessThanOrEqual(0.55);
    for (const eyes of odd) {
      expect([eyes.left, eyes.right].filter((c) => c === "blue")).toHaveLength(
        1,
      );
    }
  });
});

/** The level of warmth a phenotype drew; the test expects one drawn. */
describe("the tails widened on 3 December 2026 (phenotype.md, section 8)", () => {
  test.each([
    [0, 2, 6],
    [1, 3, 7],
    [7, 2, 6],
    [14, 3, 6],
  ] as const)(
    "seed %s keeps its grades: S/w+ %s and S/S %s, as before the change",
    (seed, sWt, sS) => {
      expect(gradeOf(kit("S", "wwt"), seed)).toBe(sWt);
      expect(gradeOf(kit("S", "S"), seed)).toBe(sS);
    },
  );

  test("S/S, seed 86, has a few white hairs: grade 1, share 8, class low (grade 3 before)", () => {
    expect(of(kit("S", "S"), 86).white).toEqual({
      kind: "graded",
      grade: 1,
      share: 8,
      nameClass: "low",
      certainty: "illustrative",
    });
  });

  test("S/w+, seed 255, looks like a van: grade 10, share 80, class high (grade 7 before)", () => {
    expect(of(kit("S", "wwt"), 255).white).toEqual({
      kind: "graded",
      grade: 10,
      share: 80,
      nameClass: "high",
      certainty: "illustrative",
    });
  });
});

function warmthOf(reaction: ReactionNorm, seed: number): number {
  const { warmth } = of(reaction, seed);
  if (warmth.kind !== "drawn") {
    throw new Error(`expected a drawn warmth, found ${warmth.kind}`);
  }
  return warmth.level;
}

/** A genotype wild type but at the pairs given, with the X chromosomes given. */
function withX(
  changes: Partial<Autosomes>,
  sexChromosomes: Genotype["sexChromosomes"],
): ReactionNorm {
  return reactionNorm({ ...cat(changes), sexChromosomes });
}

describe("the warmth of the coat (phenotype.md, section 1)", () => {
  test("the wild type draws its warmth: level 2 for seed 1 and 3 for seed 7, illustrative", () => {
    expect(of(norm({}), 1).warmth).toEqual({
      kind: "drawn",
      level: 2,
      certainty: "illustrative",
    });
    expect(warmthOf(norm({}), 7)).toBe(3);
  });

  test("each level is drawn within 0.02 of 0.20, over seeds 0 to 9,999", () => {
    const n = norm({});
    const freqs = frequencies(SEEDS.map((seed) => warmthOf(n, seed)));
    for (const level of [1, 2, 3, 4, 5]) {
      expect(
        Math.abs((freqs.get(level) ?? 0) - 0.2),
        `level ${String(level)}`,
      ).toBeLessThanOrEqual(0.02);
    }
  });

  test("the level is the first value of the stream warmth, drawn alone", () => {
    const n = kit("S", "wwt");
    for (const seed of [0, 1, 2, 99]) {
      const alone =
        weightedIndex(stream(seed, "warmth"), [20, 20, 20, 20, 20]) + 1;
      expect(warmthOf(n, seed)).toBe(alone);
    }
  });

  test("a non-orange a/a coat shows no phaeomelanin: warmth none", () => {
    expect(of(norm({ A: ["a", "a"] }), 1).warmth).toEqual({ kind: "none" });
  });

  test("an orange coat draws its warmth, a/a or not, full or tortie", () => {
    const orangeMale = withX(
      { A: ["a", "a"] },
      { complement: "XY", x: [{ O: "O" }] },
    );
    const tortie = withX(
      { A: ["a", "a"] },
      { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
    );
    expect(of(orangeMale, 1).warmth.kind).toBe("drawn");
    expect(of(tortie, 1).warmth.kind).toBe("drawn");
  });

  test("silver and smoke, a cameo among them, draw no warmth", () => {
    const cameo = withX(
      { I: ["I", "i"] },
      { complement: "XY", x: [{ O: "O" }] },
    );
    for (const reaction of [
      norm({ I: ["I", "i"] }),
      norm({ I: ["I", "I"], A: ["a", "a"] }),
      cameo,
    ]) {
      expect(of(reaction, 1).warmth).toEqual({ kind: "none" });
    }
  });

  test("a white coat draws no warmth", () => {
    expect(of(kit("W", "wwt"), 1).warmth).toEqual({ kind: "none" });
    expect(of(norm({ C: ["c", "c"] }), 1).warmth).toEqual({ kind: "none" });
  });

  test("adding the warmth leaves the grade and the eyes of a seed as they were", () => {
    // The grades of S/w+ for seeds 0 and 1, pinned above before the warmth existed.
    expect(gradeOf(kit("S", "wwt"), 0)).toBe(2);
    expect(gradeOf(kit("S", "wwt"), 1)).toBe(3);
  });
});

describe("the cases (phenotype.md, section 5)", () => {
  test("the wild type: no white, the fixed gold eyes, its inputs returned unchanged", () => {
    const n = norm({});
    const environment = { seed: 42 };
    const result = phenotype(n, environment);
    expect(result.white).toEqual({ kind: "none" });
    expect(result.eyes).toEqual({ kind: "fixed", colour: "gold" });
    expect(result.norm).toBe(n);
    expect(result.environment).toBe(environment);
    expect(result.norm).toEqual(norm({}));
    expect(environment).toEqual({ seed: 42 });
  });

  test("the fixed gold is the same for every seed", () => {
    const n = norm({});
    for (let seed = 0; seed < 100; seed += 1) {
      expect(of(n, seed).eyes).toEqual({ kind: "fixed", colour: "gold" });
    }
  });

  test("wg/wg gives gloves for seeds 0 to 99", () => {
    const n = kit("wg", "wg");
    for (let seed = 0; seed < 100; seed += 1) {
      expect(of(n, seed).white).toEqual({ kind: "gloves" });
    }
  });

  test("cs/cs has blue eyes, forced", () => {
    expect(of(norm({ C: ["cs", "cs"] }), 7).eyes).toEqual({
      kind: "forced",
      colour: "blue",
    });
  });

  test("W/w+ cs/cs has blue eyes, forced, and no white spotting", () => {
    const result = of(norm({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), 7);
    expect(result.eyes).toEqual({ kind: "forced", colour: "blue" });
    expect(result.white).toEqual({ kind: "none" });
  });

  test("W/w+ cb/cs has aqua eyes, forced", () => {
    expect(of(norm({ KIT: ["W", "wwt"], C: ["cb", "cs"] }), 7).eyes).toEqual({
      kind: "forced",
      colour: "aqua",
    });
  });

  test("W/w+ has eyes drawn under W, and a non-blue eye is gold", () => {
    const n = kit("W", "wwt");
    let nonBlue = 0;
    for (let seed = 0; seed < 100; seed += 1) {
      const eyes = drawnEyes(of(n, seed).eyes);
      for (const colour of [eyes.left, eyes.right]) {
        expect(["blue", "gold"]).toContain(colour);
        if (colour === "gold") nonBlue += 1;
      }
    }
    expect(nonBlue).toBeGreaterThan(0);
  });

  test("W/w+ cb/cb has eyes drawn under W, not forced gold: some seeds give a blue eye", () => {
    const n = norm({ KIT: ["W", "wwt"], C: ["cb", "cb"] });
    let blue = 0;
    for (let seed = 0; seed < 100; seed += 1) {
      const eyes = drawnEyes(of(n, seed).eyes);
      if (eyes.outcome !== "neitherBlue") blue += 1;
    }
    expect(blue).toBeGreaterThan(0);
  });

  test("c/c S/S has no white spotting: the white coat hides it", () => {
    const n = norm({ C: ["c", "c"], KIT: ["S", "S"] });
    for (let seed = 0; seed < 100; seed += 1) {
      expect(of(n, seed).white).toEqual({ kind: "none" });
    }
  });

  test("S/wg is graded, from spottingLow: the grades of S/w+, seed by seed", () => {
    const sWg = kit("S", "wg");
    const sWt = kit("S", "wwt");
    const grades = new Set<WhiteGrade>();
    for (let seed = 0; seed < 1000; seed += 1) {
      expect(gradeOf(sWg, seed)).toBe(gradeOf(sWt, seed));
      grades.add(gradeOf(sWg, seed));
    }
    expect([...grades].toSorted((a, b) => a - b)).toEqual([...GRADES]);
  });

  test("S/S, seed 1, gives grade 7: share 61, class high", () => {
    expect(of(kit("S", "S"), 1).white).toEqual({
      kind: "graded",
      grade: 7,
      share: 61,
      nameClass: "high",
      certainty: "illustrative",
    });
  });

  test("S/w+, seed 1, gives grade 3: share 28, class bicolour", () => {
    expect(of(kit("S", "wwt"), 1).white).toEqual({
      kind: "graded",
      grade: 3,
      share: 28,
      nameClass: "bicolour",
      certainty: "illustrative",
    });
  });

  test.each([-1, 0x1_0000_0000, 2.5])(
    "throws a defect on the seed %s, which is not a seed",
    (seed) => {
      expect(() => of(norm({}), seed)).toThrow(/^cat_coat defect:/);
    },
  );
});
