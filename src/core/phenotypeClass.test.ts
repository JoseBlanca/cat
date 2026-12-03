import fc from "fast-check";
import { describe, expect, test } from "vitest";
import type { Autosomes, Genotype, SexChromosomes } from "./genotype.ts";
import { AUTOSOMAL_LOCI, classOf } from "./loci.ts";
import {
  type PhenotypeClass,
  phenotypeClass,
  phenotypeClassKey,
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
