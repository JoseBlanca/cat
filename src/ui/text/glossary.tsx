/**
 * The glossary of the technical words of the texts
 * (`docs/specs/data/glossary.md`), and the terms the formatter fills
 * with it: each technical word a button that opens a popover with its
 * definition and a link to Wikipedia, which opens in a new tab, so that
 * the cat on the page is kept, and says so to screen readers.
 *
 * Only the screens that show a glossed text import this file, so that the
 * glossary is not in the script of a page that shows none.
 */
import type { ReactNode } from "react";
import glossary from "../../data/i18n/glossary.json";
import ui from "../../data/i18n/ui.json";
import type { Language } from "../language.ts";
import { ExternalLink } from "../widgets/ExternalLink.tsx";
import { TermPopover } from "../widgets/TermPopover.tsx";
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

/**
 * The term `id`, of the page's own terms or of the site's; a defect when
 * neither has it.
 */
function termOf(id: string, own: Readonly<Record<string, Term>>): Term {
  const found = Object.hasOwn(own, id)
    ? own[id]
    : Object.hasOwn(GLOSSARY, id)
      ? GLOSSARY[id]
      : undefined;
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
 * The terms of the glossary in `language`: each use of a term is a button
 * with its word, which opens a popover with the term's word as its
 * heading, its definition and a link to its Wikipedia article, in a new
 * tab. Its text is the word alone. A page with terms of its own, the
 * cross's in `glossary/cross.json`, passes them as `own`, so that they
 * are downloaded with that page alone.
 */
export function glossaryTerms(
  language: Language,
  own: Readonly<Record<string, Term>> = {},
): Terms {
  return {
    term(id, plural) {
      const term = termOf(id, own);
      const label = wordOf(term, plural, language);
      const title = wordOf(term, false, language);
      return {
        node: (
          <TermPopover label={label} title={title}>
            <p>{term.gloss[language]}</p>
            <p>
              <ExternalLink
                href={wikipediaUrl(term.wikipedia[language], language)}
                label={formatMessage(ui["glossary.wikipedia"], language)}
                name={formatMessage(ui["glossary.link"], language, {
                  word: title,
                })}
                newTab={formatMessage(ui["glossary.newTab"], language)}
              />
            </p>
          </TermPopover>
        ),
        text: label.text,
      };
    },
  };
}
