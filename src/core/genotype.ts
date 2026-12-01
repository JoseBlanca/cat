/**
 * The genotype of one cat: a pair of alleles at each autosomal locus,
 * and the X chromosomes its karyotype has, each with its allele at O
 * (`docs/specs/core/genotype-and-resolve.md`, section 2;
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

/** Two alleles of a locus with no claim of origin: a canonical pair. */
export type Alleles<X> = readonly [X, X];

/** The sex chromosomes: XX a female, XY a male, XXY a male with two X. */
export type Karyotype = "XX" | "XY" | "XXY";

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
 * The sex chromosomes, whose karyotype fixes how many X chromosomes
 * carry an allele at O. The X of an XY male is his mother's; the two X
 * of an XXY cat carry no claim of origin, since the extra one can come
 * from either parent.
 */
export type SexChromosomes =
  | {
      readonly karyotype: "XX";
      readonly x: readonly [maternal: XChromosome, paternal: XChromosome];
    }
  | { readonly karyotype: "XY"; readonly x: readonly [maternal: XChromosome] }
  | {
      readonly karyotype: "XXY";
      readonly x: readonly [XChromosome, XChromosome];
    };

/** The genotype of one cat at the v1 loci. */
export interface Genotype {
  /** The pair of each autosomal locus. */
  readonly autosomes: Autosomes;
  /** The karyotype and the X chromosomes. */
  readonly sexChromosomes: SexChromosomes;
}

/** The sex of a karyotype: a Y makes a male. */
export function sexOf(karyotype: Karyotype): "female" | "male" {
  return karyotype === "XX" ? "female" : "male";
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
 * The genotype that is wild type at every locus, for a karyotype: a
 * short-haired brown mackerel tabby, the builder's first cat.
 */
export function wildType(karyotype: Karyotype): Genotype {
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
  switch (karyotype) {
    case "XY":
      return { autosomes, sexChromosomes: { karyotype, x: [x] } };
    case "XX":
    case "XXY":
      return { autosomes, sexChromosomes: { karyotype, x: [x, x] } };
  }
}

/**
 * Whether two genotypes have the same karyotype and every allele equal,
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
    a.sexChromosomes.karyotype === b.sexChromosomes.karyotype &&
    xOfA.length === xOfB.length &&
    xOfA.every((allele, index) => allele === xOfB[index])
  );
}

/** The X chromosomes of a female or an XXY cat in order of dominance at O. */
function canonicalSexChromosomes(sex: SexChromosomes): SexChromosomes {
  switch (sex.karyotype) {
    case "XY":
      return sex;
    case "XX":
    case "XXY": {
      const [first, second] = sex.x;
      return dominanceRank("O", second.O) < dominanceRank("O", first.O)
        ? { karyotype: sex.karyotype, x: [second, first] }
        : sex;
    }
  }
}
