/**
 * The loci of the coat, their alleles, and the class that each pair of
 * alleles of one locus falls into.
 *
 * The alleles of each locus are a constant array in order of dominance,
 * most dominant first, and the type of the locus is made from it. An
 * allele's id is its symbol in ASCII with the superscript run together,
 * a superscript `+` written `wt` (`docs/architecture.md`, section 2). The
 * rest of what is known of a locus, its gene, its position, its status
 * and its sources, is data, in `src/data/loci.json` (`lociData.ts`).
 *
 * The class tables are the first level of the chain: how the two alleles
 * of one gene interact, by dominance, codominance or an allelic series
 * (`docs/specs/core/genotype-and-reaction-norm.md`, section 1). How genes
 * interact is the chain of `reactionNorm.ts`.
 */

/** The autosomal loci, in the order of the spec's table of loci. */
export const AUTOSOMAL_LOCI = [
  "A",
  "B",
  "C",
  "D",
  "I",
  "T",
  "Ti",
  "Sp",
  "KIT",
  "L",
] as const;

/** A locus on an autosome: every locus except O (research, section 1.1). */
export type AutosomalLocus = (typeof AUTOSOMAL_LOCI)[number];

/** A locus of the coat. O, the only X-linked one, and the ten autosomal. */
export type LocusId = AutosomalLocus | "O";

/** Every locus, O first, then the autosomal loci. */
export const LOCI: readonly LocusId[] = ["O", ...AUTOSOMAL_LOCI];

/**
 * The loci in the order of the genotype editor, as the student meets them:
 * the pigment, O, B, C, D, I; the pattern, A, T, Ti, Sp; the white, KIT;
 * the hair, L. The cross lists its loci in the table and its fixed loci
 * in it, the file of the cross writes the parents in it, and the editor's
 * blocks hold the loci in it (`docs/specs/core/cross.md`, section 1).
 */
export const LOCUS_ORDER: readonly LocusId[] = [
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

/** Orange, *ARHGAP36*, on the X chromosome (research, section 1.1). */
export const O_ALLELES = ["O", "o"] as const;
/** An allele of Orange: O, or the wild type o. */
export type OAllele = (typeof O_ALLELES)[number];

/** Agouti, *ASIP* (research, section 1.1). */
export const A_ALLELES = ["A", "a"] as const;
/** An allele of Agouti: the wild type A, or non-agouti a. */
export type AAllele = (typeof A_ALLELES)[number];

/** Brown, *TYRP1*: B > b > b<sup>l</sup> (research, sections 1.1, 1.2 B). */
export const B_ALLELES = ["B", "b", "bl"] as const;
/** An allele of Brown: the wild type B, chocolate b, cinnamon b<sup>l</sup>. */
export type BAllele = (typeof B_ALLELES)[number];

/**
 * Colour, *TYR*: C > c<sup>b</sup>, c<sup>s</sup> > c (research, sections
 * 1.1, 1.2 C). c<sup>2</sup> is taken as c, both being null alleles;
 * mocha, c<sup>m</sup>, is left out of v1 (spec, section 5, point 1).
 */
export const C_ALLELES = ["C", "cb", "cs", "c"] as const;
/** An allele of Colour: the wild type C, sepia c<sup>b</sup>, point c<sup>s</sup>, albino c. */
export type CAllele = (typeof C_ALLELES)[number];

/** Dilute, *MLPH* (research, section 1.1). */
export const D_ALLELES = ["D", "d"] as const;
/** An allele of Dilute: the wild type D, or dilute d. */
export type DAllele = (typeof D_ALLELES)[number];

/** Inhibitor, gene unknown, mapped to D2 (research, sections 1.1, 1.2 I). */
export const I_ALLELES = ["I", "i"] as const;
/** An allele of Inhibitor: silver I, or the wild type i. */
export type IAllele = (typeof I_ALLELES)[number];

/** Tabby, *LVRN* (research, sections 1.1, 1.2 T). */
export const T_ALLELES = ["TM", "tb"] as const;
/** An allele of Tabby: the wild type mackerel T<sup>M</sup>, or blotched t<sup>b</sup>. */
export type TAllele = (typeof T_ALLELES)[number];

/**
 * Ticked, *DKK4*, semidominant. Ti<sup>A</sup> stands for either
 * loss-of-function allele, C63Y or A18V (research, section 1.2 Ti; spec,
 * section 5, point 1).
 */
export const TI_ALLELES = ["TiA", "Tiwt"] as const;
/** An allele of Ticked: Ti<sup>A</sup>, or the wild type Ti<sup>+</sup>. */
export type TiAllele = (typeof TI_ALLELES)[number];

/**
 * Spotted, gene unknown, possibly several (research, sections 1.1, 1.2
 * Sp). Its dominance, Sp > sp, is assumed, as the domain spec marks it.
 */
export const SP_ALLELES = ["Sp", "sp"] as const;
/** An allele of Spotted: Sp, or the wild type sp. */
export type SpAllele = (typeof SP_ALLELES)[number];

/**
 * KIT, one locus with dominant white, white spotting and gloving:
 * W > S > w<sup>+</sup> > w<sup>g</sup> (research, sections 1.1, 1.2
 * KIT). Salmiak is left out of v1 (spec, section 5, point 1).
 */
export const KIT_ALLELES = ["W", "S", "wwt", "wg"] as const;
/** An allele of KIT: W, S, the wild type w<sup>+</sup>, gloving w<sup>g</sup>. */
export type KitAllele = (typeof KIT_ALLELES)[number];

/** Long hair, *FGF5*; its five l alleles are one (research, section 1.2 L). */
export const L_ALLELES = ["L", "l"] as const;
/** An allele of Long hair: the wild type L, or long l. */
export type LAllele = (typeof L_ALLELES)[number];

/** The allele type of each locus, keyed by locus id. */
export interface AlleleOf {
  /** An allele of Orange. */
  O: OAllele;
  /** An allele of Agouti. */
  A: AAllele;
  /** An allele of Brown. */
  B: BAllele;
  /** An allele of Colour, *TYR*. */
  C: CAllele;
  /** An allele of Dilute. */
  D: DAllele;
  /** An allele of Inhibitor. */
  I: IAllele;
  /** An allele of Tabby. */
  T: TAllele;
  /** An allele of Ticked. */
  Ti: TiAllele;
  /** An allele of Spotted. */
  Sp: SpAllele;
  /** An allele of KIT. */
  KIT: KitAllele;
  /** An allele of Long hair. */
  L: LAllele;
}

/**
 * Two alleles of a locus with no claim of origin: a canonical pair, in
 * order of dominance once `inDominanceOrder` has put it so
 * (`docs/specs/core/genotype-and-reaction-norm.md`, section 2). Declared here,
 * where `genotype.ts` and the functions below both reach it.
 */
export type Alleles<X> = readonly [X, X];

/** The alleles of each locus at run time, in order of dominance. */
export const ALLELES: { readonly [L in LocusId]: readonly AlleleOf[L][] } = {
  O: O_ALLELES,
  A: A_ALLELES,
  B: B_ALLELES,
  C: C_ALLELES,
  D: D_ALLELES,
  I: I_ALLELES,
  T: T_ALLELES,
  Ti: TI_ALLELES,
  Sp: SP_ALLELES,
  KIT: KIT_ALLELES,
  L: L_ALLELES,
};

/**
 * The wild-type allele of each locus (spec, section 1). `loci.json` flags
 * the same alleles, which a test checks.
 */
export const WILD_TYPE: { readonly [L in LocusId]: AlleleOf[L] } = {
  O: "o",
  A: "A",
  B: "B",
  C: "C",
  D: "D",
  I: "i",
  T: "TM",
  Ti: "Tiwt",
  Sp: "sp",
  KIT: "wwt",
  L: "L",
};

/**
 * The key of an unordered pair of the alleles `T`, in order of dominance:
 * `"B/b"`, never `"b/B"`. For `["B", "b", "bl"]` it is `"B/B" | "B/b" |
 * "B/bl" | "b/b" | "b/bl" | "bl/bl"`, one key for each pair.
 */
type PairKey<T extends readonly string[]> = T extends readonly [
  infer First extends string,
  ...infer Rest extends readonly string[],
]
  ? `${First}/${First | Rest[number]}` | PairKey<Rest>
  : never;

/**
 * A class table: the class of every unordered pair of a locus's alleles.
 * A table declared with `satisfies ClassTable<…>` that misses a pair, or
 * names one that is not a pair of the locus, does not compile.
 */
type ClassTable<T extends readonly string[], C extends string> = Readonly<
  Record<PairKey<T>, C>
>;

/** The class of an A genotype (spec, section 1). */
export type AClass = "agouti" | "nonAgouti";
/** The class of a B genotype: the type of eumelanin. */
export type BClass = "black" | "chocolate" | "cinnamon";
/** The class of a C genotype at *TYR*: the restriction of pigment. */
export type CClass = "full" | "sepia" | "mink" | "point" | "albino";
/** The class of a D genotype. */
export type DClass = "dense" | "dilute";
/** The class of an I genotype. */
export type IClass = "silver" | "none";
/** The class of a T genotype. */
export type TClass = "mackerel" | "blotched";
/** The class of a Ti genotype. */
export type TiClass = "ticked" | "tickedResidual" | "none";
/** The class of an Sp genotype; Sp's dominance is assumed. */
export type SpClass = "spotted" | "none";
/** The class of a KIT genotype, for the coat. */
export type KitClass =
  "white" | "spottingHigh" | "spottingLow" | "gloves" | "none";
/** The class of an L genotype. */
export type LClass = "short" | "long";

/** The class type of each autosomal locus. O has none: its effect is the orange state of `reactionNorm`. */
export interface ClassOf {
  /** The class of an A pair: agouti or not. */
  A: AClass;
  /** The class of a B pair: the type of eumelanin. */
  B: BClass;
  /** The class of a C pair: the restriction of pigment. */
  C: CClass;
  /** The class of a D pair: dense or dilute. */
  D: DClass;
  /** The class of an I pair: silver or none. */
  I: IClass;
  /** The class of a T pair: mackerel or blotched. */
  T: TClass;
  /** The class of a Ti pair: ticked, ticked with bars, or none. */
  Ti: TiClass;
  /** The class of an Sp pair: spotted or none. */
  Sp: SpClass;
  /** The class of a KIT pair, for the coat. */
  KIT: KitClass;
  /** The class of an L pair: short or long. */
  L: LClass;
}

/** A/– is agouti, a/a non-agouti (research, section 1.1). */
const A_CLASSES = {
  "A/A": "agouti",
  "A/a": "agouti",
  "a/a": "nonAgouti",
} as const satisfies ClassTable<typeof A_ALLELES, AClass>;

/** B > b > b<sup>l</sup>: b/b<sup>l</sup> is chocolate (research, section 1.2 B). */
const B_CLASSES = {
  "B/B": "black",
  "B/b": "black",
  "B/bl": "black",
  "b/b": "chocolate",
  "b/bl": "chocolate",
  "bl/bl": "cinnamon",
} as const satisfies ClassTable<typeof B_ALLELES, BClass>;

/**
 * The *TYR* genotype to its restriction class (research, table 2.2).
 * c<sup>b</sup>/c<sup>s</sup> is mink, the two codominant; c<sup>b</sup>/c
 * and c<sup>s</sup>/c behave like the homozygotes. That they are lighter
 * is marked UNVERIFIED there, so the class is the same.
 */
const C_CLASSES = {
  "C/C": "full",
  "C/cb": "full",
  "C/cs": "full",
  "C/c": "full",
  "cb/cb": "sepia",
  "cb/cs": "mink",
  "cb/c": "sepia",
  "cs/cs": "point",
  "cs/c": "point",
  "c/c": "albino",
} as const satisfies ClassTable<typeof C_ALLELES, CClass>;

/** D/– is dense, d/d dilute (research, section 1.1). */
const D_CLASSES = {
  "D/D": "dense",
  "D/d": "dense",
  "d/d": "dilute",
} as const satisfies ClassTable<typeof D_ALLELES, DClass>;

/** I/– is silver (research, section 1.1); a dosage effect is not substantiated (section 1.2 I). */
const I_CLASSES = {
  "I/I": "silver",
  "I/i": "silver",
  "i/i": "none",
} as const satisfies ClassTable<typeof I_ALLELES, IClass>;

/** T<sup>M</sup>/– is mackerel, t<sup>b</sup>/t<sup>b</sup> blotched (research, section 1.1). */
const T_CLASSES = {
  "TM/TM": "mackerel",
  "TM/tb": "mackerel",
  "tb/tb": "blotched",
} as const satisfies ClassTable<typeof T_ALLELES, TClass>;

/**
 * Ticked is semidominant: Ti<sup>A</sup>/Ti<sup>+</sup> keeps bars on the
 * legs and tail (research, section 1.2 Ti).
 */
const TI_CLASSES = {
  "TiA/TiA": "ticked",
  "TiA/Tiwt": "tickedResidual",
  "Tiwt/Tiwt": "none",
} as const satisfies ClassTable<typeof TI_ALLELES, TiClass>;

/** Sp/– is spotted; the dominance is assumed (research, sections 1.1, 1.2 Sp). */
const SP_CLASSES = {
  "Sp/Sp": "spotted",
  "Sp/sp": "spotted",
  "sp/sp": "none",
} as const satisfies ClassTable<typeof SP_ALLELES, SpClass>;

/**
 * KIT for the coat: W > S > w<sup>+</sup> > w<sup>g</sup> (research,
 * sections 1.1, 1.2 KIT). S/w<sup>g</sup> is `spottingLow`, as S/w<sup>+</sup>:
 * the research says S is "presumably dominant" to w<sup>g</sup> and
 * w<sup>sal</sup> and marks it UNVERIFIED (executive summary, item 12),
 * and the owner took this class (spec, section 5, point 2). `loci.json`
 * marks the pair S/w<sup>g</sup> as assumed.
 */
const KIT_CLASSES = {
  "W/W": "white",
  "W/S": "white",
  "W/wwt": "white",
  "W/wg": "white",
  "S/S": "spottingHigh",
  "S/wwt": "spottingLow",
  "S/wg": "spottingLow",
  "wwt/wwt": "none",
  "wwt/wg": "none",
  "wg/wg": "gloves",
} as const satisfies ClassTable<typeof KIT_ALLELES, KitClass>;

/** L/– is short, l/l long (research, section 1.2 L). */
const L_CLASSES = {
  "L/L": "short",
  "L/l": "short",
  "l/l": "long",
} as const satisfies ClassTable<typeof L_ALLELES, LClass>;

/** The constant array of alleles of each autosomal locus, as its type. */
interface AllelesTuple {
  A: typeof A_ALLELES;
  B: typeof B_ALLELES;
  C: typeof C_ALLELES;
  D: typeof D_ALLELES;
  I: typeof I_ALLELES;
  T: typeof T_ALLELES;
  Ti: typeof TI_ALLELES;
  Sp: typeof SP_ALLELES;
  KIT: typeof KIT_ALLELES;
  L: typeof L_ALLELES;
}

/**
 * The class table of each autosomal locus. Each entry must be the table
 * of its own locus: B's table under C does not compile.
 */
const CLASS_TABLES: {
  readonly [L in AutosomalLocus]: ClassTable<AllelesTuple[L], ClassOf[L]>;
} = {
  A: A_CLASSES,
  B: B_CLASSES,
  C: C_CLASSES,
  D: D_CLASSES,
  I: I_CLASSES,
  T: T_CLASSES,
  Ti: TI_CLASSES,
  Sp: SP_CLASSES,
  KIT: KIT_CLASSES,
  L: L_CLASSES,
};

/**
 * The classes of each autosomal locus in order of dominance, as the class
 * types list them: for KIT, white, two copies of S, one, gloves, none.
 * The genotype finder indexes its tables by a class's place here, and
 * counts its nearness to the wild type's class in it
 * (`docs/specs/core/inference.md`, section 1, "The pictures"). A test
 * checks that each list holds the classes of its table once.
 */
export const CLASSES: {
  readonly [L in AutosomalLocus]: readonly ClassOf[L][];
} = {
  A: ["agouti", "nonAgouti"],
  B: ["black", "chocolate", "cinnamon"],
  C: ["full", "sepia", "mink", "point", "albino"],
  D: ["dense", "dilute"],
  I: ["silver", "none"],
  T: ["mackerel", "blotched"],
  Ti: ["ticked", "tickedResidual", "none"],
  Sp: ["spotted", "none"],
  KIT: ["white", "spottingHigh", "spottingLow", "gloves", "none"],
  L: ["short", "long"],
};

/**
 * Where an allele stands in its locus's order of dominance, 0 for the
 * most dominant. Throws a defect for an allele of another locus, which
 * the types make impossible.
 */
export function dominanceRank<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): number {
  const rank = ALLELES[locus].indexOf(allele);
  if (rank < 0) {
    throw new Error(
      `cat_coat defect: ${allele} is not an allele of the locus ${locus}.`,
    );
  }
  return rank;
}

/**
 * The two alleles of a locus in order of dominance, the more dominant
 * first: b/B gives B/b.
 */
export function inDominanceOrder<L extends LocusId>(
  locus: L,
  pair: Alleles<AlleleOf[L]>,
): Alleles<AlleleOf[L]> {
  const [first, second] = pair;
  return dominanceRank(locus, second) < dominanceRank(locus, first)
    ? [second, first]
    : pair;
}

/**
 * A pair of alleles of one of the loci `L`. For a union of loci it is a
 * union of pairs, each of one locus, so that a pair mixed from two loci,
 * `["A", "b"]` for `"A" | "B"`, does not compile.
 */
type PairOf<L extends AutosomalLocus> = L extends AutosomalLocus
  ? Alleles<AlleleOf[L]>
  : never;

/**
 * The class of a pair of alleles of an autosomal locus, in either order:
 * `classOf("B", ["bl", "b"])` is `"chocolate"`. Throws a defect for a
 * pair of another locus, which the types allow only when `locus` is a
 * union and the pair is of a locus of the union other than the one
 * passed.
 */
export function classOf<L extends AutosomalLocus>(
  locus: L,
  pair: PairOf<L>,
): ClassOf[L] {
  const [first, second] = inDominanceOrder<AutosomalLocus>(locus, pair);
  // Read by any pair key: whether this one is in the table is checked below.
  const table: Readonly<Partial<Record<string, ClassOf[L]>>> =
    CLASS_TABLES[locus];
  const key = `${first}/${second}`;
  // Own entries only: a key is made of allele ids, never "constructor".
  const value = Object.hasOwn(table, key) ? table[key] : undefined;
  if (value === undefined) {
    throw new Error(`cat_coat defect: no class for ${locus} ${key}.`);
  }
  return value;
}
