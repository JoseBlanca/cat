/**
 * The genotype finder against brute force (`docs/specs/core/inference.md`,
 * section 4, "The finder against brute force"): every path of the tree of
 * questions in the order G′, with "I can't tell" and the merged answers
 * allowed at each question, walked over all 115,200 combinations of
 * classes, each filtered by the answers of its representative cat.
 *
 * At every point it checks the design's second fact (its section 6):
 * grouped by the coat of their phenotype class, coloured, white or
 * albino, the combinations still possible are every combination of the
 * classes still possible at each unit, the sex states being one unit.
 * The finder holds its state as those sets, so where the fact fails, the
 * sets would allow cats that no answer allows.
 *
 * The walk asks the questions as the module spec says the page does
 * (section 1, "The next question"): the first in the order of G′ that is
 * not answered, is visible on every cat still possible, and is not
 * skipped, a question being skipped when every answer it offers leaves
 * every set of every explanation as it is. It is written from the
 * combinations alone, before the finder's state exists, so that the state
 * can be checked against it (`docs/plans/genotype-finder.md`, task 3.2).
 */

import {
  type Answer,
  ANSWERS,
  catAnswers,
  hidingOfView,
  MERGED,
  QUESTIONS,
  type QuestionId,
  REPORT_UNITS,
  representativeOf,
  SUBJECTS,
  SEX_STATES,
  TABLE_UNITS,
} from "../src/core/inference.ts";
import { CLASSES } from "../src/core/loci.ts";
import { phenotypeClass } from "../src/core/phenotypeClass.ts";
import { allelesInView, reactionNorm } from "../src/core/reactionNorm.ts";

/** The coats of the explanations, in their order. */
export const COATS = ["coloured", "white", "albino"] as const;

const NUM_UNITS = TABLE_UNITS.length;

/** The report units, the complement and O read from the sex states. */
export const NUM_REPORT_UNITS = REPORT_UNITS.length;

/** The number of values of each unit of a combination. */
const SIZES = TABLE_UNITS.map((unit) =>
  unit === "sex" ? SEX_STATES.length : CLASSES[unit].length,
);

/** The sizes of `TABLE_UNITS` multiplied: 8 sex states × 3 × 5 × 2 × 2 × 2 × 2 × 3 × 2 × 5 × 2 = 115,200. */
const NUM_COMBINATIONS = SIZES.reduce((product, size) => product * size, 1);

/** The bit of the visibility in a code of answers. */
const VISIBLE = 1 << 15;

/** An answer of a question other than "I can't tell", with the bits of the answers a cat gives that it allows. */
interface Option {
  readonly answer: Answer;
  readonly mask: number;
}

/** The answers a cat gives to a question: every answer but the merged. */
function givenOf(question: QuestionId): readonly string[] {
  const merged: Readonly<Record<string, unknown>> = MERGED[question];
  const all: readonly string[] = ANSWERS[question];
  return all.filter((answer) => !Object.hasOwn(merged, answer));
}

const GIVEN = QUESTIONS.map(givenOf);

/** The answer of `question` written `text`, or "I can't tell". */
function answerOf(question: QuestionId, text: string): Answer {
  const pick = <A extends string>(answers: readonly A[]): A | "cannotTell" => {
    if (text === "cannotTell") return "cannotTell";
    const found = answers.find((answer) => answer === text);
    if (found === undefined)
      throw new Error(`no answer ${text} to ${question}`);
    return found;
  };
  switch (question) {
    case "white":
      return { question, answer: pick(ANSWERS.white) };
    case "eyes":
      return { question, answer: pick(ANSWERS.eyes) };
    case "sex":
      return { question, answer: pick(ANSWERS.sex) };
    case "orange":
      return { question, answer: pick(ANSWERS.orange) };
    case "points":
      return { question, answer: pick(ANSWERS.points) };
    case "colour":
      return { question, answer: pick(ANSWERS.colour) };
    case "tabby":
      return { question, answer: pick(ANSWERS.tabby) };
    case "pattern":
      return { question, answer: pick(ANSWERS.pattern) };
    case "roots":
      return { question, answer: pick(ANSWERS.roots) };
    case "whiteSpotting":
      return { question, answer: pick(ANSWERS.whiteSpotting) };
    case "hair":
      return { question, answer: pick(ANSWERS.hair) };
  }
}

/** The options of each question: each answer with the bits it allows. */
const OPTIONS: readonly (readonly Option[])[] = QUESTIONS.map((question, q) => {
  const given = GIVEN[q] ?? [];
  const merged: Readonly<Partial<Record<string, readonly string[]>>> =
    MERGED[question];
  const all: readonly string[] = ANSWERS[question];
  return all.map((answer) => {
    const pictures = merged[answer] ?? [answer];
    const mask = pictures.reduce(
      (bits, picture) => bits | (1 << given.indexOf(picture)),
      0,
    );
    return { answer: answerOf(question, answer), mask };
  });
});

/**
 * Every combination's units, coat and code of answers to each question,
 * read from its representative cat.
 */
interface Combinations {
  /** The value of each unit, `NUM_UNITS` per combination. */
  readonly units: Uint8Array;
  /** The coat, 0 coloured, 1 white, 2 albino. */
  readonly coat: Uint8Array;
  /** The code of each question, `QUESTIONS.length` per combination. */
  readonly codes: Uint16Array;
  /** The report units hidden in the combination's cat, a bit per place in `REPORT_UNITS`. */
  readonly hidden: Uint16Array;
}

function everyCombination(): Combinations {
  const units = new Uint8Array(NUM_COMBINATIONS * NUM_UNITS);
  const coat = new Uint8Array(NUM_COMBINATIONS);
  const codes = new Uint16Array(NUM_COMBINATIONS * QUESTIONS.length);
  const hidden = new Uint16Array(NUM_COMBINATIONS);
  for (let c = 0; c < NUM_COMBINATIONS; c += 1) {
    const combination: number[] = [];
    let rest = c;
    for (let u = NUM_UNITS - 1; u >= 0; u -= 1) {
      const size = SIZES[u] ?? 1;
      combination[u] = rest % size;
      rest = Math.floor(rest / size);
    }
    units.set(combination, c * NUM_UNITS);
    const norm = reactionNorm(representativeOf(combination));
    coat[c] = COATS.indexOf(phenotypeClass(norm).kind);
    hidden[c] = REPORT_UNITS.reduce(
      (bits, unit, r) =>
        unit !== "complement" &&
        hidingOfView(allelesInView(norm, unit)).kind === "hidden"
          ? bits | (1 << r)
          : bits,
      0,
    );
    const answers = catAnswers(norm);
    QUESTIONS.forEach((question, q) => {
      const given = GIVEN[q] ?? [];
      const { visible, answers: gives } = answers[question];
      let code = visible ? VISIBLE : 0;
      for (const answer of gives) code |= 1 << given.indexOf(answer);
      codes[c * QUESTIONS.length + q] = code;
    });
  }
  return { units, coat, codes, hidden };
}

/**
 * The sets of a list of combinations: for each coat, the bits of the
 * values of each unit found, `NUM_UNITS` per coat, and the count of each
 * coat.
 */
interface Sets {
  readonly bits: Int32Array;
  readonly counts: Int32Array;
  /** By coat, the report units hidden in every cat of the coat. */
  readonly hidden: Int32Array;
}

function setsOf(all: Combinations, list: Int32Array): Sets {
  const bits = new Int32Array(COATS.length * NUM_UNITS);
  const counts = new Int32Array(COATS.length);
  const hidden = new Int32Array(COATS.length).fill(-1);
  for (const c of list) {
    const coat = all.coat[c] ?? 0;
    counts[coat] = (counts[coat] ?? 0) + 1;
    hidden[coat] = (hidden[coat] ?? 0) & (all.hidden[c] ?? 0);
    const base = coat * NUM_UNITS;
    for (let u = 0; u < NUM_UNITS; u += 1) {
      bits[base + u] =
        (bits[base + u] ?? 0) | (1 << (all.units[c * NUM_UNITS + u] ?? 0));
    }
  }
  return { bits, counts, hidden };
}

function sameSets(a: Sets, b: Sets): boolean {
  return (
    a.bits.every((value, i) => value === b.bits[i]) &&
    a.counts.every((value, i) => value > 0 === (b.counts[i] ?? 0) > 0)
  );
}

function popcount(bits: number): number {
  let count = 0;
  for (let rest = bits; rest !== 0; rest &= rest - 1) count += 1;
  return count;
}

/**
 * Whether each coat's combinations are the product of its sets: since
 * they are a subset of the product, when their count is its size.
 */
function isProduct({ bits, counts }: Sets): boolean {
  return COATS.every((_, coat) => {
    const count = counts[coat] ?? 0;
    if (count === 0) return true;
    let size = 1;
    for (let u = 0; u < NUM_UNITS; u += 1) {
      size *= popcount(bits[coat * NUM_UNITS + u] ?? 0);
    }
    return size === count;
  });
}

/** The combinations of `list` that answer `option` to the question `q`. */
function filtered(
  all: Combinations,
  list: Int32Array,
  q: number,
  option: Option,
): Int32Array {
  const kept: number[] = [];
  for (const c of list) {
    if (((all.codes[c * QUESTIONS.length + q] ?? 0) & option.mask) !== 0) {
      kept.push(c);
    }
  }
  return Int32Array.from(kept);
}

/** The next question at a point, with the combinations each offered answer keeps. */
interface Next {
  readonly q: number;
  readonly offered: readonly {
    readonly option: Option;
    readonly kept: Int32Array;
  }[];
}

function nextQuestion(
  all: Combinations,
  list: Int32Array,
  sets: Sets,
  answered: number,
): Next | null {
  for (let q = 0; q < QUESTIONS.length; q += 1) {
    if ((answered & (1 << q)) !== 0) continue;
    const visibleOnAll = list.every(
      (c) => ((all.codes[c * QUESTIONS.length + q] ?? 0) & VISIBLE) !== 0,
    );
    if (!visibleOnAll) continue;
    const offered = (OPTIONS[q] ?? [])
      .map((option) => ({ option, kept: filtered(all, list, q, option) }))
      .filter(({ kept }) => kept.length > 0);
    const skipped = offered.every(({ kept }) =>
      sameSets(setsOf(all, kept), sets),
    );
    if (!skipped) return { q, offered };
  }
  return null;
}

/**
 * A point of the tree, given to the checks after the walk of everything
 * below it.
 */
export interface Point {
  /** The answers kept, in order. */
  readonly answers: readonly Answer[];
  /** The combinations still possible, in increasing order. */
  readonly list: Int32Array;
  /** By coat, the bits of the values still possible at each unit of `TABLE_UNITS`; 0 where the coat has no cat. */
  readonly sets: Int32Array;
  /** The next question and the answers it offers; null at the end of a path. */
  readonly next: {
    readonly question: QuestionId;
    readonly offered: readonly string[];
  } | null;
  /**
   * By coat and report unit, `NUM_REPORT_UNITS` per coat, whether some
   * point below changes the unit's genotypes or drops the coat: the full
   * search, against which "not yet asked" is checked.
   */
  readonly changedBelow: Uint8Array;
  /**
   * By coat and report unit, the index in `QUESTIONS` of the question a
   * unit changed below should name: the first asked at this point or
   * below whose subject is the unit, or else the first whose answer
   * changes it below; `NONE` where nothing changes it.
   */
  readonly named: Uint8Array;
}

/** No question. */
export const NONE = 255;

/** The genotypes of a report unit as bits, from a coat's sets. */
function reportBits(sets: Int32Array, coat: number, r: number): number {
  const unit = REPORT_UNITS[r];
  const sexBits = sets[coat * NUM_UNITS] ?? 0;
  if (unit === "O") return sexBits;
  if (unit === "complement") {
    let bits = 0;
    SEX_STATES.forEach((state, i) => {
      if ((sexBits & (1 << i)) !== 0) {
        bits |= 1 << ["XY", "XX", "XXY"].indexOf(state.complement);
      }
    });
    return bits;
  }
  return sets[coat * NUM_UNITS + TABLE_UNITS.indexOf(unit ?? "L")] ?? 0;
}

/** The index of a combination in the walk's list of every combination. */
export function indexOfCombination(combination: readonly number[]): number {
  return combination.reduce(
    (index, value, u) => index * (SIZES[u] ?? 1) + value,
    0,
  );
}

/** The answers the design's measure of the second fact left out (its section 4). */
const UNMEASURED = [
  "points.minkOrSepia",
  "points.sepiaOrNone",
  "pattern.mackerelOrSpotted",
  "tabby.shaded",
];

/** What the walk found. */
export interface TreeResult {
  /** The points of the tree, its root among them. */
  readonly points: number;
  /** The paths, each ending where no question is left. */
  readonly paths: number;
  /** The points where some coat's combinations are not the product of its sets. */
  readonly notProduct: number;
  /** The answers of the first such point, or null. */
  readonly firstNotProduct: readonly Answer[] | null;
  /** The points where the answers kept are not in the order of G′. */
  readonly outOfOrder: number;
  /** The most questions answered on a path. */
  readonly longest: number;
  /**
   * The points under each merged answer and under `shaded`, which the
   * design did not measure: the answer is among the point's answers.
   */
  readonly under: Readonly<Record<string, number>>;
  /** The time of the walk, in seconds, with the combinations made. */
  readonly seconds: number;
}

/**
 * Walks every path of the tree of G′ over every combination, and checks
 * the second fact at each point. `visit` is called at every point, after
 * the points below it, for the checks of the finder's state against it.
 */
export function walkFinderTree(
  visit: ((point: Point) => void) | null = null,
): TreeResult {
  const start = performance.now();
  const all = everyCombination();
  let points = 0;
  let paths = 0;
  let notProduct = 0;
  let firstNotProduct: readonly Answer[] | null = null;
  let outOfOrder = 0;
  let longest = 0;
  const under: Record<string, number> = Object.fromEntries(
    UNMEASURED.map((key) => [key, 0]),
  );

  /** What a point's subtree did: see `Point`. */
  interface Below {
    readonly changed: Uint8Array;
    readonly first: Uint8Array;
    readonly asked: number;
  }

  /** Whether a child's cats differ from its parent's at a report unit of a coat. */
  const differs = (
    parent: Sets,
    child: Sets,
    coat: number,
    r: number,
  ): boolean =>
    (child.counts[coat] ?? 0) === 0 ||
    reportBits(parent.bits, coat, r) !== reportBits(child.bits, coat, r) ||
    (((parent.hidden[coat] ?? 0) ^ (child.hidden[coat] ?? 0)) & (1 << r)) !== 0;

  const walk = (
    list: Int32Array,
    sets: Sets,
    answers: readonly Answer[],
    answered: number,
    lastQ: number,
    inOrder: boolean,
  ): Below => {
    points += 1;
    if (!inOrder) outOfOrder += 1;
    if (!isProduct(sets)) {
      notProduct += 1;
      firstNotProduct ??= answers;
    }
    for (const { question, answer } of answers) {
      const key = `${question}.${answer}`;
      if (Object.hasOwn(under, key)) under[key] = (under[key] ?? 0) + 1;
    }
    const size = COATS.length * NUM_REPORT_UNITS;
    const changed = new Uint8Array(size);
    const first = new Uint8Array(size).fill(NONE);
    let asked = 0;
    const next = nextQuestion(all, list, sets, answered);
    if (next === null) {
      paths += 1;
      longest = Math.max(longest, answers.length);
    } else {
      const { q, offered } = next;
      const question = QUESTIONS[q] ?? "white";
      const ordered = inOrder && q > lastQ;
      asked |= 1 << q;
      const children = [
        ...offered.map(({ option, kept }) => ({
          answer: option.answer,
          kept,
          childSets: setsOf(all, kept),
        })),
        // "I can't tell", which allows every cat.
        {
          answer: answerOf(question, "cannotTell"),
          kept: list,
          childSets: sets,
        },
      ];
      for (const { answer, kept, childSets } of children) {
        const below = walk(
          kept,
          childSets,
          [...answers, answer],
          answered | (1 << q),
          q,
          ordered,
        );
        asked |= below.asked;
        COATS.forEach((_, coat) => {
          if ((sets.counts[coat] ?? 0) === 0) return;
          const dropped = (childSets.counts[coat] ?? 0) === 0;
          for (let r = 0; r < NUM_REPORT_UNITS; r += 1) {
            const k = coat * NUM_REPORT_UNITS + r;
            const here = differs(sets, childSets, coat, r);
            if (here || (!dropped && (below.changed[k] ?? 0) !== 0)) {
              changed[k] = 1;
            }
            const firstHere = here
              ? q
              : dropped
                ? NONE
                : (below.first[k] ?? NONE);
            first[k] = Math.min(first[k] ?? NONE, firstHere);
          }
        });
      }
    }
    visit?.({
      answers,
      list,
      sets: sets.bits,
      next:
        next === null
          ? null
          : {
              question: QUESTIONS[next.q] ?? "white",
              offered: next.offered.map(({ option }) => option.answer.answer),
            },
      changedBelow: changed,
      named: changed.map((value, k) => {
        if (value === 0) return NONE;
        const unit = REPORT_UNITS[k % NUM_REPORT_UNITS] ?? "L";
        const subject = QUESTIONS.findIndex(
          (question, qi) =>
            (asked & (1 << qi)) !== 0 && SUBJECTS[question].includes(unit),
        );
        return subject >= 0 ? subject : (first[k] ?? NONE);
      }),
    });
    return { changed, first, asked };
  };

  const everything = Int32Array.from({ length: NUM_COMBINATIONS }, (_, c) => c);
  walk(everything, setsOf(all, everything), [], 0, -1, true);
  return {
    points,
    paths,
    notProduct,
    firstNotProduct,
    outOfOrder,
    longest,
    under,
    seconds: (performance.now() - start) / 1000,
  };
}
