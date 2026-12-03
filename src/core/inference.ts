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

import type { Complement, Genotype } from "./genotype.ts";
import type { LocusId, OAllele } from "./loci.ts";
import { LOCUS_ORDER } from "./loci.ts";
import { phenotypeData } from "./phenotype.ts";
import { EYE_OUTCOMES } from "./phenotypeData.ts";
import {
  type Mark,
  phenotypeClass,
  type PhenotypeClass,
} from "./phenotypeClass.ts";
import type {
  AlleleInView,
  Eyes,
  ForcedEyeColour,
  HidingCause,
  HidingMark,
  ReactionNorm,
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

/** A part of a written set: x/– , or one pair. */
export type Written =
  | {
      /** x/–: every pair of one class with x, the dash an allele hidden by dominance. */
      readonly kind: "dash";
      /** The allele before the dash. */
      readonly allele: string;
    }
  | {
      /** One pair, written whole. */
      readonly kind: "pair";
      /** Two alleles; for O, the alleles of the X and "Y". */
      readonly alleles: readonly string[];
    };

/**
 * Why two or more classes of a unit look alike
 * (`docs/specs/core/inference.md`, section 1, "Why the looks overlap").
 */
export type OverlapReason =
  | "whiteAmount"
  | "paws"
  | "whiteEyes"
  | "merged"
  | "silverOrSmoke"
  | "albinoAndW"
  | "sameLook";

/**
 * A mark of a state: of a hiding, of an assumption, or of the finder's
 * own answers (`docs/specs/core/inference.md`, section 1, "The marks").
 */
export type FinderMark =
  HidingMark | Mark | "breedersModel" | "fromReview" | "suggested";

/** A fact the screen adds to a state (`inference.md`, section 1, "The notes"). */
export type UnitNote =
  | "sWithoutWhite"
  | "wgWithoutGloves"
  | "mostMalesXY"
  | "tortieMale"
  | "eyeOdds"
  | "twoSRare";

/**
 * The state of a unit in an explanation (`docs/specs/core/inference.md`,
 * section 1, "What each unit shows").
 */
export type UnitState =
  | {
      /** A question still to come could change the unit's set. */
      readonly kind: "notYetAsked";
      /** The question that will ask. */
      readonly question: QuestionId;
      /** The genotypes still possible. */
      readonly written: readonly Written[];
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
      readonly written: readonly Written[];
    }
  | {
      /** One class, one allele known, the others hidden by dominance. */
      readonly kind: "oneAllele";
      /** The genotypes still possible. */
      readonly written: readonly Written[];
    }
  | {
      /** The student could not tell a question that reads the unit. */
      readonly kind: "couldNotTell";
      /** That question. */
      readonly question: QuestionId;
      /** The genotypes still possible. */
      readonly written: readonly Written[];
    }
  | {
      /** More than one class still possible, and their looks overlap. */
      readonly kind: "overlap";
      /** Why. */
      readonly reasons: readonly OverlapReason[];
      /** The genotypes still possible. */
      readonly written: readonly Written[];
    };

/** A unit's state in an explanation, with its marks and notes. */
export interface UnitReport {
  /** The unit. */
  readonly unit: ReportUnit;
  /** Its state. */
  readonly state: UnitState;
  /** The marks of the state. */
  readonly marks: readonly FinderMark[];
  /** The notes of the state. */
  readonly notes: readonly UnitNote[];
}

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

/** What a cat answers to one question. */
export interface CatAnswers<Q extends QuestionId = QuestionId> {
  /** Whether the question's subject is visible on the cat. */
  readonly visible: boolean;
  /**
   * The answers the cat can give, a set, since chance can let one
   * genotype give several, in the order of `ANSWERS`; never a merged
   * answer. Empty when the cat gives none but "I can't tell".
   */
  readonly answers: readonly AnswerOf[Q][];
}

/** What a cat answers to each question. */
export type AllAnswers = { readonly [Q in QuestionId]: CatAnswers<Q> };

/**
 * What a cat of the reaction norm `norm` answers to each question, read
 * from its phenotype class, its eyes and its complement
 * (`docs/specs/core/inference.md`, section 1, "The questions and their
 * answers"). The same answers are one object, so that two can be
 * compared with `===`. Never throws for a norm made by `reactionNorm`.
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
const NOT_VISIBLE = { visible: false, answers: [] } as const;

/** Visible, with these answers. */
function visible<A>(...answers: readonly A[]): {
  readonly visible: true;
  readonly answers: readonly A[];
} {
  return { visible: true, answers };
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
  eyes: (norm, cls) =>
    cls.kind === "coloured" ? NOT_VISIBLE : visible(...eyeAnswers(norm.eyes)),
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
        return visible("paws", ...amountsOf(cls.white));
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

/** The bit of the visibility in a code of answers, above every answer's. */
const VISIBLE_BIT = 1 << 8;

/** The code of a cat's answers: a bit per given answer, and the visibility. */
function answersCode<Q extends QuestionId>(
  question: Q,
  answers: CatAnswers<Q>,
): number {
  const given = GIVEN[question];
  let code = answers.visible ? VISIBLE_BIT : 0;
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
 */
export function hidingOfView<L extends LocusId>(
  inView: readonly AlleleInView<L>[],
): LocusHiding {
  return hidingOfCode(hidingCode(inView));
}
