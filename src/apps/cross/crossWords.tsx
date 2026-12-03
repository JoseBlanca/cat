/**
 * The words of the cross simulator made from what the core gives
 * (`docs/specs/apps/cross/screen.md`, section 4): a class by phenotype as
 * its description, "black mackerel tabby, with some white", a class by
 * genotype as its genotypes in the notation of genetics, the notes of
 * its marks, the sentence of the fixed loci, an exact proportion as its
 * fraction and percentage, a linked one as a whole percentage marked
 * "approx.", and the numbers as the page's language writes them. Every
 * rule of genetics is the core's; this file only writes.
 */
import cross from "../../data/i18n/cross.json";
import crossGlossary from "../../data/i18n/glossary/cross.json";
import type {
  HiddenMark,
  Label,
  Mark,
  Offspring,
  OffspringClass,
} from "../../core/cross.ts";
import {
  type Fraction,
  overCommonDenominator,
  toNumber,
  wholePercent,
} from "../../core/fraction.ts";
import type { LocusId } from "../../core/loci.ts";
import type { PhenotypeClass } from "../../core/phenotypeClass.ts";
import type { HidingMark } from "../../core/reactionNorm.ts";
import type { Language } from "../../ui/language.ts";
import { genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import { glossaryTerms, type Term } from "../../ui/text/glossary.tsx";
import {
  type Entry,
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
} from "../../ui/text/formatMessage.tsx";

/** A key of `cross.json`. */
export type CrossKey = keyof typeof cross;

/** The words of the page in one language. */
export interface CrossWords {
  readonly language: Language;
  /** The message of a key, its placeholders filled, its terms from the glossary. */
  readonly say: (key: CrossKey, values?: MessageValues) => Message;
  /**
   * The same message as plain text for a file: a superscript in the
   * caret form, "Ti^A", a term as its word (screen spec, section 5).
   */
  readonly file: (key: CrossKey, values?: MessageValues) => string;
}

/**
 * The terms of the glossary only the cross uses, meiosis to genotype,
 * loaded with this page and not with the builder's
 * (`docs/plans/cross-simulator.md`, phase 3).
 */
export const CROSS_TERMS: Readonly<Record<string, Term>> = crossGlossary;

/** A message with each `<sup>…</sup>` written in the caret form, "^…". */
function withCarets(entry: Entry): Entry {
  const caret = (text: string): string =>
    text.replace(/<sup>([^<]*)<\/sup>/g, "^$1");
  return { es: caret(entry.es), en: caret(entry.en) };
}

/** The words of the cross simulator in `language`. */
export function crossWords(language: Language): CrossWords {
  const terms = glossaryTerms(language, CROSS_TERMS);
  return {
    language,
    say: (key, values) => formatMessage(cross[key], language, values, terms),
    file: (key, values) =>
      formatMessage(withCarets(cross[key]), language, values, terms).text,
  };
}

/** The messages that have a form for one and a form for more. */
type CountedKey = "cross.announce.sample" | "cross.sample.size.kept";

/**
 * The message `key` for `count`, its form chosen by the plural rules of
 * the language, `.one` or `.other`: "1 cría", "2 crías" (i18n.md,
 * "Plurals").
 */
export function sayCount(
  words: CrossWords,
  key: CountedKey,
  count: number,
  values: MessageValues,
): Message {
  const form =
    new Intl.PluralRules(LOCALES[words.language]).select(count) === "one"
      ? "one"
      : "other";
  return words.say(`${key}.${form}`, values);
}

/** The locale of the numbers of each language. */
const LOCALES: Readonly<Record<Language, string>> = {
  es: "es-ES",
  en: "en-GB",
};

/** The locale of the lists of each language, "B y D", "B and D". */
const LIST_LOCALES: Readonly<Record<Language, string>> = {
  es: "es",
  en: "en-GB",
};

/** The formatters of numbers, made once per language and options: making one is slow. */
const formatters = new Map<string, Intl.NumberFormat>();

/**
 * The formatter of numbers with `options` in `language`, kept by both, so
 * that two calls with different options never share one.
 */
export function formatter(
  language: Language,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${language}:${JSON.stringify(options)}`;
  let found = formatters.get(key);
  if (found === undefined) {
    found = new Intl.NumberFormat(LOCALES[language], options);
    formatters.set(key, found);
  }
  return found;
}

/** A whole number as the language writes it: "1000" and "10.000", "1,000" and "10,000". */
export function wholeNumber(n: number, language: Language): string {
  return formatter(language, { maximumFractionDigits: 0 }).format(n);
}

/** A number to `digits` decimals, exactly that many: "56,3", "56.3". */
export function decimal(n: number, digits: number, language: Language): string {
  return formatter(language, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** A fraction as a student writes it: "3/16". */
export function fractionText(f: WrittenFraction): string {
  return `${String(f.num)}/${String(f.den)}`;
}

/**
 * A percentage of an exact fraction, to two decimals at most: "18,75 %",
 * "18.75%" (`i18n.md`, "Numbers").
 */
export function exactPercent(f: Fraction, language: Language): string {
  return formatter(language, {
    style: "percent",
    maximumFractionDigits: 2,
  }).format(toNumber(f));
}

/**
 * The whole percentage of a linked proportion, rounded by the core's
 * `wholePercent`, half away from zero in integer arithmetic: 73/200 is
 * "37 %", 29/200 "15 %".
 */
export function roughPercent(f: Fraction, language: Language): string {
  return formatter(language, {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(wholePercent(f) / 100);
}

/** A fraction as a table writes it, over the table's common denominator: 12/16. */
export interface WrittenFraction {
  readonly num: number;
  readonly den: number;
}

/**
 * The exact proportions of the classes of `o`, in their order, over one
 * common denominator, so that 12:3:1 reads 12/16, 3/16, 1/16 (decided by
 * the owner on 3 December 2026; screen spec, section 1).
 */
export function tableProportions(o: Offspring): readonly WrittenFraction[] {
  return written(o.classes.map((c) => c.probability));
}

/**
 * The probabilities of the classes of `o` under independent assortment of
 * KIT and L, over their own common denominator; each class's own
 * probability where it has none.
 */
export function independentProportions(
  o: Offspring,
): readonly WrittenFraction[] {
  return written(o.classes.map((c) => c.independent ?? c.probability));
}

/** `fs` over their least common denominator, one fraction each. */
function written(fs: readonly Fraction[]): readonly WrittenFraction[] {
  const { numerators, denominator } = overCommonDenominator(fs);
  return numerators.map((num) => ({ num, den: denominator }));
}

/**
 * The expected proportion of a class: "3/16 (18.75%)", or, where linkage
 * matters, "≈ 37% (approx.)", since it rests on an estimated r (decided
 * by the owner on 2 December 2026).
 */
export function proportionWords(
  probability: Fraction,
  linked: boolean,
  words: CrossWords,
  written: WrittenFraction = probability,
): Message {
  return linked
    ? words.say("cross.approx", {
        percent: roughPercent(probability, words.language),
      })
    : words.say("cross.exact", {
        fraction: fractionText(written),
        percent: exactPercent(probability, words.language),
      });
}

/** One label of a class by genotype, in the notation: "B/b", "O/Y". */
export function labelWords(label: Label): Message {
  switch (label.kind) {
    case "x":
      return label.alleles.length === 2
        ? genotypeMessage("O", label.alleles)
        : genotypeMessage("O", label.alleles, true);
    case "pair":
      return genotypeMessage(label.locus, label.alleles);
  }
}

/** The keys of the colours: by eumelanin, dense then dilute. */
const EUMELANIN_KEYS = {
  black: ["cross.pheno.colour.black", "cross.pheno.colour.blue"],
  chocolate: ["cross.pheno.colour.chocolate", "cross.pheno.colour.lilac"],
  cinnamon: ["cross.pheno.colour.cinnamon", "cross.pheno.colour.fawn"],
} as const satisfies Record<string, readonly [CrossKey, CrossKey]>;

/** The keys of the patterns. */
const PATTERN_KEYS = {
  mackerel: "cross.pheno.pattern.mackerel",
  blotched: "cross.pheno.pattern.blotched",
  spotted: "cross.pheno.pattern.spotted",
  ticked: "cross.pheno.pattern.ticked",
  tickedResidual: "cross.pheno.pattern.tickedResidual",
} as const satisfies Record<string, CrossKey>;

/** The keys of a restriction other than full colour. */
const TYR_KEYS = {
  sepia: "cross.pheno.tyr.sepia",
  mink: "cross.pheno.tyr.mink",
  point: "cross.pheno.tyr.point",
} as const satisfies Record<string, CrossKey>;

/** The keys of silver other than none; silver or smoke on a coat orange all over (decision 6). */
const SILVER_KEYS = {
  silver: "cross.pheno.silver",
  smoke: "cross.pheno.smoke",
  silverOrSmoke: "cross.pheno.silverOrSmoke",
} as const satisfies Record<string, CrossKey>;

/** The keys of white spotting other than none. */
const WHITE_KEYS = {
  spottingLow: "cross.pheno.white.spottingLow",
  spottingHigh: "cross.pheno.white.spottingHigh",
  gloves: "cross.pheno.white.gloves",
} as const satisfies Record<string, CrossKey>;

/**
 * A phenotype class in words: its colour and pattern first, then each
 * other part after a comma, a part at its usual value not written, so a
 * solid, short-haired, full-coloured cat with no white is its colour
 * alone (screen spec, section 4, "The phenotype classes").
 */
export function phenotypeWords(
  c: PhenotypeClass,
  words: CrossWords,
  female = false,
): Message {
  // A row of daughters takes the feminine form of each part that has one:
  // "negra atigrada rayada" (screen spec, section 4).
  const say = (key: CrossKey, values?: MessageValues): Message =>
    words.say(female ? feminine(key) : key, values);
  const hair = c.longHair ? [say("cross.pheno.longHair")] : [];
  if (c.kind !== "coloured") {
    return joinParts(
      [
        say(c.kind === "white" ? "cross.pheno.white" : "cross.pheno.albino"),
        ...hair,
      ],
      words,
    );
  }
  const pheoKey = c.dilute
    ? "cross.pheno.colour.cream"
    : "cross.pheno.colour.red";
  const pheo = say(pheoKey);
  const eu =
    c.eumelanin === null
      ? null
      : say(eumelaninKey(c.eumelanin, c.dilute, c.tyr));
  const pattern = c.pattern === null ? null : say(PATTERN_KEYS[c.pattern]);
  let colour: Message;
  if (c.orange === "tortie") {
    const tortie = say("cross.pheno.tortie", { e: eu ?? pheo, p: pheo });
    colour =
      pattern === null
        ? tortie
        : c.patternIn === "orangePatches"
          ? // After "de color" the colour is a noun, masculine: "de color rojo".
            say("cross.pheno.tortieOrangeOnly", {
              tortie,
              pattern,
              p: words.say(pheoKey),
            })
          : say("cross.pheno.tortiePatterned", { tortie, pattern });
  } else {
    const base = c.orange === "full" || eu === null ? pheo : eu;
    colour =
      pattern === null
        ? base
        : say("cross.pheno.patterned", { colour: base, pattern });
  }
  const silver = c.silver === "none" ? [] : [say(SILVER_KEYS[c.silver])];
  const tyr = c.tyr === "full" ? [] : [say(TYR_KEYS[c.tyr])];
  const white = c.white === "none" ? [] : [say(WHITE_KEYS[c.white])];
  return joinParts([colour, ...silver, ...tyr, ...white, ...hair], words);
}

/**
 * The key of the dark colour: by eumelanin, dense or dilute; a dense
 * black under a restriction of TYR named as the breeds name it, seal under
 * point, sable under sepia, natural under mink (research, executive
 * summary, item 17; table 2.2).
 */
function eumelaninKey(
  eumelanin: keyof typeof EUMELANIN_KEYS,
  dilute: boolean,
  tyr: keyof typeof RESTRICTED_BLACK_KEYS | "full",
): CrossKey {
  if (eumelanin === "black" && !dilute && tyr !== "full") {
    return RESTRICTED_BLACK_KEYS[tyr];
  }
  return EUMELANIN_KEYS[eumelanin][dilute ? 1 : 0];
}

/** The names of a dense black under each restriction of TYR. */
const RESTRICTED_BLACK_KEYS = {
  point: "cross.pheno.colour.seal",
  sepia: "cross.pheno.colour.sable",
  mink: "cross.pheno.colour.natural",
} as const satisfies Record<string, CrossKey>;

/** The feminine form of a key, its `.female` entry, or the key itself when its Spanish has one form. */
function feminine(key: CrossKey): CrossKey {
  const female = `${key}.female`;
  return isCrossKey(female) ? female : key;
}

function isCrossKey(key: string): key is CrossKey {
  return Object.hasOwn(cross, key);
}

/** Parts joined as the language joins them: "a, b". */
function joinParts(parts: readonly Message[], words: CrossWords): Message {
  const [first, ...rest] = parts;
  if (first === undefined) throw new Error("cat_coat defect: no parts");
  return rest.reduce((a, b) => words.say("cross.pheno.join", { a, b }), first);
}

/**
 * A class as the row's header says it: by phenotype its description,
 * with the sex first when O is in the table; by genotype its genotypes,
 * separated by spaces; "All kittens" when no locus is in the table.
 */
export function classWords(
  c: OffspringClass,
  o: Offspring,
  words: CrossWords,
): Message {
  if (o.loci.length === 0) return words.say("cross.class.all");
  if (c.view === "genotype") {
    return joinMessages(c.labels.map(labelWords), " ");
  }
  const description = phenotypeWords(c.phenotype, words, c.sex === "female");
  switch (c.sex) {
    case null:
      return description;
    case "female":
      return words.say("cross.pheno.sex.female", { d: description });
    case "male":
      return words.say("cross.pheno.sex.male", { d: description });
  }
}

/** A note under the table: its id, stable within a table, and its text. */
export interface Note {
  readonly id: string;
  readonly key: CrossKey;
}

/** The note of each mark of an assumption. */
const MARK_KEYS: Readonly<Record<Mark, CrossKey>> = {
  dominanceAssumed: "cross.mark.dominanceAssumed",
  pairAssumed: "cross.mark.pairAssumed",
  dosageUnshown: "cross.mark.dosageUnshown",
  whiteOverlaps: "cross.mark.whiteOverlaps",
};

/**
 * The note of each mark of a hiding, by locus and mark (screen spec,
 * section 4, "The notes of a hiding"), every pair written out, so that a
 * mark added to the core fails the type check here:
 * - a key, the note of that pair;
 * - `merged`, a mark said by another pair's note on purpose: Sp hidden
 *   by Ti<sup>A</sup>/Ti<sup>A</sup> is `classical` and `unverified` at
 *   once, one note;
 * - `never`, a pair `allelesInView` does not give (the property test of
 *   `cross.test.ts`, the marks of a hiding), a defect if it comes.
 */
const HIDDEN_KEYS: Readonly<
  Record<`${HiddenMark["locus"]}:${HidingMark}`, CrossKey | "merged" | "never">
> = {
  "B:inferred": "cross.hidden.B.inferred",
  "B:classical": "never",
  "B:unverified": "never",
  "B:stated": "never",
  "B:assumed": "never",
  "O:inferred": "cross.hidden.O.inferred",
  "O:classical": "never",
  "O:unverified": "never",
  "O:stated": "never",
  "O:assumed": "never",
  "T:inferred": "never",
  "T:classical": "never",
  "T:unverified": "never",
  "T:stated": "cross.hidden.T.stated",
  "T:assumed": "cross.hidden.T.assumed",
  "Sp:inferred": "never",
  "Sp:classical": "cross.hidden.Sp.classical",
  "Sp:unverified": "merged",
  "Sp:stated": "never",
  "Sp:assumed": "cross.hidden.Sp.assumed",
};

/** The notes of a hiding of one locus. */
function hiddenNotes(hidden: HiddenMark): Note[] {
  return hidden.marks.flatMap((mark) => {
    const key = HIDDEN_KEYS[`${hidden.locus}:${mark}`];
    if (key === "never") {
      throw new Error(
        `cat_coat defect: a hiding of ${hidden.locus} marked ${mark}, which no note says`,
      );
    }
    return key === "merged"
      ? []
      : [{ id: `hidden-${hidden.locus}-${mark}`, key }];
  });
}

/** The notes of a class: its marks of an assumption, then of a hiding. */
export function classNotes(c: OffspringClass): readonly Note[] {
  const marks =
    c.view === "genotype"
      ? [...new Set(c.labels.flatMap((label) => label.marks))]
      : c.marks;
  const own = marks.map((mark) => ({
    id: `mark-${mark}`,
    key: MARK_KEYS[mark],
  }));
  return c.view === "genotype"
    ? own
    : [...own, ...c.hidden.flatMap(hiddenNotes)];
}

/** The notes of a table, each once, in the order they first appear; numbered from 1. */
export function tableNotes(o: Offspring): readonly Note[] {
  const notes = new Map<string, Note>();
  for (const c of o.classes) {
    for (const note of classNotes(c)) {
      if (!notes.has(note.id)) notes.set(note.id, note);
    }
  }
  return [...notes.values()];
}

/** The loci in the table, as a list: "B y D", "B and D". */
export function lociList(loci: readonly LocusId[], language: Language): string {
  return new Intl.ListFormat(LIST_LOCALES[language], {
    type: "conjunction",
  }).format(loci);
}

/**
 * The sentences of the fixed loci: why they are not in the table and the
 * genotype every kitten has at each, "Every kitten: C/C, D/D, w⁺/w⁺", then
 * O's, its daughters' genotype and its sons'; null when every locus is
 * in the table (screen spec, section 1, item 6).
 */
export function fixedWords(o: Offspring, words: CrossWords): Message | null {
  const autosomal = o.fixed.flatMap((f) => (f.locus === "O" ? [] : [f]));
  const atO = o.fixed.flatMap((f) => (f.locus === "O" ? [f] : []))[0];
  const parts: Message[] = [];
  // "Both parents are homozygous" holds of the autosomal loci alone: at O
  // the father has one X, so O alone has its own sentence.
  if (autosomal.length > 0) {
    parts.push(
      words.say("cross.fixed"),
      words.say("cross.fixed.list", {
        list: joinMessages(
          autosomal.map((f) => genotypeMessage(f.locus, f.alleles)),
          ", ",
        ),
      }),
    );
  }
  if (atO !== undefined) {
    parts.push(
      words.say("cross.fixed.o", {
        daughters: genotypeMessage("O", [atO.allele, atO.allele]),
        sons: genotypeMessage("O", [atO.allele], true),
      }),
    );
  }
  return parts.length === 0 ? null : joinMessages(parts, " ");
}
