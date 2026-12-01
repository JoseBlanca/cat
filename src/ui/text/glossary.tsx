/**
 * The glossary of the technical words of the texts
 * (`docs/specs/data/glossary.md`), and the text unit that glosses each
 * term where it first appears: "a stop codon (three bases that tell the
 * cell to end the protein there; stop codon, on Wikipedia, opens in a new
 * tab)", and the word alone after. The link opens the article in a new
 * tab, so that the cat on the page is kept, and its text says so.
 *
 * Only the screens that show a glossed text import this file, so that the
 * glossary is not in the script of a page that shows none.
 */
import type { ReactNode } from "react";
import glossary from "../../data/i18n/glossary.json";
import ui from "../../data/i18n/ui.json";
import type { Language } from "../language.ts";
import { formatMessage, type Message, type Terms } from "./formatMessage.tsx";

/** The words of a term in each language. */
interface Words {
  readonly es: string;
  readonly en: string;
}

/** A term of the glossary, as `glossary.md`, section 2, describes it. */
export interface Term {
  /** The word. */
  readonly word: Words;
  /** The plural, when a text uses it. */
  readonly plural?: Words;
  /** The language of a word kept in English on a Spanish page. */
  readonly lang?: { readonly es?: string };
  /** The short gloss, a definition of the kind a textbook gives. */
  readonly gloss: Words;
  /** The title of the Wikipedia article in each language. */
  readonly wikipedia: Words;
  /** The date on which both titles were found to exist. */
  readonly checked: string;
}

/** The terms of the glossary, by id. */
export const GLOSSARY: Readonly<Record<string, Term>> = glossary;

/** The term `id`; a defect when the glossary lacks it. */
function termOf(id: string): Term {
  const found = Object.hasOwn(GLOSSARY, id) ? GLOSSARY[id] : undefined;
  if (found === undefined) {
    throw new Error(`cat_coat defect: the glossary has no term ${id}.`);
  }
  return found;
}

/**
 * The address of a Wikipedia article: `https://<lang>.wikipedia.org/wiki/`
 * and the title with its spaces as underscores, percent-encoded.
 */
export function wikipediaUrl(title: string, language: Language): string {
  return `https://${language}.wikipedia.org/wiki/${encodeURIComponent(
    title.replaceAll(" ", "_"),
  )}`;
}

/** A term's word, or its plural, drawn with `lang="en"` where it is kept in English. */
function wordOf(term: Term, plural: boolean, language: Language): Message {
  const words = plural ? term.plural : term.word;
  if (words === undefined) {
    throw new Error(
      `cat_coat defect: the term "${term.word.en}" has no plural.`,
    );
  }
  const text = words[language];
  const lang = language === "es" ? term.lang?.es : undefined;
  const node: ReactNode =
    lang === undefined ? text : <span lang={lang}>{text}</span>;
  return { node, text };
}

/**
 * The terms of a new text unit, in `language`: each term glossed and
 * linked the first time the unit asks for it, and its word alone after.
 * A unit is made for each drawing of the text it glosses, so that the
 * first use is always the first in the text.
 */
export function textUnit(language: Language): Terms {
  const glossed = new Set<string>();
  return {
    term(id, plural) {
      const term = termOf(id);
      const word = wordOf(term, plural, language);
      if (glossed.has(id)) {
        return word;
      }
      glossed.add(id);
      const link = formatMessage(ui["glossary.link"], language, {
        word: wordOf(term, false, language),
      });
      const gloss = term.gloss[language];
      return {
        node: (
          <>
            {word.node}
            {" ("}
            {gloss}
            {"; "}
            <a
              href={wikipediaUrl(term.wikipedia[language], language)}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.node}
            </a>
            {")"}
          </>
        ),
        text: `${word.text} (${gloss}; ${link.text})`,
      };
    },
  };
}
