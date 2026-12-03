/**
 * The genotype finder's inference: from the answers a student gives about
 * a cat they can see, which genotypes are still possible at each of the
 * twelve units the finder reports on, and why the others are out of reach
 * (`docs/specs/core/inference.md`; `docs/designs/genotype-finder.md`).
 *
 * Every answer a cat gives is read from its reaction norm, its phenotype
 * class, its eyes and its complement, and every hiding from
 * `allelesInView`, never written again here (`docs/architecture.md`,
 * invariant 10). The rules below say only which answer a part of the
 * phenotype class is, each with its source in the research.
 */

import {
  type Complement,
  type Genotype,
  type SexChromosomes,
  wildType,
} from "./genotype.ts";
import {
  type AlleleOf,
  ALLELES,
  type Alleles,
  type AutosomalLocus,
  CLASSES,
  type ClassOf,
  classOf,
  dominanceRank,
  type LocusId,
  LOCUS_ORDER,
  type OAllele,
} from "./loci.ts";
import { phenotype, phenotypeData } from "./phenotype.ts";
import { EYE_OUTCOMES } from "./phenotypeData.ts";
import {
  type AnyPairPart,
  type Mark,
  marksOfPair,
  phenotypeClass,
  type PhenotypeClass,
  representativePair,
} from "./phenotypeClass.ts";
import {
  type AlleleInView,
  allelesInView,
  type Eyes,
  type ForcedEyeColour,
  type HidingCause,
  type HidingMark,
  type ReactionNorm,
  reactionNorm,
} from "./reactionNorm.ts";
import type { Seed } from "./rng.ts";

// -- The questions and their answers -----------------------------------------

/**
 * The eleven questions, in the order the owner chose on 3 December 2026,
 * G′ (`docs/designs/genotype-finder.md`, section 4).
 */
export const QUESTIONS = [
  "white",
  "eyes",
  "sex",
  "orange",
  "points",
  "colour",
  "tabby",
  "pattern",
  "roots",
  "whiteSpotting",
  "hair",
] as const;

/** One of the eleven questions. */
export type QuestionId = (typeof QUESTIONS)[number];

/** The answers of each question, its pictures and merged answers. */
export interface AnswerOf {
  /** White all over, or not. */
  white: "white" | "notWhite";
  /** The eyes of a white cat: both blue, one blue, neither blue. */
  eyes: "bothBlue" | "odd" | "neitherBlue";
  /** The sex, from the complement. */
  sex: "female" | "male";
  /** Where the coat is orange: nowhere, all over, in patches. */
  orange: "none" | "full" | "patches";
  /** The points, by the class of TYR, and the two merged answers. */
  points: "full" | "sepia" | "mink" | "point" | "minkOrSepia" | "sepiaOrNone";
  /** The colour: the type of black pigment by dilution, or red and cream. */
  colour:
    | "black"
    | "blue"
    | "chocolate"
    | "lilac"
    | "cinnamon"
    | "fawn"
    | "red"
    | "cream";
  /** Tabby, one colour, or shaded or chinchilla. */
  tabby: "tabby" | "oneColour" | "shaded";
  /** The pattern, and the merged answer of mackerel and spotted. */
  pattern:
    | "mackerel"
    | "blotched"
    | "spotted"
    | "ticked"
    | "tickedResidual"
    | "mackerelOrSpotted";
  /** Whether the roots of the hair are white: silver or smoke. */
  roots: "white" | "notWhite";
  /** The white spotting: none, paws only, or an amount. */
  whiteSpotting: "none" | "paws" | "little" | "half" | "mostly";
  /** Short hair or long. */
  hair: "short" | "long";
}

/** One answer given: a question and one of its answers, or "I can't tell". */
export type Answer = {
  [Q in QuestionId]: {
    readonly question: Q;
    readonly answer: AnswerOf[Q] | "cannotTell";
  };
}[QuestionId];

/**
 * Every answer of each question, in the order of `AnswerOf`: the answers
 * a cat gives first, then the merged answers.
 */
export const ANSWERS: { readonly [Q in QuestionId]: readonly AnswerOf[Q][] } = {
  white: ["white", "notWhite"],
  eyes: ["bothBlue", "odd", "neitherBlue"],
  sex: ["female", "male"],
  orange: ["none", "full", "patches"],
  points: ["full", "sepia", "mink", "point", "minkOrSepia", "sepiaOrNone"],
  colour: [
    "black",
    "blue",
    "chocolate",
    "lilac",
    "cinnamon",
    "fawn",
    "red",
    "cream",
  ],
  tabby: ["tabby", "oneColour", "shaded"],
  pattern: [
    "mackerel",
    "blotched",
    "spotted",
    "ticked",
    "tickedResidual",
    "mackerelOrSpotted",
  ],
  roots: ["white", "notWhite"],
  whiteSpotting: ["none", "paws", "little", "half", "mostly"],
  hair: ["short", "long"],
};

/**
 * The merged answers, each with the two pictures it joins, since a real
 * cat can make them look alike (`docs/designs/genotype-finder.md`,
 * section 2, "Look-alikes"): mink or sepia, and sepia or no points at
 * all, since the contrast of a Burmese is slight (research, table 2.2);
 * mackerel or spotted, since spots are mackerel stripes broken up by
 * another gene (research, section 11.3, Sp [R16]).
 */
export const MERGED: {
  readonly [Q in QuestionId]: Readonly<
    Partial<Record<AnswerOf[Q], readonly [AnswerOf[Q], AnswerOf[Q]]>>
  >;
} = {
  white: {},
  eyes: {},
  sex: {},
  orange: {},
  points: { minkOrSepia: ["mink", "sepia"], sepiaOrNone: ["sepia", "full"] },
  colour: {},
  tabby: {},
  pattern: { mackerelOrSpotted: ["mackerel", "spotted"] },
  roots: {},
  whiteSpotting: {},
  hair: {},
};

/** Whether an answer joins two pictures. */
export function isMerged(a: Answer): boolean {
  return mergedPair(a) !== null;
}

/** The two pictures a merged answer joins; null for any other answer. */
function mergedPair(a: Answer): readonly [string, string] | null {
  if (a.answer === "cannotTell") return null;
  const merged: Readonly<Partial<Record<string, readonly [string, string]>>> =
    MERGED[a.question];
  // Own entries only: an answer is one of `ANSWERS`, never "constructor".
  return Object.hasOwn(merged, a.answer) ? (merged[a.answer] ?? null) : null;
}

// -- The units and the sex states --------------------------------------------

/** A unit the finder reports on: the complement, or a locus. */
export type ReportUnit = "complement" | LocusId;

/** The complement, then the loci in `LOCUS_ORDER`. */
export const REPORT_UNITS: readonly ReportUnit[] = [
  "complement",
  ...LOCUS_ORDER,
];

/**
 * A state of the sex chromosomes: the complement and the alleles of O,
 * one per X, in order of dominance, O first.
 */
export interface SexState {
  /** XX, XY or XXY. */
  readonly complement: Complement;
  /** One allele of O per X. */
  readonly o: readonly OAllele[];
}

/**
 * The eight sex states, in the order of nearness to the wild type of
 * `docs/specs/core/inference.md`, section 1, "The pictures": XY o, XX
 * o/o, XXY o/o, XY O, XX O/o, XXY O/o, XX O/O, XXY O/O.
 */
export const SEX_STATES: readonly SexState[] = [
  { complement: "XY", o: ["o"] },
  { complement: "XX", o: ["o", "o"] },
  { complement: "XXY", o: ["o", "o"] },
  { complement: "XY", o: ["O"] },
  { complement: "XX", o: ["O", "o"] },
  { complement: "XXY", o: ["O", "o"] },
  { complement: "XX", o: ["O", "O"] },
  { complement: "XXY", o: ["O", "O"] },
];

// -- The state of a unit -------------------------------------------------------

export type { HidingCause, HidingMark } from "./reactionNorm.ts";
export type { Mark } from "./phenotypeClass.ts";

/** A part of a written set of a locus: x/–, or one pair, in order of dominance. */
export type LocusWritten<L extends AutosomalLocus> =
  | {
      /** x/–: every pair of one class with x, the dash an allele hidden by dominance. */
      readonly kind: "dash";
      /** The allele before the dash. */
      readonly allele: AlleleOf[L];
    }
  | {
      /** One pair, written whole. */
      readonly kind: "pair";
      /** Its two alleles, in order of dominance. */
      readonly alleles: Alleles<AlleleOf[L]>;
    };

/** A complement still possible. */
export interface ComplementWritten {
  /** A complement. */
  readonly kind: "complement";
  /** XX, XY or XXY. */
  readonly complement: Complement;
}

/** The alleles of O of a sex state, one per X, and whether it has a Y: O/o, o/Y, O/o/Y. */
export interface XWritten {
  /** The X chromosomes of a sex state. */
  readonly kind: "x";
  /** One allele of O per X, O first. */
  readonly o: readonly OAllele[];
  /** Whether the sex state has a Y. */
  readonly y: boolean;
}

/** The written parts of a unit. */
export type WrittenOf<U extends ReportUnit> = U extends "complement"
  ? ComplementWritten
  : U extends "O"
    ? XWritten
    : U extends AutosomalLocus
      ? LocusWritten<U>
      : never;

/** A written part of any unit. */
export type Written = WrittenOf<ReportUnit>;

/**
 * Why two or more classes of a unit look alike, in the order a state
 * lists them (`docs/specs/core/inference.md`, section 1, "Why the looks
 * overlap").
 */
export const OVERLAP_REASONS = [
  "whiteAmount",
  "paws",
  "whiteEyes",
  "merged",
  "silverOrSmoke",
  "albinoAndW",
  "sameLook",
] as const;

/** A reason the looks of a unit overlap. */
export type OverlapReason = (typeof OVERLAP_REASONS)[number];

/**
 * A mark of a state: of a hiding, of an assumption, or of the finder's
 * own answers (`docs/specs/core/inference.md`, section 1, "The marks").
 */
export type FinderMark =
  | HidingMark
  | Mark
  | "breedersModel"
  | "fromReview"
  | "suggested"
  | "classicalHypothesis";

/** Every mark, in the order a state lists them. */
export const FINDER_MARKS: readonly FinderMark[] = [
  "inferred",
  "classical",
  "classicalHypothesis",
  "unverified",
  "stated",
  "assumed",
  "dominanceAssumed",
  "pairAssumed",
  "dosageUnshown",
  "whiteOverlaps",
  "breedersModel",
  "fromReview",
  "suggested",
];

/** The facts the screen adds to a state (`inference.md`, section 1, "The notes"). */
export const UNIT_NOTES = [
  "sWithoutWhite",
  "wgWithoutGloves",
  "mostMalesXY",
  "tortieMale",
  "eyeOdds",
  "twoSRare",
] as const;

/** A fact the screen adds to a state. */
export type UnitNote = (typeof UNIT_NOTES)[number];

/**
 * The state of a unit in an explanation (`docs/specs/core/inference.md`,
 * section 1, "What each unit shows"), its genotypes written as `W`.
 */
export type UnitState<W = Written> =
  | {
      /** A question still to come could change the unit's set, or whether it is hidden. */
      readonly kind: "notYetAsked";
      /** The question that will ask: the first still to come whose subject the unit is. */
      readonly question: QuestionId;
      /** The genotypes still possible. */
      readonly written: readonly W[];
    }
  | {
      /** No allele of the locus shows in any cat still possible. */
      readonly kind: "hidden";
      /** What hides it. */
      readonly by: readonly HidingCause[];
    }
  | {
      /** One genotype is still possible. */
      readonly kind: "known";
      /** That genotype. */
      readonly written: readonly W[];
    }
  | {
      /** One class, one allele known, the others hidden by dominance. */
      readonly kind: "oneAllele";
      /** The genotypes still possible. */
      readonly written: readonly W[];
    }
  | {
      /**
       * The student answered "I can't tell", or `shaded`, to a question
       * whose subject is the unit, or that such a question depends on.
       */
      readonly kind: "couldNotTell";
      /** That question. */
      readonly question: QuestionId;
      /** What the student answered to it. */
      readonly because: "cannotTell" | "shaded";
      /** The genotypes still possible. */
      readonly written: readonly W[];
    }
  | {
      /** More than one class still possible, and their looks overlap. */
      readonly kind: "overlap";
      /** Why, in the order of `OVERLAP_REASONS`. */
      readonly reasons: readonly OverlapReason[];
      /** The genotypes still possible. */
      readonly written: readonly W[];
    };

/** A state with its marks and notes, as a report gives them. */
interface Described<W> {
  /** The state. */
  readonly state: UnitState<W>;
  /** The marks of the state, in the order of `FINDER_MARKS`. */
  readonly marks: readonly FinderMark[];
  /** The notes of the state, in the order of `UNIT_NOTES`. */
  readonly notes: readonly UnitNote[];
}

/** A unit's state in an explanation, with its marks and notes, typed by its unit. */
export type UnitReport = {
  [U in ReportUnit]: Described<WrittenOf<U>> & {
    /** The unit. */
    readonly unit: U;
  };
}[ReportUnit];

/** The cats still possible of one coat, and each unit's state in them. */
export interface Explanation {
  /** The coat of their phenotype class. */
  readonly coat: "coloured" | "white" | "albino";
  /** One report per unit, in the order of `REPORT_UNITS`. */
  readonly units: readonly UnitReport[];
}

/** The picture of an answer: a cat still possible that gives it, and its seed. */
export interface Picture<Q extends QuestionId = QuestionId> {
  /** The answer it stands for. */
  readonly answer: AnswerOf[Q];
  /** The cat's genotype. */
  readonly genotype: Genotype;
  /** The cat's seed. */
  readonly seed: Seed;
}

/** The next question, the answers it offers and their pictures. */
export type NextQuestion = {
  [Q in QuestionId]: {
    /** The question. */
    readonly question: Q;
    /** The answers that allow some cat still possible, pictures first, in the order of `AnswerOf`. */
    readonly offered: readonly AnswerOf[Q][];
    /** One per offered answer that has a picture (section 1, "The pictures"). */
    readonly pictures: readonly Picture<Q>[];
    /** The offered answers that join two pictures, in the order of `offered`. */
    readonly merged: readonly AnswerOf[Q][];
  };
}[QuestionId];

/** What the answers tell. */
export interface Inference {
  /** The answers kept, in the order given. */
  readonly answers: readonly Answer[];
  /** One to three, coloured, white, albino in that order. */
  readonly explanations: readonly Explanation[];
  /** Null when no question is left. */
  readonly next: NextQuestion | null;
  /**
   * The cat still possible nearest the wild type, by the rules of the
   * pictures, with the first seed from 1 whose cat agrees with every
   * answer kept about chance: the last screen's cat.
   */
  readonly cat: { readonly genotype: Genotype; readonly seed: Seed };
}

// -- What a cat answers ------------------------------------------------------

/**
 * What a cat answers to one question.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export interface CatAnswers<Q extends QuestionId = QuestionId> {
  /** Whether the question's subject is visible on the cat. */
  readonly visible: boolean;
  /**
   * The answers the cat can give, a set, since chance can let one
   * genotype give several, in the order of `ANSWERS`; never a merged
   * answer. Empty when the cat gives none but "I can't tell".
   */
  readonly answers: readonly AnswerOf[Q][];
  /**
   * Whether chance picks among the answers, with no locus of the model
   * deciding: the eyes of a cat white by W that TYR does not force, and
   * the amount of white of a cat with S.
   */
  readonly byChance: boolean;
}

/**
 * What a cat answers to each question.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export type AllAnswers = { readonly [Q in QuestionId]: CatAnswers<Q> };

/**
 * What a cat of the reaction norm `norm` answers to each question, read
 * from its phenotype class, its eyes and its complement
 * (`docs/specs/core/inference.md`, section 1, "The questions and their
 * answers"). The same answers are one object, so that two can be
 * compared with `===`. Never throws for a norm made by `reactionNorm`.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function catAnswers(norm: ReactionNorm): AllAnswers {
  const cls = phenotypeClass(norm);
  return {
    white: interned("white", ANSWER_RULES.white(norm, cls)),
    eyes: interned("eyes", ANSWER_RULES.eyes(norm, cls)),
    sex: interned("sex", ANSWER_RULES.sex(norm, cls)),
    orange: interned("orange", ANSWER_RULES.orange(norm, cls)),
    points: interned("points", ANSWER_RULES.points(norm, cls)),
    colour: interned("colour", ANSWER_RULES.colour(norm, cls)),
    tabby: interned("tabby", ANSWER_RULES.tabby(norm, cls)),
    pattern: interned("pattern", ANSWER_RULES.pattern(norm, cls)),
    roots: interned("roots", ANSWER_RULES.roots(norm, cls)),
    whiteSpotting: interned(
      "whiteSpotting",
      ANSWER_RULES.whiteSpotting(norm, cls),
    ),
    hair: interned("hair", ANSWER_RULES.hair(norm, cls)),
  };
}

/** The answers a cat of a class gives to one question. */
type AnswerRule<Q extends QuestionId> = (
  norm: ReactionNorm,
  cls: PhenotypeClass,
) => CatAnswers<Q>;

/** Not visible: the cat gives no answer but "I can't tell". */
const NOT_VISIBLE = { visible: false, answers: [], byChance: false } as const;

/** Visible, with these answers. */
function visible<A>(...answers: readonly A[]): {
  readonly visible: true;
  readonly answers: readonly A[];
  readonly byChance: false;
} {
  return { visible: true, answers, byChance: false };
}

/** Visible, with these answers, among which chance picks. */
function byChance<A>(...answers: readonly A[]): {
  readonly visible: true;
  readonly answers: readonly A[];
  readonly byChance: true;
} {
  return { visible: true, answers, byChance: true };
}

/**
 * The rule of each question: which answers a cat gives, from its
 * phenotype class, its eyes or its complement, with the sources of the
 * design's section 2, and the owner's decisions of 3 December 2026
 * (design, section 11).
 */
const ANSWER_RULES: { readonly [Q in QuestionId]: AnswerRule<Q> } = {
  // White by W, or by c/c with or without W: research, section 2.1, rows
  // 1 and 2; section 11.3, KIT, 33 of 33 W carriers white [R17]; section
  // 11.3, C [R8].
  white: (_norm, cls) =>
    visible(cls.kind === "coloured" ? "notWhite" : "white"),
  // From the norm's eyes, which `eyesOf` sets, not from the class, which
  // leaves them out: research, section 2.1, row 1, and table 2.2; section
  // 11.3, C, "cat, from a review" [R12]. Mink's aqua is allowed under both
  // blue and neither blue (design, section 11, point 3).
  eyes: (norm, cls) => {
    if (cls.kind === "coloured") return NOT_VISIBLE;
    const answers = eyeAnswers(norm.eyes);
    return norm.eyes.kind === "kitWhite"
      ? byChance(...answers)
      : visible(...answers);
  },
  // XX female, XY male; XXY male only with orange in patches: a male is
  // shown as XY, as most males are, and only a tortoiseshell or calico
  // male as XXY (owner, 3 December 2026; research, section 4.2).
  sex: (norm, cls) => {
    switch (norm.complement) {
      case "XX":
        return visible("female");
      case "XY":
        return visible("male");
      case "XXY":
        return cls.kind === "coloured" && cls.orange === "tortie"
          ? visible("male")
          : visible();
    }
  },
  // Research, section 1.2, O [R1, R2]; section 11.2, O; section 4.2.
  orange: (_norm, cls) => {
    if (cls.kind !== "coloured") return NOT_VISIBLE;
    switch (cls.orange) {
      case "none":
        return visible("none");
      case "full":
        return visible("full");
      case "tortie":
        return visible("patches");
    }
  },
  // The class of TYR: research, table 2.2.
  points: (_norm, cls) =>
    cls.kind === "coloured" ? visible(cls.tyr) : NOT_VISIBLE,
  // The type of black pigment by dilution, or red and cream on a coat
  // orange all over, which hides B: research, sections 1.1, 1.2 B and
  // 10.6; section 11.3, B, D [R10] and O. On a tortoiseshell, black is
  // the black and red pair.
  colour: (_norm, cls) => {
    if (cls.kind !== "coloured") return NOT_VISIBLE;
    if (cls.eumelanin === null) return visible(cls.dilute ? "cream" : "red");
    switch (cls.eumelanin) {
      case "black":
        return visible(cls.dilute ? "blue" : "black");
      case "chocolate":
        return visible(cls.dilute ? "lilac" : "chocolate");
      case "cinnamon":
        return visible(cls.dilute ? "fawn" : "cinnamon");
    }
  },
  // Visible on a coat with parts that are not orange. Tabby when agouti,
  // one colour when not: research, section 11.3, A [R13]; a smoke looks
  // plain at a distance, section 11.3, A and I [R12]. Shaded or chinchilla
  // as well with silver or smoke, whatever A: the tipping is outside the
  // model, research, section 9.6 (design, section 11, point 7).
  tabby: (_norm, cls) => {
    if (cls.kind !== "coloured" || cls.agouti === null) return NOT_VISIBLE;
    const tabbyOrNot = cls.agouti ? "tabby" : "oneColour";
    return cls.silver === "none"
      ? visible(tabbyOrNot)
      : visible(tabbyOrNot, "shaded");
  },
  // Visible where the pattern shows somewhere: research, section 2.1, row
  // 5; section 1.2, Ti and Sp; section 11.3, T, Ti and Sp [R14, R16].
  pattern: (_norm, cls) =>
    cls.kind === "coloured" && cls.pattern !== null
      ? visible(cls.pattern)
      : NOT_VISIBLE,
  // Silver, smoke, or silver or smoke on a coat orange all over: research,
  // section 1.2, I; section 2.1, row 7; section 3.1, cameo; executive
  // summary, item 16.
  roots: (_norm, cls) => {
    if (cls.kind !== "coloured") return NOT_VISIBLE;
    return visible(cls.silver === "none" ? "notWhite" : "white");
  },
  // None for w⁺/–; paws for gloves and for every class of S, as in the
  // mitted Ragdolls (research, section 12, Ragdoll, the breeders' model,
  // UNVERIFIED; Birman, 159 of 174 w^g/w^g), S/S among them as the owner
  // decided on 3 December 2026; and each amount whose grades have a
  // weight above zero in the class's row of `phenotype.json` (research,
  // section 4.5 [R18]; section 11.2, KIT [R17]; design, section 11, point
  // 1).
  whiteSpotting: (_norm, cls) => {
    if (cls.kind !== "coloured") return NOT_VISIBLE;
    switch (cls.white) {
      case "none":
        return visible("none");
      case "gloves":
        return visible("paws");
      case "spottingLow":
      case "spottingHigh":
        return byChance("paws", ...amountsOf(cls.white));
    }
  },
  // Research, section 1.2, L; section 11.2, L [R21].
  hair: (_norm, cls) => visible(cls.longHair ? "long" : "short"),
};

/**
 * The answers of the eyes of a white cat: blue and pale blue forced by
 * TYR are both blue; mink's aqua both blue and neither blue; under W,
 * each outcome whose weight in `eyesUnderW.byPartner` of the partner of
 * W is above zero. Throws a defect for eyes that no white coat has.
 */
function eyeAnswers(eyes: Eyes): readonly AnswerOf["eyes"][] {
  switch (eyes.kind) {
    case "forced":
      return FORCED_EYES[eyes.colour];
    case "kitWhite": {
      const weights = phenotypeData().eyesUnderW.byPartner[eyes.kit[1]];
      return EYE_OUTCOMES.filter((_, i) => (weights[i] ?? 0) > 0);
    }
    case "free":
      throw new Error("cat_coat defect: a white coat whose eyes nothing sets.");
  }
}

/**
 * The answers of each colour TYR forces: gold, which no white coat has,
 * is neither blue.
 */
const FORCED_EYES: Readonly<
  Record<ForcedEyeColour, readonly AnswerOf["eyes"][]>
> = {
  blue: ["bothBlue"],
  paleBlue: ["bothBlue"],
  aqua: ["bothBlue", "neitherBlue"],
  gold: ["neitherBlue"],
};

/** The amount answer of each class of white for the names. */
const AMOUNT_OF_NAME_CLASS = {
  low: "little",
  bicolour: "half",
  high: "mostly",
} as const;

/**
 * The amounts of white a class of S can give: those whose grades have a
 * weight above zero in its row of `phenotype.json`, in the order little,
 * half, mostly.
 */
function amountsOf(
  white: "spottingLow" | "spottingHigh",
): readonly ("little" | "half" | "mostly")[] {
  const { whiteGrade } = phenotypeData();
  const weights = whiteGrade[white];
  const found = new Set(
    whiteGrade.nameClass
      .filter((_, i) => (weights[i] ?? 0) > 0)
      .map((nameClass) => AMOUNT_OF_NAME_CLASS[nameClass]),
  );
  return (["little", "half", "mostly"] as const).filter((a) => found.has(a));
}

// -- The interned answers ----------------------------------------------------

/** The answers each cat can give, a picture or `shaded`: `ANSWERS` but the merged. */
const GIVEN: { readonly [Q in QuestionId]: readonly AnswerOf[Q][] } = {
  white: givenOf("white"),
  eyes: givenOf("eyes"),
  sex: givenOf("sex"),
  orange: givenOf("orange"),
  points: givenOf("points"),
  colour: givenOf("colour"),
  tabby: givenOf("tabby"),
  pattern: givenOf("pattern"),
  roots: givenOf("roots"),
  whiteSpotting: givenOf("whiteSpotting"),
  hair: givenOf("hair"),
};

function givenOf<Q extends QuestionId>(question: Q): readonly AnswerOf[Q][] {
  const merged: Readonly<Partial<Record<string, unknown>>> = MERGED[question];
  return ANSWERS[question].filter((a) => !Object.hasOwn(merged, a));
}

/** The most answers a question's code holds, one bit each, below the bits of the visibility and of chance. */
const ANSWER_BITS = 12;

/** The bit of the visibility in a code of answers, above every answer's. */
const VISIBLE_BIT = 1 << ANSWER_BITS;

/** The bit of an answer left to chance, above the visibility's. */
const CHANCE_BIT = 1 << (ANSWER_BITS + 1);

/**
 * Whether lists of answers fit the code of a question's answers, each
 * answer below the bits of the visibility and of chance. For the checks
 * only, and for the guard below.
 */
export function answersFit(lists: readonly (readonly string[])[]): boolean {
  return lists.every((list) => list.length <= ANSWER_BITS);
}

// A question with more answers than bits would mix its answers with the
// visibility: a defect of this module, thrown as soon as it loads.
if (!answersFit(Object.values(GIVEN))) {
  throw new Error(
    `cat_coat defect: a question has more than ${String(ANSWER_BITS)} answers, more than its code holds.`,
  );
}

/** The code of a cat's answers: a bit per given answer, and the visibility. */
function answersCode<Q extends QuestionId>(
  question: Q,
  answers: CatAnswers<Q>,
): number {
  const given = GIVEN[question];
  let code =
    (answers.visible ? VISIBLE_BIT : 0) | (answers.byChance ? CHANCE_BIT : 0);
  for (const answer of answers.answers) {
    const bit = given.indexOf(answer);
    if (bit < 0) {
      throw new Error(
        `cat_coat defect: ${answer} is not an answer a cat gives to ${question}.`,
      );
    }
    code |= 1 << bit;
  }
  return code;
}

/** The answers of a code. */
function answersOfCode<Q extends QuestionId>(
  question: Q,
  code: number,
): CatAnswers<Q> {
  return {
    visible: (code & VISIBLE_BIT) !== 0,
    answers: GIVEN[question].filter((_, bit) => (code & (1 << bit)) !== 0),
    byChance: (code & CHANCE_BIT) !== 0,
  };
}

/** One object per question and code, so that equal answers are `===`. */
const INTERNED: { readonly [Q in QuestionId]: Map<number, CatAnswers<Q>> } = {
  white: new Map(),
  eyes: new Map(),
  sex: new Map(),
  orange: new Map(),
  points: new Map(),
  colour: new Map(),
  tabby: new Map(),
  pattern: new Map(),
  roots: new Map(),
  whiteSpotting: new Map(),
  hair: new Map(),
};

/** The one object of these answers. */
function interned<Q extends QuestionId>(
  question: Q,
  answers: CatAnswers<Q>,
): CatAnswers<Q> {
  return internedOfCode(question, answersCode(question, answers));
}

/** The one object of a code of answers. */
function internedOfCode<Q extends QuestionId>(
  question: Q,
  code: number,
): CatAnswers<Q> {
  const cache: Map<number, CatAnswers<Q>> = INTERNED[question];
  const found = cache.get(code);
  if (found !== undefined) return found;
  const made = answersOfCode(question, code);
  cache.set(code, made);
  return made;
}

// -- The hiding of a locus ---------------------------------------------------

/**
 * Whether a locus shows in a cat, read from `allelesInView`: `inView` when
 * some allele shows somewhere or acts on the eyes; `hidden` otherwise,
 * with the causes and the marks of the hiding.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export type LocusHiding =
  | {
      /** Some allele shows, in some area, or acts on the eyes. */
      readonly kind: "inView";
    }
  | {
      /** No allele shows anywhere, and none acts on the eyes. */
      readonly kind: "hidden";
      /** The causes other than dominance, in the order of `HidingCause`. */
      readonly by: readonly HidingCause[];
      /** The marks of the hiding, in the order of `HidingMark`. */
      readonly marks: readonly HidingMark[];
    };

/** The bit of each cause of a hiding, in the order of `allelesInView`'s rules. */
const CAUSE_BIT: Readonly<Record<HidingCause, number>> = {
  kit: 0,
  albino: 1,
  orangeHidesB: 2,
  tickedHidesSp: 3,
  tickedHidesT: 4,
  residualHidesTAndSp: 5,
  blotchedHidesSp: 6,
  solidHidesPattern: 7,
  orangeHidesA: 8,
};

/** The bit of each mark of a hiding, above the causes'. */
const MARK_BIT: Readonly<Record<HidingMark, number>> = {
  inferred: 9,
  classical: 10,
  unverified: 11,
  stated: 12,
  assumed: 13,
};

/** The bit of a hidden locus, above the marks'. */
const HIDDEN_BIT = 1 << 14;

/** Whether a text is a cause of a hiding. */
function isCause(text: string): text is HidingCause {
  return Object.hasOwn(CAUSE_BIT, text);
}

/** Whether a text is a mark of a hiding. */
function isMark(text: string): text is HidingMark {
  return Object.hasOwn(MARK_BIT, text);
}

const CAUSES_IN_ORDER: readonly HidingCause[] = Object.keys(CAUSE_BIT)
  .filter(isCause)
  .toSorted((a, b) => CAUSE_BIT[a] - CAUSE_BIT[b]);
const MARKS_IN_ORDER: readonly HidingMark[] = Object.keys(MARK_BIT)
  .filter(isMark)
  .toSorted((a, b) => MARK_BIT[a] - MARK_BIT[b]);

/** The code of a hiding read from the alleles of a locus in view. */
function hidingCode<L extends LocusId>(
  inView: readonly AlleleInView<L>[],
): number {
  const hidden = inView.every(({ shows, actsOnEyes }) => !shows && !actsOnEyes);
  if (!hidden) return 0;
  let code = HIDDEN_BIT;
  for (const { hiddenBy, hiddenMarks } of inView) {
    for (const cause of hiddenBy) code |= 1 << CAUSE_BIT[cause];
    for (const mark of hiddenMarks) code |= 1 << MARK_BIT[mark];
  }
  return code;
}

/** One object per code of a hiding, so that equal hidings are `===`. */
const INTERNED_HIDINGS = new Map<number, LocusHiding>();

/** The one object of a code of a hiding. */
function hidingOfCode(code: number): LocusHiding {
  const found = INTERNED_HIDINGS.get(code);
  if (found !== undefined) return found;
  const made: LocusHiding =
    (code & HIDDEN_BIT) === 0
      ? { kind: "inView" }
      : {
          kind: "hidden",
          by: CAUSES_IN_ORDER.filter(
            (cause) => (code & (1 << CAUSE_BIT[cause])) !== 0,
          ),
          marks: MARKS_IN_ORDER.filter(
            (mark) => (code & (1 << MARK_BIT[mark])) !== 0,
          ),
        };
  INTERNED_HIDINGS.set(code, made);
  return made;
}

/**
 * Whether a locus shows, from what `allelesInView` gives for it: hidden
 * when every allele has `shows` and `actsOnEyes` false, with the causes
 * of `hiddenBy` and the marks of `hiddenMarks` of its alleles. The same
 * hidings are one object, so that two can be compared with `===`.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function hidingOfView<L extends LocusId>(
  inView: readonly AlleleInView<L>[],
): LocusHiding {
  return hidingOfCode(hidingCode(inView));
}

// -- The units each question and each hiding reads ---------------------------

/**
 * A unit of a combination: the sex states, or an autosomal locus.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export type TableUnit = "sex" | AutosomalLocus;

/**
 * The units of a combination: the sex states, then the autosomal loci of `LOCUS_ORDER`.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export const TABLE_UNITS: readonly TableUnit[] = [
  "sex",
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
 * The units each question's answers read (`docs/specs/core/inference.md`,
 * section 1, "The questions and their answers"): its visibility and its
 * answers depend on the genotype through these alone, which the full run
 * checks over every genotype.
 */
const QUESTION_UNITS: Readonly<Record<QuestionId, readonly TableUnit[]>> = {
  white: ["C", "KIT"],
  eyes: ["C", "KIT"],
  sex: ["sex", "C", "KIT"],
  orange: ["sex", "C", "KIT"],
  points: ["C", "KIT"],
  colour: ["sex", "B", "C", "D", "KIT"],
  tabby: ["sex", "C", "I", "A", "KIT"],
  pattern: ["sex", "C", "A", "T", "Ti", "Sp", "KIT"],
  roots: ["C", "I", "KIT"],
  whiteSpotting: ["C", "KIT"],
  hair: ["L"],
};

/**
 * The units each locus's hiding reads (`docs/specs/core/inference.md`,
 * section 1, "The tables, made after the page shows"), checked as those
 * of the questions.
 */
const HIDING_UNITS: Readonly<Record<LocusId, readonly TableUnit[]>> = {
  O: ["sex", "C", "KIT"],
  B: ["sex", "B", "C", "KIT"],
  C: ["C", "KIT"],
  D: ["C", "D", "KIT"],
  I: ["C", "I", "KIT"],
  A: ["sex", "C", "I", "A", "KIT"],
  T: ["sex", "C", "A", "T", "Ti", "KIT"],
  Ti: ["sex", "C", "A", "Ti", "KIT"],
  Sp: ["sex", "C", "A", "T", "Ti", "Sp", "KIT"],
  KIT: ["C", "KIT"],
  L: ["L"],
};

// -- Combinations and their representatives ----------------------------------

/**
 * A combination of classes, one value per unit of `TABLE_UNITS`: the
 * index of its sex state in `SEX_STATES`, and of each locus's class in
 * `CLASSES`. The 10,497,600 genotypes fall into 115,200 combinations.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export type Combination = readonly number[];

/** The number of values of a unit. */
function sizeOf(unit: TableUnit): number {
  return unit === "sex" ? SEX_STATES.length : CLASSES[unit].length;
}

/** The place of each unit in a combination. */
const UNIT_INDEX: Readonly<Record<TableUnit, number>> = {
  sex: 0,
  B: 1,
  C: 2,
  D: 3,
  I: 4,
  A: 5,
  T: 6,
  Ti: 7,
  Sp: 8,
  KIT: 9,
  L: 10,
};

/** The element at `index`, which the code makes present; a defect when it is not. */
function at<T>(list: readonly T[], index: number): T {
  const found = list[index];
  if (found === undefined) {
    throw new Error(
      `cat_coat defect: nothing at ${String(index)} of ${JSON.stringify(list)}.`,
    );
  }
  return found;
}

/** The index of a value in its list; a defect when it is not there. */
function indexIn<T>(list: readonly T[], value: T): number {
  const index = list.indexOf(value);
  if (index < 0) {
    throw new Error(
      `cat_coat defect: ${String(value)} is not in ${JSON.stringify(list)}.`,
    );
  }
  return index;
}

/** The index of a locus's class in `CLASSES`. */
function classIndex(locus: AutosomalLocus, cls: string): number {
  const classes: readonly string[] = CLASSES[locus];
  return indexIn(classes, cls);
}

/**
 * The combination of a genotype: its sex state, and the class of each
 * autosomal locus.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function combinationOf(genotype: Genotype): Combination {
  const { autosomes, sexChromosomes } = genotype;
  const o = sexChromosomes.x
    .map((x) => x.O)
    .toSorted((a, b) => dominanceRank("O", a) - dominanceRank("O", b));
  const sex = SEX_STATES.findIndex(
    (state) =>
      state.complement === sexChromosomes.complement &&
      state.o.length === o.length &&
      state.o.every((allele, i) => allele === o[i]),
  );
  if (sex < 0) {
    throw new Error(
      `cat_coat defect: the sex chromosomes ${JSON.stringify(sexChromosomes)} are of no sex state.`,
    );
  }
  return [
    sex,
    classIndex("B", classOf("B", autosomes.B)),
    classIndex("C", classOf("C", autosomes.C)),
    classIndex("D", classOf("D", autosomes.D)),
    classIndex("I", classOf("I", autosomes.I)),
    classIndex("A", classOf("A", autosomes.A)),
    classIndex("T", classOf("T", autosomes.T)),
    classIndex("Ti", classOf("Ti", autosomes.Ti)),
    classIndex("Sp", classOf("Sp", autosomes.Sp)),
    classIndex("KIT", classOf("KIT", autosomes.KIT)),
    classIndex("L", classOf("L", autosomes.L)),
  ];
}

/**
 * The pair of each class of a locus, in the order of its class list,
 * chosen as the cross chooses its representative (`representativePair`):
 * most wild-type alleles, then the first in order of dominance.
 */
function representativesOf<X extends string, C extends string>(
  alleles: readonly X[],
  classes: readonly C[],
  classOfPair: (pair: Alleles<X>) => C,
  partOf: (pair: Alleles<X>) => AnyPairPart,
): readonly Alleles<X>[] {
  const pairs = alleles.flatMap((first, i) =>
    alleles.slice(i).map((second): Alleles<X> => [first, second]),
  );
  return classes.map((cls) => {
    const ofClass = pairs.filter((pair) => classOfPair(pair) === cls);
    const parts = ofClass.map(partOf);
    return at(ofClass, parts.indexOf(representativePair(parts)));
  });
}

/** The representative pair of each class of each autosomal locus. */
type Representatives = {
  readonly [L in AutosomalLocus]: readonly Alleles<AlleleOf[L]>[];
};

let representatives: Representatives | null = null;

/** The representatives, made the first time they are asked for. */
function representativesNow(): Representatives {
  representatives ??= {
    A: representativesOf(
      ALLELES.A,
      CLASSES.A,
      (pair) => classOf("A", pair),
      (pair) => ({ kind: "pair", locus: "A", pair }),
    ),
    B: representativesOf(
      ALLELES.B,
      CLASSES.B,
      (pair) => classOf("B", pair),
      (pair) => ({ kind: "pair", locus: "B", pair }),
    ),
    C: representativesOf(
      ALLELES.C,
      CLASSES.C,
      (pair) => classOf("C", pair),
      (pair) => ({ kind: "pair", locus: "C", pair }),
    ),
    D: representativesOf(
      ALLELES.D,
      CLASSES.D,
      (pair) => classOf("D", pair),
      (pair) => ({ kind: "pair", locus: "D", pair }),
    ),
    I: representativesOf(
      ALLELES.I,
      CLASSES.I,
      (pair) => classOf("I", pair),
      (pair) => ({ kind: "pair", locus: "I", pair }),
    ),
    T: representativesOf(
      ALLELES.T,
      CLASSES.T,
      (pair) => classOf("T", pair),
      (pair) => ({ kind: "pair", locus: "T", pair }),
    ),
    Ti: representativesOf(
      ALLELES.Ti,
      CLASSES.Ti,
      (pair) => classOf("Ti", pair),
      (pair) => ({ kind: "pair", locus: "Ti", pair }),
    ),
    Sp: representativesOf(
      ALLELES.Sp,
      CLASSES.Sp,
      (pair) => classOf("Sp", pair),
      (pair) => ({ kind: "pair", locus: "Sp", pair }),
    ),
    KIT: representativesOf(
      ALLELES.KIT,
      CLASSES.KIT,
      (pair) => classOf("KIT", pair),
      (pair) => ({ kind: "pair", locus: "KIT", pair }),
    ),
    L: representativesOf(
      ALLELES.L,
      CLASSES.L,
      (pair) => classOf("L", pair),
      (pair) => ({ kind: "pair", locus: "L", pair }),
    ),
  };
  return representatives;
}

/** The sex chromosomes of a sex state. */
function sexChromosomesOf({ complement, o }: SexState): SexChromosomes {
  const first = { O: at(o, 0) };
  switch (complement) {
    case "XY":
      return { complement, x: [first] };
    case "XX":
    case "XXY":
      return { complement, x: [first, { O: at(o, 1) }] };
  }
}

/**
 * The genotype that draws a combination: its sex state, and each class at
 * its representative pair, as the cross chooses it: C/C for full colour,
 * S/w⁺ for one copy of S, W/w⁺ for white.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function representativeOf(combination: Combination): Genotype {
  const r = representativesNow();
  const digit = (unit: TableUnit): number => at(combination, UNIT_INDEX[unit]);
  return {
    autosomes: {
      A: at(r.A, digit("A")),
      B: at(r.B, digit("B")),
      C: at(r.C, digit("C")),
      D: at(r.D, digit("D")),
      I: at(r.I, digit("I")),
      T: at(r.T, digit("T")),
      Ti: at(r.Ti, digit("Ti")),
      Sp: at(r.Sp, digit("Sp")),
      KIT: at(r.KIT, digit("KIT")),
      L: at(r.L, digit("L")),
    },
    sexChromosomes: sexChromosomesOf(at(SEX_STATES, digit("sex"))),
  };
}

/**
 * The combination of the wild type, a male XY o: the starting point of
 * every table, whose units outside the table stay at it.
 */
function wildCombination(): number[] {
  return [...combinationOf(wildType("XY"))];
}

// -- The tables and their pieces ---------------------------------------------

/** A table: of a question's answers, or of a locus's hiding. */
type TableKey = QuestionId | `hiding.${LocusId}`;

/** What a table holds for each combination of its units. */
interface TableSpec {
  /** The question or the locus. */
  readonly key: TableKey;
  /** The units it reads, in the order of `TABLE_UNITS`. */
  readonly units: readonly TableUnit[];
  /** The number of combinations of its units. */
  readonly size: number;
  /** Its code for a reaction norm. */
  readonly code: (norm: ReactionNorm) => number;
}

/** A table of the units `units`, which must be in the order of `TABLE_UNITS`. */
function tableSpec(
  key: TableKey,
  units: readonly TableUnit[],
  code: (norm: ReactionNorm) => number,
): TableSpec {
  const ordered = TABLE_UNITS.filter((unit) => units.includes(unit));
  if (ordered.length !== units.length) {
    throw new Error(`cat_coat defect: the units of ${key} repeat one.`);
  }
  const size = ordered.reduce((product, unit) => product * sizeOf(unit), 1);
  return { key, units: ordered, size, code };
}

/** The code of a question's answers, for the table. */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- Q ties the rule to the answers it codes
function questionCode<Q extends QuestionId>(
  question: Q,
): (norm: ReactionNorm) => number {
  const rule: AnswerRule<Q> = ANSWER_RULES[question];
  return (norm) => answersCode(question, rule(norm, phenotypeClass(norm)));
}

/**
 * Every table: each question's, in the order of `QUESTIONS`, then each
 * locus's hiding, in `LOCUS_ORDER`.
 */
const TABLES: readonly TableSpec[] = [
  ...QUESTIONS.map((question) =>
    tableSpec(question, QUESTION_UNITS[question], questionCode(question)),
  ),
  ...LOCUS_ORDER.map((locus) =>
    tableSpec(`hiding.${locus}`, HIDING_UNITS[locus], (norm) =>
      hidingCode(allelesInView(norm, locus)),
    ),
  ),
];

/** The table of a key. */
function tableOf(key: TableKey): TableSpec {
  const table = TABLES.find((t) => t.key === key);
  if (table === undefined) throw new Error(`cat_coat defect: no table ${key}.`);
  return table;
}

/**
 * The most combinations a piece makes, one frame's work after the page
 * shows (`docs/designs/genotype-finder.md`, section 6, "The choice").
 * At the spec's 2,400 the longest piece took 13.8 ms cold in Node on the
 * owner's Mac, about 83 ms six times slower, over the 50 ms of a long
 * task; at 1,200 a piece holds half as many.
 */
const MAX_PIECE = 1200;

/** Part of a table, the combinations from `start` up to `end`. */
interface Slice {
  readonly key: TableKey;
  readonly start: number;
  readonly end: number;
}

/** The tables cut into pieces of at most `MAX_PIECE` combinations, in order. */
function piecesOf(tables: readonly TableSpec[]): readonly (readonly Slice[])[] {
  const pieces: Slice[][] = [];
  let current: Slice[] = [];
  let room = MAX_PIECE;
  for (const { key, size } of tables) {
    let start = 0;
    while (start < size) {
      const end = Math.min(size, start + room);
      current.push({ key, start, end });
      room -= end - start;
      start = end;
      if (room === 0) {
        pieces.push(current);
        current = [];
        room = MAX_PIECE;
      }
    }
  }
  if (current.length > 0) pieces.push(current);
  return pieces;
}

/** A piece's id: its slices, a whole table by its key. */
function pieceId(slices: readonly Slice[]): string {
  return slices
    .map(({ key, start, end }) =>
      start === 0 && end === tableOf(key).size
        ? key
        : `${key}:${String(start)}-${String(end)}`,
    )
    .join("+");
}

/** The slices of each piece, by its id. */
const PIECE_SLICES: ReadonlyMap<string, readonly Slice[]> = new Map(
  piecesOf(TABLES).map((slices) => [pieceId(slices), slices]),
);

/** One piece of the work of making the tables, at most 1,200 combinations. */
export interface TablePiece {
  /** Which piece: the tables it makes, and the part of each. */
  readonly id: string;
}

/** The number of combinations a piece makes. For the checks only. */
export function combinationsIn(piece: TablePiece): number {
  const slices = PIECE_SLICES.get(piece.id) ?? [];
  return slices.reduce((sum, { start, end }) => sum + end - start, 0);
}

/** Every piece of the tables, in the order the page makes them. */
export const TABLE_PIECES: readonly TablePiece[] = [...PIECE_SLICES.keys()].map(
  (id) => ({ id }),
);

/** What one piece made: opaque beyond its id; what it made is held by this module, read by `tablesFrom` alone. */
export interface PieceResult {
  /** The piece's id. */
  readonly id: string;
}

/** The codes of a slice, one per combination from its start. */
interface MadeSlice {
  readonly key: TableKey;
  readonly start: number;
  readonly codes: readonly number[];
}

/** What each piece's result made, by the result. */
const MADE = new WeakMap<PieceResult, readonly MadeSlice[]>();

/**
 * The combination of index `index` in a table: its units read from the
 * index, the last unit fastest, and the wild type's elsewhere.
 */
function combinationAt(table: TableSpec, index: number): number[] {
  const combination = wildCombination();
  let rest = index;
  for (const unit of table.units.toReversed()) {
    const size = sizeOf(unit);
    combination[UNIT_INDEX[unit]] = rest % size;
    rest = Math.floor(rest / size);
  }
  return combination;
}

/** The index of a combination in a table. */
function indexAt(table: TableSpec, combination: Combination): number {
  let index = 0;
  for (const unit of table.units) {
    index = index * sizeOf(unit) + at(combination, UNIT_INDEX[unit]);
  }
  return index;
}

/**
 * Makes one piece: for each combination of its part of each table, the
 * code of the reaction norm of the combination's representative, the
 * wild type at the units the table does not read. Pure. Throws for a
 * piece not in `TABLE_PIECES`, a defect.
 */
export function makePiece(piece: TablePiece): PieceResult {
  const slices = PIECE_SLICES.get(piece.id);
  if (slices === undefined) {
    throw new Error(`cat_coat defect: no piece ${piece.id}.`);
  }
  const result: PieceResult = { id: piece.id };
  MADE.set(
    result,
    slices.map(({ key, start, end }) => {
      const table = tableOf(key);
      const codes: number[] = [];
      for (let index = start; index < end; index += 1) {
        const genotype = representativeOf(combinationAt(table, index));
        codes.push(table.code(reactionNorm(genotype)));
      }
      return { key, start, codes };
    }),
  );
  return result;
}

/** The tables, made from every piece: opaque; the tables are held by this module, read by the finder alone. */
export interface Tables {
  /** Made. */
  readonly ready: true;
}

/** The codes of each table, by its key, one per combination of its units, by the tables. */
const TABLE_CODES = new WeakMap<
  Tables,
  ReadonlyMap<TableKey, readonly number[]>
>();

/** The codes of the tables; a defect for tables `tablesFrom` did not make. */
function codesOf(tables: Tables): ReadonlyMap<TableKey, readonly number[]> {
  const codes = TABLE_CODES.get(tables);
  if (codes === undefined) {
    throw new Error("cat_coat defect: tables not made by tablesFrom.");
  }
  return codes;
}

/**
 * The tables from the result of every piece, in any order. Throws when
 * one is missing, or a slice is not its piece's: a defect.
 */
export function tablesFrom(results: readonly PieceResult[]): Tables {
  const byId = new Map(results.map((result) => [result.id, result]));
  // Every code is 0 or more: -1 marks a combination no piece made.
  const codes = new Map<TableKey, number[]>(
    TABLES.map((table) => [
      table.key,
      Array.from({ length: table.size }, () => -1),
    ]),
  );
  for (const [id, slices] of PIECE_SLICES) {
    const result = byId.get(id);
    if (result === undefined) {
      throw new Error(`cat_coat defect: the piece ${id} is missing.`);
    }
    const madeSlices = MADE.get(result);
    if (madeSlices === undefined) {
      throw new Error(
        `cat_coat defect: the piece ${id} was not made by makePiece.`,
      );
    }
    slices.forEach(({ key, start, end }, i) => {
      const made = madeSlices[i];
      const table = codes.get(key);
      if (
        made?.key !== key ||
        made.start !== start ||
        made.codes.length !== end - start ||
        table === undefined
      ) {
        throw new Error(`cat_coat defect: the piece ${id} is not whole.`);
      }
      made.codes.forEach((code, j) => {
        table[start + j] = code;
      });
    });
  }
  for (const table of TABLES) {
    const made = codes.get(table.key) ?? [];
    if (made.length !== table.size || made.includes(-1)) {
      throw new Error(`cat_coat defect: the table ${table.key} is not whole.`);
    }
  }
  const tables: Tables = { ready: true };
  TABLE_CODES.set(tables, codes);
  return tables;
}

/** The code of a combination in a table. */
function codeIn(
  tables: Tables,
  key: TableKey,
  combination: Combination,
): number {
  const codes = codesOf(tables).get(key);
  if (codes === undefined) {
    throw new Error(`cat_coat defect: no table ${key}.`);
  }
  return at(codes, indexAt(tableOf(key), combination));
}

/**
 * What the cats of a combination answer to a question, from its table:
 * the same object as `catAnswers` gives for any genotype of the
 * combination, which the full run checks.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function tableAnswers<Q extends QuestionId>(
  tables: Tables,
  question: Q,
  combination: Combination,
): CatAnswers<Q> {
  return internedOfCode(question, codeIn(tables, question, combination));
}

/**
 * Whether a locus shows in the cats of a combination, from its table:
 * the same object as `hidingOfView` gives for any genotype of the
 * combination, which the full run checks.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function tableHiding(
  tables: Tables,
  locus: LocusId,
  combination: Combination,
): LocusHiding {
  return hidingOfCode(codeIn(tables, `hiding.${locus}`, combination));
}

// -- The state after some answers --------------------------------------------

/**
 * The cats still possible of one coat, as the classes still possible at
 * each unit of `TABLE_UNITS`, one bit per value (the design's second
 * fact, section 6, which the full run checks along every path of G′).
 */
interface Held {
  /** The coat. */
  readonly coat: Explanation["coat"];
  /** The bits of the values still possible at each unit of `TABLE_UNITS`. */
  readonly sets: readonly number[];
}

/** Every value of a unit. */
function everyValue(unit: TableUnit): number {
  return (1 << sizeOf(unit)) - 1;
}

/** The bits of some classes of a locus. */
function bitsOf<L extends AutosomalLocus>(
  locus: L,
  classes: readonly ClassOf[L][],
): number {
  const all: readonly ClassOf[L][] = CLASSES[locus];
  return classes.reduce((bits, cls) => bits | (1 << indexIn(all, cls)), 0);
}

/**
 * The three explanations before any answer (`inference.md`, section 1,
 * "The state after some answers"): coloured, with C at full, sepia, mink
 * or point and KIT at none, gloves or either class of S; white, with C at
 * any class but albino and KIT white; albino, with C albino and KIT at
 * any class. Every other set is full.
 */
function firstHeld(): readonly Held[] {
  const full = TABLE_UNITS.map(everyValue);
  const withSets = (
    coat: Explanation["coat"],
    c: number,
    kit: number,
  ): Held => ({
    coat,
    sets: full.map((bits, u) =>
      u === UNIT_INDEX.C ? c : u === UNIT_INDEX.KIT ? kit : bits,
    ),
  });
  const coloured = bitsOf("C", ["full", "sepia", "mink", "point"]);
  return [
    withSets(
      "coloured",
      coloured,
      bitsOf("KIT", ["spottingHigh", "spottingLow", "gloves", "none"]),
    ),
    withSets("white", coloured, bitsOf("KIT", ["white"])),
    withSets("albino", bitsOf("C", ["albino"]), everyValue("KIT")),
  ];
}

/**
 * Calls `visit` with each combination of the units `units` whose values
 * are in `sets`, the other units of the combination left at 0.
 */
function forEachIn(
  units: readonly TableUnit[],
  sets: readonly number[],
  visit: (combination: Combination) => void,
): void {
  const combination = TABLE_UNITS.map(() => 0);
  const step = (i: number): void => {
    const unit = units[i];
    if (unit === undefined) {
      visit(combination);
      return;
    }
    const u = UNIT_INDEX[unit];
    const bits = at(sets, u);
    for (let value = 0; value < sizeOf(unit); value += 1) {
      if ((bits & (1 << value)) !== 0) {
        combination[u] = value;
        step(i + 1);
      }
    }
  };
  step(0);
}

/** The bits of the answers a cat gives that an answer allows. */
function maskOf(answer: Answer): number {
  if (answer.answer === "cannotTell") return 0;
  const given: readonly string[] = GIVEN[answer.question];
  const pictures = mergedPair(answer) ?? [answer.answer];
  return pictures.reduce(
    (bits, picture) => bits | (1 << indexIn(given, picture)),
    0,
  );
}

/** The codes of a question for every cat still possible in one explanation. */
function codesIn(
  tables: Tables,
  question: QuestionId,
  held: Held,
  visit: (code: number, combination: Combination) => void,
): void {
  const table = tableOf(question);
  const codes = codesOf(tables).get(question) ?? [];
  forEachIn(table.units, held.sets, (combination) => {
    visit(at(codes, indexAt(table, combination)), combination);
  });
}

/**
 * The explanations after an answer: in each, the combinations of the
 * units the question reads whose cats can give the answer are kept, and
 * each read unit's set becomes the classes found among them; an
 * explanation with none kept is dropped. "I can't tell" changes nothing.
 */
function applied(
  held: readonly Held[],
  answer: Answer,
  tables: Tables,
): readonly Held[] {
  if (answer.answer === "cannotTell") return held;
  const mask = maskOf(answer);
  const units = tableOf(answer.question).units.map((u) => UNIT_INDEX[u]);
  const result: Held[] = [];
  for (const explanation of held) {
    const found = TABLE_UNITS.map(() => 0);
    const seen = { kept: false };
    codesIn(tables, answer.question, explanation, (code, combination) => {
      if ((code & mask) === 0) return;
      seen.kept = true;
      for (const u of units)
        found[u] = at(found, u) | (1 << at(combination, u));
    });
    if (seen.kept) {
      result.push({
        coat: explanation.coat,
        sets: explanation.sets.map((bits, u) =>
          units.includes(u) ? at(found, u) : bits,
        ),
      });
    }
  }
  return result;
}

/** Whether two lists of explanations hold the same coats and sets. */
function sameHeld(a: readonly Held[], b: readonly Held[]): boolean {
  return (
    a.length === b.length &&
    a.every((explanation, i) => {
      const other = b[i];
      return (
        other?.coat === explanation.coat &&
        explanation.sets.every((bits, u) => bits === other.sets[u])
      );
    })
  );
}

/** Whether a question's subject is visible on every cat still possible. */
function visibleOnAll(
  held: readonly Held[],
  question: QuestionId,
  tables: Tables,
): boolean {
  let all = true;
  for (const explanation of held) {
    codesIn(tables, question, explanation, (code) => {
      if ((code & VISIBLE_BIT) === 0) all = false;
    });
  }
  return all;
}

/** The answers of a question that allow some cat still possible, in the order of `ANSWERS`. */
function offeredBy<Q extends QuestionId>(
  held: readonly Held[],
  question: Q,
  tables: Tables,
): readonly AnswerOf[Q][] {
  let union = 0;
  for (const explanation of held) {
    codesIn(tables, question, explanation, (code) => {
      union |= code;
    });
  }
  return ANSWERS[question].filter(
    (answer) => (union & maskOf(answerOf(question, answer))) !== 0,
  );
}

/** One of `answers` written `text`, or "I can't tell"; a defect when it is neither. */
function pick<A extends string>(
  answers: readonly A[],
  text: string,
): A | "cannotTell" {
  if (text === "cannotTell") return "cannotTell";
  const found = answers.find((answer) => answer === text);
  if (found === undefined) {
    throw new Error(
      `cat_coat defect: no answer ${text} among ${answers.join(", ")}.`,
    );
  }
  return found;
}

/** The answer of `question` written `text`, one of `ANSWERS[question]` or "I can't tell". */
function answerOf(question: QuestionId, text: string): Answer {
  switch (question) {
    case "white":
      return { question, answer: pick(ANSWERS.white, text) };
    case "eyes":
      return { question, answer: pick(ANSWERS.eyes, text) };
    case "sex":
      return { question, answer: pick(ANSWERS.sex, text) };
    case "orange":
      return { question, answer: pick(ANSWERS.orange, text) };
    case "points":
      return { question, answer: pick(ANSWERS.points, text) };
    case "colour":
      return { question, answer: pick(ANSWERS.colour, text) };
    case "tabby":
      return { question, answer: pick(ANSWERS.tabby, text) };
    case "pattern":
      return { question, answer: pick(ANSWERS.pattern, text) };
    case "roots":
      return { question, answer: pick(ANSWERS.roots, text) };
    case "whiteSpotting":
      return { question, answer: pick(ANSWERS.whiteSpotting, text) };
    case "hair":
      return { question, answer: pick(ANSWERS.hair, text) };
  }
}

/** The next question and the answers it offers, with what each leaves. */
interface Next {
  readonly question: QuestionId;
  readonly offered: readonly string[];
}

/**
 * The next question (`inference.md`, section 1, "The next question"): the
 * first in the order of G′ not answered, visible on every cat still
 * possible, and not skipped, a question being skipped when every answer
 * it offers leaves every set of every explanation as it is. Null when
 * none is left.
 */
function nextOf(
  held: readonly Held[],
  answered: ReadonlySet<QuestionId>,
  tables: Tables,
): Next | null {
  for (const question of QUESTIONS) {
    if (answered.has(question) || !visibleOnAll(held, question, tables)) {
      continue;
    }
    const offered = offeredBy(held, question, tables);
    const skipped = offered.every((answer) =>
      sameHeld(applied(held, answerOf(question, answer), tables), held),
    );
    if (!skipped) return { question, offered };
  }
  return null;
}

/**
 * The answers walked in the order of G′ from no answers, as the page
 * asks them (`inference.md`, section 1, "The answers kept"): at each next
 * question, its answer in `answers` is kept when the question offers it,
 * and the walk ends at a question with no answer or with one no longer
 * offered. Gives the answers kept, the explanations after them, and the
 * next question.
 */
function walked(
  answers: readonly Answer[],
  tables: Tables,
): {
  readonly kept: readonly Answer[];
  readonly held: readonly Held[];
  readonly next: Next | null;
} {
  let held = firstHeld();
  const kept: Answer[] = [];
  const answered = new Set<QuestionId>();
  for (;;) {
    const next = nextOf(held, answered, tables);
    const answer =
      next === null
        ? undefined
        : answers.find((given) => given.question === next.question);
    if (
      next === null ||
      answer === undefined ||
      (answer.answer !== "cannotTell" && !next.offered.includes(answer.answer))
    ) {
      return { kept, held, next };
    }
    kept.push(answer);
    answered.add(answer.question);
    held = applied(held, answer, tables);
  }
}

/**
 * The list with `answer` in place of its question's, or added, kept as a
 * path of the order G′ (`inference.md`, section 1, "The answers kept"):
 * the answers the walk no longer reaches are dropped. Throws a defect
 * when the walk does not keep `answer` itself: an answer not offered
 * where its question is asked, or a question the walk does not reach.
 */
export function withAnswer(
  answers: readonly Answer[],
  answer: Answer,
  tables: Tables,
): readonly Answer[] {
  const replaced = answers.some((given) => given.question === answer.question)
    ? answers.map((given) =>
        given.question === answer.question ? answer : given,
      )
    : [...answers, answer];
  const { kept } = walked(replaced, tables);
  if (!kept.includes(answer)) {
    throw new Error(
      `cat_coat defect: withAnswer cannot keep ${answer.question}.${answer.answer} after ${keyOf(answers)}: not offered where its question is asked, or a question the walk does not reach.`,
    );
  }
  return kept;
}

/** Answers as one line, for a defect: "white.notWhite sex.female". */
function keyOf(answers: readonly Answer[]): string {
  return answers.length === 0
    ? "no answers"
    : answers.map((a) => `${a.question}.${a.answer}`).join(" ");
}

// -- What each unit shows ----------------------------------------------------

/** The questions each question depends on (`inference.md`, section 1). */
const DEPENDS_ON: Readonly<Record<QuestionId, readonly QuestionId[]>> = {
  white: [],
  eyes: ["white"],
  sex: [],
  orange: ["white"],
  points: ["white"],
  colour: ["white", "orange"],
  tabby: ["white", "orange"],
  pattern: ["white", "orange", "tabby"],
  roots: ["white"],
  whiteSpotting: ["white"],
  hair: [],
};

/**
 * The subject of each question, the units it asks about, which a state
 * names it for (`inference.md`, section 1, "The questions and their
 * answers"): apart from the units its table reads, many of which it
 * reads only to know whether its subject is visible.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export const SUBJECTS: Readonly<Record<QuestionId, readonly ReportUnit[]>> = {
  white: ["C", "KIT"],
  eyes: ["C"],
  sex: ["complement", "O"],
  orange: ["O"],
  points: ["C"],
  colour: ["B", "D"],
  tabby: ["A", "I"],
  pattern: ["T", "Ti", "Sp"],
  roots: ["I"],
  whiteSpotting: ["KIT"],
  hair: ["L"],
};

/** Whether a report unit is a question's subject. */
function isSubject(question: QuestionId, unit: ReportUnit): boolean {
  return SUBJECTS[question].includes(unit);
}

/** The complements, in their order of first appearance in `SEX_STATES`. */
const COMPLEMENTS: readonly Complement[] = ["XY", "XX", "XXY"];

/**
 * The genotypes still possible at a report unit, as bits: of the
 * complement, its complements; of O, its sex states; of a locus, its
 * classes.
 */
function unitBits(unit: ReportUnit, sets: readonly number[]): number {
  const sexBits = at(sets, UNIT_INDEX.sex);
  if (unit === "complement") {
    return SEX_STATES.reduce(
      (bits, state, i) =>
        (sexBits & (1 << i)) !== 0
          ? bits | (1 << indexIn(COMPLEMENTS, state.complement))
          : bits,
      0,
    );
  }
  return unit === "O" ? sexBits : at(sets, UNIT_INDEX[unit]);
}

/** The indices of the bits set, in order. */
function bitIndices(bits: number): number[] {
  const found: number[] = [];
  for (let i = 0; bits >> i !== 0; i += 1) {
    if ((bits & (1 << i)) !== 0) found.push(i);
  }
  return found;
}

/** The parts of each class of each autosomal locus, in the order of its class list. */
type PartsByClass = Readonly<
  Record<AutosomalLocus, readonly (readonly AnyPairPart[])[]>
>;

let partsByClass: PartsByClass | null = null;

/** Every pair of a locus, grouped by class in the order of the class list. */
function partsOf<X extends string, C extends string>(
  alleles: readonly X[],
  classes: readonly C[],
  classOfPair: (pair: Alleles<X>) => C,
  partOf: (pair: Alleles<X>) => AnyPairPart,
): readonly (readonly AnyPairPart[])[] {
  const pairs = alleles.flatMap((first, i) =>
    alleles.slice(i).map((second): Alleles<X> => [first, second]),
  );
  return classes.map((cls) =>
    pairs.filter((pair) => classOfPair(pair) === cls).map(partOf),
  );
}

/** The parts by class, made the first time they are asked for. */
function partsNow(): PartsByClass {
  partsByClass ??= {
    A: partsOf(
      ALLELES.A,
      CLASSES.A,
      (pair) => classOf("A", pair),
      (pair) => ({ kind: "pair", locus: "A", pair }),
    ),
    B: partsOf(
      ALLELES.B,
      CLASSES.B,
      (pair) => classOf("B", pair),
      (pair) => ({ kind: "pair", locus: "B", pair }),
    ),
    C: partsOf(
      ALLELES.C,
      CLASSES.C,
      (pair) => classOf("C", pair),
      (pair) => ({ kind: "pair", locus: "C", pair }),
    ),
    D: partsOf(
      ALLELES.D,
      CLASSES.D,
      (pair) => classOf("D", pair),
      (pair) => ({ kind: "pair", locus: "D", pair }),
    ),
    I: partsOf(
      ALLELES.I,
      CLASSES.I,
      (pair) => classOf("I", pair),
      (pair) => ({ kind: "pair", locus: "I", pair }),
    ),
    T: partsOf(
      ALLELES.T,
      CLASSES.T,
      (pair) => classOf("T", pair),
      (pair) => ({ kind: "pair", locus: "T", pair }),
    ),
    Ti: partsOf(
      ALLELES.Ti,
      CLASSES.Ti,
      (pair) => classOf("Ti", pair),
      (pair) => ({ kind: "pair", locus: "Ti", pair }),
    ),
    Sp: partsOf(
      ALLELES.Sp,
      CLASSES.Sp,
      (pair) => classOf("Sp", pair),
      (pair) => ({ kind: "pair", locus: "Sp", pair }),
    ),
    KIT: partsOf(
      ALLELES.KIT,
      CLASSES.KIT,
      (pair) => classOf("KIT", pair),
      (pair) => ({ kind: "pair", locus: "KIT", pair }),
    ),
    L: partsOf(
      ALLELES.L,
      CLASSES.L,
      (pair) => classOf("L", pair),
      (pair) => ({ kind: "pair", locus: "L", pair }),
    ),
  };
  return partsByClass;
}

/** The pairs still possible at an autosomal locus, by class, in order of dominance. */
function partsIn(
  locus: AutosomalLocus,
  sets: readonly number[],
): readonly (readonly AnyPairPart[])[] {
  const byClass = partsNow()[locus];
  return bitIndices(at(sets, UNIT_INDEX[locus])).map((i) => at(byClass, i));
}

/**
 * The pairs of each class of a locus written (`inference.md`, section 1,
 * "How a set is written"), in the order of the class list: x/– when they
 * are every pair x/y with y at or below x in order of dominance, more
 * than one; each pair otherwise.
 */
function writtenByClass<X extends string, C extends string>(
  alleles: readonly X[],
  classes: readonly C[],
  classOfPair: (pair: Alleles<X>) => C,
): readonly (readonly (
  | { readonly kind: "dash"; readonly allele: X }
  | { readonly kind: "pair"; readonly alleles: Alleles<X> }
)[])[] {
  const pairs = alleles.flatMap((first, i) =>
    alleles.slice(i).map((second): Alleles<X> => [first, second]),
  );
  return classes.map((cls) => {
    const ofClass = pairs.filter((pair) => classOfPair(pair) === cls);
    const first = ofClass[0]?.[0];
    const dash =
      first !== undefined &&
      ofClass.length > 1 &&
      ofClass.length === alleles.length - alleles.indexOf(first) &&
      ofClass.every((pair) => pair[0] === first);
    return dash
      ? [{ kind: "dash", allele: first }]
      : ofClass.map((pair) => ({ kind: "pair", alleles: pair }));
  });
}

/** The written parts of each class of each autosomal locus. */
type WrittenByClass = {
  readonly [L in AutosomalLocus]: readonly (readonly LocusWritten<L>[])[];
};

let writtenTable: WrittenByClass | null = null;

/** The written parts by class, made the first time they are asked for. */
function writtenNow(): WrittenByClass {
  writtenTable ??= {
    A: writtenByClass(ALLELES.A, CLASSES.A, (p) => classOf("A", p)),
    B: writtenByClass(ALLELES.B, CLASSES.B, (p) => classOf("B", p)),
    C: writtenByClass(ALLELES.C, CLASSES.C, (p) => classOf("C", p)),
    D: writtenByClass(ALLELES.D, CLASSES.D, (p) => classOf("D", p)),
    I: writtenByClass(ALLELES.I, CLASSES.I, (p) => classOf("I", p)),
    T: writtenByClass(ALLELES.T, CLASSES.T, (p) => classOf("T", p)),
    Ti: writtenByClass(ALLELES.Ti, CLASSES.Ti, (p) => classOf("Ti", p)),
    Sp: writtenByClass(ALLELES.Sp, CLASSES.Sp, (p) => classOf("Sp", p)),
    KIT: writtenByClass(ALLELES.KIT, CLASSES.KIT, (p) => classOf("KIT", p)),
    L: writtenByClass(ALLELES.L, CLASSES.L, (p) => classOf("L", p)),
  };
  return writtenTable;
}

/** The written parts of the classes in `bits`. */
function writtenIn<W>(byClass: readonly (readonly W[])[], bits: number): W[] {
  return bitIndices(bits).flatMap((i) => at(byClass, i));
}

/** The number of genotypes still possible at a report unit. */
function genotypeCount(unit: ReportUnit, sets: readonly number[]): number {
  if (unit === "complement" || unit === "O") {
    return bitIndices(unitBits(unit, sets)).length;
  }
  return partsIn(unit, sets).reduce((sum, parts) => sum + parts.length, 0);
}

/** The complements still possible. */
function complementsWritten(sets: readonly number[]): ComplementWritten[] {
  return bitIndices(unitBits("complement", sets)).map((i) => ({
    kind: "complement",
    complement: at(COMPLEMENTS, i),
  }));
}

/** The alleles of O of each sex state still possible. */
function xWritten(sets: readonly number[]): XWritten[] {
  return bitIndices(unitBits("O", sets)).map((i) => {
    const { complement, o } = at(SEX_STATES, i);
    return { kind: "x", o, y: complement !== "XX" };
  });
}

/** A state and its marks and notes from a unit's written genotypes and their count. */
type Describe = <W>(written: readonly W[], count: number) => Described<W>;

/** The report of a unit, its genotypes written by the unit's own type. */
function reportFor(
  unit: ReportUnit,
  sets: readonly number[],
  describe: Describe,
): UnitReport {
  const count = genotypeCount(unit, sets);
  const w = writtenNow();
  const bits = (locus: AutosomalLocus): number => at(sets, UNIT_INDEX[locus]);
  switch (unit) {
    case "complement":
      return { unit, ...describe(complementsWritten(sets), count) };
    case "O":
      return { unit, ...describe(xWritten(sets), count) };
    case "A":
      return { unit, ...describe(writtenIn(w.A, bits(unit)), count) };
    case "B":
      return { unit, ...describe(writtenIn(w.B, bits(unit)), count) };
    case "C":
      return { unit, ...describe(writtenIn(w.C, bits(unit)), count) };
    case "D":
      return { unit, ...describe(writtenIn(w.D, bits(unit)), count) };
    case "I":
      return { unit, ...describe(writtenIn(w.I, bits(unit)), count) };
    case "T":
      return { unit, ...describe(writtenIn(w.T, bits(unit)), count) };
    case "Ti":
      return { unit, ...describe(writtenIn(w.Ti, bits(unit)), count) };
    case "Sp":
      return { unit, ...describe(writtenIn(w.Sp, bits(unit)), count) };
    case "KIT":
      return { unit, ...describe(writtenIn(w.KIT, bits(unit)), count) };
    case "L":
      return { unit, ...describe(writtenIn(w.L, bits(unit)), count) };
  }
}

/** The number of genotype classes still possible at a report unit. */
function classCount(unit: ReportUnit, sets: readonly number[]): number {
  return bitIndices(unitBits(unit, sets)).length;
}

/**
 * Whether a locus is hidden in every cat still possible of an
 * explanation, read from its hiding table, with the causes common to all,
 * or their union when none is, and the marks of the hiding.
 */
function hiddenIn(
  locus: LocusId,
  held: Held,
  tables: Tables,
): {
  readonly by: readonly HidingCause[];
  readonly marks: readonly HidingMark[];
} | null {
  const key: TableKey = `hiding.${locus}`;
  const table = tableOf(key);
  const codes = codesOf(tables).get(key) ?? [];
  const seen = { hidden: true, common: -1, union: 0 };
  forEachIn(table.units, held.sets, (combination) => {
    const code = at(codes, indexAt(table, combination));
    if ((code & HIDDEN_BIT) === 0) seen.hidden = false;
    seen.common &= code;
    seen.union |= code;
  });
  if (!seen.hidden) return null;
  const { common, union } = seen;
  const causeBits = CAUSES_IN_ORDER.reduce(
    (bits, cause) => bits | (1 << CAUSE_BIT[cause]),
    0,
  );
  const causes = (common & causeBits) !== 0 ? common : union;
  return {
    by: CAUSES_IN_ORDER.filter((c) => (causes & (1 << CAUSE_BIT[c])) !== 0),
    marks: MARKS_IN_ORDER.filter((m) => (union & (1 << MARK_BIT[m])) !== 0),
  };
}

/** Whether every cat still possible of an explanation gives only answers within `allowed` to a question. */
function everyCatGives(
  held: Held,
  question: QuestionId,
  allowed: readonly string[],
  tables: Tables,
): boolean {
  const given: readonly string[] = GIVEN[question];
  const mask = allowed.reduce(
    (bits, answer) => bits | (1 << indexIn(given, answer)),
    0,
  );
  const answerBits = (1 << given.length) - 1;
  let all = true;
  codesIn(tables, question, held, (code) => {
    if ((code & answerBits & ~mask) !== 0 || (code & answerBits) === 0) {
      all = false;
    }
  });
  return all;
}

/** Whether some cat still possible of an explanation has its answers to a question left to chance. */
function someByChance(
  held: Held,
  question: QuestionId,
  tables: Tables,
): boolean {
  let some = false;
  codesIn(tables, question, held, (code) => {
    if ((code & CHANCE_BIT) !== 0) some = true;
  });
  return some;
}

/** What the questions still to come would change, applied one answer at a time now. */
interface LookAhead {
  /** The questions still to come, in the order of G′. */
  readonly toCome: readonly QuestionId[];
  /** By coat and report unit, the first question still to come whose some answer changes the unit, or drops the explanation. */
  readonly changedBy: ReadonlyMap<string, QuestionId>;
}

/** What the questions still to come would change, applied one answer at a time now. */
interface LookAhead {
  /** The questions still to come and not skipped, in the order of G′. */
  readonly toCome: readonly QuestionId[];
  /**
   * By coat and report unit, the first question still to come some answer
   * of which changes the unit's genotypes or whether it is hidden, or
   * drops the explanation.
   */
  readonly changedBy: ReadonlyMap<string, QuestionId>;
}

/**
 * Whether each locus is hidden in an explanation, as a key of its sets:
 * remembered, since the look-ahead asks it of the same sets many times.
 */
function hiddenMemo(tables: Tables): (locus: LocusId, held: Held) => boolean {
  const memo = new Map<string, boolean>();
  return (locus, held) => {
    const units = HIDING_UNITS[locus].map((unit) => UNIT_INDEX[unit]);
    const key = `${locus}:${units.map((u) => String(at(held.sets, u))).join(",")}`;
    const found = memo.get(key);
    if (found !== undefined) return found;
    const hidden = hiddenIn(locus, held, tables) !== null;
    memo.set(key, hidden);
    return hidden;
  };
}

/**
 * The questions still to come (`inference.md`, section 1, "What each
 * unit shows"): not answered, and visible on every cat still possible,
 * or visible so after some answer of a question still to come applied
 * now, until no question is added; those of them not skipped; and what
 * each of their answers, applied alone to the present state, would
 * change: a unit's genotypes, whether it is hidden, or an explanation.
 */
function lookAhead(
  held: readonly Held[],
  answered: ReadonlySet<QuestionId>,
  tables: Tables,
): LookAhead {
  const toCome = new Set(
    QUESTIONS.filter((q) => !answered.has(q) && visibleOnAll(held, q, tables)),
  );
  const done = new Set<QuestionId>();
  const notSkipped = new Set<QuestionId>();
  const changedBy = new Map<string, QuestionId>();
  const isHidden = hiddenMemo(tables);
  for (;;) {
    const question = QUESTIONS.find((q) => toCome.has(q) && !done.has(q));
    if (question === undefined) break;
    done.add(question);
    for (const answer of offeredBy(held, question, tables)) {
      const after = applied(held, answerOf(question, answer), tables);
      if (!sameHeld(after, held)) notSkipped.add(question);
      for (const q of QUESTIONS) {
        if (
          !answered.has(q) &&
          !toCome.has(q) &&
          visibleOnAll(after, q, tables)
        ) {
          toCome.add(q);
        }
      }
      for (const explanation of held) {
        const now = after.find((e) => e.coat === explanation.coat);
        for (const unit of REPORT_UNITS) {
          const key = `${explanation.coat}.${unit}`;
          const earlier = changedBy.get(key);
          if (
            earlier !== undefined &&
            QUESTIONS.indexOf(earlier) <= QUESTIONS.indexOf(question)
          ) {
            continue;
          }
          const changes =
            now === undefined ||
            unitBits(unit, now.sets) !== unitBits(unit, explanation.sets) ||
            (unit !== "complement" &&
              isHidden(unit, now) !== isHidden(unit, explanation));
          if (changes) changedBy.set(key, question);
        }
      }
    }
  }
  return {
    toCome: QUESTIONS.filter((q) => toCome.has(q) && notSkipped.has(q)),
    changedBy,
  };
}

/** The reasons an answer kept gives for the looks of a unit to overlap. */
function answerReasons(
  unit: ReportUnit,
  coat: Explanation["coat"],
  answers: readonly Answer[],
): OverlapReason[] {
  const reasons = new Set<OverlapReason>();
  for (const { question, answer } of answers) {
    if (answer === "cannotTell") continue;
    if (question === "whiteSpotting" && unit === "KIT") {
      if (answer === "paws") reasons.add("paws");
      if (answer === "little" || answer === "half" || answer === "mostly") {
        reasons.add("whiteAmount");
      }
    }
    // The eyes of a cat white by W are partly chance: not the albino's,
    // which TYR forces (research, sections 11.2 and 11.3, C and KIT).
    if (
      question === "eyes" &&
      coat === "white" &&
      (unit === "C" || unit === "KIT")
    ) {
      reasons.add("whiteEyes");
    }
    if (
      (question === "points" && unit === "C") ||
      (question === "pattern" && unit === "Sp")
    ) {
      if (mergedPair(answerOf(question, answer)) !== null) {
        reasons.add("merged");
      }
    }
  }
  return OVERLAP_REASONS.filter((reason) => reasons.has(reason));
}

/** The reasons read from the phenotype class for the looks of a unit to overlap. */
function classReasons(
  unit: ReportUnit,
  held: Held,
  tables: Tables,
): OverlapReason[] {
  // A red silver tabby and a red smoke look alike (research, executive
  // summary, item 16; design, section 11, point 4): every cat red or
  // cream, with white roots.
  if (
    unit === "A" &&
    held.coat === "coloured" &&
    everyCatGives(held, "colour", ["red", "cream"], tables) &&
    everyCatGives(held, "roots", ["white"], tables)
  ) {
    return ["silverOrSmoke"];
  }
  // An albino looks the same with W or without (`cross.md`, decided point
  // of its Open 1).
  if (unit === "KIT" && held.coat === "albino") return ["albinoAndW"];
  return ["sameLook"];
}

/**
 * The question answered "I can't tell" or `shaded` that keeps a unit out
 * of reach, and which of the two: the first whose subject is the unit,
 * or else the first that such a question depends on. Null when none.
 */
function couldNotTellBy(
  unit: ReportUnit,
  answers: readonly Answer[],
): { readonly question: QuestionId; readonly because: NotTold } | null {
  const notTold = new Map<QuestionId, NotTold>();
  for (const { question, answer } of answers) {
    if (answer === "cannotTell") notTold.set(question, "cannotTell");
    if (question === "tabby" && answer === "shaded") {
      notTold.set(question, "shaded");
    }
  }
  const subjects = QUESTIONS.filter((q) => isSubject(q, unit));
  const named =
    subjects.find((q) => notTold.has(q)) ??
    QUESTIONS.find((q) =>
      subjects.some((s) => DEPENDS_ON[s].includes(q) && notTold.has(q)),
    );
  const because = named === undefined ? undefined : notTold.get(named);
  return named === undefined || because === undefined
    ? null
    : { question: named, because };
}

/** What the student answered to a question that kept a unit out of reach. */
type NotTold = "cannotTell" | "shaded";

/**
 * The marks of a settled state that is not hidden: of an assumption, as
 * the cross gives them, from the genotypes still possible; and the
 * finder's own.
 */
function marksOf(
  unit: ReportUnit,
  held: Held,
  state: UnitState<unknown>,
  answers: readonly Answer[],
  tables: Tables,
): FinderMark[] {
  if (unit === "complement" || unit === "O") return [];
  const parts = partsIn(unit, held.sets).flat();
  const marks = new Set<FinderMark>(parts.flatMap(marksOfPair));
  const kit = at(held.sets, UNIT_INDEX.KIT);
  const answered = (question: QuestionId, ...given: string[]): boolean =>
    answers.some(
      (a) =>
        a.question === question &&
        a.answer !== "cannotTell" &&
        (given.length === 0 || given.includes(a.answer)),
    );
  // The amounts of one copy of S and two overlap, where white spotting
  // was seen (research 4.5).
  if (
    unit === "KIT" &&
    held.coat === "coloured" &&
    answered("whiteSpotting") &&
    (kit & bitsOf("KIT", ["spottingHigh", "spottingLow"])) !== 0
  ) {
    marks.add("whiteOverlaps");
  }
  // Sp's dominance is the spec's model (research 1.2 Sp, 11.4, 11.5), so
  // sp/sp read from a pattern rests on it as Sp/sp does.
  if (unit === "Sp" && answered("pattern")) marks.add("dominanceAssumed");
  // That Sp acts on T^M alone is UNVERIFIED (research 11.4, 11.5): a
  // spotted cat's T^M rests on it.
  if (unit === "T" && answered("pattern", "spotted", "mackerelOrSpotted")) {
    marks.add("assumed");
  }
  // Silver with a wide band is the classical explanation of shaded and
  // chinchilla, which "remains a hypothesis" (research 9.6; 12, Korat;
  // table 12.9): a mark of its own, not classical breeding studies.
  if (unit === "I" && answered("tabby", "shaded")) {
    marks.add("classicalHypothesis");
  }
  // c^s/c and c^b/c are drawn as the homozygotes; whether they are
  // lighter is UNVERIFIED (research table 2.2; 11.2 C; 11.4; 11.5).
  if (
    unit === "C" &&
    parts.some(
      (part) =>
        part.locus === "C" &&
        part.pair[1] === "c" &&
        (part.pair[0] === "cs" || part.pair[0] === "cb"),
    )
  ) {
    marks.add("assumed");
  }
  if (
    unit === "KIT" &&
    answers.some((a) => a.question === "whiteSpotting" && a.answer === "paws")
  ) {
    marks.add("breedersModel");
  }
  if (
    unit === "C" &&
    state.kind === "overlap" &&
    state.reasons.includes("whiteEyes")
  ) {
    marks.add("fromReview");
  }
  if (
    unit === "KIT" &&
    kit === bitsOf("KIT", ["white"]) &&
    someByChance(held, "eyes", tables)
  ) {
    marks.add("suggested");
  }
  return FINDER_MARKS.filter((mark) => marks.has(mark));
}

/** The notes of a settled state (`inference.md`, section 1, "The notes"). */
function notesOf(
  unit: ReportUnit,
  held: Held,
  answers: readonly Answer[],
): UnitNote[] {
  const has = (question: QuestionId, answer: string): boolean =>
    answers.some((a) => a.question === question && a.answer === answer);
  const notes: UnitNote[] = [];
  const sexBits = at(held.sets, UNIT_INDEX.sex);
  const onlyComplement = (complement: Complement): boolean =>
    SEX_STATES.every(
      (state, i) =>
        (sexBits & (1 << i)) === 0 || state.complement === complement,
    );
  const kit = at(held.sets, UNIT_INDEX.KIT);
  if (unit === "complement") {
    if (has("sex", "male") && onlyComplement("XY")) notes.push("mostMalesXY");
    if (
      has("sex", "male") &&
      has("orange", "patches") &&
      onlyComplement("XXY")
    ) {
      notes.push("tortieMale");
    }
  }
  if (unit === "KIT") {
    if (kit === bitsOf("KIT", ["none"]) && has("whiteSpotting", "none")) {
      notes.push("sWithoutWhite", "wgWithoutGloves");
    }
    if (kit === bitsOf("KIT", ["white"])) notes.push("eyeOdds");
    // S/S at grade 1 or 2, the grades of `little`, in 4 of 100 seeds
    // (phenotype.md, section 8; research 11.2 [R17]); after `little` too,
    // as the owner decided on 3 December 2026.
    if (
      (has("whiteSpotting", "paws") || has("whiteSpotting", "little")) &&
      (kit & bitsOf("KIT", ["spottingHigh"])) !== 0
    ) {
      notes.push("twoSRare");
    }
  }
  return notes;
}

/** The state of a unit in an explanation, with its marks and notes. */
function describeUnit<W>(
  unit: ReportUnit,
  written: readonly W[],
  count: number,
  held: Held,
  answers: readonly Answer[],
  ahead: LookAhead,
  tables: Tables,
): Described<W> {
  const changer = ahead.changedBy.get(`${held.coat}.${unit}`);
  if (changer !== undefined) {
    const question = ahead.toCome.find((q) => isSubject(q, unit)) ?? changer;
    return {
      state: { kind: "notYetAsked", question, written },
      marks: [],
      notes: [],
    };
  }
  if (unit !== "complement") {
    const hidden = hiddenIn(unit, held, tables);
    if (hidden !== null) {
      return {
        state: { kind: "hidden", by: hidden.by },
        marks: hidden.marks,
        notes: [],
      };
    }
  }
  const settled = (state: UnitState<W>): Described<W> => ({
    state,
    marks: marksOf(unit, held, state, answers, tables),
    notes: notesOf(unit, held, answers),
  });
  if (count === 1) return settled({ kind: "known", written });
  if (classCount(unit, held.sets) === 1) {
    return settled({ kind: "oneAllele", written });
  }
  const reasons = answerReasons(unit, held.coat, answers);
  if (reasons.length > 0) return settled({ kind: "overlap", reasons, written });
  const notTold = couldNotTellBy(unit, answers);
  if (notTold !== null) {
    return settled({ kind: "couldNotTell", ...notTold, written });
  }
  return settled({
    kind: "overlap",
    reasons: classReasons(unit, held, tables),
    written,
  });
}

/** The explanations, each unit with its report. */
function explanationsOf(
  held: readonly Held[],
  answers: readonly Answer[],
  tables: Tables,
): Explanation[] {
  const ahead = lookAhead(
    held,
    new Set(answers.map((a) => a.question)),
    tables,
  );
  return held.map((explanation) => ({
    coat: explanation.coat,
    units: REPORT_UNITS.map((unit) =>
      reportFor(unit, explanation.sets, (written, count) =>
        describeUnit(unit, written, count, explanation, answers, ahead, tables),
      ),
    ),
  }));
}

// -- The pictures and the cat of the last screen -----------------------------

/** The code of a question for a combination: from the tables, or, before them, from its cat. */
type CodeOf = (question: QuestionId, combination: Combination) => number;

/** The codes of the tables. */
function codesOfTables(tables: Tables): CodeOf {
  return (question, combination) => codeIn(tables, question, combination);
}

/** The codes read from each combination's cat, for the first question before the tables. */
const codesOfCats: CodeOf = (question, combination) =>
  questionCode(question)(reactionNorm(representativeOf(combination)));

/**
 * The values of a unit still possible, nearest the wild type first
 * (`inference.md`, section 1, "The pictures"): the sex states in their
 * order; a class by the places between it and the wild type's class in
 * the class list, either side, a tie going to the earlier.
 */
function nearestFirst(u: number, bits: number): number[] {
  const wild = at(wildCombination(), u);
  const distance = (value: number): number =>
    u === UNIT_INDEX.sex ? value : Math.abs(value - wild);
  return bitIndices(bits).toSorted((a, b) =>
    distance(a) === distance(b) ? a - b : distance(a) - distance(b),
  );
}

/**
 * The combination nearest the wild type, unit by unit in the order of
 * `TABLE_UNITS`, whose cats give an answer with a bit of `mask` to
 * `question`, or any combination when `question` is null: the first
 * explanation that holds one, in the order coloured, white, albino, and
 * in it the lexicographic minimum. Null when no cat gives it.
 */
function nearestGiving(
  held: readonly Held[],
  question: QuestionId | null,
  mask: number,
  codeOf: CodeOf,
): Combination | null {
  const read =
    question === null
      ? []
      : tableOf(question).units.map((unit) => UNIT_INDEX[unit]);
  for (const explanation of held) {
    const combination = explanation.sets.map(
      (bits, u) => nearestFirst(u, bits)[0] ?? 0,
    );
    const search = (i: number): boolean => {
      const u = read[i];
      if (u === undefined) {
        return (
          question === null || (codeOf(question, combination) & mask) !== 0
        );
      }
      for (const value of nearestFirst(u, at(explanation.sets, u))) {
        combination[u] = value;
        if (search(i + 1)) return true;
      }
      return false;
    };
    if (search(0)) return combination;
  }
  return null;
}

/**
 * The last seed the search for a picture's seed tries: with the weights
 * of `phenotype.md`, section 8, the smallest share of an answer in a
 * class allowed to give it is 4%, so the search ends within 1,000 seeds
 * with a probability above 1 − 10⁻¹⁷ (`inference.md`, section 1).
 */
const MAX_SEED = 1000;

/** The answer of the eyes or of the amount of white this cat shows, null when chance draws neither. */
function drawnAnswers(
  genotype: Genotype,
  seed: Seed,
): {
  readonly eyes: string | null;
  readonly amount: string | null;
} {
  const cat = phenotype(reactionNorm(genotype), { seed });
  return {
    eyes: cat.eyes.kind === "drawnUnderW" ? cat.eyes.outcome : null,
    amount:
      cat.white.kind === "graded"
        ? AMOUNT_OF_NAME_CLASS[cat.white.nameClass]
        : null,
  };
}

/**
 * The first seed from 1 whose cat agrees with every answer kept about
 * chance, an amount of white and the eyes of a cat white by W; 1 when
 * chance decides none of them for this cat. Throws a defect past
 * `MAX_SEED`.
 */
function seedFor(genotype: Genotype, answers: readonly Answer[]): Seed {
  const wanted = (question: QuestionId, drawn: string | null): boolean => {
    const answer = answers.find((a) => a.question === question)?.answer;
    if (answer === undefined || drawn === null) return true;
    if (question === "whiteSpotting") {
      return !["little", "half", "mostly"].includes(answer) || answer === drawn;
    }
    return answer === "cannotTell" || answer === drawn;
  };
  for (let seed = 1; seed <= MAX_SEED; seed += 1) {
    const { eyes, amount } = drawnAnswers(genotype, seed);
    if (wanted("eyes", eyes) && wanted("whiteSpotting", amount)) return seed;
  }
  throw new Error(
    `cat_coat defect: no seed up to ${String(MAX_SEED)} draws the answers ${JSON.stringify(answers)}.`,
  );
}

/** Whether an answer has a picture: not merged, not the sex, not `shaded`. */
function hasPicture(question: QuestionId, answer: string): boolean {
  return (
    question !== "sex" &&
    !(question === "tabby" && answer === "shaded") &&
    mergedPair(answerOf(question, answer)) === null
  );
}

/** The pictures of the offered answers that have one. */
function picturesOf(
  next: Next,
  held: readonly Held[],
  answers: readonly Answer[],
  codeOf: CodeOf,
): {
  readonly answer: string;
  readonly genotype: Genotype;
  readonly seed: Seed;
}[] {
  return next.offered
    .filter((answer) => hasPicture(next.question, answer))
    .map((answer) => {
      const asked = answerOf(next.question, answer);
      const combination = nearestGiving(
        held,
        next.question,
        maskOf(asked),
        codeOf,
      );
      if (combination === null) {
        throw new Error(
          `cat_coat defect: no cat gives ${next.question}.${answer}, offered after ${keyOf(answers)}.`,
        );
      }
      const genotype = representativeOf(combination);
      return { answer, genotype, seed: seedFor(genotype, [...answers, asked]) };
    });
}

/** A picture as the pictures are made, its answer a text. */
interface AnyPicture {
  readonly answer: string;
  readonly genotype: Genotype;
  readonly seed: Seed;
}

/** The next question `question`, its answers typed from `ANSWERS`. */
function typedNext<Q extends QuestionId>(
  question: Q,
  next: Next,
  pictures: readonly AnyPicture[],
): {
  readonly question: Q;
  readonly offered: readonly AnswerOf[Q][];
  readonly pictures: readonly Picture<Q>[];
  readonly merged: readonly AnswerOf[Q][];
} {
  const offered = ANSWERS[question].filter((answer) =>
    next.offered.includes(answer),
  );
  return {
    question,
    offered,
    merged: offered.filter(
      (answer) => mergedPair(answerOf(question, answer)) !== null,
    ),
    pictures: offered.flatMap((answer) =>
      pictures
        .filter((picture) => picture.answer === answer)
        .map(({ genotype, seed }) => ({ answer, genotype, seed })),
    ),
  };
}

/** The next question as the page reads it. */
function nextQuestionOf(
  next: Next,
  held: readonly Held[],
  answers: readonly Answer[],
  codeOf: CodeOf,
): NextQuestion {
  const pictures = picturesOf(next, held, answers, codeOf);
  switch (next.question) {
    case "white":
      return typedNext("white", next, pictures);
    case "eyes":
      return typedNext("eyes", next, pictures);
    case "sex":
      return typedNext("sex", next, pictures);
    case "orange":
      return typedNext("orange", next, pictures);
    case "points":
      return typedNext("points", next, pictures);
    case "colour":
      return typedNext("colour", next, pictures);
    case "tabby":
      return typedNext("tabby", next, pictures);
    case "pattern":
      return typedNext("pattern", next, pictures);
    case "roots":
      return typedNext("roots", next, pictures);
    case "whiteSpotting":
      return typedNext("whiteSpotting", next, pictures);
    case "hair":
      return typedNext("hair", next, pictures);
  }
}

/** The last screen's cat: the nearest cat still possible, at the first seed that agrees with the answers. */
function catOf(
  held: readonly Held[],
  answers: readonly Answer[],
  codeOf: CodeOf,
): { readonly genotype: Genotype; readonly seed: Seed } {
  const combination = nearestGiving(held, null, 0, codeOf);
  if (combination === null) {
    throw new Error(
      `cat_coat defect: no cat is still possible after ${keyOf(answers)}.`,
    );
  }
  const genotype = representativeOf(combination);
  return { genotype, seed: seedFor(genotype, answers) };
}

/** The explanations after the answers, applied in order, and the questions answered. */
function heldAfter(
  answers: readonly Answer[],
  tables: Tables,
): readonly Held[] {
  return answers.reduce<readonly Held[]>(
    (held, answer) => applied(held, answer, tables),
    firstHeld(),
  );
}

/**
 * What the answers tell (`inference.md`, section 1): the explanations
 * with each unit's state, the next question with its pictures, and the
 * last screen's cat. Pure; never throws for answers made by `withAnswer`,
 * and throws a defect for a list that is not a path of G′, as
 * `withAnswer` makes them.
 */
export function infer(answers: readonly Answer[], tables: Tables): Inference {
  const { kept, held, next } = walked(answers, tables);
  if (
    kept.length !== answers.length ||
    kept.some((answer, i) => answer !== answers[i])
  ) {
    throw new Error(
      `cat_coat defect: the answers ${keyOf(answers)} are not a path of G′; make them with withAnswer.`,
    );
  }
  const codeOf = codesOfTables(tables);
  return {
    answers,
    explanations: explanationsOf(held, answers, tables),
    next: next === null ? null : nextQuestionOf(next, held, answers, codeOf),
    cat: catOf(held, answers, codeOf),
  };
}

/**
 * A question kept in the list, as it was offered: the `next` of the
 * answers before it in the list, so that the page can show it again to
 * change it. Throws a defect for a question not in the list, or a list
 * that `withAnswer` did not make.
 */
export function questionAt(
  answers: readonly Answer[],
  question: QuestionId,
  tables: Tables,
): NextQuestion {
  const index = answers.findIndex((a) => a.question === question);
  const before = answers.slice(0, Math.max(index, 0));
  const held = heldAfter(before, tables);
  const next = nextOf(held, new Set(before.map((a) => a.question)), tables);
  if (index < 0 || next?.question !== question) {
    throw new Error(`cat_coat defect: ${question} is not a kept question.`);
  }
  return nextQuestionOf(next, held, before, codesOfTables(tables));
}

/**
 * The inference of no answers, before the tables are made: question 1
 * with its two pictures, made from the cats of its 25 combinations of C
 * and KIT, and every unit not yet asked, naming the first question that
 * reads it.
 */
export function preparing(): Inference {
  const held = firstHeld();
  const first: Next = { question: "white", offered: ANSWERS.white };
  return {
    answers: [],
    explanations: held.map((explanation) => ({
      coat: explanation.coat,
      units: REPORT_UNITS.map((unit) => {
        const question = QUESTIONS.find((q) => isSubject(q, unit)) ?? "white";
        return reportFor(unit, explanation.sets, (written) => ({
          state: { kind: "notYetAsked", question, written },
          marks: [],
          notes: [],
        }));
      }),
    })),
    next: nextQuestionOf(first, held, [], codesOfCats),
    cat: catOf(held, [], codesOfCats),
  };
}

/**
 * The cats still possible after answers given in order, as each
 * explanation's coat and the bits of the values still possible at each
 * unit of `TABLE_UNITS`: the state the finder holds, which the full run
 * checks against a brute force over every combination.
 *
 * For the checks only: the tests and `npm run test:full`; the page
 * reads `infer` and its types.
 */
export function explanationSets(
  answers: readonly Answer[],
  tables: Tables,
): readonly {
  readonly coat: Explanation["coat"];
  readonly sets: readonly number[];
}[] {
  return heldAfter(answers, tables);
}
