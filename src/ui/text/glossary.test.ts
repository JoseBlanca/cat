/**
 * The term placeholders of the formatter (`docs/specs/data/glossary.md`,
 * section 1): every use of a term is a button named by its word, which
 * opens a popover; the text of the message is the words alone; a word
 * kept in English on a Spanish page is drawn with its language. The
 * popover itself, its link and its focus are tested in the browsers, in
 * e2e/genePanel.spec.ts. The nodes are drawn to markup in node, as the
 * page would draw them.
 */
import { createElement, Fragment, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { formatMessage } from "./formatMessage.tsx";
import { glossaryTerms } from "./glossary.tsx";

/** The markup of some nodes. */
function markup(node: ReactNode): string {
  return renderToStaticMarkup(createElement(Fragment, null, node));
}

/** The words of the buttons in some markup. */
function buttons(html: string): string[] {
  return [...html.matchAll(/<button[^>]*>(.*?)<\/button>/g)].map(
    ([, words]) => words ?? "",
  );
}

const STOP = {
  es: "Un {term:stopCodon} corta la proteína; otro {term:stopCodon} también.",
  en: "A {term:stopCodon} ends the protein; another {term:stopCodon} too.",
};

describe("terms in a message", () => {
  test("every use of a term is a button, closed, and the text is the words alone", () => {
    const message = formatMessage(STOP, "en", {}, glossaryTerms("en"));
    expect(message.text).toBe(
      "A stop codon ends the protein; another stop codon too.",
    );
    const html = markup(message.node);
    expect(buttons(html)).toEqual(["stop codon", "stop codon"]);
    // React Aria marks it expanded or not; it gives no aria-haspopup to a
    // dialog, which screen readers would read as a menu.
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("<a ");
  });

  test("in Spanish, the button has the Spanish word", () => {
    const message = formatMessage(STOP, "es", {}, glossaryTerms("es"));
    expect(buttons(markup(message.node))).toEqual([
      "codón de parada",
      "codón de parada",
    ]);
  });

  test("a plural is the plural word", () => {
    const message = formatMessage(
      { es: "{term:base:plural}", en: "{term:base:plural}" },
      "en",
      {},
      glossaryTerms("en"),
    );
    expect(message.text).toBe("bases");
    expect(buttons(markup(message.node))).toEqual(["bases"]);
  });

  test("a word kept in English on a Spanish page is drawn with lang=en", () => {
    const message = formatMessage(
      { es: "da el {term:mink}", en: "gives {term:mink}" },
      "es",
      {},
      glossaryTerms("es"),
    );
    expect(buttons(markup(message.node))).toEqual([
      '<span lang="en">mink</span>',
    ]);
    const english = formatMessage(
      { es: "{term:mink}", en: "{term:mink}" },
      "en",
      {},
      glossaryTerms("en"),
    );
    expect(markup(english.node)).not.toContain("lang=");
  });

  test("a term with no glossary, an unknown term and a missing plural are defects", () => {
    expect(() => formatMessage(STOP, "en")).toThrow(/no glossary/);
    expect(() =>
      markup(
        formatMessage(
          { es: "{term:nope}", en: "{term:nope}" },
          "en",
          {},
          glossaryTerms("en"),
        ).node,
      ),
    ).toThrow(/no term nope/);
    expect(() =>
      markup(
        formatMessage(
          { es: "{term:enzyme:plural}", en: "{term:enzyme:plural}" },
          "en",
          {},
          glossaryTerms("en"),
        ).node,
      ),
    ).toThrow(/no plural/);
  });
});
