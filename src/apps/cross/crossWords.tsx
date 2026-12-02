/**
 * The words of the cross simulator made from what the core gives
 * (`docs/specs/apps/cross/screen.md`, section 4): a class's labels in the
 * notation of genetics, an exact proportion as its fraction and
 * percentage, a linked one as a whole percentage marked "approx.", the
 * counts and the χ² test written as the page's language writes numbers,
 * and the line of each locus out of focus. Every rule of genetics is the
 * core's; this file only writes.
 */
import cross from "../../data/i18n/cross.json";
import crossGlossary from "../../data/i18n/glossary/cross.json";
import type { Label, Offspring, Summary } from "../../core/cross.ts";
import { type Fraction, toNumber, wholePercent } from "../../core/fraction.ts";
import type { Language } from "../../ui/language.ts";
import { alleleMessage, genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import { glossaryTerms, type Term } from "../../ui/text/glossary.tsx";
import {
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";

/** A key of `cross.json`. */
export type CrossKey = keyof typeof cross;

/** The words of the page in one language. */
export interface CrossWords {
  readonly language: Language;
  /** The message of a key, its placeholders filled, its terms from the glossary. */
  readonly say: (key: CrossKey, values?: MessageValues) => Message;
}

/**
 * The terms of the glossary only the cross uses, meiosis to p, loaded
 * with this page and not with the builder's (`docs/plans/cross-simulator.md`,
 * phase 3).
 */
export const CROSS_TERMS: Readonly<Record<string, Term>> = crossGlossary;

/** The words of the cross simulator in `language`. */
export function crossWords(language: Language): CrossWords {
  const terms = glossaryTerms(language, CROSS_TERMS);
  return {
    language,
    say: (key, values) => formatMessage(cross[key], language, values, terms),
  };
}

/** The locale of the numbers of each language. */
const LOCALES: Readonly<Record<Language, string>> = {
  es: "es-ES",
  en: "en-GB",
};

/**
 * The formatters of numbers, made once per language and kind: making one
 * is slow, and a table of 256 rows writes about a thousand numbers.
 */
const formatters = new Map<string, Intl.NumberFormat>();

function formatter(
  language: Language,
  kind: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  const key = `${language}:${kind}`;
  let found = formatters.get(key);
  if (found === undefined) {
    found = new Intl.NumberFormat(LOCALES[language], options);
    formatters.set(key, found);
  }
  return found;
}

/** A whole number as the language writes it: "1000" and "10.000", "1,000" and "10,000". */
export function wholeNumber(n: number, language: Language): string {
  return formatter(language, "whole", { maximumFractionDigits: 0 }).format(n);
}

/** A number to `digits` decimals, exactly that many: "56,3", "56.3". */
export function decimal(n: number, digits: number, language: Language): string {
  return formatter(language, `decimal${String(digits)}`, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** A fraction as a student writes it: "3/16". */
export function fractionText(f: Fraction): string {
  return `${String(f.num)}/${String(f.den)}`;
}

/**
 * A percentage of an exact fraction, to two decimals at most: "18,75 %",
 * "18.75%" (`i18n.md`, "Numbers").
 */
export function exactPercent(f: Fraction, language: Language): string {
  return formatter(language, "percent2", {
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
  return formatter(language, "percent0", {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(wholePercent(f) / 100);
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
): Message {
  return linked
    ? words.say("cross.approx", {
        percent: roughPercent(probability, words.language),
      })
    : words.say("cross.exact", {
        fraction: fractionText(probability),
        percent: exactPercent(probability, words.language),
      });
}

/** One label in the notation: "B/b", "B/–", "S/w⁺ or S/w<sup>g</sup>", "O/Y", "female". */
export function labelWords(label: Label, words: CrossWords): Message {
  switch (label.kind) {
    case "sex":
      return words.say(
        label.sex === "female" ? "cross.class.female" : "cross.class.male",
      );
    case "x":
      return label.alleles.length === 2
        ? genotypeMessage("O", label.alleles)
        : genotypeMessage("O", label.alleles, true);
    case "pair":
      return genotypeMessage(label.locus, label.alleles);
    case "dash": {
      const allele = alleleMessage(label.locus, label.allele);
      return joinMessages([allele, plainMessage("–")], "/");
    }
    case "either":
      return label.pairs
        .map((pair) => genotypeMessage(label.locus, pair))
        .reduce((a, b) => words.say("cross.class.either", { a, b }));
  }
}

/** A class as its labels, separated by spaces; "All kittens" with none. */
export function classWords(
  labels: readonly Label[],
  words: CrossWords,
): Message {
  return labels.length === 0
    ? words.say("cross.class.all")
    : joinMessages(
        labels.map((label) => labelWords(label, words)),
        " ",
      );
}

/** The name of an item of the focus: "Sex", or the editor's name of a locus, "B (brown)". */
export function itemName(
  item: Offspring["focus"][number],
  words: CrossWords,
): Message {
  return item === "sex"
    ? words.say("cross.focus.sex")
    : formatMessage(locusLabelEntry(item), words.language);
}

/**
 * The line of an item out of focus: "C (colour): every kitten C/C",
 * "KIT (white): 1/2 S/w⁺, 1/2 w⁺/w⁺", "Sex: 1/2 female, 1/2 male".
 */
export function summaryWords(summary: Summary, words: CrossWords): Message {
  if (summary.item === "sex") return words.say("cross.others.sex");
  const locus = itemName(summary.item, words);
  const [only] = summary.parts;
  if (summary.parts.length === 1 && only !== undefined) {
    return words.say("cross.others.same", {
      locus,
      genotype: labelWords(only.label, words),
    });
  }
  return words.say("cross.others.parts", {
    locus,
    parts: joinMessages(
      summary.parts.map((part) =>
        joinMessages(
          [
            plainMessage(fractionText(part.probability)),
            labelWords(part.label, words),
          ],
          " ",
        ),
      ),
      ", ",
    ),
  });
}

/** The p-value to three decimals, or "< 0.001". */
export function pValueWords(p: number, words: CrossWords): Message {
  // "<" is the sign of mathematics, the same in both languages; the
  // formatter reads it as the start of a tag, so it is not in the texts.
  return p < 0.001
    ? plainMessage(`< ${decimal(0.001, 3, words.language)}`)
    : plainMessage(decimal(p, 3, words.language));
}
