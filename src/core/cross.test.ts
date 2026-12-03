import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  chiSquare,
  classCount,
  type FixedLocus,
  type HiddenMark,
  type Label,
  type Mark,
  MAX_CLASSES,
  type Offspring,
  type OffspringClass,
  offspring,
  type PairLabel,
  type Parents,
  phased,
  sampleCounts,
  sampler,
  hasPhase,
  type View,
} from "./cross.ts";
import { type Fraction, fraction } from "./fraction.ts";
import { type Autosomes, type Genotype, wildType } from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  AUTOSOMAL_LOCI,
  type AutosomalLocus,
  inDominanceOrder,
  LOCUS_ORDER,
  type LocusId,
  type OAllele,
} from "./loci.ts";
import { type PhenotypeClass, phenotypeClass } from "./phenotypeClass.ts";
import { allelesInView, reactionNorm } from "./reactionNorm.ts";
import { nextBelow, stream } from "./rng.ts";
import {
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

/** A mother wild type but at the pairs given, the pairs in her order, her two X. */
function mother(
  changes: Partial<Autosomes>,
  x: readonly [OAllele, OAllele] = ["o", "o"],
): Genotype {
  return {
    autosomes: { ...WILD_AUTOSOMES, ...changes },
    sexChromosomes: { complement: "XX", x: [{ O: x[0] }, { O: x[1] }] },
  };
}

/** A father wild type but at the pairs given, his X. */
function father(changes: Partial<Autosomes>, x: OAllele = "o"): Genotype {
  return {
    autosomes: { ...WILD_AUTOSOMES, ...changes },
    sexChromosomes: { complement: "XY", x: [{ O: x }] },
  };
}

function parents(m: Genotype, f: Genotype): Parents {
  return { mother: phased(m), father: phased(f) };
}

/** Both parents with the same changes, the mother o/o and the father o/Y. */
function both(changes: Partial<Autosomes>): Parents {
  return parents(mother(changes), father(changes));
}

/** The offspring, which the test expects to be under the cap. */
function cross(p: Parents, view: View): Offspring {
  const result = offspring(p, view);
  if (!result.ok) throw new Error(JSON.stringify(result.error));
  return result.value;
}

/** A label in the ids of the alleles: "B/b", "O/o", "O/Y". */
function labelText(label: Label): string {
  switch (label.kind) {
    case "x":
      return label.alleles.length === 2
        ? label.alleles.join("/")
        : `${label.alleles[0]}/Y`;
    case "pair":
      return label.alleles.join("/");
  }
}

function text(f: Fraction): string {
  return `${String(f.num)}/${String(f.den)}`;
}

/** The words of an eumelanin colour, dense or dilute, as the screen spec gives them. */
const COLOUR = {
  black: ["black", "blue"],
  chocolate: ["chocolate", "lilac"],
  cinnamon: ["cinnamon", "fawn"],
} as const;

const PATTERN = {
  mackerel: "mackerel tabby",
  blotched: "classic tabby",
  spotted: "spotted tabby",
  ticked: "ticked tabby",
  tickedResidual: "ticked tabby with bars on the legs and tail",
} as const;

/**
 * A phenotype class in the English words of the screen spec, section 4,
 * so that the rows below read as the module spec's: "black mackerel
 * tabby, with some white", "female: tortoiseshell, black and red, mackerel
 * tabby in the red patches only".
 */
function words(c: PhenotypeClass): string {
  const hair = c.longHair ? ["long hair"] : [];
  if (c.kind !== "coloured") return [c.kind, ...hair].join(", ");
  const dilute = c.dilute ? 1 : 0;
  const red = c.dilute ? "cream" : "red";
  const dark = c.eumelanin === null ? "" : COLOUR[c.eumelanin][dilute];
  const pattern = c.pattern === null ? null : PATTERN[c.pattern];
  let colour: string;
  if (c.orange === "tortie") {
    const tortie = `tortoiseshell, ${dark} and ${red}`;
    colour =
      pattern === null
        ? tortie
        : c.patternIn === "orangePatches"
          ? `${tortie}, ${pattern} in the ${red} patches only`
          : `${tortie}, ${pattern}`;
  } else {
    const base = c.orange === "full" ? red : dark;
    colour = pattern === null ? base : `${base} ${pattern}`;
  }
  const silver = {
    none: [],
    silver: ["silver"],
    smoke: ["smoke"],
    silverOrSmoke: ["silver or smoke"],
  }[c.silver];
  const tyr =
    c.tyr === "full" ? [] : [c.tyr === "point" ? "colourpoint" : c.tyr];
  const white = {
    none: [],
    gloves: ["with gloves"],
    spottingLow: ["with some white"],
    spottingHigh: ["with much white"],
  }[c.white];
  return [colour, ...silver, ...tyr, ...white, ...hair].join(", ");
}

/** A class as a student reads it: its genotypes, or its words with the sex first. */
function classText(c: OffspringClass): string {
  if (c.view === "genotype") return c.labels.map(labelText).join(" ");
  const description = words(c.phenotype);
  return c.sex === null ? description : `${c.sex}: ${description}`;
}

/** Each class as its text and its probability, in the order given. */
function table(o: Offspring): [string, string][] {
  return o.classes.map((c) => [classText(c), text(c.probability)]);
}

/** The fixed loci as text: "O o", "B B/b". */
function fixedText(fixed: readonly FixedLocus[]): string[] {
  return fixed.map((f) =>
    f.locus === "O" ? `O ${f.allele}` : `${f.locus} ${f.alleles.join("/")}`,
  );
}

describe("offspring, the loci in the table (module spec, section 4)", () => {
  test("B/b D/d × B/b D/d: B and D in the table, the other nine fixed", () => {
    const o = cross(both({ B: ["B", "b"], D: ["D", "d"] }), "genotype");
    expect(o.loci).toEqual(["B", "D"]);
    expect(fixedText(o.fixed)).toEqual([
      "O o",
      "C C/C",
      "I i/i",
      "A A/A",
      "T TM/TM",
      "Ti Tiwt/Tiwt",
      "Sp sp/sp",
      "KIT wwt/wwt",
      "L L/L",
    ]);
  });

  test("B/B × b/b: nothing in the table, B fixed at B/b", () => {
    const o = cross(
      parents(mother({ B: ["B", "B"] }), father({ B: ["b", "b"] })),
      "genotype",
    );
    expect(o.loci).toEqual([]);
    expect(fixedText(o.fixed)).toContain("B B/b");
    expect(fixedText(o.fixed)).toHaveLength(11);
  });

  test("B/b × b/b: B in the table, the other ten fixed", () => {
    const o = cross(
      parents(mother({ B: ["B", "b"] }), father({ B: ["b", "b"] })),
      "phenotype",
    );
    expect(o.loci).toEqual(["B"]);
    expect(o.fixed).toHaveLength(10);
  });

  test("o/o × O/Y: O in the table, the ten autosomal loci fixed", () => {
    const o = cross(parents(mother({}), father({}, "O")), "genotype");
    expect(o.loci).toEqual(["O"]);
    expect(o.fixed.map((f) => f.locus)).toEqual([
      "B",
      "C",
      "D",
      "I",
      "A",
      "T",
      "Ti",
      "Sp",
      "KIT",
      "L",
    ]);
  });

  test("O/O × O/Y: nothing in the table, O fixed with O, O/O daughters and O/Y sons", () => {
    const o = cross(
      parents(mother({}, ["O", "O"]), father({}, "O")),
      "genotype",
    );
    expect(o.loci).toEqual([]);
    expect(o.fixed[0]).toEqual({ locus: "O", allele: "O" });
  });

  test("KIT and L are judged one by one: S/w+ L/L × w+/w+ L/L puts KIT alone in the table", () => {
    const o = cross(
      parents(mother({ KIT: ["S", "wwt"] }), father({})),
      "genotype",
    );
    expect(o.loci).toEqual(["KIT"]);
    expect(table(o)).toEqual([
      ["S/wwt", "1/2"],
      ["wwt/wwt", "1/2"],
    ]);
    expect(o.classes.every((c) => c.independent === null)).toBe(true);
  });
});

describe("offspring by genotype (module spec, section 4)", () => {
  test("D/d × D/d gives 1:2:1 (research 7, problem 1)", () => {
    expect(table(cross(both({ D: ["D", "d"] }), "genotype"))).toEqual([
      ["D/D", "1/4"],
      ["D/d", "1/2"],
      ["d/d", "1/4"],
    ]);
  });

  test("B/b D/d × B/b D/d gives 1:2:1:2:4:2:1:2:1 (research 7, problem 2)", () => {
    expect(
      table(cross(both({ B: ["B", "b"], D: ["D", "d"] }), "genotype")),
    ).toEqual([
      ["B/B D/D", "1/16"],
      ["B/B D/d", "1/8"],
      ["B/B d/d", "1/16"],
      ["B/b D/D", "1/8"],
      ["B/b D/d", "1/4"],
      ["B/b d/d", "1/8"],
      ["b/b D/D", "1/16"],
      ["b/b D/d", "1/8"],
      ["b/b d/d", "1/16"],
    ]);
  });

  test("o/o × O/Y gives O/o daughters and o/Y sons (research 7, problem 4)", () => {
    expect(
      table(cross(parents(mother({}), father({}, "O")), "genotype")),
    ).toEqual([
      ["O/o", "1/2"],
      ["o/Y", "1/2"],
    ]);
  });

  test("the reciprocal, O/O × o/Y, gives O/o daughters and O/Y sons", () => {
    expect(
      table(cross(parents(mother({}, ["O", "O"]), father({})), "genotype")),
    ).toEqual([
      ["O/o", "1/2"],
      ["O/Y", "1/2"],
    ]);
  });

  test("O/o × o/Y gives four classes of 1/4", () => {
    expect(
      table(cross(parents(mother({}, ["O", "o"]), father({})), "genotype")),
    ).toEqual([
      ["O/o", "1/4"],
      ["o/o", "1/4"],
      ["O/Y", "1/4"],
      ["o/Y", "1/4"],
    ]);
  });

  test("cb/cb × cs/cs gives every kitten cb/cs (research 7, problem 3)", () => {
    const o = cross(
      parents(mother({ C: ["cb", "cb"] }), father({ C: ["cs", "cs"] })),
      "genotype",
    );
    expect(table(o)).toEqual([["", "1/1"]]);
    expect(fixedText(o.fixed)).toContain("C cb/cs");
  });

  test("B/b × B/bl gives B/B, B/b, B/bl and b/bl, 1/4 each", () => {
    expect(
      table(
        cross(
          parents(mother({ B: ["B", "b"] }), father({ B: ["B", "bl"] })),
          "genotype",
        ),
      ),
    ).toEqual([
      ["B/B", "1/4"],
      ["B/b", "1/4"],
      ["B/bl", "1/4"],
      ["b/bl", "1/4"],
    ]);
  });

  test("Sp/sp × Sp/sp marks Sp/sp as an assumed dominance, and Sp's independence once for the table", () => {
    const o = cross(both({ Sp: ["Sp", "sp"] }), "genotype");
    expect(labelMarks(o)).toEqual([
      ["Sp/Sp", []],
      ["Sp/sp", ["dominanceAssumed"]],
      ["sp/sp", []],
    ]);
    expect(table(o).map(([, p]) => p)).toEqual(["1/4", "1/2", "1/4"]);
    expect(o.independenceAssumed).toEqual(["Sp"]);
  });

  test("S/w+ × w+/wg marks S/wg, resting on S over wg", () => {
    const o = cross(
      parents(mother({ KIT: ["S", "wwt"] }), father({ KIT: ["wwt", "wg"] })),
      "genotype",
    );
    expect(table(o)).toEqual([
      ["S/wwt", "1/4"],
      ["S/wg", "1/4"],
      ["wwt/wwt", "1/4"],
      ["wwt/wg", "1/4"],
    ]);
    expect(labelMarks(o)[1]).toEqual(["S/wg", ["pairAssumed"]]);
    expect(o.independenceAssumed).toEqual([]);
  });

  test("I/i × I/i marks I/i, drawn as I/I", () => {
    const o = cross(both({ I: ["I", "i"] }), "genotype");
    expect(table(o)).toEqual([
      ["I/I", "1/4"],
      ["I/i", "1/2"],
      ["i/i", "1/4"],
    ]);
    expect(labelMarks(o)).toEqual([
      ["I/I", []],
      ["I/i", ["dosageUnshown"]],
      ["i/i", []],
    ]);
  });
});

/** Each class by genotype with the marks of its labels. */
function labelMarks(o: Offspring): [string, Mark[]][] {
  return o.classes.map((c) => [
    classText(c),
    c.view === "genotype" ? c.labels.flatMap((label) => [...label.marks]) : [],
  ]);
}

describe("hasPhase", () => {
  test("only a genotype heterozygous at both KIT and L has a phase", () => {
    const wild = wildType("XX");
    const at = (KIT: Autosomes["KIT"], L: Autosomes["L"]): Genotype => ({
      ...wild,
      autosomes: { ...wild.autosomes, KIT, L },
    });
    expect(hasPhase(at(["S", "wwt"], ["L", "l"]))).toBe(true);
    expect(hasPhase(at(["wwt", "S"], ["l", "L"]))).toBe(true);
    expect(hasPhase(at(["S", "wwt"], ["L", "L"]))).toBe(false);
    expect(hasPhase(at(["S", "S"], ["L", "l"]))).toBe(false);
  });
});

describe("PairLabel", () => {
  test("ties an allele to its locus: the types refuse b, an allele of B, at D", () => {
    // @ts-expect-error -- b is an allele of B, not of D
    const wrong: PairLabel = { kind: "pair", locus: "D", alleles: ["b", "b"] };
    const right: PairLabel = { kind: "pair", locus: "B", alleles: ["b", "b"] };
    expect([wrong.locus, right.locus]).toEqual(["D", "B"]);
  });
});

describe("offspring by phenotype (module spec, section 4)", () => {
  test("a/a B/b D/d × a/a B/b D/d, the first open: black 9/16, blue 3/16, chocolate 3/16, lilac 1/16", () => {
    const o = cross(
      both({ A: ["a", "a"], B: ["B", "b"], D: ["D", "d"] }),
      "phenotype",
    );
    expect(table(o)).toEqual([
      ["black", "9/16"],
      ["blue", "3/16"],
      ["chocolate", "3/16"],
      ["lilac", "1/16"],
    ]);
    expect(o.classes.every((c) => c.independent === null)).toBe(true);
  });

  test("W/w+ × w+/w+: white 1/2, black mackerel tabby 1/2 (research 7, problem 6)", () => {
    expect(
      table(
        cross(parents(mother({ KIT: ["W", "wwt"] }), father({})), "phenotype"),
      ),
    ).toEqual([
      ["white", "1/2"],
      ["black mackerel tabby", "1/2"],
    ]);
  });

  test("a/a W/w+ B/b × a/a W/w+ B/b, dominant epistasis: white 12/16, black 3/16, chocolate 1/16", () => {
    expect(
      table(
        cross(
          both({ A: ["a", "a"], KIT: ["W", "wwt"], B: ["B", "b"] }),
          "phenotype",
        ),
      ),
    ).toEqual([
      ["white", "3/4"],
      ["black", "3/16"],
      ["chocolate", "1/16"],
    ]);
  });

  test("a/a C/c B/b × a/a C/c B/b, recessive epistasis: black 9/16, albino 4/16, chocolate 3/16", () => {
    expect(
      table(
        cross(
          both({ A: ["a", "a"], C: ["C", "c"], B: ["B", "b"] }),
          "phenotype",
        ),
      ),
    ).toEqual([
      ["black", "9/16"],
      ["albino", "1/4"],
      ["chocolate", "3/16"],
    ]);
  });

  test("A/a TM/tb × A/a TM/tb, recessive epistasis: mackerel 9/16, classic 3/16, solid 4/16", () => {
    expect(
      table(cross(both({ A: ["A", "a"], T: ["TM", "tb"] }), "phenotype")),
    ).toEqual([
      ["black mackerel tabby", "9/16"],
      ["black classic tabby", "3/16"],
      ["black", "1/4"],
    ]);
  });

  test("a/a W/w+ C/c × a/a W/w+ C/c: white 9/16, black 3/16, albino 4/16 (decision 5)", () => {
    expect(
      table(
        cross(
          both({ A: ["a", "a"], KIT: ["W", "wwt"], C: ["C", "c"] }),
          "phenotype",
        ),
      ),
    ).toEqual([
      ["white", "9/16"],
      ["black", "3/16"],
      ["albino", "1/4"],
    ]);
  });

  test("a/a W/w+ cs/cs × a/a w+/w+ cs/cs: white 1/2, black colourpoint 1/2, the white kittens' blue eyes splitting nothing", () => {
    expect(
      table(
        cross(
          parents(
            mother({ A: ["a", "a"], KIT: ["W", "wwt"], C: ["cs", "cs"] }),
            father({ A: ["a", "a"], C: ["cs", "cs"] }),
          ),
          "phenotype",
        ),
      ),
    ).toEqual([
      ["white", "1/2"],
      ["black, colourpoint", "1/2"],
    ]);
  });

  test("S/w+ × S/w+ gives 1:2:1, much white, some white and none, both white classes marked as overlapping (decision 7)", () => {
    const o = cross(both({ KIT: ["S", "wwt"] }), "phenotype");
    expect(table(o)).toEqual([
      ["black mackerel tabby, with much white", "1/4"],
      ["black mackerel tabby, with some white", "1/2"],
      ["black mackerel tabby", "1/4"],
    ]);
    expect(phenotypeMarks(o)).toEqual([
      ["whiteOverlaps"],
      ["whiteOverlaps"],
      [],
    ]);
  });

  test("a/a O/o × a/a o/Y: four classes of 1/4, each with its sex", () => {
    expect(
      table(
        cross(
          parents(
            mother({ A: ["a", "a"] }, ["O", "o"]),
            father({ A: ["a", "a"] }),
          ),
          "phenotype",
        ),
      ),
    ).toEqual([
      [
        "female: tortoiseshell, black and red, mackerel tabby in the red patches only",
        "1/4",
      ],
      ["female: black", "1/4"],
      ["male: red mackerel tabby", "1/4"],
      ["male: black", "1/4"],
    ]);
  });

  test("a/a o/o × a/a O/Y: tortoiseshell daughters and black sons", () => {
    expect(
      table(
        cross(
          parents(mother({ A: ["a", "a"] }), father({ A: ["a", "a"] }, "O")),
          "phenotype",
        ),
      ),
    ).toEqual([
      [
        "female: tortoiseshell, black and red, mackerel tabby in the red patches only",
        "1/2",
      ],
      ["male: black", "1/2"],
    ]);
  });

  test("O/O B/b × O/Y B/b: one class, red mackerel tabby, B hidden by orange, inferred", () => {
    const o = cross(
      parents(
        mother({ B: ["B", "b"] }, ["O", "O"]),
        father({ B: ["B", "b"] }, "O"),
      ),
      "phenotype",
    );
    expect(o.loci).toEqual(["B"]);
    expect(table(o)).toEqual([["red mackerel tabby", "1/1"]]);
    const [only] = o.classes;
    expect(only?.view === "phenotype" ? only.hidden : null).toEqual([
      { locus: "B", marks: ["inferred"] },
    ]);
  });

  test("TiA/Tiwt TM/tb × TiA/Tiwt TM/tb: 4:8:3:1, T hidden, stated by ticked and assumed by bars", () => {
    const o = cross(
      both({ Ti: ["TiA", "Tiwt"], T: ["TM", "tb"] }),
      "phenotype",
    );
    expect(table(o)).toEqual([
      ["black ticked tabby", "1/4"],
      ["black ticked tabby with bars on the legs and tail", "1/2"],
      ["black mackerel tabby", "3/16"],
      ["black classic tabby", "1/16"],
    ]);
    expect(
      o.classes.map((c) => (c.view === "phenotype" ? c.hidden : null)),
    ).toEqual([
      [{ locus: "T", marks: ["stated"] }],
      [{ locus: "T", marks: ["assumed"] }],
      [],
      [],
    ]);
  });

  test("B/b × B/bl: black 3/4, chocolate 1/4", () => {
    expect(
      table(
        cross(
          parents(mother({ B: ["B", "b"] }), father({ B: ["B", "bl"] })),
          "phenotype",
        ),
      ),
    ).toEqual([
      ["black mackerel tabby", "3/4"],
      ["chocolate mackerel tabby", "1/4"],
    ]);
  });

  test("B/B × b/b: one class, black mackerel tabby, B fixed at B/b", () => {
    const o = cross(
      parents(mother({ B: ["B", "B"] }), father({ B: ["b", "b"] })),
      "phenotype",
    );
    expect(table(o)).toEqual([["black mackerel tabby", "1/1"]]);
    expect(fixedText(o.fixed)).toContain("B B/b");
  });

  test("Sp/sp × Sp/sp marks the spotted class, which holds Sp/sp", () => {
    const o = cross(both({ Sp: ["Sp", "sp"] }), "phenotype");
    expect(table(o)).toEqual([
      ["black spotted tabby", "3/4"],
      ["black mackerel tabby", "1/4"],
    ]);
    expect(phenotypeMarks(o)).toEqual([["dominanceAssumed"], []]);
    expect(o.independenceAssumed).toEqual(["Sp"]);
  });

  test("S/w+ × w+/wg marks the class with some white, which holds S/wg", () => {
    const o = cross(
      parents(mother({ KIT: ["S", "wwt"] }), father({ KIT: ["wwt", "wg"] })),
      "phenotype",
    );
    expect(table(o)).toEqual([
      ["black mackerel tabby, with some white", "1/2"],
      ["black mackerel tabby", "1/2"],
    ]);
    expect(phenotypeMarks(o)).toEqual([["pairAssumed", "whiteOverlaps"], []]);
  });

  test("I/i × I/i marks the silver class, which holds I/i", () => {
    const o = cross(both({ I: ["I", "i"] }), "phenotype");
    expect(table(o)).toEqual([
      ["black mackerel tabby, silver", "3/4"],
      ["black mackerel tabby", "1/4"],
    ]);
    expect(phenotypeMarks(o)).toEqual([["dosageUnshown"], []]);
  });

  test("O/O I/i × O/Y A/a: red silver tabby and red smoke are one class, silver or smoke (decision 6)", () => {
    const o = cross(
      parents(
        mother({ I: ["I", "i"], A: ["A", "a"] }, ["O", "O"]),
        father({ I: ["I", "i"], A: ["A", "a"] }, "O"),
      ),
      "phenotype",
    );
    expect(table(o)).toEqual([
      ["red mackerel tabby, silver or smoke", "3/4"],
      ["red mackerel tabby", "1/4"],
    ]);
  });

  test("O/o a/a × o/Y a/a with c/c: the albino kittens hide O, inferred", () => {
    const o = cross(
      parents(
        mother({ A: ["a", "a"], C: ["C", "c"] }, ["O", "o"]),
        father({ A: ["a", "a"], C: ["c", "c"] }),
      ),
      "phenotype",
    );
    const albino = o.classes.filter(
      (c) => c.view === "phenotype" && c.phenotype.kind === "albino",
    );
    expect(albino.map(classText)).toEqual(["female: albino", "male: albino"]);
    for (const c of albino) {
      expect(c.view === "phenotype" ? c.hidden : null).toEqual([
        { locus: "O", marks: ["inferred"] },
      ]);
    }
  });
});

function fail(): never {
  throw new Error("a class expected");
}

/** Each class's marks of an assumption, by phenotype. */
function phenotypeMarks(o: Offspring): Mark[][] {
  return o.classes.map((c) => (c.view === "phenotype" ? [...c.marks] : []));
}

describe("offspring, KIT and L linked, r = 27/100", () => {
  type Row = [string, string, string];
  /** Class, probability, probability under independent assortment. */
  function linked(o: Offspring): Row[] {
    return o.classes.map((c) => [
      classText(c),
      text(c.probability),
      c.independent === null ? "null" : text(c.independent),
    ]);
  }
  const SOME = "black mackerel tabby, with some white";
  const MUCH = "black mackerel tabby, with much white";
  const NONE = "black mackerel tabby";
  const testCross = parents(
    mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
    father({ L: ["l", "l"] }),
  );

  test("the test cross S L | w+ l × w+/w+ l/l by genotype gives the mother's gametes, 73/200 parental and 27/200 recombinant", () => {
    const o = cross(testCross, "genotype");
    expect(linked(o)).toEqual([
      ["S/wwt L/l", "73/200", "1/4"],
      ["S/wwt l/l", "27/200", "1/4"],
      ["wwt/wwt L/l", "27/200", "1/4"],
      ["wwt/wwt l/l", "73/200", "1/4"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("the test cross by phenotype: with some white short 73/200, long 27/200; none short 27/200, long 73/200", () => {
    const o = cross(testCross, "phenotype");
    expect(linked(o)).toEqual([
      [SOME, "73/200", "1/4"],
      [`${SOME}, long hair`, "27/200", "1/4"],
      [NONE, "27/200", "1/4"],
      [`${NONE}, long hair`, "73/200", "1/4"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("the other phase, S l | w+ L, exchanges them in both views", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["l", "L"] }),
      father({ L: ["l", "l"] }),
    );
    expect(table(cross(p, "genotype"))).toEqual([
      ["S/wwt L/l", "27/200"],
      ["S/wwt l/l", "73/200"],
      ["wwt/wwt L/l", "73/200"],
      ["wwt/wwt l/l", "27/200"],
    ]);
    expect(table(cross(p, "phenotype"))).toEqual([
      [SOME, "27/200"],
      [`${SOME}, long hair`, "73/200"],
      [NONE, "73/200"],
      [`${NONE}, long hair`, "27/200"],
    ]);
  });

  test("two double heterozygotes S L | w+ l by genotype give w+/w+ l/l and S/S L/L at 5,329/40,000, against 1/16 independent", () => {
    const o = cross(both({ KIT: ["S", "wwt"], L: ["L", "l"] }), "genotype");
    const rows = new Map(linked(o).map(([label, ...rest]) => [label, rest]));
    expect(rows.get("wwt/wwt l/l")).toEqual(["5329/40000", "1/16"]);
    expect(rows.get("S/S L/L")).toEqual(["5329/40000", "1/16"]);
    expect(o.linkageMatters).toBe(true);
  });

  test("two double heterozygotes by phenotype: the six classes worked over 40,000", () => {
    const o = cross(both({ KIT: ["S", "wwt"], L: ["L", "l"] }), "phenotype");
    expect(linked(o)).toEqual([
      [MUCH, text(fraction(9271, 40000)), "3/16"],
      [`${MUCH}, long hair`, text(fraction(729, 40000)), "1/16"],
      [SOME, text(fraction(16058, 40000)), "3/8"],
      [`${SOME}, long hair`, text(fraction(3942, 40000)), "1/8"],
      [NONE, text(fraction(4671, 40000)), "3/16"],
      [`${NONE}, long hair`, text(fraction(5329, 40000)), "1/16"],
    ]);
  });

  test("S/w+ L/l × w+/w+ L/L by phenotype: all short, so exact halves and no linkage", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["L", "L"] }),
    );
    const o = cross(p, "phenotype");
    expect(linked(o)).toEqual([
      [SOME, "1/2", "1/2"],
      [NONE, "1/2", "1/2"],
    ]);
    expect(o.linkageMatters).toBe(false);
  });

  test("the same cross by genotype shows the linkage", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["L", "L"] }),
    );
    const o = cross(p, "genotype");
    expect(table(o)).toEqual([
      ["S/wwt L/L", "73/200"],
      ["S/wwt L/l", "27/200"],
      ["wwt/wwt L/L", "27/200"],
      ["wwt/wwt L/l", "73/200"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("S/w+ L/L × w+/w+ L/l: one parent heterozygous at each, four classes of 1/4", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "L"] }),
      father({ L: ["L", "l"] }),
    );
    const o = cross(p, "genotype");
    expect(table(o)).toEqual([
      ["S/wwt L/L", "1/4"],
      ["S/wwt L/l", "1/4"],
      ["wwt/wwt L/L", "1/4"],
      ["wwt/wwt L/l", "1/4"],
    ]);
    expect(o.linkageMatters).toBe(false);
  });
});

describe("offspring, the representatives", () => {
  test("W/w+ B/b × w+/w+ b/b by genotype draws each class with its own KIT and B", () => {
    const o = cross(
      parents(
        mother({ KIT: ["W", "wwt"], B: ["B", "b"] }),
        father({ B: ["b", "b"] }),
      ),
      "genotype",
    );
    expect(
      o.classes.map((c) => {
        const { B, KIT } = c.representative.autosomes;
        return `${B.join("/")} ${KIT.join("/")}`;
      }),
    ).toEqual(o.classes.map(classText));
  });

  test("the white class of a/a W/w+ B/b × a/a W/w+ B/b draws W/w+ B/b, the commonest, 1/4 against 1/8", () => {
    const o = cross(
      both({ A: ["a", "a"], KIT: ["W", "wwt"], B: ["B", "b"] }),
      "phenotype",
    );
    const white = o.classes[0]?.representative.autosomes;
    expect([white?.KIT, white?.B]).toEqual([
      ["W", "wwt"],
      ["B", "b"],
    ]);
  });

  test("a tie goes to more wild-type alleles, then to the first in order of dominance: B/b × b/bl draws B/b and b/b", () => {
    const p = parents(mother({ B: ["B", "b"] }), father({ B: ["b", "bl"] }));
    for (const view of ["phenotype", "genotype"] as const) {
      const reps = cross(p, view).classes.map((c) =>
        c.representative.autosomes.B.join("/"),
      );
      expect(reps[0]).toBe("B/b");
    }
    expect(
      cross(p, "phenotype").classes.map((c) =>
        c.representative.autosomes.B.join("/"),
      ),
    ).toEqual(["B/b", "b/b"]);
  });

  test("between two kittens of a class equally common, the one with more wild-type alleles draws it: the white class of W/w+ I/i × w+/w+ i/i draws i/i, not I/i", () => {
    const o = cross(
      parents(mother({ KIT: ["W", "wwt"], I: ["I", "i"] }), father({})),
      "phenotype",
    );
    expect(classText(o.classes[0] ?? fail())).toBe("white");
    expect(o.classes[0]?.representative.autosomes.I).toEqual(["i", "i"]);
  });

  test("with O fixed, the representative is a daughter", () => {
    const o = cross(both({ B: ["B", "b"] }), "phenotype");
    expect(
      o.classes.map((c) => c.representative.sexChromosomes.complement),
    ).toEqual(["XX", "XX"]);
  });
});

describe("offspring, the cases a reader might not expect (module spec, section 3)", () => {
  test("nothing in the table: one class of every kitten, probability 1, every locus fixed", () => {
    const p = both({});
    for (const view of ["phenotype", "genotype"] as const) {
      const o = cross(p, view);
      expect(o.loci).toEqual([]);
      expect(o.fixed).toHaveLength(11);
      expect(o.classes.map((c) => text(c.probability))).toEqual(["1/1"]);
    }
    const [only] = cross(p, "genotype").classes;
    expect(only?.key).toBe("all");
  });

  test("two classes alike by genotype are one by phenotype: B/b W/w+ and b/b W/w+ are both white", () => {
    const p = both({ B: ["B", "b"], KIT: ["W", "wwt"] });
    expect(cross(p, "genotype").classes).toHaveLength(9);
    expect(table(cross(p, "phenotype"))).toEqual([
      ["white", "3/4"],
      ["black mackerel tabby", "3/16"],
      ["chocolate mackerel tabby", "1/16"],
    ]);
  });

  test("a fixed locus changes the classes: a/a in both, the pattern loci in the table split no class", () => {
    const o = cross(
      both({ A: ["a", "a"], T: ["TM", "tb"], Sp: ["Sp", "sp"] }),
      "phenotype",
    );
    expect(o.loci).toEqual(["T", "Sp"]);
    expect(table(o)).toEqual([["black", "1/1"]]);
  });

  test("seven loci heterozygous in both are 2,187 classes by genotype, refused with the count, and 192 combinations by phenotype, 48 classes: five patterns, silver, dilute and hair among the agouti, 40, and silver or smoke, dilute and hair among the a/a, 8", () => {
    const p = both({
      A: ["A", "a"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      L: ["L", "l"],
    });
    expect(offspring(p, "genotype")).toEqual({
      ok: false,
      error: { kind: "tooManyClasses", count: 2187 },
    });
    expect(classCount(p, "genotype")).toBe(2187);
    expect(classCount(p, "phenotype")).toBe(192);
    const o = cross(p, "phenotype");
    expect(o.classes).toHaveLength(48);
    expect(o.classOfCombination).toHaveLength(192);
  });

  test("six loci of three genotypes are 729 classes by genotype, over the cap of 512, and 96 combinations by phenotype, under it", () => {
    const p = both({
      A: ["A", "a"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
    });
    expect(MAX_CLASSES).toBe(512);
    expect(offspring(p, "genotype")).toEqual({
      ok: false,
      error: { kind: "tooManyClasses", count: 729 },
    });
    expect(classCount(p, "phenotype")).toBe(96);
    expect(cross(p, "phenotype").classOfCombination).toHaveLength(96);
  });

  test("at the cap: 2⁹ = 512 classes by genotype are given; the father C/c makes 2⁸ × 4 = 1,024, refused with the count", () => {
    const heterozygous: Partial<Autosomes> = {
      A: ["A", "a"],
      B: ["B", "b"],
      C: ["C", "cs"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      L: ["L", "l"],
    };
    const homozygous: Partial<Autosomes> = {
      A: ["A", "A"],
      B: ["B", "B"],
      C: ["C", "C"],
      D: ["D", "D"],
      I: ["i", "i"],
      T: ["TM", "TM"],
      Ti: ["Tiwt", "Tiwt"],
      Sp: ["sp", "sp"],
      L: ["L", "L"],
    };
    const atCap = parents(mother(heterozygous), father(homozygous));
    expect(classCount(atCap, "genotype")).toBe(512);
    const given = offspring(atCap, "genotype");
    expect(given.ok && given.value.classes.length).toBe(512);
    const over = parents(
      mother(heterozygous),
      father({ ...homozygous, C: ["C", "c"] }),
    );
    expect(offspring(over, "genotype")).toEqual({
      ok: false,
      error: { kind: "tooManyClasses", count: 1024 },
    });
  });

  test("a mother who is not XX, or a father who is not XY, is a defect", () => {
    const male = father({});
    const female = mother({});
    expect(() => offspring(parents(male, male), "genotype")).toThrow(
      "cat_coat defect",
    );
    expect(() => offspring(parents(female, female), "phenotype")).toThrow(
      "cat_coat defect",
    );
  });
});

/** Any mother, XX, and any father, XY, their pairs in any order. */
const anyParents: fc.Arbitrary<Parents> = fc
  .tuple(genotypeArbitrary, genotypeArbitrary)
  .map(([m, f]) => {
    const mx = m.sexChromosomes.x;
    const fx = f.sexChromosomes.x;
    return parents(
      {
        ...m,
        sexChromosomes: { complement: "XX", x: [mx[0], mx[1] ?? mx[0]] },
      },
      { ...f, sexChromosomes: { complement: "XY", x: [fx[0]] } },
    );
  });

/**
 * Parents homozygous for the same pair at the loci a flag picks, so that
 * many crosses fall under the cap and the fixed loci vary.
 */
const parentsArbitrary: fc.Arbitrary<Parents> = fc
  .tuple(
    anyParents,
    fc.array(fc.boolean(), {
      minLength: AUTOSOMAL_LOCI.length,
      maxLength: AUTOSOMAL_LOCI.length,
    }),
  )
  .map(([p, flags]) => {
    let m: Genotype = p.mother;
    let f: Genotype = p.father;
    AUTOSOMAL_LOCI.forEach((locus, i) => {
      if (flags[i] !== true) return;
      const homozygous = homozygousOf(pairAt(m, locus));
      m = withPair(m, homozygous);
      f = withPair(f, homozygous);
    });
    return parents(m, f);
  });

/** The pair of the first allele of `p`, twice. */
function homozygousOf(p: LocusPair): LocusPair {
  switch (p.locus) {
    case "A":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "B":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "C":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "D":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "I":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "T":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "Ti":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "Sp":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "KIT":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
    case "L":
      return { locus: p.locus, pair: [p.pair[0], p.pair[0]] };
  }
}

const viewArbitrary = fc.constantFrom<View>("phenotype", "genotype");

/** A locus's own distribution by genotype, from its Punnett square, without linkage. */
function mendelian(locus: AutosomalLocus, p: Parents): Map<string, number> {
  const counts = new Map<string, number>();
  const m: readonly AlleleOf[AutosomalLocus][] = p.mother.autosomes[locus];
  const f: readonly AlleleOf[AutosomalLocus][] = p.father.autosomes[locus];
  for (const a of m) {
    for (const b of f) {
      const key = inDominanceOrder(locus, [a, b]).join("/");
      counts.set(key, (counts.get(key) ?? 0) + 1 / 4);
    }
  }
  return counts;
}

/** The distribution at O by genotype: "O/o", "o/Y". */
function oDistribution(p: Parents): Map<string, number> {
  const counts = new Map<string, number>();
  const fatherO = p.father.sexChromosomes.x[0].O;
  for (const { O } of p.mother.sexChromosomes.x) {
    const daughter = inDominanceOrder("O", [O, fatherO]).join("/");
    counts.set(daughter, (counts.get(daughter) ?? 0) + 1 / 4);
    counts.set(`${O}/Y`, (counts.get(`${O}/Y`) ?? 0) + 1 / 4);
  }
  return counts;
}

/** The alleles at O of the gametes of the parents. */
function oAlleles(p: Parents): Set<string> {
  return new Set([
    ...p.mother.sexChromosomes.x.map((x) => x.O),
    ...p.father.sexChromosomes.x.map((x) => x.O),
  ]);
}

describe("offspring, over random parents", () => {
  test("the classes' probabilities sum to 1 in either view, and the count is what the view computes", () => {
    fc.assert(
      fc.property(parentsArbitrary, viewArbitrary, (p, view) => {
        const result = offspring(p, view);
        const count = classCount(p, view);
        if (!result.ok) {
          expect(result.error).toEqual({ kind: "tooManyClasses", count });
          expect(count).toBeGreaterThan(MAX_CLASSES);
          return;
        }
        expect(count).toBeLessThanOrEqual(MAX_CLASSES);
        const o = result.value;
        if (view === "genotype") {
          expect(o.classes).toHaveLength(count);
          expect(o.classOfCombination).toBeNull();
        } else {
          expect(o.classes.length).toBeLessThanOrEqual(count);
          expect(o.classOfCombination).toHaveLength(count);
        }
        const sum = o.classes.reduce(
          (total, c) => total + c.probability.num / c.probability.den,
          0,
        );
        expect(sum).toBeCloseTo(1, 12);
      }),
      { numRuns: 300 },
    );
  });

  test("a class's marks of a hiding are the union of allelesInView's over every kitten genotype of the class", () => {
    fc.assert(
      fc.property(parentsArbitrary, (p) => {
        const byPhenotype = offspring(p, "phenotype");
        const byGenotype = offspring(p, "genotype");
        if (!byPhenotype.ok || !byGenotype.ok) return;
        const pheno = byPhenotype.value;
        const inTable = new Set<LocusId>(pheno.loci);
        // Each class by genotype is one kitten genotype, at every locus.
        const expected = pheno.classes.map(
          () => new Map<HiddenMark["locus"], Set<string>>(),
        );
        for (const c of byGenotype.value.classes) {
          const g = c.representative;
          const norm = reactionNorm(g);
          const marks = expected[classOfGenotype(pheno, g)];
          if (marks === undefined) throw new Error("a kitten of no class");
          for (const locus of ["O", "B", "T", "Sp"] as const) {
            if (!inTable.has(locus)) continue;
            const found = allelesInView(norm, locus)
              .filter((allele) => !allele.shows)
              .flatMap((allele) => allele.hiddenMarks);
            if (found.length === 0) continue;
            const set = marks.get(locus) ?? new Set<string>();
            for (const mark of found) set.add(mark);
            marks.set(locus, set);
          }
        }
        pheno.classes.forEach((c, i) => {
          if (c.view !== "phenotype") throw new Error("not by phenotype");
          const got = Object.fromEntries(
            c.hidden.map((h) => [h.locus, [...h.marks].sort()]),
          );
          const want = Object.fromEntries(
            [...(expected[i] ?? new Map<string, Set<string>>())].map(
              ([locus, set]) => [locus, [...set].sort()],
            ),
          );
          expect(got).toEqual(want);
        });
      }),
      { numRuns: 300 },
    );
  });

  test("a locus is in the table exactly when two kittens differ at it, and a fixed locus holds every kitten's genotype", () => {
    fc.assert(
      fc.property(parentsArbitrary, (p) => {
        const loci = new Set<LocusId>(cross(both({}), "genotype").loci);
        expect(loci.size).toBe(0);
        const result = offspring(p, "phenotype");
        if (!result.ok) return;
        const o = result.value;
        for (const locus of AUTOSOMAL_LOCI) {
          const dist = mendelian(locus, p);
          expect(o.loci.includes(locus)).toBe(dist.size > 1);
          const fixed = o.fixed.find((f) => f.locus === locus);
          if (dist.size === 1) {
            expect(fixed?.locus === "O" ? null : fixed?.alleles.join("/")).toBe(
              [...dist.keys()][0],
            );
          } else {
            expect(fixed).toBeUndefined();
          }
        }
        const xs = oAlleles(p);
        expect(o.loci.includes("O")).toBe(xs.size > 1);
        if (xs.size === 1) {
          expect(o.fixed[0]).toEqual({ locus: "O", allele: [...xs][0] });
        }
      }),
      { numRuns: 300 },
    );
  });

  test("by genotype, each class's independent probability is the product of each locus's own distribution, and linkage is reported exactly when one differs", () => {
    fc.assert(
      fc.property(parentsArbitrary, (p) => {
        const result = offspring(p, "genotype");
        if (!result.ok) return;
        const o = result.value;
        const linked = o.loci.includes("KIT") && o.loci.includes("L");
        let differs = false;
        for (const c of o.classes) {
          if (!linked) {
            expect(c.independent).toBeNull();
            continue;
          }
          if (c.view !== "genotype" || c.independent === null) {
            throw new Error("a class by genotype with an independent expected");
          }
          const expected = c.labels.reduce(
            (total, label) =>
              total *
              ((label.kind === "x"
                ? oDistribution(p)
                : mendelian(label.locus, p)
              ).get(labelText(label)) ?? 0),
            1,
          );
          expect(c.independent.num / c.independent.den).toBeCloseTo(
            expected,
            12,
          );
          if (text(c.probability) !== text(c.independent)) differs = true;
        }
        expect(o.linkageMatters).toBe(differs);
      }),
      { numRuns: 300 },
    );
  });

  test("by phenotype, the independent probabilities sum to 1 and linkage is reported exactly when one differs", () => {
    fc.assert(
      fc.property(parentsArbitrary, (p) => {
        const result = offspring(p, "phenotype");
        if (!result.ok) return;
        const o = result.value;
        if (!(o.loci.includes("KIT") && o.loci.includes("L"))) {
          expect(o.classes.every((c) => c.independent === null)).toBe(true);
          expect(o.linkageMatters).toBe(false);
          return;
        }
        const sum = o.classes.reduce(
          (total, c) =>
            total +
            (c.independent === null
              ? 0
              : c.independent.num / c.independent.den),
          0,
        );
        expect(sum).toBeCloseTo(1, 12);
        expect(o.linkageMatters).toBe(
          o.classes.some(
            (c) =>
              c.independent !== null &&
              text(c.independent) !== text(c.probability),
          ),
        );
      }),
      { numRuns: 300 },
    );
  });

  test("the representative of each class falls in it", () => {
    fc.assert(
      fc.property(parentsArbitrary, viewArbitrary, (p, view) => {
        const result = offspring(p, view);
        if (!result.ok) return;
        for (const c of result.value.classes) {
          const rep = c.representative;
          if (c.view === "phenotype") {
            expect(phenotypeClass(reactionNorm(rep))).toEqual(c.phenotype);
            if (c.sex !== null) {
              expect(rep.sexChromosomes.complement).toBe(
                c.sex === "female" ? "XX" : "XY",
              );
            }
            continue;
          }
          for (const label of c.labels) {
            if (label.kind === "x") {
              expect(rep.sexChromosomes.x.map((x) => x.O)).toEqual(
                label.alleles,
              );
              continue;
            }
            const pair: readonly string[] = rep.autosomes[label.locus];
            expect(pair).toEqual(label.alleles);
            const alleles: readonly string[] = ALLELES[label.locus];
            expect(alleles.indexOf(pair[0] ?? "")).toBeLessThanOrEqual(
              alleles.indexOf(pair[1] ?? ""),
            );
          }
        }
      }),
      { numRuns: 300 },
    );
  });
});

describe("sampleCounts", () => {
  const dihybrid = both({ B: ["B", "b"], D: ["D", "d"] });

  test("the counts sum to the size", () => {
    const o = cross(dihybrid, "phenotype");
    expect(sampleCounts(dihybrid, o, 137, 99).reduce((a, b) => a + b, 0)).toBe(
      137,
    );
  });

  test("the offspring of other parents is a defect, though its count of classes is the same", () => {
    const o = cross(dihybrid, "phenotype");
    // C/C × C/C and c^s/c^s × C/C both leave C fixed: the same classes.
    const other = parents(
      mother({ B: ["B", "b"], D: ["D", "d"], C: ["cs", "cs"] }),
      father({ B: ["B", "b"], D: ["D", "d"] }),
    );
    expect(() => sampleCounts(other, o, 10, 1)).toThrow("cat_coat defect");
    expect(() => sampler(other, o, 1)).toThrow("cat_coat defect");
    expect(() => sampleCounts(dihybrid, o, 10, 1)).not.toThrow();
  });

  test("a fixed seed, parents and size give fixed counts", () => {
    const o = cross(dihybrid, "phenotype");
    expect(sampleCounts(dihybrid, o, 200, 12345)).toEqual(PINNED_DIHYBRID_200);
  });

  test("the same seed by phenotype counts, in each class, the kittens of the genotypes that fall in it", () => {
    fc.assert(
      fc.property(
        parentsArbitrary,
        fc.integer({ min: 1, max: 300 }),
        fc.nat(),
        (p, size, seed) => {
          const byPhenotype = offspring(p, "phenotype");
          const byGenotype = offspring(p, "genotype");
          if (!byPhenotype.ok || !byGenotype.ok) return;
          const pheno = byPhenotype.value;
          const geno = byGenotype.value;
          const expected = new Array<number>(pheno.classes.length).fill(0);
          const genoCounts = sampleCounts(p, geno, size, seed);
          geno.classes.forEach((c, i) => {
            const target = classOfGenotype(pheno, c.representative);
            expected[target] = (expected[target] ?? 0) + (genoCounts[i] ?? 0);
          });
          expect(sampleCounts(p, pheno, size, seed)).toEqual(expected);
        },
      ),
      { numRuns: 100 },
    );
  });

  test("each kitten takes 22 draws of the stream litter, in the order of the spec: D is the fourth of each parent", () => {
    const p = parents(mother({ D: ["D", "d"] }), father({ D: ["d", "D"] }));
    const o = cross(p, "genotype");
    const seed = 2024;
    const s = stream(seed, "litter");
    const expected = [0, 0, 0];
    for (let kitten = 0; kitten < 50; kitten += 1) {
      const draws = Array.from({ length: 22 }, (_, i) =>
        nextBelow(s, i === 9 || i === 20 ? 100 : 2),
      );
      const m = p.mother.autosomes.D[draws[3] === 0 ? 0 : 1];
      const f = p.father.autosomes.D[draws[14] === 0 ? 0 : 1];
      const dominant = [m, f].filter((allele) => allele === "D").length;
      // D/D, D/d, d/d in the order of the classes.
      expected[2 - dominant] = (expected[2 - dominant] ?? 0) + 1;
    }
    expect(sampleCounts(p, o, 50, seed)).toEqual(expected);
  });

  test("the sex is the father's last draw, X for 0 and Y for 1; the mother's X her last but one of hers", () => {
    const p = parents(mother({}, ["O", "o"]), father({}, "O"));
    const o = cross(p, "genotype");
    const seed = 77;
    const s = stream(seed, "litter");
    // O/O, O/o, O/Y, o/Y: the classes this cross has, in order.
    const expected = new Map([
      ["O/O", 0],
      ["O/o", 0],
      ["O/Y", 0],
      ["o/Y", 0],
    ]);
    for (let kitten = 0; kitten < 60; kitten += 1) {
      const draws = Array.from({ length: 22 }, (_, i) =>
        nextBelow(s, i === 9 || i === 20 ? 100 : 2),
      );
      const fromMother = draws[10] === 0 ? "O" : "o";
      const key =
        draws[21] === 0
          ? fromMother === "O"
            ? "O/O"
            : "O/o"
          : `${fromMother}/Y`;
      expected.set(key, (expected.get(key) ?? 0) + 1);
    }
    expect(table(o).map(([label]) => label)).toEqual([...expected.keys()]);
    expect(sampleCounts(p, o, 60, seed)).toEqual([...expected.values()]);
  });

  test("KIT is the mother's ninth draw, which chromosome; the tenth, below 27 of 100, sends L from the other", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, "genotype");
    const seed = 31;
    const s = stream(seed, "litter");
    const expected = new Map([
      ["S/wwt L/l", 0],
      ["S/wwt l/l", 0],
      ["wwt/wwt L/l", 0],
      ["wwt/wwt l/l", 0],
    ]);
    for (let kitten = 0; kitten < 80; kitten += 1) {
      const draws = Array.from({ length: 22 }, (_, i) =>
        nextBelow(s, i === 9 || i === 20 ? 100 : 2),
      );
      const chromosome = draws[8] === 0 ? 0 : 1;
      const recombines = (draws[9] ?? 100) < 27;
      const kit = p.mother.autosomes.KIT[chromosome];
      const l = p.mother.autosomes.L[recombines ? 1 - chromosome : chromosome];
      const key = `${kit === "S" ? "S/wwt" : "wwt/wwt"} ${l === "L" ? "L/l" : "l/l"}`;
      expected.set(key, (expected.get(key) ?? 0) + 1);
    }
    expect(sampleCounts(p, o, 80, seed)).toEqual([...expected.values()]);
  });

  test("the father's KIT is his own ninth draw and his recombination his own tenth", () => {
    const p = parents(mother({}), father({ KIT: ["S", "wwt"], L: ["L", "l"] }));
    const o = cross(p, "genotype");
    const seed = 31;
    const s = stream(seed, "litter");
    const expected = new Map([
      ["S/wwt L/L", 0],
      ["S/wwt L/l", 0],
      ["wwt/wwt L/L", 0],
      ["wwt/wwt L/l", 0],
    ]);
    for (let kitten = 0; kitten < 80; kitten += 1) {
      const draws = Array.from({ length: 22 }, (_, i) =>
        nextBelow(s, i === 9 || i === 20 ? 100 : 2),
      );
      const chromosome = draws[19] === 0 ? 0 : 1;
      const recombines = (draws[20] ?? 100) < 27;
      const kit = p.father.autosomes.KIT[chromosome];
      const l = p.father.autosomes.L[recombines ? 1 - chromosome : chromosome];
      const key = `${kit === "S" ? "S/wwt" : "wwt/wwt"} ${l === "L" ? "L/L" : "L/l"}`;
      expected.set(key, (expected.get(key) ?? 0) + 1);
    }
    expect(sampleCounts(p, o, 80, seed)).toEqual([...expected.values()]);
  });

  test("every one of the 22 draws lands where the spec puts it, kitten by kitten, for parents heterozygous at each group of loci", () => {
    const heterozygousMother: Partial<Autosomes> = {
      A: ["A", "a"],
      B: ["B", "b"],
      C: ["C", "cb"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      KIT: ["S", "wwt"],
      L: ["L", "l"],
    };
    const heterozygousFather: Partial<Autosomes> = {
      A: ["a", "A"],
      B: ["bl", "b"],
      C: ["cs", "c"],
      D: ["d", "D"],
      I: ["i", "I"],
      T: ["tb", "TM"],
      Ti: ["Tiwt", "TiA"],
      Sp: ["sp", "Sp"],
      KIT: ["wg", "W"],
      L: ["l", "L"],
    };
    // Seed 3 draws exactly 27 for a recombination within these kittens,
    // the mother's at kittens 11, 51 and 108 and the father's at 110.
    const seed = 3;
    const kittens = 120;
    const s = stream(seed, "litter");
    const all = Array.from({ length: kittens }, () =>
      Array.from({ length: 22 }, (_, i) =>
        nextBelow(s, i === 9 || i === 20 ? 100 : 2),
      ),
    );
    expect(all.some((draws) => draws[9] === 27)).toBe(true);
    expect(all.some((draws) => draws[20] === 27)).toBe(true);
    const groups: readonly (readonly AutosomalLocus[])[] = [
      ["B", "C", "D", "A"],
      ["I", "T", "Ti", "Sp"],
      ["KIT", "L"],
    ];
    for (const group of groups) {
      const only = (changes: Partial<Autosomes>): Partial<Autosomes> =>
        Object.fromEntries(
          Object.entries(changes).filter(([locus]) =>
            group.some((one) => one === locus),
          ),
        );
      const withO = group.includes("KIT");
      const p = parents(
        mother(only(heterozygousMother), withO ? ["O", "o"] : ["o", "o"]),
        father(only(heterozygousFather), withO ? "O" : "o"),
      );
      const o = cross(p, "genotype");
      expect(o.loci).toEqual(
        withO ? ["O", ...group] : group.toSorted(editorOrder),
      );
      let previous = new Array<number>(o.classes.length).fill(0);
      all.forEach((draws, kitten) => {
        const counts = sampleCounts(p, o, kitten + 1, seed);
        const index = counts.findIndex((count, i) => count !== previous[i]);
        const got = o.classes[index];
        expect(
          got === undefined ? "" : classText(got),
          `kitten ${String(kitten)}`,
        ).toBe(kittenLabels(p, draws, o.loci));
        previous = [...counts];
      });
    }
  });

  test("a sample of 100 is the first 100 kittens of a sample of 1,000 from the same seed", () => {
    const o = cross(dihybrid, "genotype");
    let previous = sampleCounts(dihybrid, o, 1, 5);
    for (let size = 2; size <= 100; size += 1) {
      const counts = sampleCounts(dihybrid, o, size, 5);
      const added = counts.map((count, i) => count - (previous[i] ?? 0));
      expect(added.filter((n) => n === 1)).toHaveLength(1);
      expect(added.filter((n) => n !== 0 && n !== 1)).toHaveLength(0);
      previous = counts;
    }
    const thousand = sampleCounts(dihybrid, o, 1000, 5);
    previous.forEach((count, i) => {
      expect(thousand[i]).toBeGreaterThanOrEqual(count);
    });
  });

  test.each([
    [
      "the test cross",
      { KIT: ["S", "wwt"], L: ["L", "l"] },
      { L: ["l", "l"] },
      424242,
    ],
    [
      "two double heterozygotes S L | w+ l",
      { KIT: ["S", "wwt"], L: ["L", "l"] },
      { KIT: ["S", "wwt"], L: ["L", "l"] },
      515151,
    ],
  ] as const)(
    "10,000 kittens of %s fall within four standard deviations of the expected counts, in either view",
    (_, m, f, seed) => {
      const p = parents(mother(m), father(f));
      for (const view of ["phenotype", "genotype"] as const) {
        const o = cross(p, view);
        const counts = sampleCounts(p, o, 10_000, seed);
        o.classes.forEach((c, i) => {
          const share = c.probability.num / c.probability.den;
          const expected = 10_000 * share;
          const sd = Math.sqrt(10_000 * share * (1 - share));
          expect(Math.abs((counts[i] ?? 0) - expected)).toBeLessThan(4 * sd);
        });
      }
    },
  );

  test("a sample drawn in pieces, 2,000 kittens at a time, has the counts of one drawn whole", () => {
    const o = cross(dihybrid, "phenotype");
    const pieces = sampler(dihybrid, o, 31337);
    for (const piece of [2000, 2000, 2000, 2000, 1999, 1]) pieces.draw(piece);
    expect(pieces.drawn()).toBe(10_000);
    expect(pieces.counts()).toEqual(sampleCounts(dihybrid, o, 10_000, 31337));
  });

  test("the counts a sampler gives are a copy: drawing more does not change them", () => {
    const o = cross(dihybrid, "genotype");
    const pieces = sampler(dihybrid, o, 5);
    pieces.draw(10);
    const first = pieces.counts();
    pieces.draw(10);
    expect(first.reduce((a, b) => a + b, 0)).toBe(10);
  });

  test("a size that is not a whole number from 1 to 10,000 is a defect", () => {
    const o = cross(dihybrid, "phenotype");
    for (const size of [0, 10_001, 1.5, -3]) {
      expect(() => sampleCounts(dihybrid, o, size, 1)).toThrow(
        "cat_coat defect",
      );
    }
  });

  test("offspring of other parents are a defect", () => {
    const o = cross(dihybrid, "phenotype");
    const other = both({ D: ["D", "d"] });
    expect(() => sampler(other, o, 1)).toThrow("cat_coat defect");
  });
});

/** The index in `o.classes`, by phenotype, of the class of a kitten of genotype `g`. */
function classOfGenotype(o: Offspring, g: Genotype): number {
  const wanted = JSON.stringify(phenotypeClass(reactionNorm(g)));
  const sex = g.sexChromosomes.complement === "XX" ? "female" : "male";
  const index = o.classes.findIndex(
    (c) =>
      c.view === "phenotype" &&
      JSON.stringify(c.phenotype) === wanted &&
      (c.sex === null || c.sex === sex),
  );
  if (index < 0) throw new Error("a genotype in no class by phenotype");
  return index;
}

function editorOrder(a: LocusId, b: LocusId): number {
  return LOCUS_ORDER.indexOf(a) - LOCUS_ORDER.indexOf(b);
}

describe("chiSquare", () => {
  test("30 and 10 against 3/4 and 1/4 of 40: χ² 0, p 1", () => {
    const test = chiSquare([30, 10], [fraction(3, 4), fraction(1, 4)], 40);
    expect(test.statistic).toBeCloseTo(0, 12);
    expect(test.df).toBe(1);
    expect(test.p).toBeCloseTo(1, 12);
    expect(test.smallExpected).toBe(false);
  });

  test("20 and 20 against the same: χ² 13.333, p ≈ 0.00026", () => {
    const test = chiSquare([20, 20], [fraction(3, 4), fraction(1, 4)], 40);
    expect(test.statistic).toBeCloseTo(13.3333, 4);
    expect(test.df).toBe(1);
    expect(test.p).toBeCloseTo(0.00026, 5);
  });

  test("60, 15, 20, 5 against 9:3:3:1 of 100: χ² 1.333, 3 degrees of freedom, p 0.7212", () => {
    const test = chiSquare(
      [60, 15, 20, 5],
      [fraction(9, 16), fraction(3, 16), fraction(3, 16), fraction(1, 16)],
      100,
    );
    expect(test.statistic).toBeCloseTo(1.3333, 4);
    expect(test.df).toBe(3);
    expect(test.p).toBeCloseTo(0.7212, 4);
    expect(test.smallExpected).toBe(false);
  });

  test("7 and 1 against 3/4 and 1/4 of 8 expects 6 and 2: some expected count is under 5", () => {
    expect(
      chiSquare([7, 1], [fraction(3, 4), fraction(1, 4)], 8).smallExpected,
    ).toBe(true);
  });

  test("an expected count of exactly 5 is not small: 15 and 5 against 3/4 and 1/4 of 20", () => {
    expect(
      chiSquare([15, 5], [fraction(3, 4), fraction(1, 4)], 20).smallExpected,
    ).toBe(false);
  });

  // The p-values below are e^(−x/2) Σ (x/2)^i / i! for i below df/2, the
  // closed form for an even number of degrees of freedom, computed apart
  // to 50 digits.
  test.each([
    [10, 15, 0.1320618562877206],
    [10, 3, 0.9814240637778593],
    [100, 120, 0.08440668109369183],
    [100, 80, 0.929664933340605],
  ])("with %i degrees of freedom, χ² = %i has p = %f", (df, statistic, p) => {
    // Two classes' worth of counts give the statistic; the rest match.
    const k = df + 1;
    const size = k * 1000;
    const expected = Array.from({ length: k }, () => fraction(1, k));
    const shift = Math.sqrt((statistic * 1000) / 2);
    const observed = Array.from({ length: k }, (_, i) =>
      i === 0 ? 1000 + shift : i === 1 ? 1000 - shift : 1000,
    );
    const test = chiSquare(observed, expected, size);
    expect(test.statistic).toBeCloseTo(statistic, 9);
    expect(test.df).toBe(df);
    expect(test.p).toBeCloseTo(p, 9);
  });

  test("fewer than two classes is a defect", () => {
    expect(() => chiSquare([8], [fraction(1, 1)], 8)).toThrow(
      "cat_coat defect",
    );
  });
});

/**
 * The genotypes of the class of the kitten that `draws` make, at the
 * loci `loci`: the draws read by hand, as the module spec orders them, for
 * the mother at 0 to 10 and the father at 11 to 21.
 */
function kittenLabels(
  p: Parents,
  draws: readonly number[],
  loci: readonly LocusId[],
): string {
  const at = (parent: 0 | 1, i: number): 0 | 1 =>
    draws[parent * 11 + i] === 0 ? 0 : 1;
  const singles = ["A", "B", "C", "D", "I", "T", "Ti", "Sp"] as const;
  const gamete = (
    g: Genotype,
    parent: 0 | 1,
    locus: AutosomalLocus,
  ): string => {
    const single = singles.findIndex((one) => one === locus);
    if (single >= 0) return g.autosomes[locus][at(parent, single)];
    const chromosome = at(parent, 8);
    const recombines = (draws[parent * 11 + 9] ?? 100) < 27;
    const side = locus === "KIT" || !recombines ? chromosome : 1 - chromosome;
    return g.autosomes[locus][side === 0 ? 0 : 1];
  };
  return loci
    .map((locus) => {
      if (locus === "O") {
        const fromMother = p.mother.sexChromosomes.x[at(0, 10)]?.O ?? "";
        if (at(1, 10) === 1) return `${fromMother}/Y`;
        const fromFather = p.father.sexChromosomes.x[0].O;
        return inDominanceOrder("O", [
          fromMother === "O" ? "O" : "o",
          fromFather,
        ]).join("/");
      }
      const alleles: readonly string[] = ALLELES[locus];
      return [gamete(p.mother, 0, locus), gamete(p.father, 1, locus)]
        .toSorted((a, b) => alleles.indexOf(a) - alleles.indexOf(b))
        .join("/");
    })
    .join(" ");
}

/** The counts of B/b D/d × B/b D/d by phenotype, 200 kittens, seed 12345, in the order 9:3:3:1. */
const PINNED_DIHYBRID_200: readonly number[] = [120, 40, 31, 9];
