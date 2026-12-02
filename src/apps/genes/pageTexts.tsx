/**
 * The texts of a gene page, in its language (`docs/specs/data/gene-pages.md`,
 * section 1): a key is looked up in the locus's own file,
 * `src/data/i18n/genePages/<LOCUS>.json`, then in the common files of
 * the gene pages, `genePages.json` and `genes.json`; every allele of the
 * site, and the alleles of the page that the builder does not offer, are
 * values of its placeholders, drawn in their notation, so that a text may
 * name an allele of any locus, `{cs}`; and its technical words are the
 * glossary's buttons.
 */
import type { ReactElement } from "react";
import genePages from "../../data/i18n/genePages.json";
import genes from "../../data/i18n/genes.json";
import { ALLELES, type AlleleOf, LOCI, type LocusId } from "../../core/loci.ts";
import type { AlleleSymbol as SymbolData } from "../../core/lociData.ts";
import type { Language } from "../../ui/language.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
  type MessageValues,
} from "../../ui/text/formatMessage.tsx";
import { glossaryTerms } from "../../ui/text/glossary.tsx";
import { entryOf } from "../../ui/text/texts.ts";
import type { ExtraAlleleRow, Mark, Statement } from "./data.ts";

/** An entry of a file of texts, with the sources of what it states. */
export interface TextEntry extends Entry {
  /** The ids of `sources.json` and the sections of the research. */
  readonly sources?: readonly string[];
}

/** A file of texts: the entries by key. */
export type Texts = Readonly<Record<string, TextEntry>>;

/** The texts every gene page reads, `genes.json` and `genePages.json`. */
export const COMMON_TEXTS: Texts = { ...genes, ...genePages };

/** The texts of a page, in its language. */
export interface PageTexts {
  /** The page's language. */
  readonly language: Language;
  /**
   * The message of `key`, from the locus's texts or the common ones, with
   * every allele as a value and `values` besides; a defect when no file
   * has the key.
   */
  readonly say: (key: string, values?: MessageValues) => Message;
  /** Whether a key has a text, for the entries some alleles lack (`.dna`). */
  readonly has: (key: string) => boolean;
  /** A number as the page's language writes it, "43.917.548" / "43,917,548". */
  readonly number: (value: number) => string;
  /**
   * The key of the page's first statement with a mark, whose marks are
   * followed by the link "what the marks mean" (`page.md`, section 12);
   * null on a page that has none.
   */
  readonly firstMarked: string | null;
}

/** An allele of `loci.json`'s form drawn in its notation: c<sup>m</sup>. */
function SymbolText({ symbol }: { readonly symbol: SymbolData }): ReactElement {
  return (
    <span>
      {symbol.base}
      {symbol.sup !== null && <sup>{symbol.sup}</sup>}
    </span>
  );
}

/** An allele the builder does not offer, as a message: its symbol. */
export function symbolMessage(symbol: SymbolData): Message {
  return {
    node: <SymbolText symbol={symbol} />,
    text: symbol.base + (symbol.sup ?? ""),
  };
}

/** Every allele of the site, by its id, as a value of a placeholder. */
function siteAlleles(): MessageValues {
  return Object.fromEntries(
    LOCI.flatMap((locus) => {
      const alleles: readonly AlleleOf[LocusId][] = ALLELES[locus];
      return alleles.map((allele) => [allele, alleleMessage(locus, allele)]);
    }),
  );
}

/**
 * The texts of a page in `language`: the locus's file `locusTexts`, then
 * the common ones; the alleles of `extras`, which the builder does not
 * offer, as values beside the site's.
 */
export function pageTexts(
  language: Language,
  locusTexts: Texts,
  extras: readonly ExtraAlleleRow[],
  firstMarked: string | null = null,
): PageTexts {
  const terms = glossaryTerms(language);
  const alleles: MessageValues = {
    ...siteAlleles(),
    ...Object.fromEntries(
      extras.map((row) => [row.key, symbolMessage(row.symbol)]),
    ),
  };
  const numbers = new Intl.NumberFormat(language);
  const has = (key: string): boolean =>
    Object.hasOwn(locusTexts, key) || Object.hasOwn(COMMON_TEXTS, key);
  return {
    language,
    say: (key, values = {}) =>
      formatMessage(
        Object.hasOwn(locusTexts, key)
          ? entryOf(locusTexts, key)
          : entryOf(COMMON_TEXTS, key),
        language,
        { ...alleles, ...values },
        terms,
      ),
    has,
    number: (value) => numbers.format(value),
    firstMarked,
  };
}

/**
 * The marks of a statement in words, in brackets, "[by analogy, from the
 * paper's abstract]"; nothing for a statement with no mark, a fact read
 * in a database (`gene-pages.md`, section 3).
 */
export function marksText(
  texts: PageTexts,
  marks: readonly Mark[],
  abstractOnly = false,
): Message | null {
  const words = [
    ...marks.map((mark) => texts.say(`genePages.mark.${mark}`).text),
    ...(abstractOnly ? [texts.say("genePages.mark.abstractOnly").text] : []),
  ];
  if (words.length === 0) return null;
  const text = `[${words.join(", ")}]`;
  return { node: text, text };
}

/** The marks of a statement, as `marksText` writes them. */
export function statementMarks(
  texts: PageTexts,
  statement: Statement,
): Message | null {
  return marksText(texts, statement.marks, statement.abstractOnly === true);
}
