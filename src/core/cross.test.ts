import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  chiSquare,
  classCount,
  type DashLabel,
  type FocusItem,
  type Grouping,
  type Label,
  type Mark,
  MAX_CLASSES,
  type Offspring,
  offspring,
  type Parents,
  phased,
  sampleCounts,
  sampler,
} from "./cross.ts";
import { type Fraction, fraction } from "./fraction.ts";
import type { Autosomes, Genotype } from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  AUTOSOMAL_LOCI,
  type AutosomalLocus,
  inDominanceOrder,
  type LocusId,
  type OAllele,
} from "./loci.ts";
import { nextBelow, stream } from "./rng.ts";
import { genotypeArbitrary } from "./testSupport.ts";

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

/** The offspring, which the test expects to be under the cap. */
function cross(
  p: Parents,
  focus: readonly FocusItem[],
  grouping: Grouping = "dominance",
): Offspring {
  const result = offspring(p, new Set(focus), grouping);
  if (!result.ok) throw new Error(JSON.stringify(result.error));
  return result.value;
}

/**
 * A label as a student reads it, in the ids of the alleles: "B/b", "B/–",
 * "S/wwt or S/wg", "female", "O/o", "O/Y".
 */
function labelText(label: Label): string {
  switch (label.kind) {
    case "sex":
      return label.sex;
    case "x":
      return label.alleles.length === 2
        ? label.alleles.join("/")
        : `${label.alleles[0]}/Y`;
    case "pair":
      return label.alleles.join("/");
    case "dash":
      return `${label.allele}/–`;
    case "either":
      return label.pairs.map((pair) => pair.join("/")).join(" or ");
  }
}

function text(f: Fraction): string {
  return `${String(f.num)}/${String(f.den)}`;
}

/** Each class as its labels and its probability, in the order given. */
function table(o: Offspring): [string, string][] {
  return o.classes.map((c) => [
    c.labels.map(labelText).join(" "),
    text(c.probability),
  ]);
}

/** Each class's marks, by its labels, item by item. */
function marks(o: Offspring): [string, Mark[][]][] {
  return o.classes.map((c) => [
    c.labels.map(labelText).join(" "),
    c.labels.map((label) => [...label.marks]),
  ]);
}

describe("offspring, the crosses worked by hand (module spec, section 4)", () => {
  test("D/d × D/d by genotype gives 1:2:1 (research 7, problem 1)", () => {
    const p = parents(mother({ D: ["D", "d"] }), father({ D: ["D", "d"] }));
    expect(table(cross(p, ["D"], "genotype"))).toEqual([
      ["D/D", "1/4"],
      ["D/d", "1/2"],
      ["d/d", "1/4"],
    ]);
  });

  test("D/d × D/d by dominance gives 3:1", () => {
    const p = parents(mother({ D: ["D", "d"] }), father({ D: ["d", "D"] }));
    expect(table(cross(p, ["D"]))).toEqual([
      ["D/–", "3/4"],
      ["d/d", "1/4"],
    ]);
  });

  test("B/b D/d × B/b D/d by dominance gives 9:3:3:1 (research 7, problem 2)", () => {
    const p = parents(
      mother({ B: ["B", "b"], D: ["D", "d"] }),
      father({ B: ["B", "b"], D: ["D", "d"] }),
    );
    expect(table(cross(p, ["B", "D"]))).toEqual([
      ["B/– D/–", "9/16"],
      ["B/– d/d", "3/16"],
      ["b/b D/–", "3/16"],
      ["b/b d/d", "1/16"],
    ]);
  });

  test("B/b D/d × B/b D/d by genotype gives 1:2:1:2:4:2:1:2:1", () => {
    const p = parents(
      mother({ B: ["B", "b"], D: ["D", "d"] }),
      father({ B: ["B", "b"], D: ["D", "d"] }),
    );
    expect(table(cross(p, ["B", "D"], "genotype"))).toEqual([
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

  test("a black mother and a red father give tortoiseshell daughters and black sons (research 7, problem 4)", () => {
    const p = parents(mother({}, ["o", "o"]), father({}, "O"));
    expect(table(cross(p, ["O"]))).toEqual([
      ["O/o", "1/2"],
      ["o/Y", "1/2"],
    ]);
  });

  test("the reciprocal, a red mother and a black father, gives tortoiseshell daughters and red sons", () => {
    const p = parents(mother({}, ["O", "O"]), father({}, "o"));
    expect(table(cross(p, ["O"]))).toEqual([
      ["O/o", "1/2"],
      ["O/Y", "1/2"],
    ]);
  });

  test("a tortoiseshell mother and a black father give four classes of 1/4", () => {
    const p = parents(mother({}, ["O", "o"]), father({}, "o"));
    expect(table(cross(p, ["O"]))).toEqual([
      ["O/o", "1/4"],
      ["o/o", "1/4"],
      ["O/Y", "1/4"],
      ["o/Y", "1/4"],
    ]);
  });

  test("any cross by sex gives female 1/2 and male 1/2", () => {
    const p = parents(mother({ B: ["b", "B"] }, ["O", "o"]), father({}, "O"));
    expect(table(cross(p, ["sex"]))).toEqual([
      ["female", "1/2"],
      ["male", "1/2"],
    ]);
  });

  test("cb/cb × cs/cs gives every kitten mink, cb/cs (research 7, problem 3)", () => {
    const p = parents(mother({ C: ["cb", "cb"] }), father({ C: ["cs", "cs"] }));
    expect(table(cross(p, ["C"]))).toEqual([["cb/cs", "1/1"]]);
  });

  test("cb/c × cb/cs writes the sepia class out, since cb/– would take in the mink", () => {
    const p = parents(mother({ C: ["cb", "c"] }), father({ C: ["cb", "cs"] }));
    expect(table(cross(p, ["C"]))).toEqual([
      ["cb/cb or cb/c", "1/2"],
      ["cb/cs", "1/4"],
      ["cs/c", "1/4"],
    ]);
  });

  test("B/b × B/bl by dominance: B/– 3/4, and the chocolate b/bl alone", () => {
    const p = parents(mother({ B: ["B", "b"] }), father({ B: ["B", "bl"] }));
    expect(table(cross(p, ["B"]))).toEqual([
      ["B/–", "3/4"],
      ["b/bl", "1/4"],
    ]);
  });

  test("W/w+ B/b × w+/w+ b/b by B and KIT gives four classes of 1/4 (domain spec, teaching presets)", () => {
    const p = parents(
      mother({ KIT: ["W", "wwt"], B: ["B", "b"] }),
      father({ B: ["b", "b"] }),
    );
    expect(table(cross(p, ["B", "KIT"]))).toEqual([
      ["B/b W/wwt", "1/4"],
      ["B/b wwt/wwt", "1/4"],
      ["b/b W/wwt", "1/4"],
      ["b/b wwt/wwt", "1/4"],
    ]);
  });

  test("S/w+ × S/w+ by dominance keeps the two classes of S: 1:2:1", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"] }),
      father({ KIT: ["wwt", "S"] }),
    );
    expect(table(cross(p, ["KIT"]))).toEqual([
      ["S/S", "1/4"],
      ["S/wwt", "1/2"],
      ["wwt/wwt", "1/4"],
    ]);
  });

  test("Sp/sp × Sp/sp marks the assumed dominance and the assumed independence", () => {
    const p = parents(
      mother({ Sp: ["Sp", "sp"] }),
      father({ Sp: ["Sp", "sp"] }),
    );
    const o = cross(p, ["Sp"]);
    expect(table(o)).toEqual([
      ["Sp/–", "3/4"],
      ["sp/sp", "1/4"],
    ]);
    expect(marks(o)).toEqual([
      ["Sp/–", [["dominanceAssumed", "independenceAssumed"]]],
      ["sp/sp", [["independenceAssumed"]]],
    ]);
  });

  test("S/w+ × w+/wg joins S/w+ and S/wg, marked as resting on S over wg", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"] }),
      father({ KIT: ["wwt", "wg"] }),
    );
    const o = cross(p, ["KIT"]);
    expect(table(o)).toEqual([
      ["S/wwt or S/wg", "1/2"],
      ["wwt/–", "1/2"],
    ]);
    expect(marks(o)).toEqual([
      ["S/wwt or S/wg", [["pairAssumed"]]],
      ["wwt/–", [[]]],
    ]);
  });

  test("I/i × I/i marks the class holding I/i, drawn as I/I", () => {
    const p = parents(mother({ I: ["I", "i"] }), father({ I: ["i", "I"] }));
    const o = cross(p, ["I"]);
    expect(table(o)).toEqual([
      ["I/–", "3/4"],
      ["i/i", "1/4"],
    ]);
    expect(marks(o)).toEqual([
      ["I/–", [["dosageUnshown"]]],
      ["i/i", [[]]],
    ]);
  });

  test("I/I × i/i by genotype marks I/i too", () => {
    const p = parents(mother({ I: ["I", "I"] }), father({}));
    expect(marks(cross(p, ["I"], "genotype"))).toEqual([
      ["I/i", [["dosageUnshown"]]],
    ]);
  });
});

describe("Label", () => {
  test("ties an allele to its locus: the types refuse b, an allele of B, at D", () => {
    // @ts-expect-error -- b is an allele of B, not of D
    const wrong: DashLabel = { kind: "dash", locus: "D", allele: "b" };
    const right: DashLabel = { kind: "dash", locus: "B", allele: "b" };
    expect([wrong.locus, right.locus]).toEqual(["D", "B"]);
  });
});

describe("offspring, KIT and L linked, r = 27/100", () => {
  type Row = [string, string, string];
  /** Class, probability, probability under independent assortment. */
  function linked(o: Offspring): Row[] {
    return o.classes.map((c) => [
      c.labels.map(labelText).join(" "),
      text(c.probability),
      c.independent === null ? "null" : text(c.independent),
    ]);
  }

  test("the test cross S L | w+ l × w+/w+ l/l gives the mother's gametes, 73/200 parental and 27/200 recombinant", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    expect(linked(o)).toEqual([
      ["S/wwt L/l", "73/200", "1/4"],
      ["S/wwt l/l", "27/200", "1/4"],
      ["wwt/wwt L/l", "27/200", "1/4"],
      ["wwt/wwt l/l", "73/200", "1/4"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("the other phase, S l | w+ L, exchanges them", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["l", "L"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    expect(table(o)).toEqual([
      ["S/wwt L/l", "27/200"],
      ["S/wwt l/l", "73/200"],
      ["wwt/wwt L/l", "73/200"],
      ["wwt/wwt l/l", "27/200"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("two double heterozygotes S L | w+ l give w+/w+ l/l and S/S L/L at (73/200)², against 1/16 independent", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ KIT: ["S", "wwt"], L: ["L", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    const rows = new Map(linked(o).map(([label, ...rest]) => [label, rest]));
    expect(rows.get("wwt/wwt l/l")).toEqual(["5329/40000", "1/16"]);
    expect(rows.get("S/S L/L")).toEqual(["5329/40000", "1/16"]);
    expect(o.linkageMatters).toBe(true);
  });

  test("S/w+ L/l × w+/w+ L/L by dominance shows no linkage", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["L", "L"] }),
    );
    const o = cross(p, ["KIT", "L"]);
    expect(linked(o)).toEqual([
      ["S/wwt L/–", "1/2", "1/2"],
      ["wwt/wwt L/–", "1/2", "1/2"],
    ]);
    expect(o.linkageMatters).toBe(false);
  });

  test("the same cross by genotype shows it", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["L", "L"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    expect(table(o)).toEqual([
      ["S/wwt L/L", "73/200"],
      ["S/wwt L/l", "27/200"],
      ["wwt/wwt L/L", "27/200"],
      ["wwt/wwt L/l", "73/200"],
    ]);
    expect(o.linkageMatters).toBe(true);
  });

  test("w+/wg L/l × w+/w+ l/l by dominance joins what recombination tells apart", () => {
    const p = parents(
      mother({ KIT: ["wwt", "wg"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT", "L"]);
    expect(table(o)).toEqual([
      ["wwt/– L/l", "1/2"],
      ["wwt/– l/l", "1/2"],
    ]);
    expect(o.linkageMatters).toBe(false);
  });

  test("W/S L/l × W/W L/L by dominance gives one class", () => {
    const p = parents(
      mother({ KIT: ["W", "S"], L: ["L", "l"] }),
      father({ KIT: ["W", "W"], L: ["L", "L"] }),
    );
    const o = cross(p, ["KIT", "L"]);
    expect(table(o)).toEqual([["W/– L/–", "1/1"]]);
    expect(o.linkageMatters).toBe(false);
  });

  test("the test cross by KIT alone is 1:1, and L's summary is Mendelian", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT"]);
    expect(linked(o)).toEqual([
      ["S/wwt", "1/2", "null"],
      ["wwt/wwt", "1/2", "null"],
    ]);
    const l = o.summaries.find((s) => s.item === "L");
    expect(
      l?.parts.map((part) => [labelText(part.label), text(part.probability)]),
    ).toEqual([
      ["L/l", "1/2"],
      ["l/l", "1/2"],
    ]);
    expect(o.linkageMatters).toBe(false);
  });

  test("S/w+ L/L × w+/w+ L/l: one parent heterozygous at each, four classes of 1/4", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "L"] }),
      father({ L: ["L", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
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
  test("W/w+ × w+/w+ at KIT, out of focus, draws every class coloured, w+/w+", () => {
    const p = parents(
      mother({ KIT: ["W", "wwt"], B: ["B", "b"] }),
      father({ B: ["B", "b"] }),
    );
    const o = cross(p, ["B"]);
    expect(o.classes.map((c) => c.representative.autosomes.KIT)).toEqual([
      ["wwt", "wwt"],
      ["wwt", "wwt"],
    ]);
  });

  test("the test cross by KIT alone draws S/w+ short-haired and w+/w+ long-haired, as linkage makes them commonest", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT"]);
    expect(
      o.classes.map((c) => [
        c.representative.autosomes.KIT,
        c.representative.autosomes.L,
      ]),
    ).toEqual([
      [
        ["S", "wwt"],
        ["L", "l"],
      ],
      [
        ["wwt", "wwt"],
        ["l", "l"],
      ],
    ]);
  });

  test("a tie goes to more wild-type alleles, then to the first in order of dominance: B/b × b/bl by B draws B/b and b/b", () => {
    const p = parents(mother({ B: ["B", "b"] }), father({ B: ["b", "bl"] }));
    const o = cross(p, ["B"]);
    expect(table(o)).toEqual([
      ["B/–", "1/2"],
      ["b/–", "1/2"],
    ]);
    expect(o.classes.map((c) => c.representative.autosomes.B)).toEqual([
      ["B", "b"],
      ["b", "b"],
    ]);
  });

  test("the representative is in order of dominance, of the sex of its class", () => {
    const p = parents(mother({ B: ["b", "B"] }, ["o", "O"]), father({}, "O"));
    const o = cross(p, ["O", "B"], "genotype");
    const tortie = o.classes.find(
      (c) => c.key.includes("O:O/o") && c.key.includes("B:B/b"),
    );
    expect(tortie?.representative.sexChromosomes).toEqual({
      complement: "XX",
      x: [{ O: "O" }, { O: "o" }],
    });
    expect(tortie?.representative.autosomes.B).toEqual(["B", "b"]);
  });
});

describe("offspring, the cases a reader might not expect (module spec, section 3)", () => {
  test("nothing in focus gives one class of every kitten, and every item in the summaries", () => {
    const p = parents(mother({ B: ["B", "b"] }), father({}));
    const o = cross(p, []);
    expect(o.classes).toHaveLength(1);
    expect(o.classes[0]?.labels).toEqual([]);
    expect(o.classes[0]?.probability).toEqual(fraction(1, 1));
    expect(o.summaries.map((s) => s.item)).toEqual([
      "sex",
      "O",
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

  test("the sex beside O adds nothing: O's classes carry it, and the sex is no summary", () => {
    const p = parents(mother({}, ["O", "o"]), father({}, "o"));
    const withSex = cross(p, ["sex", "O"]);
    const alone = cross(p, ["O"]);
    expect(withSex).toEqual(alone);
    expect(withSex.focus).toEqual(["O"]);
    expect(withSex.summaries.map((s) => s.item)).not.toContain("sex");
  });

  test("a locus out of focus is summarised by genotype, one part when every kitten is the same", () => {
    const p = parents(mother({ KIT: ["S", "wwt"], C: ["C", "C"] }), father({}));
    const o = cross(p, ["B"]);
    const summary = (item: FocusItem): [string, string][] | undefined =>
      o.summaries
        .find((s) => s.item === item)
        ?.parts.map((part) => [labelText(part.label), text(part.probability)]);
    expect(summary("KIT")).toEqual([
      ["S/wwt", "1/2"],
      ["wwt/wwt", "1/2"],
    ]);
    expect(summary("C")).toEqual([["C/C", "1/1"]]);
    expect(summary("sex")).toEqual([
      ["female", "1/2"],
      ["male", "1/2"],
    ]);
  });

  test("the summary of Sp carries its marks", () => {
    const p = parents(mother({ Sp: ["Sp", "sp"] }), father({}));
    const sp = cross(p, []).summaries.find((s) => s.item === "Sp");
    expect(
      sp?.parts.map((part) => [labelText(part.label), part.label.marks]),
    ).toEqual([
      ["Sp/sp", ["dominanceAssumed", "independenceAssumed"]],
      ["sp/sp", ["independenceAssumed"]],
    ]);
  });

  test("six loci of three classes by genotype are 729 classes, refused with the count", () => {
    const het = {
      A: ["A", "a"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
    } as const;
    const p = parents(mother(het), father(het));
    const focus = new Set<FocusItem>(["A", "D", "I", "T", "Ti", "Sp"]);
    expect(classCount(p, focus, "genotype")).toBe(729);
    expect(offspring(p, focus, "genotype")).toEqual({
      ok: false,
      error: { kind: "tooManyClasses", count: 729 },
    });
    // By dominance two classes each, but Ti, semidominant, keeps three.
    expect(classCount(p, focus, "dominance")).toBe(96);
  });

  test("a mother who is not XX, or a father who is not XY, is a defect", () => {
    const male = father({});
    const female = mother({});
    expect(() =>
      offspring(parents(male, male), new Set(), "dominance"),
    ).toThrow("cat_coat defect");
    expect(() =>
      offspring(parents(female, female), new Set(), "dominance"),
    ).toThrow("cat_coat defect");
  });
});

/** Any mother, XX, and any father, XY, their pairs in any order. */
const parentsArbitrary: fc.Arbitrary<Parents> = fc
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

const ITEMS: readonly FocusItem[] = [
  "sex",
  "O",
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
];
const focusArbitrary = fc.subarray([...ITEMS], { maxLength: 5 });
const groupingArbitrary = fc.constantFrom<Grouping>("dominance", "genotype");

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

/** The pairs of a locus a label covers, among those given. */
function covers(label: Label, pair: readonly [string, string]): boolean {
  switch (label.kind) {
    case "pair":
      return label.alleles[0] === pair[0] && label.alleles[1] === pair[1];
    case "dash": {
      const alleles: readonly string[] = ALLELES[label.locus];
      return (
        pair[0] === label.allele &&
        alleles.indexOf(pair[1]) >= alleles.indexOf(label.allele)
      );
    }
    case "either":
      return label.pairs.some(([a, b]) => a === pair[0] && b === pair[1]);
    case "sex":
    case "x":
      return false;
  }
}

function locusOf(label: Label): LocusId | null {
  return label.kind === "pair" ||
    label.kind === "dash" ||
    label.kind === "either"
    ? label.locus
    : null;
}

describe("offspring, over random parents and focus", () => {
  test("the classes' probabilities sum to 1, and classCount is their number", () => {
    fc.assert(
      fc.property(
        parentsArbitrary,
        focusArbitrary,
        groupingArbitrary,
        (p, focus, g) => {
          const result = offspring(p, new Set(focus), g);
          const count = classCount(p, new Set(focus), g);
          if (!result.ok) {
            expect(result.error).toEqual({ kind: "tooManyClasses", count });
            expect(count).toBeGreaterThan(MAX_CLASSES);
            return;
          }
          expect(count).toBeLessThanOrEqual(MAX_CLASSES);
          expect(result.value.classes).toHaveLength(count);
          const sum = result.value.classes.reduce(
            (total, c) => total + c.probability.num / c.probability.den,
            0,
          );
          expect(sum).toBeCloseTo(1, 12);
        },
      ),
    );
  });

  test("each summary of an autosomal locus is its Mendelian distribution, whatever r", () => {
    fc.assert(
      fc.property(parentsArbitrary, (p) => {
        const o = cross(p, []);
        for (const locus of AUTOSOMAL_LOCI) {
          const summary = o.summaries.find((s) => s.item === locus);
          const got = new Map(
            summary?.parts.map((part) => [
              labelText(part.label),
              part.probability.num / part.probability.den,
            ]),
          );
          expect(got).toEqual(mendelian(locus, p));
        }
      }),
    );
  });

  test("each class's independent probability is the product of KIT's and L's own distributions, and linkage is reported exactly when one differs", () => {
    fc.assert(
      fc.property(parentsArbitrary, groupingArbitrary, (p, g) => {
        const o = cross(p, ["KIT", "L"], g);
        const kit = mendelian("KIT", p);
        const l = mendelian("L", p);
        const share = (dist: Map<string, number>, label: Label): number =>
          [...dist]
            .filter(([key]) => {
              const [a = "", b = ""] = key.split("/");
              return covers(label, [a, b]);
            })
            .reduce((total, [, value]) => total + value, 0);
        let differs = false;
        for (const c of o.classes) {
          const [kitLabel, lLabel] = c.labels;
          if (
            kitLabel === undefined ||
            lLabel === undefined ||
            c.independent === null
          ) {
            throw new Error(
              "two labels and an independent probability expected",
            );
          }
          expect(c.independent.num / c.independent.den).toBeCloseTo(
            share(kit, kitLabel) * share(l, lLabel),
            12,
          );
          if (text(c.probability) !== text(c.independent)) differs = true;
        }
        expect(o.linkageMatters).toBe(differs);
      }),
    );
  });

  test("the representative of each class falls in it", () => {
    fc.assert(
      fc.property(
        parentsArbitrary,
        focusArbitrary,
        groupingArbitrary,
        (p, focus, g) => {
          const result = offspring(p, new Set(focus), g);
          if (!result.ok) return;
          for (const c of result.value.classes) {
            const rep = c.representative;
            for (const label of c.labels) {
              const locus = locusOf(label);
              if (locus !== null && locus !== "O") {
                const pair: readonly [string, string] = rep.autosomes[locus];
                expect(covers(label, pair)).toBe(true);
                const alleles: readonly string[] = ALLELES[locus];
                expect(alleles.indexOf(pair[0])).toBeLessThanOrEqual(
                  alleles.indexOf(pair[1]),
                );
              } else if (label.kind === "sex") {
                expect(rep.sexChromosomes.complement).toBe(
                  label.sex === "female" ? "XX" : "XY",
                );
              } else if (label.kind === "x") {
                expect(rep.sexChromosomes.x.map((x) => x.O)).toEqual(
                  label.alleles,
                );
              }
            }
          }
        },
      ),
    );
  });
});

describe("sampleCounts", () => {
  const dihybrid = parents(
    mother({ B: ["B", "b"], D: ["D", "d"] }),
    father({ B: ["B", "b"], D: ["D", "d"] }),
  );

  test("the counts sum to the size", () => {
    const o = cross(dihybrid, ["B", "D"]);
    expect(sampleCounts(dihybrid, o, 137, 99).reduce((a, b) => a + b, 0)).toBe(
      137,
    );
  });

  test("a fixed seed, parents, focus and size give fixed counts", () => {
    const o = cross(dihybrid, ["B", "D"]);
    expect(sampleCounts(dihybrid, o, 200, 12345)).toEqual(PINNED_DIHYBRID_200);
  });

  test("each kitten takes 22 draws of the stream litter, in the order of the spec: D is the fourth of each parent", () => {
    const p = parents(mother({ D: ["D", "d"] }), father({ D: ["d", "D"] }));
    const o = cross(p, ["D"], "genotype");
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
    const o = cross(p, ["O"]);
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
    const o = cross(p, ["KIT", "L"], "genotype");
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
    const o = cross(p, ["KIT", "L"], "genotype");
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

  test("every one of the 22 draws lands where the spec puts it, kitten by kitten, for parents heterozygous everywhere", () => {
    const p = parents(
      mother(
        {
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
        },
        ["O", "o"],
      ),
      father(
        {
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
        },
        "O",
      ),
    );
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
    const groups: readonly (readonly FocusItem[])[] = [
      ["B", "C", "D", "A"],
      ["I", "T", "Ti", "Sp"],
      ["O", "KIT", "L"],
    ];
    for (const focus of groups) {
      const o = cross(p, focus, "genotype");
      let previous = new Array<number>(o.classes.length).fill(0);
      all.forEach((draws, kitten) => {
        const counts = sampleCounts(p, o, kitten + 1, seed);
        const index = counts.findIndex((count, i) => count !== previous[i]);
        const got = o.classes[index]?.labels.map(labelText).join(" ");
        expect(got, `kitten ${String(kitten)}`).toBe(
          kittenLabels(p, draws, focus),
        );
        previous = [...counts];
      });
    }
  });

  test("a sample of 100 is the first 100 kittens of a sample of 1,000 from the same seed", () => {
    const o = cross(dihybrid, ["B", "D"], "genotype");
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

  test("10,000 kittens of the test cross fall within four standard deviations of the expected counts", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ L: ["l", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    const counts = sampleCounts(p, o, 10_000, 424242);
    o.classes.forEach((c, i) => {
      const share = c.probability.num / c.probability.den;
      const expected = 10_000 * share;
      const sd = Math.sqrt(10_000 * share * (1 - share));
      expect(Math.abs((counts[i] ?? 0) - expected)).toBeLessThan(4 * sd);
    });
  });

  test("10,000 kittens of two double heterozygotes S L | w+ l fall within four standard deviations of the expected counts", () => {
    const p = parents(
      mother({ KIT: ["S", "wwt"], L: ["L", "l"] }),
      father({ KIT: ["S", "wwt"], L: ["L", "l"] }),
    );
    const o = cross(p, ["KIT", "L"], "genotype");
    const counts = sampleCounts(p, o, 10_000, 515151);
    o.classes.forEach((c, i) => {
      const share = c.probability.num / c.probability.den;
      const expected = 10_000 * share;
      const sd = Math.sqrt(10_000 * share * (1 - share));
      expect(Math.abs((counts[i] ?? 0) - expected)).toBeLessThan(4 * sd);
    });
  });

  test("a sample drawn in pieces, 2,000 kittens at a time, has the counts of one drawn whole", () => {
    const o = cross(dihybrid, ["B", "D"], "genotype");
    const pieces = sampler(dihybrid, o, 31337);
    for (const piece of [2000, 2000, 2000, 2000, 1999, 1]) pieces.draw(piece);
    expect(pieces.drawn()).toBe(10_000);
    expect(pieces.counts()).toEqual(sampleCounts(dihybrid, o, 10_000, 31337));
  });

  test("the counts a sampler gives are a copy: drawing more does not change them", () => {
    const o = cross(dihybrid, ["B", "D"]);
    const pieces = sampler(dihybrid, o, 5);
    pieces.draw(10);
    const first = pieces.counts();
    pieces.draw(10);
    expect(first.reduce((a, b) => a + b, 0)).toBe(10);
  });

  test("a size that is not a whole number from 1 to 10,000 is a defect", () => {
    const o = cross(dihybrid, ["B", "D"]);
    for (const size of [0, 10_001, 1.5, -3]) {
      expect(() => sampleCounts(dihybrid, o, size, 1)).toThrow(
        "cat_coat defect",
      );
    }
  });
});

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
 * The labels of the class of the kitten that `draws` make, at the items
 * `focus`, grouped by genotype: the draws read by hand, as the module
 * spec orders them, for the mother at 0 to 10 and the father at 11 to 21.
 */
function kittenLabels(
  p: Parents,
  draws: readonly number[],
  focus: readonly FocusItem[],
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
  return focus
    .map((item) => {
      if (item === "sex") throw new Error("not used here");
      if (item === "O") {
        const fromMother = p.mother.sexChromosomes.x[at(0, 10)]?.O ?? "";
        if (at(1, 10) === 1) return `${fromMother}/Y`;
        const fromFather = p.father.sexChromosomes.x[0].O;
        return inDominanceOrder("O", [
          fromMother === "O" ? "O" : "o",
          fromFather,
        ]).join("/");
      }
      const alleles: readonly string[] = ALLELES[item];
      return [gamete(p.mother, 0, item), gamete(p.father, 1, item)]
        .toSorted((a, b) => alleles.indexOf(a) - alleles.indexOf(b))
        .join("/");
    })
    .join(" ");
}

/** The counts of B/b D/d × B/b D/d by dominance, 200 kittens, seed 12345, in the order 9:3:3:1. */
const PINNED_DIHYBRID_200: readonly number[] = [120, 40, 31, 9];
