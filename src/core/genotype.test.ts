import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  canonical,
  type Genotype,
  sameGenotype,
  sexOf,
  wildType,
} from "./genotype.ts";
import { AUTOSOMAL_LOCI } from "./loci.ts";
import { genotypeArbitrary } from "./testSupport.ts";

/** The runs of each property, from a fixed seed so that a failure repeats. */
const PROPERTY_RUNS = { seed: 1, numRuns: 2000 } as const;

const WILD_AUTOSOMES = {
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
} as const;

/** A wild-type genotype with some pairs and X chromosomes replaced. */
function withPairs(
  changes: Partial<Genotype["autosomes"]>,
  sexChromosomes: Genotype["sexChromosomes"] = {
    complement: "XY",
    x: [{ O: "o" }],
  },
): Genotype {
  return { autosomes: { ...WILD_AUTOSOMES, ...changes }, sexChromosomes };
}

describe("sexOf", () => {
  test("XX is a female, XY and XXY are males", () => {
    expect(sexOf("XX")).toBe("female");
    expect(sexOf("XY")).toBe("male");
    expect(sexOf("XXY")).toBe("male");
  });
});

describe("wildType", () => {
  test("an XY wild type has the wild-type pair at every autosomal locus and o on its X", () => {
    expect(wildType("XY")).toEqual({
      autosomes: WILD_AUTOSOMES,
      sexChromosomes: { complement: "XY", x: [{ O: "o" }] },
    });
  });

  test("an XX wild type has o on both X", () => {
    expect(wildType("XX")).toEqual({
      autosomes: WILD_AUTOSOMES,
      sexChromosomes: { complement: "XX", x: [{ O: "o" }, { O: "o" }] },
    });
  });

  test("an XXY wild type has o on both X", () => {
    expect(wildType("XXY")).toEqual({
      autosomes: WILD_AUTOSOMES,
      sexChromosomes: { complement: "XXY", x: [{ O: "o" }, { O: "o" }] },
    });
  });
});

describe("canonical", () => {
  test("b/B becomes B/b", () => {
    expect(canonical(withPairs({ B: ["b", "B"] })).autosomes.B).toEqual([
      "B",
      "b",
    ]);
  });

  test("every autosomal pair is put in order of dominance, and an ordered one is kept", () => {
    const g = withPairs({
      A: ["a", "A"],
      B: ["bl", "b"],
      C: ["c", "cs"],
      D: ["D", "d"],
      I: ["i", "I"],
      T: ["tb", "TM"],
      Ti: ["Tiwt", "TiA"],
      Sp: ["sp", "Sp"],
      KIT: ["wg", "S"],
      L: ["l", "L"],
    });
    expect(canonical(g).autosomes).toEqual({
      A: ["A", "a"],
      B: ["b", "bl"],
      C: ["cs", "c"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      KIT: ["S", "wg"],
      L: ["L", "l"],
    });
  });

  test("an XX cat with o/O becomes O/o", () => {
    const g = withPairs({}, { complement: "XX", x: [{ O: "o" }, { O: "O" }] });
    expect(canonical(g).sexChromosomes).toEqual({
      complement: "XX",
      x: [{ O: "O" }, { O: "o" }],
    });
  });

  test("an XXY cat with o/O becomes O/o", () => {
    const g = withPairs({}, { complement: "XXY", x: [{ O: "o" }, { O: "O" }] });
    expect(canonical(g).sexChromosomes).toEqual({
      complement: "XXY",
      x: [{ O: "O" }, { O: "o" }],
    });
  });

  test("an XY cat keeps its one X", () => {
    const g = withPairs({}, { complement: "XY", x: [{ O: "O" }] });
    expect(canonical(g).sexChromosomes).toEqual({
      complement: "XY",
      x: [{ O: "O" }],
    });
  });

  test("applying it twice equals applying it once", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (g) => {
        expect(canonical(canonical(g))).toEqual(canonical(g));
      }),
      PROPERTY_RUNS,
    );
  });

  test("nothing but the order changes", () => {
    const sorted = (pair: readonly string[]): string[] =>
      pair.toSorted((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    fc.assert(
      fc.property(genotypeArbitrary, (g) => {
        const c = canonical(g);
        for (const locus of AUTOSOMAL_LOCI) {
          expect(sorted(c.autosomes[locus])).toEqual(
            sorted(g.autosomes[locus]),
          );
        }
        expect(c.sexChromosomes.complement).toBe(g.sexChromosomes.complement);
        expect(sorted(c.sexChromosomes.x.map((x) => x.O))).toEqual(
          sorted(g.sexChromosomes.x.map((x) => x.O)),
        );
      }),
      PROPERTY_RUNS,
    );
  });

  test("it does not change the genotype it is given", () => {
    const g = withPairs(
      { B: ["b", "B"] },
      { complement: "XX", x: [{ O: "o" }, { O: "O" }] },
    );
    const copy = structuredClone(g);
    canonical(g);
    expect(g).toEqual(copy);
  });
});

describe("sameGenotype", () => {
  test("a genotype equals a copy of itself", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (g) => {
        expect(sameGenotype(g, structuredClone(g))).toBe(true);
      }),
      PROPERTY_RUNS,
    );
  });

  test("one allele different makes two genotypes differ", () => {
    expect(
      sameGenotype(withPairs({ D: ["D", "d"] }), withPairs({ D: ["D", "D"] })),
    ).toBe(false);
  });

  test("the order of a pair counts, and canonical forms ignore it", () => {
    const motherB = withPairs({ B: ["B", "b"] });
    const fatherB = withPairs({ B: ["b", "B"] });
    expect(sameGenotype(motherB, fatherB)).toBe(false);
    expect(sameGenotype(canonical(motherB), canonical(fatherB))).toBe(true);
  });

  test("the order of the X chromosomes of a female counts", () => {
    const a = withPairs({}, { complement: "XX", x: [{ O: "O" }, { O: "o" }] });
    const b = withPairs({}, { complement: "XX", x: [{ O: "o" }, { O: "O" }] });
    expect(sameGenotype(a, b)).toBe(false);
  });

  test("an XX and an XXY cat with the same alleles differ", () => {
    expect(sameGenotype(wildType("XX"), wildType("XXY"))).toBe(false);
  });
});
