/**
 * What the finder says of a unit (`docs/specs/apps/infer/screen.md`,
 * section 4, "The rows of the units"): its name, the badge of its locus,
 * the genotypes still possible written in the notation of genetics, the
 * sentence of its state with its causes, reasons, marks and notes, and
 * what the status region says of the units that changed. Every fact is
 * the core's; this file only writes.
 */
import genetics from "../../data/i18n/genetics.json";
import type {
  Answer,
  Explanation,
  Inference,
  OverlapReason,
  QuestionId,
  ReportUnit,
  UnitReport,
  Written,
} from "../../core/inference.ts";
import type { AutosomalLocus, LocusId } from "../../core/loci.ts";
import type { Language } from "../../ui/language.ts";
import { lociData } from "../../ui/lociData.ts";
import { alleleMessage, genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  joinMessages,
  type Message,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import { entryOf, locusLabelEntry } from "../../ui/text/texts.ts";
import {
  answerKey,
  CAUSE_KEYS,
  type InferKey,
  type InferWords,
  markKey,
  noteKey,
  reasonKey,
  shortKey,
  STATE_KEYS,
} from "./inferWords.tsx";

/** The locale of the lists of each language, "B y D", "B and D". */
const LIST_LOCALES: Readonly<Record<Language, string>> = {
  es: "es",
  en: "en-GB",
};

/**
 * The formatters of lists, made once per language and type: making one
 * took up to 50 ms of a click in Chromium slowed six times, measured on 3
 * December 2026 (the plan, work package 5).
 */
const listFormats = new Map<string, Intl.ListFormat>();

function listFormat(
  language: Language,
  type: "conjunction" | "disjunction",
): Intl.ListFormat {
  const key = `${language}:${type}`;
  let found = listFormats.get(key);
  if (found === undefined) {
    found = new Intl.ListFormat(LIST_LOCALES[language], { type });
    listFormats.set(key, found);
  }
  return found;
}

/**
 * Messages joined as the language joins a list, "a, b o c", "a, b or c":
 * the words between them are the browser's, `Intl.ListFormat`, which also
 * writes the Spanish "u" before a word that starts with "o", "O/o u o/o".
 */
export function listMessage(
  parts: readonly Message[],
  language: Language,
  type: "conjunction" | "disjunction",
): Message {
  const pieces = listFormat(language, type).formatToParts(
    parts.map((part) => part.text),
  );
  let next = 0;
  return joinMessages(
    pieces.map((piece) => {
      if (piece.type === "literal") return plainMessage(piece.value);
      const part = parts[next];
      next += 1;
      if (part === undefined) {
        throw new Error("cat_coat defect: a list with more parts than given.");
      }
      return part;
    }),
    "",
  );
}

/** The name of a unit: "Sex chromosomes", or a locus's label, "C (colour)". */
export function unitName(unit: ReportUnit, words: InferWords): Message {
  return unit === "complement"
    ? words.say("infer.unit.complement")
    : formatMessage(locusLabelEntry(unit), words.language);
}

/** The words of the status badge of a locus (screen spec, section 1). */
export function badgeWords(
  locus: LocusId,
  language: Language,
): { readonly message: Message; readonly status: string } {
  const { status } = lociData()[locus];
  const files: Readonly<Record<string, Entry>> = genetics;
  return {
    message: formatMessage(entryOf(files, `badge.${status}`), language),
    status,
  };
}

/** One part of a written set: x/– with an en dash, a pair, a complement, O's alleles. */
function partMessage(unit: ReportUnit, part: Written): Message {
  switch (part.kind) {
    case "complement":
      return plainMessage(part.complement);
    case "x":
      return genotypeMessage("O", part.o, part.y);
    case "dash":
      return joinMessages(
        [
          // A part of a locus belongs to that locus, which the report's unit names.
          alleleMessage(unit as AutosomalLocus, part.allele),
          plainMessage("/–"),
        ],
        "",
      );
    case "pair":
      return genotypeMessage(unit as AutosomalLocus, part.alleles);
  }
}

/** The genotypes still possible at a unit, joined by "o" / "or". */
export function writtenMessage(
  unit: ReportUnit,
  written: readonly Written[],
  language: Language,
): Message {
  return listMessage(
    written.map((part) => partMessage(unit, part)),
    language,
    "disjunction",
  );
}

/** The written set of a report, or null for a hidden unit, which has none. */
export function reportWritten(
  report: UnitReport,
  language: Language,
): Message | null {
  const { state } = report;
  if (state.kind === "hidden") return null;
  // The union over the units is one shape per unit; written as a part of any.
  const written: readonly Written[] = state.written;
  return writtenMessage(report.unit, written, language);
}

/** Whether a set holds a part with the dash, x/–. */
function hasDash(report: UnitReport): boolean {
  const { state } = report;
  if (state.kind === "hidden") return false;
  const written: readonly Written[] = state.written;
  return written.some((part) => part.kind === "dash");
}

/**
 * The sentences of the reasons the looks overlap. After the answer "both
 * blue" alone, the reason on the eyes of a white cat adds why the
 * Tonkinese genotype is still kept (screen spec, section 4, "The reasons
 * the looks overlap").
 */
export function reasonsMessage(
  reasons: readonly OverlapReason[],
  words: InferWords,
  answers: readonly Answer[],
): Message {
  const bothBlue = answers.some(
    (a) => a.question === "eyes" && a.answer === "bothBlue",
  );
  return joinMessages(
    reasons.flatMap((reason) =>
      reason === "whiteEyes" && bothBlue
        ? [
            words.say(reasonKey(reason)),
            words.say("infer.reason.whiteEyes.bothBlue"),
          ]
        : [words.say(reasonKey(reason))],
    ),
    " ",
  );
}

/**
 * The sentence of a unit's state, without its marks and notes (screen
 * spec, section 4): the genotypes with what they mean, the question that
 * may tell more, or what hides the locus.
 */
export function stateSentence(
  report: UnitReport,
  words: InferWords,
  answers: readonly Answer[],
): Message {
  const { state } = report;
  const genotype = reportWritten(report, words.language) ?? plainMessage("");
  switch (state.kind) {
    case "notYetAsked":
      return words.say("infer.state.notYetAsked.text", {
        question: words.say(shortKey(state.question)),
      });
    case "known":
      return words.say("infer.state.known.text", { genotype });
    case "oneAllele":
      return words.say(
        hasDash(report)
          ? "infer.state.oneAllele.text"
          : "infer.state.oneAllele.pairs",
        { genotype },
      );
    case "hidden":
      return words.say("infer.state.hidden.text", {
        causes: joinMessages(
          state.by.map((cause) =>
            words.say(CAUSE_KEYS[cause].row, {
              locus: unitName(report.unit, words),
            }),
          ),
          "; ",
        ),
      });
    case "overlap":
      return words.say("infer.state.overlap.text", {
        genotype,
        reason: reasonsMessage(state.reasons, words, answers),
      });
    case "couldNotTell":
      return state.because === "shaded"
        ? words.say("infer.state.couldNotTell.shaded", { genotype })
        : words.say("infer.state.couldNotTell.text", {
            genotype,
            question: words.say(shortKey(state.question)),
          });
  }
}

/**
 * The sentences of a report's marks, then of its notes. After the answer
 * "white paws only", the note on two copies of S has words of its own,
 * without the site's figure for white on the chest or the belly (screen
 * spec, section 4, "The notes").
 */
export function marksAndNotes(
  report: UnitReport,
  words: InferWords,
  answers: readonly Answer[],
): readonly { readonly key: string; readonly message: Message }[] {
  const paws = answers.some(
    (a) => a.question === "whiteSpotting" && a.answer === "paws",
  );
  return [
    ...report.marks.map((mark) => ({
      key: `mark-${mark}`,
      message: words.say(markKey(mark)),
    })),
    ...report.notes.map((note) => ({
      key: `note-${note}`,
      message: words.say(
        note === "twoSRare" && paws
          ? "infer.note.twoSRare.paws"
          : noteKey(note),
      ),
    })),
  ];
}

/** The short word of a state, "one allele known". */
export function stateWord(report: UnitReport, words: InferWords): Message {
  return words.say(STATE_KEYS[report.state.kind]);
}

/**
 * The words of an answer: a question's answer, "I can't tell", or on a
 * coat with orange patches a colour and its orange, "Blue (grey) and
 * cream": red after a dense colour, cream after a dilute one (screen
 * spec, section 4, "6. The colour").
 */
export function answerWords(
  answer: Answer,
  answers: readonly Answer[],
  words: InferWords,
): Message {
  if (answer.answer === "cannotTell") return words.say("infer.cannotTell");
  if (answer.question === "colour" && orangeOf(answers) === "patches") {
    const dilute = ["blue", "lilac", "fawn", "cream"].includes(answer.answer);
    return words.say("infer.a.colour.patches", {
      colour: words.say(answerKey("colour", answer.answer)),
      orange: words.say(dilute ? "pheno.colour.cream" : "pheno.colour.red"),
    });
  }
  // The answer belongs to its question, as the union of `Answer` pairs
  // them; TypeScript does not carry the pair into the template's key.
  return words.say(`infer.a.${answer.question}.${answer.answer}` as InferKey);
}

/** The answer kept to the orange question, if any. */
export function orangeOf(answers: readonly Answer[]): string | null {
  return answers.find((a) => a.question === "orange")?.answer ?? null;
}

/** The answer kept to the points question, if any. */
export function pointsOf(answers: readonly Answer[]): string | null {
  return answers.find((a) => a.question === "points")?.answer ?? null;
}

/** Whether the answers say the coat has points: sepia, mink or colourpoint. */
export function hasPoints(answers: readonly Answer[]): boolean {
  return ["sepia", "mink", "point", "minkOrSepia"].includes(
    pointsOf(answers) ?? "",
  );
}

/** The genotypes a state shows, as a key; none for a hidden unit. */
function writtenKey(report: UnitReport): string {
  return report.state.kind === "hidden"
    ? ""
    : JSON.stringify(report.state.written);
}

/**
 * Whether a unit's state changed as the status region tells it: its kind
 * of state or the genotypes it shows; a unit not asked yet before and
 * after has not (screen spec, section 4, "The announcements").
 */
function changedUnit(was: UnitReport, now: UnitReport): boolean {
  if (was.state.kind === "notYetAsked" && now.state.kind === "notYetAsked") {
    return false;
  }
  if (was.state.kind !== now.state.kind) return true;
  // The genotypes shown, compared as the core gives them, not written out.
  return writtenKey(was) !== writtenKey(now);
}

/** The heading of an explanation, "If it is albino, because of c/c at C". */
export function explanationHeading(
  coat: Explanation["coat"],
  words: InferWords,
): Message {
  return words.say(
    coat === "white"
      ? "infer.explanation.white"
      : coat === "albino"
        ? "infer.explanation.albino"
        : "infer.explanation.coloured",
  );
}

/**
 * What the status region says after an answer (screen spec, section 4,
 * "The announcements"): the units whose kind of state or genotypes
 * changed, each with its short word and its genotypes, none for a hidden
 * unit or one not asked yet; with more than one explanation, the changes
 * of each under its heading, and an explanation that appears by its
 * heading alone; on the last screen, that no question is left. Null when
 * nothing changed.
 */
export function changeAnnouncement(
  before: Inference,
  after: Inference,
  words: InferWords,
): string | null {
  const several = after.explanations.length > 1;
  const lists = after.explanations.flatMap((explanation) => {
    const old = before.explanations.find((e) => e.coat === explanation.coat);
    // An explanation that was not there is named by its heading alone.
    if (old === undefined) return [explanationHeading(explanation.coat, words)];
    const changed = explanation.units.filter((report, i) => {
      const was = old.units[i];
      return was === undefined || changedUnit(was, report);
    });
    if (changed.length === 0) return [];
    const list = joinMessages(
      changed.map((report) => unitAnnouncement(report, words)),
      "; ",
    );
    return [
      several
        ? words.say("infer.announce.inExplanation", {
            explanation: explanationHeading(explanation.coat, words),
            list,
          })
        : list,
    ];
  });
  const parts: string[] = [];
  if (lists.length > 0) {
    parts.push(
      words.say("infer.announce.changed", { list: joinMessages(lists, "; ") })
        .text,
    );
  }
  if (after.next === null && before.next !== null) {
    parts.push(words.say("infer.announce.last").text);
  }
  return parts.length === 0 ? null : parts.join(" ");
}

/** "B (brown), one allele known: B/–"; a hidden unit, or one not asked yet, without genotypes. */
function unitAnnouncement(report: UnitReport, words: InferWords): Message {
  const unit = unitName(report.unit, words);
  const state = stateWord(report, words);
  const genotype =
    report.state.kind === "notYetAsked"
      ? null
      : reportWritten(report, words.language);
  return genotype === null
    ? words.say("infer.announce.unitHidden", { unit, state })
    : words.say("infer.announce.unit", { unit, state, genotype });
}

/**
 * The short name of a question at the head of a button of "Your answers",
 * its first letter a capital, "The sex: Female", "El sexo: Hembra". The
 * short names are plain words, with no tag, so the text is the message.
 */
export function answeredQuestion(q: QuestionId, words: InferWords): Message {
  const { text } = words.say(shortKey(q));
  return plainMessage(
    text.charAt(0).toLocaleUpperCase(words.language) + text.slice(1),
  );
}
