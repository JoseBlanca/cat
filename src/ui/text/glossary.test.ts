/**
 * The term placeholders of the formatter (`docs/specs/data/glossary.md`,
 * section 1): the first use of a term in a text unit gets its gloss and a
 * link to Wikipedia that opens in a new tab and says so; a later use is
 * the word alone; a new unit glosses again; a word kept in English on a
 * Spanish page is drawn with its language. The nodes are drawn to markup
 * in node, as the page would draw them.
 */
import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { formatMessage } from "./formatMessage.tsx";
import { textUnit } from "./glossary.tsx";

/** The markup of some nodes. */
function markup(node: ReactNode): string {
  return renderToStaticMarkup(createElement(Fragment, null, node));
}

const STOP = {
  es: "Un {term:stopCodon} corta la proteína; otro {term:stopCodon} también.",
  en: "A {term:stopCodon} ends the protein; another {term:stopCodon} too.",
};

describe("terms in a message", () => {
  test("the first use of a term gets its gloss and a link that opens a new tab; the second is the word alone", () => {
    const message = formatMessage(STOP, "en", {}, textUnit("en"));
    expect(message.text).toBe(
      "A stop codon (three bases that tell the cell to end the protein there; stop codon, on Wikipedia, opens in a new tab) ends the protein; another stop codon too.",
    );
    expect(markup(message.node)).toBe(
      'A stop codon (three bases that tell the cell to end the protein there; <a href="https://en.wikipedia.org/wiki/Stop_codon" target="_blank" rel="noopener noreferrer">stop codon, on Wikipedia, opens in a new tab</a>) ends the protein; another stop codon too.',
    );
  });

  test("in Spanish, the link goes to the Spanish article and says so in Spanish", () => {
    const message = formatMessage(STOP, "es", {}, textUnit("es"));
    expect(markup(message.node)).toContain(
      '<a href="https://es.wikipedia.org/wiki/Cod%C3%B3n_de_terminaci%C3%B3n" target="_blank" rel="noopener noreferrer">codón de parada, en Wikipedia, se abre en una pestaña nueva</a>',
    );
  });

  test("one unit glosses a term once across its messages; a new unit glosses it again", () => {
    const unit = textUnit("en");
    const first = formatMessage(
      { es: "{term:base}", en: "{term:base}" },
      "en",
      {},
      unit,
    );
    const second = formatMessage(
      { es: "{term:base:plural}", en: "{term:base:plural}" },
      "en",
      {},
      unit,
    );
    expect(first.text).toContain("(one letter of DNA");
    expect(second.text).toBe("bases");
    const again = formatMessage(
      { es: "{term:base:plural}", en: "{term:base:plural}" },
      "en",
      {},
      textUnit("en"),
    );
    expect(again.text).toBe(
      "bases (one letter of DNA: A, C, G or T; base, on Wikipedia, opens in a new tab)",
    );
  });

  test("a word kept in English on a Spanish page is drawn with lang=en, in the text and in the link", () => {
    const message = formatMessage(
      { es: "da el {term:mink}", en: "gives {term:mink}" },
      "es",
      {},
      textUnit("es"),
    );
    const html = markup(message.node);
    expect(html).toContain('da el <span lang="en">mink</span> (');
    expect(html).toContain('<span lang="en">mink</span>, en Wikipedia');
    const english = formatMessage(
      { es: "{term:mink}", en: "{term:mink}" },
      "en",
      {},
      textUnit("en"),
    );
    expect(markup(english.node)).not.toContain("lang=");
  });

  test("a term with no text unit, an unknown term and a missing plural are defects", () => {
    expect(() => formatMessage(STOP, "en")).toThrow(/no text unit/);
    expect(() =>
      formatMessage(
        { es: "{term:nope}", en: "{term:nope}" },
        "en",
        {},
        textUnit("en"),
      ),
    ).toThrow(/no term nope/);
    expect(() =>
      formatMessage(
        { es: "{term:enzyme:plural}", en: "{term:enzyme:plural}" },
        "en",
        {},
        textUnit("en"),
      ),
    ).toThrow(/no plural/);
  });
});
