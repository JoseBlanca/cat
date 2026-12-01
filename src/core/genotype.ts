/**
 * The genotype of one cat: a pair of alleles at each autosomal locus,
 * and the X chromosomes its complement has, each with its allele at O
 * (`docs/specs/core/genotype-and-reaction-norm.md`, section 2;
 * `docs/architecture.md`, section 2).
 *
 * Every pair is ordered by parent of origin, the mother's allele first,
 * which keeps the phase for linkage. `canonical` puts the pairs in order
 * of dominance for showing, comparing and grouping.
 */

import {
  AUTOSOMAL_LOCI,
  type AlleleOf,
  type AutosomalLocus,
  dominanceRank,
  inDominanceOrder,
  type OAllele,
  WILD_TYPE,
} from "./loci.ts";

/** Two alleles of a locus, the mother's first and the father's second. */
export type Pair<X> = readonly [maternal: X, paternal: X];

/** The sex-chromosome complement: XX a female, XY a male, XXY a male with two X. */
export type Complement = "XX" | "XY" | "XXY";

/** One pair for each autosomal locus. */
export type Autosomes = {
  readonly [L in AutosomalLocus]: Pair<AlleleOf[L]>;
};

/** An X chromosome, by its alleles at the X-linked loci; today only O. */
export interface XChromosome {
  /** The allele at Orange. */
  readonly O: OAllele;
}

/**
 * The sex chromosomes, whose complement fixes how many X chromosomes
 * carry an allele at O. The X of an XY male is his mother's; the two X
 * of an XXY cat carry no claim of origin, since the extra one can come
 * from either parent.
 */
export type SexChromosomes =
  | {
      readonly complement: "XX";
      readonly x: readonly [maternal: XChromosome, paternal: XChromosome];
    }
  | { readonly complement: "XY"; readonly x: readonly [maternal: XChromosome] }
  | {
      readonly complement: "XXY";
      readonly x: readonly [XChromosome, XChromosome];
    };

/** The genotype of one cat at the v1 loci. */
export interface Genotype {
  /** The pair of each autosomal locus. */
  readonly autosomes: Autosomes;
  /** The complement and the X chromosomes. */
  readonly sexChromosomes: SexChromosomes;
}

/** The sex of a complement: a Y makes a male. */
export function sexOf(complement: Complement): "female" | "male" {
  return complement === "XX" ? "female" : "male";
}

/**
 * The same genotype with each autosomal pair, and the two X chromosomes
 * of an XX or XXY cat, in order of dominance: b/B becomes B/b, o/O
 * becomes O/o. Only the order changes. Applying it twice gives the same
 * result as applying it once.
 */
export function canonical(genotype: Genotype): Genotype {
  const pairs = genotype.autosomes;
  return {
    autosomes: {
      A: inDominanceOrder("A", pairs.A),
      B: inDominanceOrder("B", pairs.B),
      C: inDominanceOrder("C", pairs.C),
      D: inDominanceOrder("D", pairs.D),
      I: inDominanceOrder("I", pairs.I),
      T: inDominanceOrder("T", pairs.T),
      Ti: inDominanceOrder("Ti", pairs.Ti),
      Sp: inDominanceOrder("Sp", pairs.Sp),
      KIT: inDominanceOrder("KIT", pairs.KIT),
      L: inDominanceOrder("L", pairs.L),
    },
    sexChromosomes: canonicalSexChromosomes(genotype.sexChromosomes),
  };
}

/**
 * The genotype that is wild type at every locus, for a complement: a
 * short-haired brown mackerel tabby, the builder's first cat.
 */
export function wildType(complement: Complement): Genotype {
  const x: XChromosome = { O: WILD_TYPE.O };
  const autosomes: Autosomes = {
    A: [WILD_TYPE.A, WILD_TYPE.A],
    B: [WILD_TYPE.B, WILD_TYPE.B],
    C: [WILD_TYPE.C, WILD_TYPE.C],
    D: [WILD_TYPE.D, WILD_TYPE.D],
    I: [WILD_TYPE.I, WILD_TYPE.I],
    T: [WILD_TYPE.T, WILD_TYPE.T],
    Ti: [WILD_TYPE.Ti, WILD_TYPE.Ti],
    Sp: [WILD_TYPE.Sp, WILD_TYPE.Sp],
    KIT: [WILD_TYPE.KIT, WILD_TYPE.KIT],
    L: [WILD_TYPE.L, WILD_TYPE.L],
  };
  switch (complement) {
    case "XY":
      return { autosomes, sexChromosomes: { complement, x: [x] } };
    case "XX":
    case "XXY":
      return { autosomes, sexChromosomes: { complement, x: [x, x] } };
  }
}

/**
 * Whether two genotypes have the same complement and every allele equal,
 * in order. Compare the `canonical` forms to ignore which parent each
 * allele came from.
 */
export function sameGenotype(a: Genotype, b: Genotype): boolean {
  const samePairs = AUTOSOMAL_LOCI.every((locus) => {
    const [a1, a2] = a.autosomes[locus];
    const [b1, b2] = b.autosomes[locus];
    return a1 === b1 && a2 === b2;
  });
  const xOfA = a.sexChromosomes.x.map((x) => x.O);
  const xOfB = b.sexChromosomes.x.map((x) => x.O);
  return (
    samePairs &&
    a.sexChromosomes.complement === b.sexChromosomes.complement &&
    xOfA.length === xOfB.length &&
    xOfA.every((allele, index) => allele === xOfB[index])
  );
}

/** A genotype after a change of complement, and the spare X to keep. */
export interface WithComplement {
  /** The genotype with the new complement and the same autosomes. */
  readonly genotype: Genotype;
  /**
   * The second X a male would have, which the page holds outside the
   * genotype; null when there is none.
   */
  readonly spare: XChromosome | null;
}

/**
 * The genotype with the complement `complement`, and the spare X to
 * keep, so that a change of the sex chromosomes loses no allele of an X:
 * an O/o female made XY and then XX again is O/o again
 * (`docs/specs/core/genotype-and-reaction-norm.md`, section 7).
 *
 * - To the same complement: the genotype unchanged, and the spare kept
 *   only when the complement is XY.
 * - From XX or XXY to XY: the first X is kept, and the second becomes
 *   the spare.
 * - From XY to XX or XXY: the second X is the spare, or a copy of the
 *   first when there is none, so a red male becomes a red female and not
 *   a tortoiseshell.
 * - Between XX and XXY: both X are kept, in order.
 *
 * The spare of the result is null whenever the result is not XY, so a
 * female or an XXY cat never carries one. The autosomes are never
 * touched.
 */
export function withComplement(
  genotype: Genotype,
  complement: Complement,
  spare: XChromosome | null,
): WithComplement {
  const { autosomes, sexChromosomes } = genotype;
  if (sexChromosomes.complement === complement) {
    return { genotype, spare: complement === "XY" ? spare : null };
  }
  switch (sexChromosomes.complement) {
    case "XY": {
      const [first] = sexChromosomes.x;
      const second = spare ?? first;
      return {
        genotype: {
          autosomes,
          sexChromosomes: sexChromosomesFrom(complement, first, second),
        },
        spare: null,
      };
    }
    case "XX":
    case "XXY": {
      const [first, second] = sexChromosomes.x;
      return {
        genotype: {
          autosomes,
          sexChromosomes: sexChromosomesFrom(complement, first, second),
        },
        spare: complement === "XY" ? second : null,
      };
    }
  }
}

/**
 * The sex chromosomes of a complement made from two X: both for XX and
 * XXY, the first alone for XY.
 */
function sexChromosomesFrom(
  complement: Complement,
  first: XChromosome,
  second: XChromosome,
): SexChromosomes {
  switch (complement) {
    case "XY":
      return { complement, x: [first] };
    case "XX":
    case "XXY":
      return { complement, x: [first, second] };
  }
}

/** The X chromosomes of a female or an XXY cat in order of dominance at O. */
function canonicalSexChromosomes(sex: SexChromosomes): SexChromosomes {
  switch (sex.complement) {
    case "XY":
      return sex;
    case "XX":
    case "XXY": {
      const [first, second] = sex.x;
      return dominanceRank("O", second.O) < dominanceRank("O", first.O)
        ? { complement: sex.complement, x: [second, first] }
        : sex;
    }
  }
}
