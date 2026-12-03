/**
 * The words of "From cat to genes" (`docs/specs/apps/infer/screen.md`,
 * section 4): the keys of `infer.json` the page builds from the kinds the
 * core gives, a question, an answer, a state, a cause, a reason, a mark,
 * a note, each typed so that a kind with no words fails the type check,
 * and the formatter of the page's messages. The core writes no word; this
 * file chooses the key and fills it.
 */
import infer from "../../data/i18n/infer.json";
import type {
  AnswerOf,
  FinderMark,
  HidingCause,
  Mark,
  OverlapReason,
  QuestionId,
  UnitNote,
  UnitState,
} from "../../core/inference.ts";
import type { Language } from "../../ui/language.ts";
import {
  MARK_KEYS,
  PHENO_ENTRIES,
  type PhenoKey,
} from "../../ui/phenotypeWords.tsx";
import { glossaryTerms } from "../../ui/text/glossary.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
  type MessageValues,
} from "../../ui/text/formatMessage.tsx";

/** A key of the finder's words: of `infer.json`, or of the description of a cat. */
export type InferKey = keyof typeof infer | PhenoKey;

/** The key of an answer of a question, `infer.a.colour.blue`. */
type AnswerKey = {
  [Q in QuestionId]: `infer.a.${Q}.${AnswerOf[Q]}`;
}[QuestionId];

/** The keys every question has, its heading and its short name. */
type QuestionKey = `infer.q.${QuestionId}.${"heading" | "short"}`;

/** The keys the page builds from a kind of the core. */
type BuiltKey =
  | AnswerKey
  | QuestionKey
  | `infer.state.${UnitState["kind"]}`
  | `infer.cause.${HidingCause}`
  | `infer.last.cause.${HidingCause}`
  | `infer.reason.${OverlapReason}`
  | `infer.note.${UnitNote}`
  | `infer.mark.${Exclude<FinderMark, Mark>}`;

/**
 * The entries of `infer.json`, typed with every key the page builds from
 * a kind of the core, so that a kind added to the core with no words
 * fails the type check here, and the test of the words at run time.
 */
const BUILT: Readonly<Record<BuiltKey, Entry>> = infer;

/** The entries of both files, by key. */
const ENTRIES: Readonly<Record<InferKey, Entry>> = {
  ...infer,
  ...PHENO_ENTRIES,
};

/** The words of the page in one language. */
export interface InferWords {
  readonly language: Language;
  /** The message of a key, its placeholders filled, its terms from the glossary. */
  readonly say: (key: InferKey, values?: MessageValues) => Message;
}

/** The words of the finder in `language`. */
export function inferWords(language: Language): InferWords {
  const terms = glossaryTerms(language);
  return {
    language,
    say: (key, values) => formatMessage(ENTRIES[key], language, values, terms),
  };
}

/** The heading of a question, `infer.q.white.heading`. */
export function headingKey(q: QuestionId): QuestionKey & InferKey {
  return `infer.q.${q}.heading`;
}

/** The short name of a question, for "Your answers" and the rows. */
export function shortKey(q: QuestionId): QuestionKey & InferKey {
  return `infer.q.${q}.short`;
}

/** The words of an answer, `infer.a.colour.blue`. */
export function answerKey<Q extends QuestionId>(
  q: Q,
  answer: AnswerOf[Q],
): AnswerKey & InferKey {
  // The template literal of one Q is one member of the union of all.
  const key = `infer.a.${q}.${answer}` as AnswerKey;
  return key;
}

/** The short word of each kind of state. */
export const STATE_KEYS: Readonly<
  Record<UnitState["kind"], `infer.state.${UnitState["kind"]}`>
> = {
  notYetAsked: "infer.state.notYetAsked",
  hidden: "infer.state.hidden",
  known: "infer.state.known",
  oneAllele: "infer.state.oneAllele",
  overlap: "infer.state.overlap",
  couldNotTell: "infer.state.couldNotTell",
};

/** Each cause of a hiding, in a row and on the last screen. */
export const CAUSE_KEYS: Readonly<
  Record<
    HidingCause,
    {
      readonly row: `infer.cause.${HidingCause}`;
      readonly last: `infer.last.cause.${HidingCause}`;
    }
  >
> = {
  kit: { row: "infer.cause.kit", last: "infer.last.cause.kit" },
  albino: { row: "infer.cause.albino", last: "infer.last.cause.albino" },
  orangeHidesB: {
    row: "infer.cause.orangeHidesB",
    last: "infer.last.cause.orangeHidesB",
  },
  tickedHidesSp: {
    row: "infer.cause.tickedHidesSp",
    last: "infer.last.cause.tickedHidesSp",
  },
  tickedHidesT: {
    row: "infer.cause.tickedHidesT",
    last: "infer.last.cause.tickedHidesT",
  },
  residualHidesTAndSp: {
    row: "infer.cause.residualHidesTAndSp",
    last: "infer.last.cause.residualHidesTAndSp",
  },
  blotchedHidesSp: {
    row: "infer.cause.blotchedHidesSp",
    last: "infer.last.cause.blotchedHidesSp",
  },
  solidHidesPattern: {
    row: "infer.cause.solidHidesPattern",
    last: "infer.last.cause.solidHidesPattern",
  },
  orangeHidesA: {
    row: "infer.cause.orangeHidesA",
    last: "infer.last.cause.orangeHidesA",
  },
};

/** The sentence of a reason the looks overlap. */
export function reasonKey(reason: OverlapReason): InferKey {
  return `infer.reason.${reason}`;
}

/** The sentence of a note. */
export function noteKey(note: UnitNote): InferKey {
  return `infer.note.${note}`;
}

/**
 * The sentence of a mark: the finder's own, `infer.mark.*`, or one of the
 * four marks of an assumption, in the words the cross shares,
 * `pheno.mark.*`, but `whiteOverlaps`, whose shared words speak of a
 * drawing the finder's rows do not show (screen spec, section 4, "The
 * marks").
 */
export function markKey(mark: FinderMark): InferKey {
  // The shared words of whiteOverlaps end with a sentence on the drawing,
  // and no drawing of the cat a row speaks of is on the screen.
  if (mark === "whiteOverlaps") return "infer.mark.whiteOverlaps";
  return isAssumption(mark) ? MARK_KEYS[mark] : `infer.mark.${mark}`;
}

function isAssumption(mark: FinderMark): mark is Mark {
  return Object.hasOwn(MARK_KEYS, mark);
}

/** Whether a key is one of `infer.json`'s, for the test of the words. */
export function hasKey(key: string): boolean {
  return Object.hasOwn(BUILT, key) || Object.hasOwn(ENTRIES, key);
}
