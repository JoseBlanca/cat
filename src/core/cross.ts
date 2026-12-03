/**
 * The cross: the kittens of a mother and a father, the loci they can
 * differ at and the genotype every kitten shares at the others; the
 * classes of kittens, by phenotype or by genotype, each with its exact
 * probability, the marks of what it rests on and one kitten to draw; a
 * random sample counted by class, the same in every browser; and the
 * chi-square test of a sample, which the page no longer shows
 * (`docs/specs/core/cross.md`; `docs/designs/cross-simulator.md`,
 * sections 2 and 9).
 *
 * The genotype is inherited in **units**, each computed alone by its
 * Punnett square and independent of the others: each autosomal locus but
 * KIT and L; KIT and L together, which are linked on chromosome B1; and
 * the sex chromosomes with O. A combination of the units' classes has
 * the product of their probabilities (design, D1).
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
  type AlleleOf,
  type Alleles,
  type AutosomalLocus,
  classOf,
  dominanceRank,
  inDominanceOrder,
  LOCUS_ORDER,
  type LocusId,
  type OAllele,
  WILD_TYPE,
} from "./loci.ts";
import { type LociData, readLociData } from "./lociData.ts";
import {
  type PhenotypeClass,
  phenotypeClass,
  phenotypeClassKey,
} from "./phenotypeClass.ts";
import {
  allelesInView,
  type HidingMark,
  type ReactionNorm,
  reactionNorm,
  stepOf,
} from "./reactionNorm.ts";
import { fail, ok, type Result } from "./result.ts";
import { nextBelow, type Seed, stream } from "./rng.ts";

/**
 * r, the probability that a gamete carries a recombinant chromosome B1,
 * with the allele of KIT from one of the parent's chromosomes and that of
 * L from the other. About 33 cM from the 21.7 Mb between *KIT* and *FGF5*
 * at 1.5 cM/Mb, 32.55 cM, r ≈ 0.24 by Haldane and 0.29 by Kosambi map
 * functions; the research suggests 0.27 (section 6, table of linked
 * pairs), and the owner took it on 2 December 2026. It is estimated from
 * the map, not measured in a cross: 0.14 to 0.38 over the research's
 * ±50% on the cM.
 */
export const KIT_L_RECOMBINATION: Fraction = fraction(27, 100);

/**
 * The most a view computes: classes by genotype, combinations of the
 * units' classes of dominance by phenotype (module spec, section 1, "The
 * count"; design, D12). It bounds the time of a click on the page's one
 * thread and the size of the file the page offers. The specs set 1,024
 * until measured; phase 4 of the plan measured 1,024 combinations by
 * phenotype, cold, with a sample of 10,000, at 50 to 58 ms from the click
 * to the screen painted in 6 of 10 runs in Chromium slowed six times,
 * over the 50 ms of the design, and lowered it to 512: five loci
 * heterozygous in both parents by genotype, 243 classes, and nine loci
 * of two classes by phenotype.
 */
export const MAX_CLASSES = 512;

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

/**
 * Whether `g` is heterozygous at both KIT and L, so that its phase, which
 * alleles of the two sit on one chromosome B1, changes the kittens
 * (research, section 6; design, D4).
 */
export function hasPhase(g: Genotype): boolean {
  const { KIT, L } = g.autosomes;
  return KIT[0] !== KIT[1] && L[0] !== L[1];
}

/** The two parents: the mother XX, the father XY (design, D3). */
export interface Parents {
  /** The mother, XX. */
  readonly mother: PhasedGenotype;
  /** The father, XY. */
  readonly father: PhasedGenotype;
}

/**
 * How the kittens are grouped: by **phenotype**, what the whole genotype
 * decides of the look, with the sex when O is in the table; or by
 * **genotype**, one genotype at the loci in the table (module spec,
 * section 1, "The two views").
 */
export type View = "phenotype" | "genotype";

/**
 * An assumption a class rests on, which the screen says in words
 * (module spec, section 1, "The marks of an assumption"):
 * - `dominanceAssumed`: it holds Sp/sp, drawn as spotted by an assumed
 *   dominance (`loci.json`, Sp; research, section 1.2, Sp);
 * - `pairAssumed`: it holds S/w<sup>g</sup>, whose dominance is assumed
 *   (`loci.json`, KIT; research, executive summary, item 12);
 * - `dosageUnshown`: it holds I/i, drawn as I/I with no difference shown
 *   (`loci.json`, I; research, section 1.2, I);
 * - `whiteOverlaps`: by phenotype, white spotting of one or two copies of
 *   S, whose amounts of white overlap (research, section 4.5).
 */
export type Mark =
  "dominanceAssumed" | "pairAssumed" | "dosageUnshown" | "whiteOverlaps";

/** One pair of an autosomal locus `L`, its alleles of that locus: "B/b". */
export type PairLabel<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: {
    readonly kind: "pair";
    readonly locus: K;
    readonly alleles: Alleles<AlleleOf[K]>;
  };
}[L];

/**
 * The label of one locus of a class by genotype, with its marks:
 * - `x`: the alleles at O, two for a female, O/o, one for a male, O/Y;
 * - `pair`: one pair of an autosomal locus, in order of dominance.
 */
export type Label = { readonly marks: readonly Mark[] } & (
  | {
      readonly kind: "x";
      readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele];
    }
  | PairLabel
);

/**
 * The marks of a hiding the research does not show in cats, for one
 * locus of a class by phenotype: the class joins kittens that differ at
 * the locus, which the chain hides in them (module spec, section 1, "The
 * marks of a hiding").
 */
export interface HiddenMark {
  /** The hidden locus; only these four are hidden by such a rule. */
  readonly locus: "O" | "B" | "T" | "Sp";
  /** The marks, in the order `HidingMark` lists them. */
  readonly marks: readonly HidingMark[];
}

/** What a class has in either view. */
interface ClassBase {
  /** Stable within a cross; the key of its row. */
  readonly key: string;
  /** The probability that a kitten is of this class, exact. */
  readonly probability: Fraction;
  /** With r = 1/2, when KIT and L are both in the table; otherwise null. */
  readonly independent: Fraction | null;
  /**
   * The commonest genotype among the kittens of the class, at every
   * locus, in order of dominance and without phase; a tie goes to the
   * one with more wild-type alleles, then to the first in order of
   * dominance (module spec, section 1, "The kitten that draws a class").
   */
  readonly representative: Genotype;
}

/** A class of kittens, by genotype or by phenotype. */
export type OffspringClass =
  | (ClassBase & {
      /** A class by genotype. */
      readonly view: "genotype";
      /** One label per locus in the table, in their order. */
      readonly labels: readonly Label[];
    })
  | (ClassBase & {
      /** A class by phenotype. */
      readonly view: "phenotype";
      /** The sex, with O in the table; otherwise null. */
      readonly sex: "female" | "male" | null;
      /** What the kittens of the class show. */
      readonly phenotype: PhenotypeClass;
      /** The marks of an assumption, in the order `Mark` lists them. */
      readonly marks: readonly Mark[];
      /** The marks of a hiding, by locus in the editor's order. */
      readonly hidden: readonly HiddenMark[];
    });

/**
 * A locus at which every kitten has the same genotype: an autosomal
 * locus with its pair, in order of dominance; O with the allele every X
 * carries, the daughters allele/allele and the sons allele/Y.
 */
export type FixedLocus =
  FixedPair | { readonly locus: "O"; readonly allele: OAllele };

/** A fixed autosomal locus `L` with its pair, of that locus: "B/b". */
export type FixedPair<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: {
    readonly locus: K;
    readonly alleles: Alleles<AlleleOf[K]>;
  };
}[L];

/** The offspring of a cross, in one view. */
export interface Offspring {
  /** The view of the classes. */
  readonly view: View;
  /** The parents it was made from, as given, so that a sample can check them. */
  readonly parents: Parents;
  /** The loci the kittens can differ at, in the editor's order. */
  readonly loci: readonly LocusId[];
  /** Every other locus, with the genotype every kitten has there. */
  readonly fixed: readonly FixedLocus[];
  /** The classes, in their fixed order; never by probability. */
  readonly classes: readonly OffspringClass[];
  /** Some class's probability differs from its `independent`. */
  readonly linkageMatters: boolean;
  /** The loci in the table whose chromosome is unknown: Sp. */
  readonly independenceAssumed: readonly LocusId[];
  /**
   * By phenotype, the index in `classes` of each combination, in the order
   * of the combinations, so that the sampler counts a kitten without a
   * reaction norm; by genotype, null.
   */
  readonly classOfCombination: readonly number[] | null;
}

/** Why there are no classes: more than `MAX_CLASSES`, with their count. */
export interface CrossError {
  /** The only way it fails. */
  readonly kind: "tooManyClasses";
  /** What the view would compute: classes by genotype, combinations by phenotype. */
  readonly count: number;
}

/**
 * What `view` computes, known before any class is made: by genotype the
 * number of classes, by phenotype the number of combinations of the
 * units' classes of dominance, which bounds the number of classes. Throws
 * a defect when the mother is not XX or the father not XY.
 */
export function classCount(p: Parents, view: View): number {
  return analyse(p, view).perUnit.reduce(
    (product, list) => product * list.length,
    1,
  );
}

/**
 * The offspring of `p` in `view`, or the count of `classCount` when it
 * passes `MAX_CLASSES`. Throws a defect when the mother is not XX or the
 * father not XY.
 */
export function offspring(
  p: Parents,
  view: View,
): Result<Offspring, CrossError> {
  const analysis = analyse(p, view);
  const { perUnit, inTable } = analysis;
  const count = perUnit.reduce((product, list) => product * list.length, 1);
  if (count > MAX_CLASSES) return fail({ kind: "tooManyClasses", count });

  const linked = inTable.has("KIT") && inTable.has("L");
  const { classes, classOfCombination } =
    view === "genotype"
      ? {
          classes: genotypeClasses(perUnit, count, linked),
          classOfCombination: null,
        }
      : phenotypeClasses(analysis, count, linked);
  const loci = LOCUS_ORDER.filter((locus) => inTable.has(locus));
  const data = lociData();
  return ok({
    view,
    parents: p,
    loci,
    fixed: fixedLoci(analysis),
    classes,
    linkageMatters: classes.some(
      (c) =>
        c.independent !== null &&
        (c.independent.num !== c.probability.num ||
          c.independent.den !== c.probability.den),
    ),
    independenceAssumed: loci.filter(
      (locus) => locus !== "O" && data[locus].chromosome === null,
    ),
    classOfCombination,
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
  const whole = sampler(p, o, seed);
  whole.draw(size);
  return whole.counts();
}

/**
 * A sample drawn in pieces, so that a page can spread 10,000 kittens over
 * several frames: the kittens of `sampleCounts`, in the same order, from
 * the same stream, so that pieces of any sizes give the counts of the
 * sample drawn whole.
 */
export interface Sampler {
  /** Draws `kittens` more kittens; a defect past `MAX_SAMPLE` in all. */
  draw(kittens: number): void;
  /** The number of kittens drawn so far. */
  drawn(): number;
  /** The counts so far, one per class of the offspring, a copy. */
  counts(): readonly number[];
}

/**
 * The sampler of the kittens of `p` counted by the classes of `o`, from
 * `stream(seed, "litter")` (see `sampleCounts`). Throws a defect when the
 * parents are not XX and XY, or when `o` is not the offspring of `p`.
 */
export function sampler(p: Parents, o: Offspring, seed: Seed): Sampler {
  if (parentsKey(p) !== parentsKey(o.parents)) {
    throw new Error(
      "cat_coat defect: the offspring given are not those of these parents",
    );
  }
  const { units, perUnit } = analyse(p, o.view);
  const count = perUnit.reduce((product, list) => product * list.length, 1);
  const toClass = o.classOfCombination;
  if (count !== (toClass === null ? o.classes.length : toClass.length)) {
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

  const counts = new Array<number>(o.classes.length).fill(0);
  const s = stream(seed, "litter");
  const draws = new Array<number>(DRAWS_PER_KITTEN).fill(0);
  let drawn = 0;
  return {
    draw(kittens) {
      if (
        !Number.isInteger(kittens) ||
        kittens < 0 ||
        drawn + kittens > MAX_SAMPLE
      ) {
        throw new Error(
          `cat_coat defect: ${String(kittens)} more kittens after ${String(drawn)}, past ${String(MAX_SAMPLE)}`,
        );
      }
      for (let kitten = 0; kitten < kittens; kitten += 1) {
        for (let draw = 0; draw < DRAWS_PER_KITTEN; draw += 1) {
          const offset = draw % DRAWS_PER_PARENT;
          draws[draw] =
            offset === RECOMBINATION_DRAW
              ? nextBelow(s, KIT_L_RECOMBINATION.den)
              : nextBelow(s, 2);
        }
        let combination = 0;
        finders.forEach((find, u) => {
          combination += find(draws) * (weights[u] ?? 0);
        });
        const index =
          toClass === null ? combination : (toClass[combination] ?? -1);
        if (index < 0 || index >= counts.length) {
          throw new Error("cat_coat defect: a kitten of no class");
        }
        counts[index] = (counts[index] ?? 0) + 1;
      }
      drawn += kittens;
    },
    drawn: () => drawn,
    counts: () => [...counts],
  };
}

/**
 * The parents as text, every locus in the order of parent of origin, which
 * is the phase: two parents give the same text exactly when they are the
 * same genotypes.
 */
function parentsKey(p: Parents): string {
  const one = (g: Genotype): string =>
    [
      g.sexChromosomes.complement,
      g.sexChromosomes.x.map((chromosome) => chromosome.O).join("/"),
      ...LOCUS_ORDER.flatMap((locus) =>
        locus === "O" ? [] : [g.autosomes[locus].join("/")],
      ),
    ].join(" ");
  return `${one(p.mother)} | ${one(p.father)}`;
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

/** A kitten's pair at the autosomal locus `L`, in order of dominance. */
type PairOf<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: {
    readonly kind: "pair";
    readonly locus: K;
    readonly pair: Alleles<AlleleOf[K]>;
  };
}[L];
type LocusPair = PairOf;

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
 * A unit: its loci, and how its genotype comes from the parents' draws,
 * as a list of kittens over every combination of the draws that concern
 * it.
 */
interface Unit {
  /** Its loci, in the editor's order. */
  readonly loci: readonly LocusId[];
  /** Its kittens' genotypes, each once. */
  readonly genotypes: readonly UnitGenotype[];
  /**
   * The genotype of a kitten from its 22 draws, as an index into
   * `genotypes`.
   */
  readonly fromDraws: (draws: readonly number[]) => number;
}

/** The units in the editor's order: the sex with O, the single loci, KIT with L. */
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
  loci: readonly LocusId[],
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
    loci,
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
    ["O"],
    kittens,
    (draws) => side(draws, 0, SEX_DRAW) * 2 + side(draws, 1, SEX_DRAW),
  );
}

/** An autosomal locus but KIT and L: either allele of each parent, 1/2 each. */
function locusUnit(
  locus: AutosomalLocus,
  mother: Pair<AlleleOf[AutosomalLocus]>,
  father: Pair<AlleleOf[AutosomalLocus]>,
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

/** The pair of a locus in order of dominance. */
function locusPair<L extends AutosomalLocus>(
  locus: L,
  first: AlleleOf[L],
  second: AlleleOf[L],
): PairOf<L> {
  return {
    kind: "pair",
    locus,
    pair: inDominanceOrder(locus, [first, second]),
  };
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

// -- The loci in the table, and the classes of a unit --------------------

/** The units, the loci in the table, and the classes of each unit for a view. */
interface Analysis {
  readonly view: View;
  readonly units: readonly Unit[];
  /** The loci the kittens can differ at. */
  readonly inTable: ReadonlySet<LocusId>;
  /** The classes of each unit, in the order of the units. */
  readonly perUnit: readonly (readonly UnitClass[])[];
}

/** The units of `p`, the loci in the table, and the classes of each unit in `view`. */
function analyse(p: Parents, view: View): Analysis {
  const units = unitsOf(p);
  const inTable = new Set(
    units.flatMap((unit) => unit.loci.filter((locus) => differs(unit, locus))),
  );
  return {
    view,
    units,
    inTable,
    perUnit: units.map((unit) => unitClasses(unit, inTable, view)),
  };
}

/**
 * Whether the kittens can differ at `locus` of `unit`: at an autosomal
 * locus, when they have more than one pair there, so when a parent is
 * heterozygous; at O, when the X chromosomes carry more than one allele.
 * KIT and L are judged one by one (module spec, section 1, "The loci in
 * the table, and the fixed loci").
 */
function differs(unit: Unit, locus: LocusId): boolean {
  const seen = new Set<string>();
  for (const genotype of unit.genotypes) {
    const part = partFor(genotype, locus);
    if (part.kind === "x") for (const allele of part.x) seen.add(allele);
    else seen.add(partKey(part));
  }
  return seen.size > 1;
}

/** A class of one unit in a view: its genotypes, its probabilities, its labels. */
interface UnitClass {
  /** By genotype, one label per locus of the unit in the table; by phenotype, none. */
  readonly labels: readonly Label[];
  readonly probability: Fraction;
  readonly independent: Fraction;
  /** The unit's genotypes in the class. */
  readonly genotypes: readonly UnitGenotype[];
  /** The commonest of them, with its count of wild-type alleles. */
  readonly representative: UnitGenotype;
  readonly wild: number;
  /** Whether it holds Sp/sp, S/w<sup>g</sup> or I/i, for the marks by phenotype. */
  readonly holds: {
    readonly assumedHeterozygote: boolean;
    readonly assumedPair: boolean;
    readonly unshownDosage: boolean;
  };
}

/**
 * The classes of a unit in `view`, in order of dominance: by genotype one
 * per genotype at its loci in the table; by phenotype one per class of
 * dominance there, O by its genotype and KIT with L as their pair of
 * classes. One class of every kitten when none of its loci is in the
 * table.
 */
function unitClasses(
  unit: Unit,
  inTable: ReadonlySet<LocusId>,
  view: View,
): readonly UnitClass[] {
  const loci = unit.loci.filter((locus) => inTable.has(locus));
  const groups = new Map<string, UnitGenotype[]>();
  for (const genotype of unit.genotypes) {
    const key = loci
      .map((locus) => {
        const part = partFor(genotype, locus);
        return part.kind === "x" || view === "genotype"
          ? partKey(part)
          : classOf(part.locus, part.pair);
      })
      .join("|");
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [genotype]);
    else group.push(genotype);
  }
  return [...groups.values()]
    .map((genotypes) => {
      const firsts = loci.map((locus) => {
        const first = members(genotypes.map((g) => partFor(g, locus)))[0];
        if (first === undefined)
          throw new Error("cat_coat defect: an empty class");
        return first;
      });
      const representative = commonest(genotypes);
      const pairs = genotypes
        .flatMap((genotype) => genotype.parts)
        .filter((part): part is LocusPair => part.kind === "pair");
      return {
        genotypes,
        representative,
        wild: representative.parts.reduce(
          (total, part) => total + wildCount(part),
          0,
        ),
        holds: {
          assumedHeterozygote: pairs.some(assumedHeterozygote),
          assumedPair: pairs.some(assumedPair),
          unshownDosage: pairs.some(unshownDosage),
        },
        labels: view === "genotype" ? firsts.map((part) => labelOf(part)) : [],
        probability: sum(genotypes.map((genotype) => genotype.probability)),
        independent: sum(genotypes.map((genotype) => genotype.independent)),
        order: firsts.flatMap(ranksOf),
      };
    })
    .toSorted((a, b) => compareRanks(a.order, b.order));
}

/** The part of a unit's genotype at `locus`: the X for O. */
function partFor(genotype: UnitGenotype, locus: LocusId): Part {
  const part = genotype.parts.find((candidate) =>
    candidate.kind === "x" ? locus === "O" : candidate.locus === locus,
  );
  if (part === undefined) {
    throw new Error(`cat_coat defect: no part for ${locus} in a unit`);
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

/** A part's sorting ranks: for the X, female 0 or male 1 first, then the dominance ranks of its alleles. */
function ranksOf(part: Part): readonly number[] {
  if (part.kind === "x") {
    return [
      part.x.length === 2 ? 0 : 1,
      ...part.x.map((allele) => dominanceRank("O", allele)),
    ];
  }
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

// -- The classes by genotype ---------------------------------------------

/** The classes by genotype: every combination of the units' classes, each one class. */
function genotypeClasses(
  perUnit: readonly (readonly UnitClass[])[],
  count: number,
  linked: boolean,
): OffspringClass[] {
  const classes: OffspringClass[] = [];
  for (let index = 0; index < count; index += 1) {
    const chosen = choiceAt(perUnit, index);
    const labels = chosen.flatMap((unitClass) => unitClass.labels);
    classes.push({
      view: "genotype",
      key: labels.length === 0 ? "all" : labels.map(labelKey).join("|"),
      labels,
      probability: product(chosen.map((c) => c.probability)),
      independent: linked ? product(chosen.map((c) => c.independent)) : null,
      representative: genotypeOf(
        chosen.map((unitClass) => unitClass.representative),
      ),
    });
  }
  return classes;
}

function product(fractions: readonly Fraction[]): Fraction {
  return fractions.reduce((total, f) => multiply(total, f), fraction(1, 1));
}

/** The label of a locus by genotype, with its marks. */
function labelOf(part: Part): Label {
  if (part.kind === "x") return { kind: "x", alleles: part.x, marks: [] };
  return { ...pairLabel(part), marks: marksOfPair(part) };
}

function pairLabel<L extends AutosomalLocus>(part: PairOf<L>): PairLabel<L> {
  return { kind: "pair", locus: part.locus, alleles: part.pair };
}

/**
 * The marks of a pair by genotype, from `loci.json` (module spec, "The
 * marks of an assumption"): Sp/sp, S/w<sup>g</sup>, I/i.
 */
function marksOfPair(part: LocusPair): Mark[] {
  const marks: Mark[] = [];
  if (assumedHeterozygote(part)) marks.push("dominanceAssumed");
  if (assumedPair(part)) marks.push("pairAssumed");
  if (unshownDosage(part)) marks.push("dosageUnshown");
  return marks;
}

/** A heterozygote of a locus whose dominance is assumed: Sp/sp. */
function assumedHeterozygote(part: LocusPair): boolean {
  return (
    lociData()[part.locus].dominance === "assumed" &&
    part.pair[0] !== part.pair[1]
  );
}

/** A pair whose dominance `loci.json` names as assumed: S/w<sup>g</sup>. */
function assumedPair(part: LocusPair): boolean {
  const { dominance } = lociData()[part.locus];
  return (
    typeof dominance === "object" &&
    dominance.assumedPairs.includes(partKey(part))
  );
}

/** A heterozygote drawn as the dominant homozygote: I/i. */
function unshownDosage(part: LocusPair): boolean {
  return (
    lociData()[part.locus].dosage === "unshown" && part.pair[0] !== part.pair[1]
  );
}

/** A label's part of a class key: "B:B/b", "O:O/Y". */
function labelKey(label: Label): string {
  switch (label.kind) {
    case "x":
      return `O:${label.alleles[0]}/${label.alleles[1] ?? "Y"}`;
    case "pair":
      return `${label.locus}:${label.alleles.join("/")}`;
  }
}

// -- The classes by phenotype --------------------------------------------

/** A class by phenotype as it is gathered, combination by combination. */
interface Gathering {
  readonly key: string;
  readonly sex: "female" | "male" | null;
  readonly phenotype: PhenotypeClass;
  probability: Fraction;
  independent: Fraction;
  representative: Candidate;
  readonly marks: Set<Mark>;
  readonly hidden: Map<HiddenMark["locus"], Set<HidingMark>>;
}

/** A genotype that may draw a class, with what decides between two. */
interface Candidate {
  readonly genotype: Genotype;
  /**
   * Its probability as a float, which orders two candidates unless they
   * are within its rounding; then the exact one is made from `commonests`.
   */
  readonly roughly: number;
  readonly wild: number;
  /** The unit genotypes it is made of, whose ranks break a last tie. */
  readonly commonests: readonly UnitGenotype[];
}

/**
 * Whether a rule the research does not show in cats can hide `locus` in
 * a kitten of `norm`; when not, `allelesInView` gives it no mark, and is
 * not asked, since the phenotype view asks it of up to 512
 * combinations (measured, phase 4 of the plan). O is hidden so in a white
 * coat alone, by c/c; B by a coat orange all over; T and Sp by Ti, and Sp
 * by a blotched T (`allelesInView`, the rules and their marks).
 */
function mayHideMarked(
  norm: ReactionNorm,
  locus: HiddenMark["locus"],
): boolean {
  const { coat } = norm;
  if (coat.kind === "white") return locus === "O";
  const { ti, t } = stepOf(norm, "pattern");
  switch (locus) {
    case "O":
      return false;
    case "B":
      return coat.orange.kind === "full";
    case "T":
      return ti !== "none";
    case "Sp":
      return ti !== "none" || t === "blotched";
  }
}

/**
 * Two probabilities whose floats differ by less than this share of the
 * larger are compared exactly: a float product of ten factors errs by
 * about 1e-15 of its value.
 */
const ROUGH_TIE = 1e-9;

/** The loci that a rule the research does not show in cats can hide. */
const MARKED_HIDDEN: readonly HiddenMark["locus"][] = ["O", "B", "T", "Sp"];

/** The marks of a hiding in the order `HidingMark` lists them. */
const HIDING_ORDER: readonly HidingMark[] = [
  "inferred",
  "classical",
  "unverified",
  "stated",
  "assumed",
];

/** The marks of an assumption in the order `Mark` lists them. */
const MARK_ORDER: readonly Mark[] = [
  "dominanceAssumed",
  "pairAssumed",
  "dosageUnshown",
  "whiteOverlaps",
];

/**
 * The classes by phenotype: for each combination of the units' classes
 * of dominance, in their order, the phenotype class of its kittens, with
 * the sex when O is in the table; a class at the place of its first
 * combination, its probability the sum of theirs (module spec, section 1,
 * "The classes, their order and their count").
 */
function phenotypeClasses(
  analysis: Analysis,
  count: number,
  linked: boolean,
): { classes: OffspringClass[]; classOfCombination: number[] } {
  const { perUnit, inTable } = analysis;
  const gathered: Gathering[] = [];
  const indexOfKey = new Map<string, number>();
  const classOfCombination: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const chosen = choiceAt(perUnit, index);
    const commonests = chosen.map((unitClass) => unitClass.representative);
    const genotype = genotypeOf(commonests);
    const norm = reactionNorm(genotype);
    const phenotype = phenotypeClass(norm);
    const sex = inTable.has("O")
      ? genotype.sexChromosomes.complement === "XX"
        ? "female"
        : "male"
      : null;
    const key = `${sex ?? "all"}|${phenotypeClassKey(phenotype)}`;
    const candidate: Candidate = {
      genotype,
      roughly: commonests.reduce((p, g) => p * toNumber(g.probability), 1),
      wild: chosen.reduce((total, c) => total + c.wild, 0),
      commonests,
    };
    const probability = product(chosen.map((c) => c.probability));
    const independent = linked
      ? product(chosen.map((c) => c.independent))
      : probability;

    let classIndex = indexOfKey.get(key);
    let gathering: Gathering;
    if (classIndex === undefined) {
      classIndex = gathered.length;
      indexOfKey.set(key, classIndex);
      gathering = {
        key,
        sex,
        phenotype,
        probability,
        independent,
        representative: candidate,
        marks: new Set(),
        hidden: new Map(),
      };
      gathered.push(gathering);
    } else {
      const known = gathered[classIndex];
      if (known === undefined) throw new Error("cat_coat defect: lost a class");
      gathering = known;
      gathering.probability = add(gathering.probability, probability);
      gathering.independent = add(gathering.independent, independent);
      if (better(candidate, gathering.representative)) {
        gathering.representative = candidate;
      }
    }
    classOfCombination.push(classIndex);

    for (const mark of assumptionsOf(phenotype, chosen))
      gathering.marks.add(mark);
    for (const locus of MARKED_HIDDEN) {
      if (!inTable.has(locus) || !mayHideMarked(norm, locus)) continue;
      const marks = allelesInView(norm, locus)
        .filter((allele) => !allele.shows)
        .flatMap((allele) => allele.hiddenMarks);
      if (marks.length === 0) continue;
      const set = gathering.hidden.get(locus) ?? new Set<HidingMark>();
      for (const mark of marks) set.add(mark);
      gathering.hidden.set(locus, set);
    }
  }
  const classes = gathered.map((g): OffspringClass => ({
    view: "phenotype",
    key: g.key,
    sex: g.sex,
    phenotype: g.phenotype,
    probability: g.probability,
    independent: linked ? g.independent : null,
    representative: g.representative.genotype,
    marks: MARK_ORDER.filter((mark) => g.marks.has(mark)),
    hidden: MARKED_HIDDEN.flatMap((locus) => {
      const set = g.hidden.get(locus);
      return set === undefined
        ? []
        : [{ locus, marks: HIDING_ORDER.filter((mark) => set.has(mark)) }];
    }),
  }));
  return { classes, classOfCombination };
}

/**
 * Whether `a` draws a class rather than `b`: the more probable; on a tie,
 * the one with more wild-type alleles, then the first in order of
 * dominance.
 */
function better(a: Candidate, b: Candidate): boolean {
  // Exact fractions cost a greatest common divisor per factor, and 512
  // candidates are compared at the cap: floats first, exact on a near tie.
  if (
    Math.abs(a.roughly - b.roughly) >
    ROUGH_TIE * Math.max(a.roughly, b.roughly)
  ) {
    return a.roughly > b.roughly;
  }
  const exact = (c: Candidate): Fraction =>
    product(c.commonests.map((g) => g.probability));
  const byProbability = compareFractions(exact(a), exact(b));
  if (byProbability !== 0) return byProbability > 0;
  if (a.wild !== b.wild) return a.wild > b.wild;
  const ranks = (c: Candidate): readonly number[] =>
    c.commonests.flatMap((g) => g.parts.flatMap(ranksOf));
  return compareRanks(ranks(a), ranks(b)) < 0;
}

/**
 * The marks of an assumption of a combination by phenotype: a spotted
 * class holding Sp/sp, white spotting holding S/w<sup>g</sup>, silver or
 * smoke holding I/i, and white spotting of S (module spec, "The marks of
 * an assumption").
 */
function assumptionsOf(
  phenotype: PhenotypeClass,
  chosen: readonly UnitClass[],
): Mark[] {
  if (phenotype.kind !== "coloured") return [];
  const marks: Mark[] = [];
  if (
    phenotype.pattern === "spotted" &&
    chosen.some((c) => c.holds.assumedHeterozygote)
  ) {
    marks.push("dominanceAssumed");
  }
  if (
    phenotype.white === "spottingLow" &&
    chosen.some((c) => c.holds.assumedPair)
  ) {
    marks.push("pairAssumed");
  }
  if (
    phenotype.silver !== "none" &&
    chosen.some((c) => c.holds.unshownDosage)
  ) {
    marks.push("dosageUnshown");
  }
  if (phenotype.white === "spottingLow" || phenotype.white === "spottingHigh") {
    marks.push("whiteOverlaps");
  }
  return marks;
}

// -- The fixed loci ----------------------------------------------------------

/** The loci out of the table, each with the genotype every kitten has there. */
function fixedLoci(analysis: Analysis): readonly FixedLocus[] {
  const { units, inTable } = analysis;
  return LOCUS_ORDER.filter((locus) => !inTable.has(locus)).map(
    (locus): FixedLocus => {
      const unit = units.find((candidate) => candidate.loci.includes(locus));
      const genotype = unit?.genotypes[0];
      if (genotype === undefined) {
        throw new Error(`cat_coat defect: no unit for ${locus}`);
      }
      const part = partFor(genotype, locus);
      if (part.kind === "x") return { locus: "O", allele: part.x[0] };
      return fixedPair(part);
    },
  );
}

function fixedPair<L extends AutosomalLocus>(part: PairOf<L>): FixedPair<L> {
  return { locus: part.locus, alleles: part.pair };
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

// -- Combinations and representatives ----------------------------------------

/**
 * The class of each unit for the combination at `index` of the product,
 * the last unit varying fastest, so that the combinations come in the
 * editor's order.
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
const { exp, log } = Math;

/** The Lanczos coefficients for g = 7, n = 9. */
const LANCZOS = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028,
  771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
] as const;

/** ln Γ(z) for z ≥ 1/2, by the Lanczos approximation: the χ² test asks for z = df/2, df ≥ 1. */
function logGamma(z: number): number {
  const shifted = z - 1;
  let series = LANCZOS[0];
  for (let i = 1; i < LANCZOS.length; i += 1) {
    series += (LANCZOS[i] ?? 0) / (shifted + i);
  }
  const t = shifted + 7.5;
  return 0.5 * log(2 * Math.PI) + (shifted + 0.5) * log(t) - t + log(series);
}
