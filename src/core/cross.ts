/**
 * The cross: the kittens of a mother and a father, grouped by the loci a
 * student chooses, each class with its exact probability, the marks of
 * what it rests on and one kitten to draw; the distribution of every
 * other locus; a random sample counted by class, the same in every
 * browser; and the chi-square test of a sample
 * (`docs/specs/core/cross.md`; `docs/designs/cross-simulator.md`).
 *
 * The genotype is inherited in **units**, each computed alone by its
 * Punnett square and independent of the others: each autosomal locus but
 * KIT and L; KIT and L together, which are linked on chromosome B1; and
 * the sex chromosomes with O. A class's probability is the product of its
 * units' probabilities, and only the units of the loci in focus are
 * multiplied (design, D1).
 */

import lociJson from "../data/loci.json";
import {
  add,
  type Fraction,
  fraction,
  multiply,
  toNumber,
} from "./fraction.ts";
import type { Autosomes, Genotype, Pair, SexChromosomes } from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type Alleles,
  type AutosomalLocus,
  classOf,
  dominanceRank,
  inDominanceOrder,
  type LocusId,
  type OAllele,
  WILD_TYPE,
} from "./loci.ts";
import { type LociData, readLociData } from "./lociData.ts";
import { fail, ok, type Result } from "./result.ts";
import { nextBelow, type Seed, stream } from "./rng.ts";

/**
 * r, the probability that a gamete carries a recombinant chromosome B1,
 * with the allele of KIT from one of the parent's chromosomes and that of
 * L from the other. About 33 cM from the 21.7 Mb between *KIT* and *FGF5*
 * at 1.5 cM/Mb, r ≈ 0.25 to 0.29 by the Haldane and Kosambi map
 * functions; the research suggests 0.27 (section 6, table of linked
 * pairs), and the owner took it on 2 December 2026. It is estimated from
 * the map, not measured in a cross: 0.14 to 0.38 over the research's
 * ±50% on the cM.
 */
export const KIT_L_RECOMBINATION: Fraction = fraction(27, 100);

/**
 * The most classes a cross is computed for: four loci of four classes,
 * or five of three, more rows than a class reads (design, D1).
 */
export const MAX_CLASSES = 256;

/**
 * The largest sample: 10,000 kittens took 5.4 to 7.4 ms in Node on an
 * Apple M5 Pro, under 50 ms slowed six times (design, D5).
 */
export const MAX_SAMPLE = 10_000;

declare const phase: unique symbol;

/**
 * A genotype whose order of parent of origin is its phase: the first
 * allele of KIT and the first of L sit on one chromosome B1, the second
 * of each on the other. Made only by `phased`.
 */
export type PhasedGenotype = Genotype & { readonly [phase]: true };

/**
 * The genotype `g`, its order taken as its phase. Pass the genotype the
 * user set: `phased(canonical(g))` compiles, and puts the dominant
 * alleles of KIT and L on one chromosome whatever the user chose.
 */
export function phased(g: Genotype): PhasedGenotype {
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- the one place the brand is made
  return g as PhasedGenotype;
}

/** The two parents: the mother XX, the father XY (design, D3). */
export interface Parents {
  /** The mother, XX. */
  readonly mother: PhasedGenotype;
  /** The father, XY. */
  readonly father: PhasedGenotype;
}

/** What the kittens can be grouped by: the sex, or a locus. */
export type FocusItem = "sex" | LocusId;

/**
 * The items, in the order of the genotype editor: the sex, then the loci
 * of its blocks. The classes are ordered item by item in this order.
 */
export const FOCUS_ITEMS: readonly FocusItem[] = [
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

/**
 * How a locus is grouped: by its classes of dominance, B/B, B/b and
 * B/b<sup>l</sup> one class, black; or by genotype, each pair a class. O
 * is by genotype either way.
 */
export type Grouping = "dominance" | "genotype";

/**
 * An assumption a label rests on, which the screen says in words:
 * - `dominanceAssumed`: it holds a heterozygote of a locus whose
 *   dominance is assumed, Sp/sp drawn as spotted (`loci.json`, Sp);
 * - `pairAssumed`: it holds a pair whose dominance is assumed,
 *   S/w<sup>g</sup> (`loci.json`, KIT; research, executive summary, item 12);
 * - `dosageUnshown`: it holds a heterozygote drawn as the dominant
 *   homozygote with no difference shown, I/i (`loci.json`, I; research,
 *   section 1.2 I);
 * - `independenceAssumed`: its locus has no known chromosome, so that its
 *   independence of the other loci is assumed (`loci.json`, Sp).
 */
export type Mark =
  "dominanceAssumed" | "pairAssumed" | "dosageUnshown" | "independenceAssumed";

/** An allele of an autosomal locus. */
export type AutosomalAllele = AlleleOf[AutosomalLocus];

/**
 * The label of one item of a class, with its marks:
 * - `sex`: female or male;
 * - `x`: the alleles at O, two for a female, O/o, one for a male, O/Y;
 * - `pair`: one pair of an autosomal locus, in order of dominance;
 * - `dash`: X/–, every pair of the class has X first, and every pair of X
 *   with an allele at or below it is in the same class of dominance;
 * - `either`: the pairs of the class, listed, when X/– would take in a
 *   pair of another class.
 *
 * The alleles of a locus's label are alleles of that locus; the type
 * says only that they are alleles of an autosomal locus, since the core
 * builds the labels in code common to every locus, where TypeScript
 * cannot tie an allele to its locus without a type assertion.
 */
export type Label = { readonly marks: readonly Mark[] } & (
  | { readonly kind: "sex"; readonly sex: "female" | "male" }
  | {
      readonly kind: "x";
      readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele];
    }
  | {
      readonly kind: "pair";
      readonly locus: AutosomalLocus;
      readonly alleles: Alleles<AutosomalAllele>;
    }
  | {
      readonly kind: "dash";
      readonly locus: AutosomalLocus;
      readonly allele: AutosomalAllele;
    }
  | {
      readonly kind: "either";
      readonly locus: AutosomalLocus;
      readonly pairs: readonly Alleles<AutosomalAllele>[];
    }
);

/** A class of kittens: one class per item in focus. */
export interface OffspringClass {
  /** Stable within a cross, "B:B/–|D:d/d"; the key of its row. */
  readonly key: string;
  /** One label per item in focus, in the order of the items. */
  readonly labels: readonly Label[];
  /** The probability that a kitten is of this class, exact. */
  readonly probability: Fraction;
  /** With r = 1/2, when KIT and L are both in focus; otherwise null. */
  readonly independent: Fraction | null;
  /**
   * The commonest genotype among the kittens of the class, at every
   * locus, in order of dominance and without phase; a tie goes to the
   * one with more wild-type alleles, then to the first in order of
   * dominance (design, D7).
   */
  readonly representative: Genotype;
}

/** The distribution of an item out of focus among all the kittens. */
export interface Summary {
  /** The item. */
  readonly item: FocusItem;
  /** By genotype, in the order of the classes; one part when every kitten is the same. */
  readonly parts: readonly {
    readonly label: Label;
    readonly probability: Fraction;
  }[];
}

/** The offspring of a cross, grouped. */
export interface Offspring {
  /** The items in focus, in the order of the items; O stands for the sex. */
  readonly focus: readonly FocusItem[];
  /** How the loci in focus are grouped. */
  readonly grouping: Grouping;
  /** The classes, in the order of the items, then of dominance; never by probability. */
  readonly classes: readonly OffspringClass[];
  /** Every item out of focus, in the order of the items. */
  readonly summaries: readonly Summary[];
  /** Some class's probability differs from its `independent`. */
  readonly linkageMatters: boolean;
}

/** Why there are no classes: more than `MAX_CLASSES`, with their count. */
export interface CrossError {
  /** The only way it fails. */
  readonly kind: "tooManyClasses";
  /** The number of classes the focus would give. */
  readonly count: number;
}

/**
 * The number of classes `offspring` would give, without making them: the
 * product of the classes of each unit in focus. Throws a defect when the
 * mother is not XX or the father not XY.
 */
export function classCount(
  p: Parents,
  focus: ReadonlySet<FocusItem>,
  g: Grouping,
): number {
  const items = focusOf(focus);
  return unitsOf(p)
    .map((unit) => unitClasses(unit, items, g).length)
    .reduce((product, count) => product * count, 1);
}

/**
 * The offspring of `p` grouped by the items `focus` as `g` says, or the
 * count of classes when it passes `MAX_CLASSES`. The sex beside O is
 * dropped, since O's classes carry it. Throws a defect when the mother is
 * not XX or the father not XY.
 */
export function offspring(
  p: Parents,
  focus: ReadonlySet<FocusItem>,
  g: Grouping,
): Result<Offspring, CrossError> {
  const items = focusOf(focus);
  const units = unitsOf(p);
  const perUnit = units.map((unit) => unitClasses(unit, items, g));
  const count = perUnit.reduce((product, list) => product * list.length, 1);
  if (count > MAX_CLASSES) return fail({ kind: "tooManyClasses", count });

  const linked = items.includes("KIT") && items.includes("L");
  const classes: OffspringClass[] = [];
  for (let index = 0; index < count; index += 1) {
    const chosen = choiceAt(perUnit, index);
    const labels = chosen.flatMap((unitClass) => unitClass.labels);
    const probability = chosen.reduce(
      (product, unitClass) => multiply(product, unitClass.probability),
      fraction(1, 1),
    );
    const independent = chosen.reduce(
      (product, unitClass) => multiply(product, unitClass.independent),
      fraction(1, 1),
    );
    classes.push({
      key: labels.length === 0 ? "all" : labels.map(labelKey).join("|"),
      labels,
      probability,
      independent: linked ? independent : null,
      representative: genotypeOf(
        chosen.map((unitClass) => commonest(unitClass.genotypes)),
      ),
    });
  }

  const summaries = FOCUS_ITEMS.filter(
    (item) => !items.includes(item) && !(item === "sex" && items.includes("O")),
  ).map((item) => summaryOf(item, units));
  return ok({
    focus: items,
    grouping: g,
    classes,
    summaries,
    linkageMatters: classes.some(
      (c) =>
        c.independent !== null &&
        (c.independent.num !== c.probability.num ||
          c.independent.den !== c.probability.den),
    ),
  });
}

/**
 * The counts of a random sample of `size` kittens, one per class of `o`,
 * in its order. The kittens come from `stream(seed, "litter")`, 22 draws
 * each, the same whatever the parents: for the mother and then the
 * father, one below 2 for each of A, B, C, D, I, T, Ti and Sp, which
 * allele; one below 2, which chromosome B1 gives KIT, and one below 100,
 * under 27 when L comes from the other; one below 2, the mother's first
 * or second X, the father's X for 0 and his Y for 1 (module spec, The
 * sample). So a larger sample keeps the kittens of a smaller one. Throws
 * a defect when `size` is not an integer from 1 to `MAX_SAMPLE`, when the
 * parents are not XX and XY, or when `o` is not the offspring of `p`.
 */
export function sampleCounts(
  p: Parents,
  o: Offspring,
  size: number,
  seed: Seed,
): readonly number[] {
  if (!Number.isInteger(size) || size < 1 || size > MAX_SAMPLE) {
    throw new Error(
      `cat_coat defect: a sample of ${String(size)} kittens, not 1 to ${String(MAX_SAMPLE)}`,
    );
  }
  const units = unitsOf(p);
  const perUnit = units.map((unit) => unitClasses(unit, o.focus, o.grouping));
  const count = perUnit.reduce((product, list) => product * list.length, 1);
  if (count !== o.classes.length) {
    throw new Error(
      "cat_coat defect: the offspring given are not those of these parents",
    );
  }
  // For each unit, the index of a kitten's class among the unit's classes,
  // from the kitten's draws; and what that index weighs in the class's index.
  const finders = units.map((unit, u) => classFinder(unit, perUnit[u] ?? []));
  const weights = perUnit.map((_, u) =>
    perUnit.slice(u + 1).reduce((product, list) => product * list.length, 1),
  );

  const counts = new Array<number>(count).fill(0);
  const s = stream(seed, "litter");
  const draws = new Array<number>(DRAWS_PER_KITTEN).fill(0);
  for (let kitten = 0; kitten < size; kitten += 1) {
    for (let draw = 0; draw < DRAWS_PER_KITTEN; draw += 1) {
      const offset = draw % DRAWS_PER_PARENT;
      draws[draw] =
        offset === RECOMBINATION_DRAW
          ? nextBelow(s, KIT_L_RECOMBINATION.den)
          : nextBelow(s, 2);
    }
    let index = 0;
    finders.forEach((find, u) => {
      index += find(draws) * (weights[u] ?? 0);
    });
    counts[index] = (counts[index] ?? 0) + 1;
  }
  return counts;
}

/** The chi-square test of a sample against the probabilities of its classes. */
export interface ChiSquare {
  /** χ² = Σ (O − E)² / E over the classes, E = n × p. */
  readonly statistic: number;
  /** The degrees of freedom, the number of classes less one. */
  readonly df: number;
  /** The probability of a χ² at least as large with `df` degrees of freedom. */
  readonly p: number;
  /** Some expected count is under 5 (Cochran's rule, research R94). */
  readonly smallExpected: boolean;
}

/**
 * The chi-square test of the counts `observed` of a sample of `size`
 * kittens against the probabilities `expected`, one per class: χ², its
 * degrees of freedom, its p-value, from the regularized upper incomplete
 * gamma function, and whether any expected count is under 5, which
 * makes the test unreliable by Cochran's rule (research, section 7, R94).
 * Floating point, rounded by the screen. Throws a defect for fewer than
 * two classes, or lists of different lengths.
 */
export function chiSquare(
  observed: readonly number[],
  expected: readonly Fraction[],
  size: number,
): ChiSquare {
  if (observed.length < 2 || observed.length !== expected.length) {
    throw new Error(
      `cat_coat defect: a chi-square test of ${String(observed.length)} counts against ${String(expected.length)} classes`,
    );
  }
  let statistic = 0;
  let smallExpected = false;
  expected.forEach((probability, i) => {
    const e = size * toNumber(probability);
    const o = observed[i] ?? 0;
    statistic += ((o - e) * (o - e)) / e;
    if (e < SMALL_EXPECTED) smallExpected = true;
  });
  const df = observed.length - 1;
  return {
    statistic,
    df,
    p: upperGammaRegularized(df / 2, statistic / 2),
    smallExpected,
  };
}

/** An expected count under this makes a χ² test unreliable (Cochran 1954, R94). */
const SMALL_EXPECTED = 5;

/** Draws per parent, per kitten: eight loci, two for KIT and L, one for the sex. */
const DRAWS_PER_PARENT = 11;
/** Draws per kitten: the mother's, then the father's. */
const DRAWS_PER_KITTEN = 2 * DRAWS_PER_PARENT;
/** The loci of one draw each, in the order of their draws. */
const SINGLE_LOCI = ["A", "B", "C", "D", "I", "T", "Ti", "Sp"] as const;
/** Which chromosome B1 gives KIT, then whether L comes from the other. */
const CHROMOSOME_DRAW = SINGLE_LOCI.length;
const RECOMBINATION_DRAW = CHROMOSOME_DRAW + 1;
/** Which X the mother gives; X or Y from the father. */
const SEX_DRAW = RECOMBINATION_DRAW + 1;

// -- The units ---------------------------------------------------------

/** The kitten's sex chromosomes: two X for a daughter, one for a son. */
type XAlleles = readonly [OAllele, OAllele] | readonly [OAllele];

/** A kitten's pair at one autosomal locus, in order of dominance. */
type PairOf = {
  [L in AutosomalLocus]: {
    readonly kind: "pair";
    readonly locus: L;
    readonly pair: Alleles<AlleleOf[L]>;
  };
};
type LocusPair = PairOf[AutosomalLocus];

/** A kitten's genotype at one part of a unit. */
type Part = { readonly kind: "x"; readonly x: XAlleles } | LocusPair;

/** A kitten's genotype at one unit, with its probability. */
interface UnitGenotype {
  /** Its parts: the X alone, one pair, or KIT's pair and L's. */
  readonly parts: readonly Part[];
  /** Its probability, with r for KIT and L. */
  readonly probability: Fraction;
  /** Its probability with r = 1/2: the same but for KIT and L. */
  readonly independent: Fraction;
}

/**
 * A unit: its items, and how its genotype comes from the parents'
 * draws, as a list of kittens over every combination of the draws that
 * concern it.
 */
interface Unit {
  /** Its items, in the order of the items. */
  readonly items: readonly FocusItem[];
  /** Its kittens' genotypes, each once. */
  readonly genotypes: readonly UnitGenotype[];
  /**
   * The genotype of a kitten from its 22 draws, as an index into
   * `genotypes`.
   */
  readonly fromDraws: (draws: readonly number[]) => number;
}

/** The units in the order of the items: the sex with O, the single loci, KIT with L. */
function unitsOf(p: Parents): readonly Unit[] {
  const { mother, father } = p;
  if (mother.sexChromosomes.complement !== "XX") {
    throw new Error("cat_coat defect: the mother of a cross must be XX");
  }
  if (father.sexChromosomes.complement !== "XY") {
    throw new Error("cat_coat defect: the father of a cross must be XY");
  }
  const singles = (["B", "C", "D", "I", "A", "T", "Ti", "Sp"] as const).map(
    (locus) =>
      locusUnit(locus, mother.autosomes[locus], father.autosomes[locus]),
  );
  return [
    sexUnit(mother.sexChromosomes.x, father.sexChromosomes.x[0].O),
    ...singles,
    linkedUnit(mother.autosomes, father.autosomes),
  ];
}

/**
 * Collects kittens, each with its probability, into a unit: kittens of
 * the same genotype are one, their probabilities added.
 */
function collect(
  items: readonly FocusItem[],
  kittens: readonly {
    readonly parts: readonly Part[];
    readonly probability: Fraction;
    readonly independent: Fraction;
  }[],
  fromDraws: (draws: readonly number[]) => number,
): Unit {
  const byKey = new Map<string, number>();
  const genotypes: UnitGenotype[] = [];
  const indexOfCombination: number[] = [];
  for (const kitten of kittens) {
    const key = kitten.parts.map(partKey).join(" ");
    const known = byKey.get(key);
    if (known === undefined) {
      byKey.set(key, genotypes.length);
      indexOfCombination.push(genotypes.length);
      genotypes.push({
        parts: kitten.parts,
        probability: kitten.probability,
        independent: kitten.independent,
      });
    } else {
      indexOfCombination.push(known);
      const before = genotypes[known];
      if (before === undefined)
        throw new Error("cat_coat defect: lost a genotype");
      genotypes[known] = {
        parts: before.parts,
        probability: add(before.probability, kitten.probability),
        independent: add(before.independent, kitten.independent),
      };
    }
  }
  return {
    items,
    genotypes,
    fromDraws: (draws) => {
      const index = indexOfCombination[fromDraws(draws)];
      if (index === undefined)
        throw new Error("cat_coat defect: a kitten of no genotype");
      return index;
    },
  };
}

/** Draw `draw` of the mother (parent 0) or the father (parent 1), as 0 or 1. */
function side(draws: readonly number[], parent: 0 | 1, draw: number): 0 | 1 {
  return draws[parent * DRAWS_PER_PARENT + draw] === 0 ? 0 : 1;
}

const HALF = fraction(1, 2);
const QUARTER = fraction(1, 4);

/**
 * The sex chromosomes with O: the mother gives either X, the father his
 * X, making a daughter, or his Y, making a son, each with probability 1/2
 * (domain spec, Cross mode; research, section 7, problem 4). The father's
 * X is the first of his pair, as his mother's.
 */
function sexUnit(motherX: SexChromosomes["x"], fatherO: OAllele): Unit {
  const kittens = [0, 1].flatMap((fromMother) =>
    [0, 1].map((fromFather) => {
      const o = motherX[fromMother]?.O;
      if (o === undefined)
        throw new Error("cat_coat defect: a mother with one X");
      const x: XAlleles =
        fromFather === 0 ? inDominanceOrder("O", [o, fatherO]) : [o];
      return {
        parts: [{ kind: "x", x }] as const,
        probability: QUARTER,
        independent: QUARTER,
      };
    }),
  );
  return collect(
    ["sex", "O"],
    kittens,
    (draws) => side(draws, 0, SEX_DRAW) * 2 + side(draws, 1, SEX_DRAW),
  );
}

/** An autosomal locus but KIT and L: either allele of each parent, 1/2 each. */
function locusUnit<L extends AutosomalLocus>(
  locus: L,
  mother: Pair<AlleleOf[L]>,
  father: Pair<AlleleOf[L]>,
): Unit {
  const draw = SINGLE_LOCI.findIndex((single) => single === locus);
  const kittens = ([0, 1] as const).flatMap((m) =>
    ([0, 1] as const).map((f) => ({
      parts: [locusPair(locus, mother[m], father[f])],
      probability: QUARTER,
      independent: QUARTER,
    })),
  );
  return collect(
    [locus],
    kittens,
    (draws) => side(draws, 0, draw) * 2 + side(draws, 1, draw),
  );
}

/**
 * The pair of a locus in order of dominance. Throws a defect for an
 * allele of another locus, which the callers make impossible.
 */
function locusPair(
  locus: AutosomalLocus,
  first: AutosomalAllele,
  second: AutosomalAllele,
): LocusPair {
  // One case per locus, so that the pair is typed by its locus.
  switch (locus) {
    case "A":
      if (isAlleleOf("A", first) && isAlleleOf("A", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "B":
      if (isAlleleOf("B", first) && isAlleleOf("B", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "C":
      if (isAlleleOf("C", first) && isAlleleOf("C", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "D":
      if (isAlleleOf("D", first) && isAlleleOf("D", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "I":
      if (isAlleleOf("I", first) && isAlleleOf("I", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "T":
      if (isAlleleOf("T", first) && isAlleleOf("T", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "Ti":
      if (isAlleleOf("Ti", first) && isAlleleOf("Ti", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "Sp":
      if (isAlleleOf("Sp", first) && isAlleleOf("Sp", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "KIT":
      if (isAlleleOf("KIT", first) && isAlleleOf("KIT", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
    case "L":
      if (isAlleleOf("L", first) && isAlleleOf("L", second)) {
        return {
          kind: "pair",
          locus,
          pair: inDominanceOrder(locus, [first, second]),
        };
      }
      break;
  }
  throw new Error(
    `cat_coat defect: ${first}/${second} is not a pair of ${locus}`,
  );
}

/** Whether `allele` is an allele of `locus`. */
function isAlleleOf<L extends AutosomalLocus>(
  locus: L,
  allele: string,
): allele is AlleleOf[L] {
  const alleles: readonly string[] = ALLELES[locus];
  return alleles.includes(allele);
}

/** One gamete of KIT and L: the chromosome KIT comes from, and whether L comes from the other. */
interface Gamete {
  readonly chromosome: 0 | 1;
  readonly recombinant: 0 | 1;
}

const GAMETES: readonly Gamete[] = [
  { chromosome: 0, recombinant: 0 },
  { chromosome: 0, recombinant: 1 },
  { chromosome: 1, recombinant: 0 },
  { chromosome: 1, recombinant: 1 },
];

/**
 * The probability of a gamete with recombination fraction `r`: (1 − r)/2
 * for each parental chromosome, r/2 for each recombinant one (research,
 * section 6, a two-locus recombination model).
 */
function gameteProbability(g: Gamete, r: Fraction): Fraction {
  const share =
    g.recombinant === 1 ? r : add(fraction(1, 1), { num: -r.num, den: r.den });
  return multiply(share, HALF);
}

/**
 * KIT and L, one unit: each parent's first allele of KIT and first of L
 * on one chromosome B1, the second of each on the other (design, D2).
 */
function linkedUnit(mother: Autosomes, father: Autosomes): Unit {
  const kittens = GAMETES.flatMap((m) =>
    GAMETES.map((f) => {
      const lSide = (g: Gamete): 0 | 1 =>
        g.recombinant === 1 ? (g.chromosome === 0 ? 1 : 0) : g.chromosome;
      return {
        parts: [
          locusPair("KIT", mother.KIT[m.chromosome], father.KIT[f.chromosome]),
          locusPair("L", mother.L[lSide(m)], father.L[lSide(f)]),
        ],
        probability: multiply(
          gameteProbability(m, KIT_L_RECOMBINATION),
          gameteProbability(f, KIT_L_RECOMBINATION),
        ),
        independent: multiply(
          gameteProbability(m, HALF),
          gameteProbability(f, HALF),
        ),
      };
    }),
  );
  return collect(["KIT", "L"], kittens, (draws) => {
    const gamete = (parent: 0 | 1): number =>
      side(draws, parent, CHROMOSOME_DRAW) * 2 +
      ((draws[parent * DRAWS_PER_PARENT + RECOMBINATION_DRAW] ?? 0) <
      KIT_L_RECOMBINATION.num
        ? 1
        : 0);
    return gamete(0) * 4 + gamete(1);
  });
}

// -- The classes of a unit ----------------------------------------------

/** A class of one unit: its labels, its probabilities, its genotypes. */
interface UnitClass {
  /** One label per item of the unit in focus. */
  readonly labels: readonly Label[];
  readonly probability: Fraction;
  readonly independent: Fraction;
  /** The unit's genotypes in the class. */
  readonly genotypes: readonly UnitGenotype[];
  /** The key of each item's class, to find a kitten's class. */
  readonly key: string;
}

/**
 * The classes of a unit for the items in focus, in their order: one
 * class of every kitten when none of its items is in focus.
 */
function unitClasses(
  unit: Unit,
  focus: readonly FocusItem[],
  g: Grouping,
): readonly UnitClass[] {
  const items = unit.items.filter((item) => focus.includes(item));
  const groups = new Map<string, UnitGenotype[]>();
  for (const genotype of unit.genotypes) {
    const key = classKeyOf(genotype, items, g);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [genotype]);
    else group.push(genotype);
  }
  return [...groups]
    .map(([key, genotypes]) => ({
      key,
      genotypes,
      labels: items.map((item) =>
        labelOf(
          item,
          genotypes.map((genotype) => partFor(genotype, item)),
          g,
        ),
      ),
      probability: sum(genotypes.map((genotype) => genotype.probability)),
      independent: sum(genotypes.map((genotype) => genotype.independent)),
      order: items.flatMap((item) =>
        orderOf(
          item,
          members(genotypes.map((genotype) => partFor(genotype, item))),
        ),
      ),
    }))
    .toSorted((a, b) => compareRanks(a.order, b.order));
}

/** The key of the class of a unit's genotype, item by item. */
function classKeyOf(
  genotype: UnitGenotype,
  items: readonly FocusItem[],
  g: Grouping,
): string {
  return items
    .map((item) => {
      const part = partFor(genotype, item);
      if (item === "sex") return part.kind === "x" ? sexOf(part.x) : "";
      if (part.kind === "x" || g === "genotype") return partKey(part);
      return classOf(part.locus, part.pair);
    })
    .join("|");
}

/** The part of a unit's genotype that an item reads: the X for the sex and O. */
function partFor(genotype: UnitGenotype, item: FocusItem): Part {
  const part = genotype.parts.find((candidate) =>
    candidate.kind === "x"
      ? item === "sex" || item === "O"
      : candidate.locus === item,
  );
  if (part === undefined) {
    throw new Error(`cat_coat defect: no part for ${item} in a unit`);
  }
  return part;
}

/** The distinct parts among `parts`, in order of dominance: the members of a class. */
function members(parts: readonly Part[]): readonly Part[] {
  const byKey = new Map(parts.map((part) => [partKey(part), part]));
  return [...byKey.values()].toSorted((a, b) =>
    compareRanks(ranksOf(a), ranksOf(b)),
  );
}

/** Where a class of an item sorts: female before male, then by the ranks of its first member. */
function orderOf(item: FocusItem, parts: readonly Part[]): readonly number[] {
  const first = parts[0];
  if (first === undefined) throw new Error("cat_coat defect: an empty class");
  if (item === "sex") {
    return [first.kind === "x" && first.x.length === 1 ? 1 : 0];
  }
  return ranksOf(first);
}

/** The sex of a kitten's X: one X is a son. */
function sexOf(x: XAlleles): "female" | "male" {
  return x.length === 2 ? "female" : "male";
}

/** A part's sorting ranks: for the X, female 0 or male 1 first, then the dominance ranks of its alleles. */
function ranksOf(part: Part): readonly number[] {
  if (part.kind === "x") {
    return [
      part.x.length === 2 ? 0 : 1,
      ...part.x.map((allele) => dominanceRank("O", allele)),
    ];
  }
  return pairRanks(part);
}

function pairRanks(part: LocusPair): readonly number[] {
  return part.pair.map((allele) => dominanceRank(part.locus, allele));
}

/** The number of wild-type alleles of a part; a Y counts as none. */
function wildCount(part: Part): number {
  if (part.kind === "x") return part.x.filter((o) => o === WILD_TYPE.O).length;
  return part.pair.filter((allele) => allele === WILD_TYPE[part.locus]).length;
}

/** A part as text: "O/o", "O/Y", "B/b". */
function partKey(part: Part): string {
  if (part.kind === "x") {
    const [first, second] = part.x;
    return `${first}/${second ?? "Y"}`;
  }
  return part.pair.join("/");
}

function compareRanks(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return a.length - b.length;
}

function sum(fractions: readonly Fraction[]): Fraction {
  return fractions.reduce((total, f) => add(total, f), fraction(0, 1));
}

// -- Labels and marks ---------------------------------------------------

/** The label of a class of `item` whose kittens have the parts `parts`. */
function labelOf(item: FocusItem, parts: readonly Part[], g: Grouping): Label {
  const list = members(parts);
  const first = list[0];
  if (first === undefined) throw new Error("cat_coat defect: an empty class");
  if (item === "sex") {
    return {
      kind: "sex",
      sex: first.kind === "x" ? sexOf(first.x) : "female",
      marks: [],
    };
  }
  if (first.kind === "x") return { kind: "x", alleles: first.x, marks: [] };
  const pairs = list.filter((part): part is LocusPair => part.kind === "pair");
  const marks = marksOf(first.locus, pairs);
  if (pairs.length === 1) return { ...pairLabel(first), marks };
  if (g === "dominance" && dashes(first, pairs)) {
    return { ...dashLabel(first), marks };
  }
  return { ...eitherLabel(first, pairs), marks };
}

function pairLabel(part: LocusPair): Label {
  return { kind: "pair", locus: part.locus, alleles: part.pair, marks: [] };
}

function dashLabel(part: LocusPair): Label {
  return { kind: "dash", locus: part.locus, allele: part.pair[0], marks: [] };
}

function eitherLabel(first: LocusPair, pairs: readonly LocusPair[]): Label {
  return {
    kind: "either",
    locus: first.locus,
    pairs: pairs.map((part) => part.pair),
    marks: [],
  };
}

/**
 * Whether a class of dominance can be written X/–: every member has the
 * first allele X of the first, and every pair of X with an allele at or
 * below it in dominance is in the class of the first (module spec, The
 * classes). c<sup>b</sup>/– would take in the mink c<sup>b</sup>/c<sup>s</sup>.
 */
function dashes(first: LocusPair, pairs: readonly LocusPair[]): boolean {
  const [x] = first.pair;
  const alleles: readonly AutosomalAllele[] = ALLELES[first.locus];
  const below = alleles.slice(dominanceRank(first.locus, x));
  const theClass = dominanceClass(first);
  return (
    pairs.every((part) => part.pair[0] === x) &&
    below.every(
      (allele) =>
        dominanceClass(locusPair(first.locus, x, allele)) === theClass,
    )
  );
}

function dominanceClass(part: LocusPair): string {
  return classOf(part.locus, part.pair);
}

/**
 * The marks of a class of `locus` holding `pairs`, from `loci.json`
 * (module spec, Marks).
 */
function marksOf(locus: AutosomalLocus, pairs: readonly LocusPair[]): Mark[] {
  const data = lociData()[locus];
  const heterozygous = pairs.some((part) => part.pair[0] !== part.pair[1]);
  const assumedPairs: readonly string[] =
    typeof data.dominance === "object" ? data.dominance.assumedPairs : [];
  const marks: Mark[] = [];
  if (data.dominance === "assumed" && heterozygous)
    marks.push("dominanceAssumed");
  if (pairs.some((part) => assumedPairs.includes(partKey(part)))) {
    marks.push("pairAssumed");
  }
  if (data.dosage === "unshown" && heterozygous) marks.push("dosageUnshown");
  if (data.chromosome === null) marks.push("independenceAssumed");
  return marks;
}

/** A label's part of a class key: "B:B/–", "O:O/Y", "sex:female". */
function labelKey(label: Label): string {
  switch (label.kind) {
    case "sex":
      return `sex:${label.sex}`;
    case "x":
      return `O:${label.alleles[0]}/${label.alleles[1] ?? "Y"}`;
    case "pair":
      return `${label.locus}:${label.alleles.join("/")}`;
    case "dash":
      return `${label.locus}:${label.allele}/–`;
    case "either":
      return `${label.locus}:${label.pairs.map((pair) => pair.join("/")).join("+")}`;
  }
}

/** The data of `loci.json`, once it has been asked for. */
let cachedLociData: LociData | null = null;

/** The data of `loci.json`, read the first time a mark is asked for. */
function lociData(): LociData {
  if (cachedLociData === null) {
    const read = readLociData(lociJson);
    if (!read.ok) {
      throw new Error(
        `cat_coat defect: loci.json was refused: ${JSON.stringify(read.error)}`,
      );
    }
    cachedLociData = read.value;
  }
  return cachedLociData;
}

// -- Classes, summaries and representatives ------------------------------

/** The items in focus, in their order; the sex dropped when O is in. */
function focusOf(focus: ReadonlySet<FocusItem>): readonly FocusItem[] {
  return FOCUS_ITEMS.filter(
    (item) => focus.has(item) && !(item === "sex" && focus.has("O")),
  );
}

/**
 * The class of each unit for the class at `index` of the product, the
 * last unit varying fastest, so that the classes come in the order of
 * the items.
 */
function choiceAt(
  perUnit: readonly (readonly UnitClass[])[],
  index: number,
): readonly UnitClass[] {
  let rest = index;
  const chosen: UnitClass[] = [];
  for (let u = perUnit.length - 1; u >= 0; u -= 1) {
    const list = perUnit[u] ?? [];
    const unitClass = list[rest % list.length];
    if (unitClass === undefined) throw new Error("cat_coat defect: no class");
    chosen.unshift(unitClass);
    rest = Math.floor(rest / list.length);
  }
  return chosen;
}

/**
 * For a unit and its classes, the index of a kitten's class from its
 * draws.
 */
function classFinder(
  unit: Unit,
  classes: readonly UnitClass[],
): (draws: readonly number[]) => number {
  const classOfGenotype = unit.genotypes.map((genotype) => {
    const index = classes.findIndex((c) => c.genotypes.includes(genotype));
    if (index < 0) throw new Error("cat_coat defect: a genotype in no class");
    return index;
  });
  return (draws) => classOfGenotype[unit.fromDraws(draws)] ?? 0;
}

/**
 * The commonest genotype: the most probable; on a tie, the one with more
 * wild-type alleles, which hides the fewest loci; then the first in order
 * of dominance (design, D7).
 */
function commonest(genotypes: readonly UnitGenotype[]): UnitGenotype {
  const best = genotypes.reduce<UnitGenotype | null>((current, candidate) => {
    if (current === null) return candidate;
    const byProbability = compareFractions(
      candidate.probability,
      current.probability,
    );
    if (byProbability !== 0) return byProbability > 0 ? candidate : current;
    const wild = (g: UnitGenotype): number =>
      g.parts.reduce((total, part) => total + wildCount(part), 0);
    if (wild(candidate) !== wild(current)) {
      return wild(candidate) > wild(current) ? candidate : current;
    }
    const ranks = (g: UnitGenotype): readonly number[] =>
      g.parts.flatMap(ranksOf);
    return compareRanks(ranks(candidate), ranks(current)) < 0
      ? candidate
      : current;
  }, null);
  if (best === null) throw new Error("cat_coat defect: an empty class");
  return best;
}

function compareFractions(a: Fraction, b: Fraction): number {
  return a.num * b.den - b.num * a.den;
}

/** The genotype made of one genotype per unit. */
function genotypeOf(genotypes: readonly UnitGenotype[]): Genotype {
  const parts = genotypes.flatMap((g) => g.parts);
  let x: XAlleles | null = null;
  let autosomes: Partial<Autosomes> = {};
  for (const part of parts) {
    if (part.kind === "x") x = part.x;
    else autosomes = withPair(autosomes, part);
  }
  const { A, B, C, D, I, T, Ti, Sp, KIT, L } = autosomes;
  if (
    x === null ||
    A === undefined ||
    B === undefined ||
    C === undefined ||
    D === undefined ||
    I === undefined ||
    T === undefined ||
    Ti === undefined ||
    Sp === undefined ||
    KIT === undefined ||
    L === undefined
  ) {
    throw new Error("cat_coat defect: a representative missing a locus");
  }
  return {
    autosomes: { A, B, C, D, I, T, Ti, Sp, KIT, L },
    sexChromosomes:
      x.length === 2
        ? { complement: "XX", x: [{ O: x[0] }, { O: x[1] }] }
        : { complement: "XY", x: [{ O: x[0] }] },
  };
}

function withPair(
  autosomes: Partial<Autosomes>,
  part: LocusPair,
): Partial<Autosomes> {
  switch (part.locus) {
    case "A":
      return { ...autosomes, A: part.pair };
    case "B":
      return { ...autosomes, B: part.pair };
    case "C":
      return { ...autosomes, C: part.pair };
    case "D":
      return { ...autosomes, D: part.pair };
    case "I":
      return { ...autosomes, I: part.pair };
    case "T":
      return { ...autosomes, T: part.pair };
    case "Ti":
      return { ...autosomes, Ti: part.pair };
    case "Sp":
      return { ...autosomes, Sp: part.pair };
    case "KIT":
      return { ...autosomes, KIT: part.pair };
    case "L":
      return { ...autosomes, L: part.pair };
  }
}

/** The summary of an item out of focus: its distribution by genotype. */
function summaryOf(item: FocusItem, units: readonly Unit[]): Summary {
  const unit = units.find((candidate) => candidate.items.includes(item));
  if (unit === undefined)
    throw new Error(`cat_coat defect: no unit for ${item}`);
  const classes = unitClasses(unit, [item], "genotype");
  return {
    item,
    parts: classes.map((c) => {
      const label = c.labels[0];
      if (label === undefined) throw new Error("cat_coat defect: no label");
      return { label, probability: c.probability };
    }),
  };
}

// -- The chi-square distribution -------------------------------------------

/**
 * Q(a, x), the regularized upper incomplete gamma function: the
 * probability that a χ² with 2a degrees of freedom exceeds 2x. A series
 * below x = a + 1, a continued fraction above (Press et al., Numerical
 * Recipes, section 6.2). Floating point, on no path from a seed.
 */
function upperGammaRegularized(a: number, x: number): number {
  if (x <= 0) return 1;
  const front = exp(-x + a * log(x) - logGamma(a));
  if (x < a + 1) {
    let term = 1 / a;
    let total = term;
    for (let n = 1; n < 500; n += 1) {
      term *= x / (a + n);
      total += term;
      if (Math.abs(term) < Math.abs(total) * 1e-15) break;
    }
    return 1 - total * front;
  }
  const tiny = 1e-300;
  let b = x + 1 - a;
  let c = 1 / tiny;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i < 500; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < tiny) d = tiny;
    c = b + an / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const step = d * c;
    h *= step;
    if (Math.abs(step - 1) < 1e-15) break;
  }
  return front * h;
}

/**
 * The functions the χ² p-value needs. No engine is required to give
 * their last bit alike, which is why the rest of the core leaves them
 * out; the p-value comes from no seed and is rounded by the screen
 * (module spec, The chi-square test).
 */
// eslint-disable-next-line no-restricted-properties -- see above
const { exp, log, sin } = Math;

/** The Lanczos coefficients for g = 7, n = 9. */
const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028,
  771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
] as const;

/** ln Γ(z) for z > 0, by the Lanczos approximation. */
function logGamma(z: number): number {
  if (z < 0.5) {
    // Γ(z) Γ(1 − z) = π / sin(πz).
    return log(Math.PI / sin(Math.PI * z)) - logGamma(1 - z);
  }
  const shifted = z - 1;
  let series = LANCZOS[0];
  for (let i = 1; i < LANCZOS.length; i += 1) {
    series += (LANCZOS[i] ?? 0) / (shifted + i);
  }
  const t = shifted + 7.5;
  return 0.5 * log(2 * Math.PI) + (shifted + 0.5) * log(t) - t + log(series);
}
