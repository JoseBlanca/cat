import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Autosomes, Genotype, SexChromosomes } from "./genotype.ts";
import { AUTOSOMAL_LOCI, classOf, type KitAllele } from "./loci.ts";
import {
  assumptionsOf,
  compareAsRepresentative,
  type Holds,
  holdsOf,
  marksOfPair,
  type PairPart,
  type Part,
  type PhenotypeClass,
  phenotypeClass,
  phenotypeClassKey,
  representativePair,
} from "./phenotypeClass.ts";
import { allelesInView, reactionNorm } from "./reactionNorm.ts";
import {
  ALL_PAIRS,
  genotypeArbitrary,
  type LocusPair,
  pairAt,
  withPair,
} from "./testSupport.ts";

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

const MALE: SexChromosomes = { complement: "XY", x: [{ O: "o" }] };
const RED_MALE: SexChromosomes = { complement: "XY", x: [{ O: "O" }] };
const TORTIE: SexChromosomes = {
  complement: "XX",
  x: [{ O: "O" }, { O: "o" }],
};

/** A cat wild type but at the pairs given, an XY o male unless said. */
function cat(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE,
): Genotype {
  return { autosomes: { ...WILD_AUTOSOMES, ...changes }, sexChromosomes };
}

function classOfCat(g: Genotype): PhenotypeClass {
  return phenotypeClass(reactionNorm(g));
}

/** The class of the wild type, a black mackerel tabby, short-haired. */
const WILD: PhenotypeClass = {
  kind: "coloured",
  orange: "none",
  eumelanin: "black",
  dilute: false,
  agouti: true,
  pattern: "mackerel",
  patternIn: "coat",
  silver: "none",
  tyr: "full",
  white: "none",
  longHair: false,
};

describe("phenotypeClass, a genotype per row (module spec, section 4)", () => {
  test("the wild type: coloured, black, dense, agouti, mackerel over the coat, no silver, full colour, no white, short", () => {
    expect(classOfCat(cat({}))).toEqual(WILD);
  });

  test("W/w+ is white, short", () => {
    expect(classOfCat(cat({ KIT: ["W", "wwt"] }))).toEqual({
      kind: "white",
      longHair: false,
    });
  });

  test("W/w+ c/c is albino, short (decision 5)", () => {
    expect(classOfCat(cat({ KIT: ["W", "wwt"], C: ["c", "c"] }))).toEqual({
      kind: "albino",
      longHair: false,
    });
  });

  test("c/c is albino, short", () => {
    expect(classOfCat(cat({ C: ["c", "c"] }))).toEqual({
      kind: "albino",
      longHair: false,
    });
  });

  test("a/a is black, not agouti, with no pattern", () => {
    expect(classOfCat(cat({ A: ["a", "a"] }))).toEqual({
      ...WILD,
      agouti: false,
      pattern: null,
      patternIn: null,
    });
  });

  test("O/Y b/b is orange all over, its eumelanin and agouti hidden, mackerel", () => {
    expect(classOfCat(cat({ B: ["b", "b"] }, RED_MALE))).toEqual({
      ...WILD,
      orange: "full",
      eumelanin: null,
      agouti: null,
    });
  });

  test("O/Y I/i is silver or smoke with agouti hidden (decision 6)", () => {
    expect(classOfCat(cat({ I: ["I", "i"] }, RED_MALE))).toEqual({
      ...WILD,
      orange: "full",
      eumelanin: null,
      agouti: null,
      silver: "silverOrSmoke",
    });
  });

  test("O/Y a/a I/i is the same class as O/Y I/i: on a coat orange all over, smoke is silver (decision 6)", () => {
    expect(classOfCat(cat({ A: ["a", "a"], I: ["I", "i"] }, RED_MALE))).toEqual(
      classOfCat(cat({ I: ["I", "i"] }, RED_MALE)),
    );
  });

  test("O/o a/a is a tortoiseshell, not agouti, mackerel in its orange patches alone", () => {
    expect(classOfCat(cat({ A: ["a", "a"] }, TORTIE))).toEqual({
      ...WILD,
      orange: "tortie",
      agouti: false,
      patternIn: "orangePatches",
    });
  });

  test("O/o A/A is a tortoiseshell with the pattern over the whole coat", () => {
    expect(classOfCat(cat({}, TORTIE))).toEqual({
      ...WILD,
      orange: "tortie",
    });
  });

  test("a/a I/i is smoke, with no pattern", () => {
    expect(classOfCat(cat({ A: ["a", "a"], I: ["I", "i"] }))).toEqual({
      ...WILD,
      agouti: false,
      pattern: null,
      patternIn: null,
      silver: "smoke",
    });
  });

  test("TiA/TiA tb/tb is ticked, the same class as TiA/TiA", () => {
    const ticked = classOfCat(cat({ Ti: ["TiA", "TiA"] }));
    expect(ticked).toEqual({ ...WILD, pattern: "ticked" });
    expect(classOfCat(cat({ Ti: ["TiA", "TiA"], T: ["tb", "tb"] }))).toEqual(
      ticked,
    );
  });

  test("TiA/Tiwt is ticked with bars on the legs and tail", () => {
    expect(classOfCat(cat({ Ti: ["TiA", "Tiwt"] }))).toEqual({
      ...WILD,
      pattern: "tickedResidual",
    });
  });

  test("tb/tb Sp/sp is blotched", () => {
    expect(classOfCat(cat({ T: ["tb", "tb"], Sp: ["Sp", "sp"] }))).toEqual({
      ...WILD,
      pattern: "blotched",
    });
  });

  test("Sp/sp is spotted", () => {
    expect(classOfCat(cat({ Sp: ["Sp", "sp"] }))).toEqual({
      ...WILD,
      pattern: "spotted",
    });
  });

  test("S/S, S/w+, S/wg and wg/wg are spottingHigh, spottingLow, spottingLow and gloves (decision 7)", () => {
    const white = (kit: Autosomes["KIT"]): unknown => {
      const c = classOfCat(cat({ KIT: kit }));
      return c.kind === "coloured" ? c.white : c.kind;
    };
    expect(white(["S", "S"])).toBe("spottingHigh");
    expect(white(["S", "wwt"])).toBe("spottingLow");
    expect(white(["S", "wg"])).toBe("spottingLow");
    expect(white(["wg", "wg"])).toBe("gloves");
  });

  test("cs/cs is point and cb/cs mink", () => {
    expect(classOfCat(cat({ C: ["cs", "cs"] }))).toEqual({
      ...WILD,
      tyr: "point",
    });
    expect(classOfCat(cat({ C: ["cb", "cs"] }))).toEqual({
      ...WILD,
      tyr: "mink",
    });
  });

  test("l/l is the wild type with long hair", () => {
    expect(classOfCat(cat({ L: ["l", "l"] }))).toEqual({
      ...WILD,
      longHair: true,
    });
  });

  test("a white cat with long hair keeps its hair, and nothing else of its coat", () => {
    expect(
      classOfCat(cat({ KIT: ["W", "W"], L: ["l", "l"], B: ["b", "b"] })),
    ).toEqual({ kind: "white", longHair: true });
  });

  test("W cs/cs, whose eyes TYR forces blue, is in the class white (decision 5)", () => {
    expect(classOfCat(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }))).toEqual(
      classOfCat(cat({ KIT: ["W", "wwt"] })),
    );
  });
});

describe("phenotypeClassKey", () => {
  test("is equal exactly when the classes are equal", () => {
    fc.assert(
      fc.property(genotypeArbitrary, genotypeArbitrary, (a, b) => {
        const ca = classOfCat(a);
        const cb = classOfCat(b);
        const sameKey = phenotypeClassKey(ca) === phenotypeClassKey(cb);
        expect(sameKey).toBe(JSON.stringify(ca) === JSON.stringify(cb));
      }),
      { numRuns: 2000 },
    );
  });

  test("tells apart the classes of the rows above", () => {
    const keys = [
      cat({}),
      cat({ KIT: ["W", "wwt"] }),
      cat({ C: ["c", "c"] }),
      cat({ A: ["a", "a"] }),
      cat({}, RED_MALE),
      cat({ I: ["I", "i"] }, RED_MALE),
      cat({ A: ["a", "a"] }, TORTIE),
      cat({}, TORTIE),
      cat({ Ti: ["TiA", "TiA"] }),
      cat({ T: ["tb", "tb"] }),
      cat({ KIT: ["S", "S"] }),
      cat({ KIT: ["S", "wwt"] }),
      cat({ C: ["cs", "cs"] }),
      cat({ L: ["l", "l"] }),
    ].map((g) => phenotypeClassKey(classOfCat(g)));
    expect(new Set(keys).size).toBe(keys.length);
  });
});

/** The class of dominance of a pair. */
function dominanceClass(p: LocusPair): string {
  return classOf(p.locus, p.pair);
}

describe("phenotypeClass, over random genotypes", () => {
  test("never throws, and depends on a genotype only through the class of dominance at each autosomal locus and the X", () => {
    fc.assert(
      fc.property(
        genotypeArbitrary,
        fc.constantFrom(...AUTOSOMAL_LOCI),
        fc.nat(),
        (g, locus, pick) => {
          const current = pairAt(g, locus);
          const sameClass = ALL_PAIRS.filter(
            (p) =>
              p.locus === locus &&
              dominanceClass(p) === dominanceClass(current),
          );
          const other = sameClass[pick % sameClass.length];
          if (other === undefined) throw new Error("no pair of the class");
          expect(classOfCat(withPair(g, other))).toEqual(classOfCat(g));
        },
      ),
      { numRuns: 3000 },
    );
  });

  test("two genotypes that differ at one locus, hidden in both, share a class; with a different class of dominance shown in both, they differ, but for C under W and A on a silver coat orange all over", () => {
    fc.assert(
      fc.property(
        genotypeArbitrary,
        fc.constantFrom(...AUTOSOMAL_LOCI),
        fc.nat(),
        (g, locus, pick) => {
          const ofLocus = ALL_PAIRS.filter((p) => p.locus === locus);
          const other = ofLocus[pick % ofLocus.length];
          if (other === undefined) throw new Error("no pair");
          const h = withPair(g, other);
          const normG = reactionNorm(g);
          const normH = reactionNorm(h);
          const hiddenInBoth = [normG, normH].every((norm) =>
            allelesInView(norm, locus).every((allele) => !allele.shows),
          );
          if (hiddenInBoth) {
            expect(phenotypeClass(normH)).toEqual(phenotypeClass(normG));
            return;
          }
          const differentClass =
            dominanceClass(pairAt(g, locus)) !== dominanceClass(other);
          const shownInBoth = [normG, normH].every((norm) =>
            allelesInView(norm, locus).some((allele) => allele.shows),
          );
          if (!differentClass || !shownInBoth) return;
          const cUnderW =
            locus === "C" &&
            normG.coat.kind === "white" &&
            normH.coat.kind === "white";
          const aOnSilverOrange =
            locus === "A" &&
            normG.coat.kind === "coloured" &&
            normG.coat.orange.kind === "full" &&
            normG.coat.silver !== "none";
          if (cUnderW || aOnSilverOrange) return;
          expect(phenotypeClassKey(phenotypeClass(normH))).not.toBe(
            phenotypeClassKey(phenotypeClass(normG)),
          );
        },
      ),
      { numRuns: 3000 },
    );
  });
});

describe('the representative of a class (cross.md, section 1, "The kitten that draws a class")', () => {
  const kit = (first: KitAllele, second: KitAllele): PairPart<"KIT"> => ({
    kind: "pair",
    locus: "KIT",
    pair: [first, second],
  });

  test("more wild-type alleles first, before the order of dominance: W/w+ before W/S", () => {
    expect(
      compareAsRepresentative([kit("W", "wwt")], [kit("W", "S")]),
    ).toBeLessThan(0);
    expect(
      compareAsRepresentative([kit("W", "S")], [kit("W", "wwt")]),
    ).toBeGreaterThan(0);
  });

  test("a Y counts as no wild-type allele: o/Y B/B ties with o/o B/b, and the female goes first", () => {
    const male: readonly Part[] = [
      { kind: "x", x: ["o"] },
      { kind: "pair", locus: "B", pair: ["B", "B"] },
    ];
    const female: readonly Part[] = [
      { kind: "x", x: ["o", "o"] },
      { kind: "pair", locus: "B", pair: ["B", "b"] },
    ];
    expect(compareAsRepresentative(female, male)).toBeLessThan(0);
  });

  test("with as many wild-type alleles, the first in order of dominance: B/b before B/b^l", () => {
    const b = (second: "b" | "bl"): PairPart<"B"> => ({
      kind: "pair",
      locus: "B",
      pair: ["B", second],
    });
    expect(compareAsRepresentative([b("b")], [b("bl")])).toBeLessThan(0);
    expect(compareAsRepresentative([b("b")], [b("b")])).toBe(0);
  });

  test("the pair of a class: S/w+ of one copy of S, W/w+ of white, C/C of full colour, I/i of silver", () => {
    expect(representativePair([kit("S", "wg"), kit("S", "wwt")])).toEqual(
      kit("S", "wwt"),
    );
    expect(
      representativePair([
        kit("W", "W"),
        kit("W", "S"),
        kit("W", "wwt"),
        kit("W", "wg"),
      ]),
    ).toEqual(kit("W", "wwt"));
    const c = (second: "C" | "cb" | "cs" | "c"): PairPart<"C"> => ({
      kind: "pair",
      locus: "C",
      pair: ["C", second],
    });
    expect(representativePair([c("C"), c("cb"), c("cs"), c("c")])).toEqual(
      c("C"),
    );
    const silver: PairPart<"I">[] = [
      { kind: "pair", locus: "I", pair: ["I", "I"] },
      { kind: "pair", locus: "I", pair: ["I", "i"] },
    ];
    expect(representativePair(silver)).toEqual(silver[1]);
    expect(() => representativePair([])).toThrow(/defect/);
  });
});

describe("the marks of an assumption (cross.md, section 1)", () => {
  const NONE: Holds = {
    assumedHeterozygote: false,
    assumedPair: false,
    unshownDosage: false,
  };

  test("by genotype: Sp/sp, S/w^g and I/i, each its mark; B/b, Sp/Sp and S/w+ none", () => {
    expect(
      marksOfPair({ kind: "pair", locus: "Sp", pair: ["Sp", "sp"] }),
    ).toEqual(["dominanceAssumed"]);
    expect(
      marksOfPair({ kind: "pair", locus: "KIT", pair: ["S", "wg"] }),
    ).toEqual(["pairAssumed"]);
    expect(marksOfPair({ kind: "pair", locus: "I", pair: ["I", "i"] })).toEqual(
      ["dosageUnshown"],
    );
    expect(marksOfPair({ kind: "pair", locus: "B", pair: ["B", "b"] })).toEqual(
      [],
    );
    expect(
      marksOfPair({ kind: "pair", locus: "Sp", pair: ["Sp", "Sp"] }),
    ).toEqual([]);
    expect(
      marksOfPair({ kind: "pair", locus: "KIT", pair: ["S", "wwt"] }),
    ).toEqual([]);
  });

  test("what a unit's pairs hold: Sp/sp and B/b hold an assumed heterozygote; S/w^g and I/i the others", () => {
    expect(
      holdsOf([
        { kind: "pair", locus: "Sp", pair: ["Sp", "sp"] },
        { kind: "pair", locus: "B", pair: ["B", "b"] },
      ]),
    ).toEqual({ ...NONE, assumedHeterozygote: true });
    expect(
      holdsOf([
        { kind: "pair", locus: "KIT", pair: ["S", "wg"] },
        { kind: "pair", locus: "I", pair: ["I", "i"] },
      ]),
    ).toEqual({ ...NONE, assumedPair: true, unshownDosage: true });
    expect(holdsOf([])).toEqual(NONE);
  });

  test("dominanceAssumed: a spotted class holding Sp/sp; not a mackerel one", () => {
    const holds = [NONE, { ...NONE, assumedHeterozygote: true }];
    expect(assumptionsOf(classOfCat(cat({ Sp: ["Sp", "sp"] })), holds)).toEqual(
      ["dominanceAssumed"],
    );
    expect(assumptionsOf(WILD, holds)).toEqual([]);
  });

  test("pairAssumed: white spotting of one copy of S holding S/w^g, with whiteOverlaps", () => {
    const holds = [{ ...NONE, assumedPair: true }];
    expect(assumptionsOf(classOfCat(cat({ KIT: ["S", "wg"] })), holds)).toEqual(
      ["pairAssumed", "whiteOverlaps"],
    );
  });

  test("pairAssumed never on two copies of S: an S/S class holding S/w^g kittens is marked whiteOverlaps alone", () => {
    expect(
      assumptionsOf(classOfCat(cat({ KIT: ["S", "S"] })), [
        { ...NONE, assumedPair: true },
      ]),
    ).toEqual(["whiteOverlaps"]);
  });

  test("dosageUnshown: a silver or smoke class holding I/i; not a class without silver", () => {
    const holds = [{ ...NONE, unshownDosage: true }];
    expect(assumptionsOf(classOfCat(cat({ I: ["I", "i"] })), holds)).toEqual([
      "dosageUnshown",
    ]);
    expect(assumptionsOf(WILD, holds)).toEqual([]);
  });

  test("whiteOverlaps: white spotting of one or two copies of S; not gloves", () => {
    expect(
      assumptionsOf(classOfCat(cat({ KIT: ["S", "wwt"] })), [NONE]),
    ).toEqual(["whiteOverlaps"]);
    expect(assumptionsOf(classOfCat(cat({ KIT: ["S", "S"] })), [NONE])).toEqual(
      ["whiteOverlaps"],
    );
    expect(
      assumptionsOf(classOfCat(cat({ KIT: ["wg", "wg"] })), [NONE]),
    ).toEqual([]);
  });

  test("a white or albino class carries no mark", () => {
    const all: Holds = {
      assumedHeterozygote: true,
      assumedPair: true,
      unshownDosage: true,
    };
    expect(
      assumptionsOf(classOfCat(cat({ KIT: ["W", "wwt"] })), [all]),
    ).toEqual([]);
    expect(assumptionsOf(classOfCat(cat({ C: ["c", "c"] })), [all])).toEqual(
      [],
    );
  });
});
