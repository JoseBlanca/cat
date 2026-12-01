import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  canonical,
  type Genotype,
  sameGenotype,
  sexOf,
  wildType,
  withComplement,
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

describe("withComplement", () => {
  /** Autosomes that are not wild type, so that a change to them shows. */
  const MIXED: Partial<Genotype["autosomes"]> = {
    B: ["b", "B"],
    D: ["d", "d"],
    KIT: ["S", "wwt"],
  };
  const TORTIE_FEMALE = withPairs(MIXED, {
    complement: "XX",
    x: [{ O: "O" }, { O: "o" }],
  });
  const anySpare = fc.option(
    fc.constantFrom({ O: "O" as const }, { O: "o" as const }),
  );

  test("XX O/o to XY gives O/Y with the spare o", () => {
    expect(withComplement(TORTIE_FEMALE, "XY", null)).toEqual({
      genotype: withPairs(MIXED, { complement: "XY", x: [{ O: "O" }] }),
      spare: { O: "o" },
    });
  });

  test("that male back to XX gives O/o and the spare null", () => {
    const male = withComplement(TORTIE_FEMALE, "XY", null);
    expect(withComplement(male.genotype, "XX", male.spare)).toEqual({
      genotype: TORTIE_FEMALE,
      spare: null,
    });
  });

  test("XY O/Y with no spare to XX gives O/O, a red female and not a tortoiseshell", () => {
    const redMale = withPairs(MIXED, { complement: "XY", x: [{ O: "O" }] });
    expect(withComplement(redMale, "XX", null)).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XX",
        x: [{ O: "O" }, { O: "O" }],
      }),
      spare: null,
    });
  });

  test("XY to XXY takes the spare as the second X", () => {
    const male = withPairs(MIXED, { complement: "XY", x: [{ O: "o" }] });
    expect(withComplement(male, "XXY", { O: "O" })).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XXY",
        x: [{ O: "o" }, { O: "O" }],
      }),
      spare: null,
    });
  });

  test("XX O/o to XXY gives O/o/Y, and the spare null whatever was given", () => {
    expect(withComplement(TORTIE_FEMALE, "XXY", { O: "o" })).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XXY",
        x: [{ O: "O" }, { O: "o" }],
      }),
      spare: null,
    });
  });

  test("XXY to XX keeps both X, and the spare null whatever was given", () => {
    const xxy = withPairs(MIXED, {
      complement: "XXY",
      x: [{ O: "o" }, { O: "O" }],
    });
    expect(withComplement(xxy, "XX", { O: "O" })).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XX",
        x: [{ O: "o" }, { O: "O" }],
      }),
      spare: null,
    });
  });

  test("XXY O/o to XY and back to XXY gives O/o", () => {
    const xxy = withPairs(MIXED, {
      complement: "XXY",
      x: [{ O: "O" }, { O: "o" }],
    });
    const male = withComplement(xxy, "XY", null);
    expect(male).toEqual({
      genotype: withPairs(MIXED, { complement: "XY", x: [{ O: "O" }] }),
      spare: { O: "o" },
    });
    expect(withComplement(male.genotype, "XXY", male.spare)).toEqual({
      genotype: xxy,
      spare: null,
    });
  });

  test("to the same complement, the genotype is unchanged, and the spare kept only when XY", () => {
    fc.assert(
      fc.property(genotypeArbitrary, anySpare, (g, spare) => {
        const { complement } = g.sexChromosomes;
        expect(withComplement(g, complement, spare)).toEqual({
          genotype: g,
          spare: complement === "XY" ? spare : null,
        });
      }),
      PROPERTY_RUNS,
    );
  });

  test("XY o/Y with no spare to XX gives o/o, and to XXY gives o/o/Y", () => {
    const male = withPairs(MIXED, { complement: "XY", x: [{ O: "o" }] });
    expect(withComplement(male, "XX", null)).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XX",
        x: [{ O: "o" }, { O: "o" }],
      }),
      spare: null,
    });
    expect(withComplement(male, "XXY", null)).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XXY",
        x: [{ O: "o" }, { O: "o" }],
      }),
      spare: null,
    });
  });

  test("XY O/Y with no spare to XXY gives O/O/Y and the spare null", () => {
    const redMale = withPairs(MIXED, { complement: "XY", x: [{ O: "O" }] });
    expect(withComplement(redMale, "XXY", null)).toEqual({
      genotype: withPairs(MIXED, {
        complement: "XXY",
        x: [{ O: "O" }, { O: "O" }],
      }),
      spare: null,
    });
  });

  test("XX o/O to XY gives o/Y with the spare O", () => {
    const female = withPairs(MIXED, {
      complement: "XX",
      x: [{ O: "o" }, { O: "O" }],
    });
    expect(withComplement(female, "XY", null)).toEqual({
      genotype: withPairs(MIXED, { complement: "XY", x: [{ O: "o" }] }),
      spare: { O: "O" },
    });
  });

  test("an XX or XXY cat made XY and back, with the spare it gave, is the same cat", () => {
    const femaleOrXxy = genotypeArbitrary.filter(
      (g) => g.sexChromosomes.complement !== "XY",
    );
    fc.assert(
      fc.property(femaleOrXxy, anySpare, (g, spare) => {
        const male = withComplement(g, "XY", spare);
        const back = withComplement(
          male.genotype,
          g.sexChromosomes.complement,
          male.spare,
        );
        expect(back.genotype).toEqual(g);
      }),
      PROPERTY_RUNS,
    );
  });

  test("the result is never a female or an XXY cat with a spare", () => {
    fc.assert(
      fc.property(
        genotypeArbitrary,
        fc.constantFrom("XX" as const, "XY" as const, "XXY" as const),
        anySpare,
        (g, complement, spare) => {
          const result = withComplement(g, complement, spare);
          if (result.genotype.sexChromosomes.complement !== "XY") {
            expect(result.spare).toBeNull();
          }
        },
      ),
      PROPERTY_RUNS,
    );
  });

  test("the autosomes of each result equal those of the input", () => {
    fc.assert(
      fc.property(
        genotypeArbitrary,
        fc.constantFrom("XX" as const, "XY" as const, "XXY" as const),
        anySpare,
        (g, complement, spare) => {
          const result = withComplement(g, complement, spare);
          expect(result.genotype.autosomes).toEqual(g.autosomes);
          expect(result.genotype.sexChromosomes.complement).toBe(complement);
        },
      ),
      PROPERTY_RUNS,
    );
  });

  test("it does not change the genotype it is given", () => {
    const copy = structuredClone(TORTIE_FEMALE);
    withComplement(TORTIE_FEMALE, "XY", null);
    expect(TORTIE_FEMALE).toEqual(copy);
  });
});
