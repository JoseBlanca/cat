/**
 * The phenotype class: what of a reaction norm can be seen in a cat, with
 * every part the chain hides left out, so that two cats of one class look
 * the same but for what chance draws, the grade of white, the eyes of a
 * white cat, the warmth of the coat, the patches of a tortoiseshell
 * (`docs/specs/core/cross.md`, section 1, "The phenotype class";
 * `docs/designs/cross-simulator.md`, D11).
 *
 * It reads the reaction norm alone, which holds no seed, so a class is the
 * same for every environment (`docs/architecture.md`, invariant 1). The
 * cross groups its kittens by it; the problems for class will ask it of a
 * single genotype.
 *
 * Here too, shared by the cross and the genotype finder so that neither
 * copies them, the rules of the cat that draws a class, its
 * representative, and the marks of an assumption a class rests on
 * (`docs/specs/core/cross.md`, section 1; `docs/specs/core/inference.md`,
 * sections 1 and 4).
 */

import lociJson from "../data/loci.json";
import {
  type AlleleOf,
  type Alleles,
  type AutosomalLocus,
  dominanceRank,
  type OAllele,
  WILD_TYPE,
} from "./loci.ts";
import { type LociData, readLociData } from "./lociData.ts";
import {
  areas,
  type Eumelanin,
  type Orange,
  type Pattern,
  type ReactionNorm,
  type Restriction,
  type Silver,
} from "./reactionNorm.ts";

/**
 * The white spotting a class holds: none; gloves, w<sup>g</sup>/w<sup>g</sup>;
 * one copy of S, S/w⁺ and S/w<sup>g</sup>, `spottingLow`; two, S/S,
 * `spottingHigh`. The two of S are two classes, though their amounts of
 * white overlap (module spec, decision 7; research, sections 4.5 and 11.2).
 */
export type WhiteOfClass = "none" | "gloves" | "spottingLow" | "spottingHigh";

/**
 * A phenotype class:
 * - `white`: a coat white by W, without c/c, whatever its eyes (module
 *   spec, decision 5; research, section 2.1, row 1);
 * - `albino`: a coat white by c/c, with W or without (decision 5;
 *   research, section 11.3, C);
 * - `coloured`: a coat with pigment, each part as the table of the module
 *   spec's section 1 has it, a hidden part `null`.
 * A white or albino class shows nothing of the coat but the hair.
 */
export type PhenotypeClass =
  | {
      readonly kind: "white";
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    }
  | {
      readonly kind: "albino";
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    }
  | {
      readonly kind: "coloured";
      /** No orange, orange all over, or a tortoiseshell. */
      readonly orange: Orange["kind"];
      /** The type of eumelanin; null when the coat is orange all over, which hides B. */
      readonly eumelanin: Eumelanin | null;
      /** Whether the coat is dilute, d/d, which acts on both pigments. */
      readonly dilute: boolean;
      /**
       * Whether A is agouti; null when the coat is orange all over, which
       * hides A, with silver too (decision 6; research, executive summary,
       * item 16).
       */
      readonly agouti: boolean | null;
      /** The pattern; null when no area of the coat shows it. */
      readonly pattern: Pattern | null;
      /**
       * Where the pattern shows: the whole coat, or the orange patches
       * alone of an a/a tortoiseshell; null with `pattern`.
       */
      readonly patternIn: "coat" | "orangePatches" | null;
      /**
       * Silver, smoke or none; on a coat orange all over with I,
       * `silverOrSmoke`, and never `silver` or `smoke`, since a red silver
       * tabby and a red smoke look alike and are one class (decision 6;
       * research, executive summary, item 16).
       */
      readonly silver: Silver | "silverOrSmoke";
      /** Full colour, sepia, mink or point (research, table 2.2). */
      readonly tyr: Restriction;
      /** The white spotting. */
      readonly white: WhiteOfClass;
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    };

/**
 * What of the reaction norm `norm` can be seen, every hidden part null
 * (module spec, section 1, the table of parts). Never throws for a norm
 * made by `reactionNorm`.
 */
export function phenotypeClass(norm: ReactionNorm): PhenotypeClass {
  const { coat } = norm;
  if (coat.kind === "white") {
    // c/c with or without W is albino, W alone white (decision 5).
    return {
      kind: coat.hidden.tyr === "albino" ? "albino" : "white",
      longHair: coat.longHair,
    };
  }
  const orangeAll = coat.orange.kind === "full";
  const visible = areas(coat).map((area) => area.patternVisible);
  const shows = visible.some(Boolean);
  return {
    kind: "coloured",
    orange: coat.orange.kind,
    // An orange coat hides B, and A with silver too (research, section
    // 11.3, O; decision 6).
    eumelanin: orangeAll ? null : coat.eumelanin,
    dilute: coat.dilute,
    agouti: orangeAll ? null : coat.agouti,
    pattern: shows ? coat.pattern : null,
    patternIn: shows
      ? visible.every(Boolean)
        ? "coat"
        : "orangePatches"
      : null,
    silver: orangeAll && coat.silver !== "none" ? "silverOrSmoke" : coat.silver,
    tyr: coat.tyr,
    white: coat.whiteSpotting,
    longHair: coat.longHair,
  };
}

/**
 * A stable text key of a class, equal exactly when the classes are equal:
 * "white|short", "coloured|none|black|dense|agouti|mackerel|coat|none|full|none|short".
 */
export function phenotypeClassKey(c: PhenotypeClass): string {
  const hair = c.longHair ? "long" : "short";
  switch (c.kind) {
    case "white":
    case "albino":
      return `${c.kind}|${hair}`;
    case "coloured":
      return [
        c.kind,
        c.orange,
        c.eumelanin ?? "-",
        c.dilute ? "dilute" : "dense",
        c.agouti === null ? "-" : c.agouti ? "agouti" : "nonAgouti",
        c.pattern ?? "-",
        c.patternIn ?? "-",
        c.silver,
        c.tyr,
        c.white,
        hair,
      ].join("|");
  }
}

// -- The representative of a class -------------------------------------------

/** The sex chromosomes' alleles at O: two X for a female, one for a male. */
export type XAlleles = readonly [OAllele, OAllele] | readonly [OAllele];

/**
 * A part of a genotype that is a pair at the autosomal locus `L`, in
 * order of dominance, with its locus: `{ kind: "pair", locus: "B", pair:
 * ["B", "b"] }`. For a union of loci, a union of parts, each of one locus.
 */
export type PairPart<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: {
    readonly kind: "pair";
    readonly locus: K;
    readonly pair: Alleles<AlleleOf[K]>;
  };
}[L];
/** A pair part at any autosomal locus. */
export type AnyPairPart = PairPart;

/** A genotype at one part: the alleles at O, or one autosomal pair. */
export type Part = { readonly kind: "x"; readonly x: XAlleles } | AnyPairPart;

/** A part's sorting ranks: for the X, female 0 or male 1 first, then the dominance ranks of its alleles. */
export function ranksOf(part: Part): readonly number[] {
  if (part.kind === "x") {
    return [
      part.x.length === 2 ? 0 : 1,
      ...part.x.map((allele) => dominanceRank("O", allele)),
    ];
  }
  return part.pair.map((allele) => dominanceRank(part.locus, allele));
}

/** The number of wild-type alleles of a part; a Y counts as none. */
export function wildCount(part: Part): number {
  if (part.kind === "x") return part.x.filter((o) => o === WILD_TYPE.O).length;
  return part.pair.filter((allele) => allele === WILD_TYPE[part.locus]).length;
}

/** A part as text: "O/o", "O/Y", "B/b". */
export function partKey(part: Part): string {
  if (part.kind === "x") {
    const [first, second] = part.x;
    return `${first}/${second ?? "Y"}`;
  }
  return part.pair.join("/");
}

/** Two lists of ranks compared place by place, a shorter list first on a tie. */
export function compareRanks(
  a: readonly number[],
  b: readonly number[],
): number {
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference;
  }
  return a.length - b.length;
}

/**
 * Which of two genotypes, each a list of parts in the same order, draws
 * a class when neither is more probable: negative for `a`, positive for
 * `b`. The one with more wild-type alleles, which hides the fewest loci,
 * a Y counting as none; then the first in order of dominance
 * (`docs/specs/core/cross.md`, section 1, "The kitten that draws a
 * class"; `docs/designs/cross-simulator.md`, D7).
 */
export function compareAsRepresentative(
  a: readonly Part[],
  b: readonly Part[],
): number {
  const wild = (parts: readonly Part[]): number =>
    parts.reduce((total, part) => total + wildCount(part), 0);
  const byWild = wild(b) - wild(a);
  if (byWild !== 0) return byWild;
  return compareRanks(a.flatMap(ranksOf), b.flatMap(ranksOf));
}

/**
 * Of the pairs of one class of dominance at a locus, the one that draws
 * the class when no pair is more probable than another, as the cross
 * chooses its representative: the pair with most wild-type alleles, and
 * among those the first in order of dominance. S/w⁺ of S/w⁺ and
 * S/w<sup>g</sup>, W/w⁺ of the four pairs with W, C/C of full colour
 * (`docs/specs/core/inference.md`, section 1, "The pictures"). Throws for
 * no pairs, a defect.
 */
export function representativePair<P extends AnyPairPart>(
  pairs: readonly P[],
): P {
  const [first, ...rest] = pairs;
  if (first === undefined) {
    throw new Error("cat_coat defect: a class of no pairs.");
  }
  return rest.reduce(
    (best, pair) => (compareAsRepresentative([pair], [best]) < 0 ? pair : best),
    first,
  );
}

// -- The marks of an assumption ----------------------------------------------

/** The data of `loci.json`, once it has been asked for. */
let cachedLociData: LociData | null = null;

/** The data of `loci.json`, read the first time a mark is asked for. */
export function lociData(): LociData {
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

/**
 * An assumption a class rests on, which the screen says in words
 * (`docs/specs/core/cross.md`, section 1, "The marks of an assumption"):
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

/** A heterozygote of a locus whose dominance is assumed: Sp/sp. */
export function assumedHeterozygote(part: AnyPairPart): boolean {
  return (
    lociData()[part.locus].dominance === "assumed" &&
    part.pair[0] !== part.pair[1]
  );
}

/** A pair whose dominance `loci.json` names as assumed: S/w<sup>g</sup>. */
export function assumedPair(part: AnyPairPart): boolean {
  const { dominance } = lociData()[part.locus];
  return (
    typeof dominance === "object" &&
    dominance.assumedPairs.includes(partKey(part))
  );
}

/** A heterozygote drawn as the dominant homozygote: I/i. */
export function unshownDosage(part: AnyPairPart): boolean {
  return (
    lociData()[part.locus].dosage === "unshown" && part.pair[0] !== part.pair[1]
  );
}

/**
 * The marks of a pair by genotype, from `loci.json` (`cross.md`, section
 * 1, "The marks of an assumption"): Sp/sp, S/w<sup>g</sup>, I/i.
 */
export function marksOfPair(part: AnyPairPart): Mark[] {
  const marks: Mark[] = [];
  if (assumedHeterozygote(part)) marks.push("dominanceAssumed");
  if (assumedPair(part)) marks.push("pairAssumed");
  if (unshownDosage(part)) marks.push("dosageUnshown");
  return marks;
}

/** Whether some genotype of a group holds Sp/sp, S/w<sup>g</sup> or I/i. */
export interface Holds {
  readonly assumedHeterozygote: boolean;
  readonly assumedPair: boolean;
  readonly unshownDosage: boolean;
}

/** What some pair of `pairs` holds: Sp/sp, S/w<sup>g</sup>, I/i. */
export function holdsOf(pairs: readonly AnyPairPart[]): Holds {
  return {
    assumedHeterozygote: pairs.some(assumedHeterozygote),
    assumedPair: pairs.some(assumedPair),
    unshownDosage: pairs.some(unshownDosage),
  };
}

/**
 * The marks of an assumption of a class by phenotype, from the class and
 * what the genotypes of each of its units hold: a spotted class holding
 * Sp/sp, white spotting of one copy of S holding S/w<sup>g</sup>, silver
 * or smoke holding I/i, and white spotting of S (`cross.md`, section 1,
 * "The marks of an assumption").
 */
export function assumptionsOf(
  phenotype: PhenotypeClass,
  holds: readonly Holds[],
): Mark[] {
  if (phenotype.kind !== "coloured") return [];
  const marks: Mark[] = [];
  if (
    phenotype.pattern === "spotted" &&
    holds.some((h) => h.assumedHeterozygote)
  ) {
    marks.push("dominanceAssumed");
  }
  if (phenotype.white === "spottingLow" && holds.some((h) => h.assumedPair)) {
    marks.push("pairAssumed");
  }
  if (phenotype.silver !== "none" && holds.some((h) => h.unshownDosage)) {
    marks.push("dosageUnshown");
  }
  if (phenotype.white === "spottingLow" || phenotype.white === "spottingHigh") {
    marks.push("whiteOverlaps");
  }
  return marks;
}
