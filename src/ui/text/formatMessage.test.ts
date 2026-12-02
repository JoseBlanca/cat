/**
 * The formatter's reading of the marks of a message (i18n.md, "The
 * formatter"): a `>` that closes no tag is text, as in the HGVS notation's
 * "G>A" of the gene pages' texts (`docs/specs/data/gene-pages.md`,
 * section 4); a `<` that opens no known tag stays a defect.
 */
import { describe, expect, test } from "vitest";
import { formatMessage } from "./formatMessage.tsx";

describe("the marks of a message", () => {
  test('a ">" that closes no tag is text', () => {
    const message = formatMessage(
      { es: "«G>A» es una base cambiada", en: '"G>A" is one base replaced' },
      "en",
    );
    expect(message.text).toBe('"G>A" is one base replaced');
  });

  test('a "<" that opens no tag the formatter reads is a defect', () => {
    expect(() => formatMessage({ es: "a < b", en: "a < b" }, "en")).toThrow(
      /cat_coat defect/,
    );
  });
});

describe("a term and the punctuation after it", () => {
  const terms = {
    term: (id: string) => ({ node: `[${id}]`, text: id }),
  };

  test("a word joiner keeps the punctuation on the term's line, and the text is unchanged", () => {
    const message = formatMessage(
      {
        es: "un {term:frameshift}: desde ahí",
        en: "a {term:frameshift}: from there",
      },
      "es",
      {},
      terms,
    );
    expect(message.node).toEqual(["un ", expect.anything(), "⁠: desde ahí"]);
    expect(message.text).toBe("un frameshift: desde ahí");
  });

  test("a word after a term is left as it is", () => {
    const message = formatMessage(
      {
        es: "la {term:intron} que sigue",
        en: "the {term:intron} that follows",
      },
      "en",
      {},
      terms,
    );
    expect(message.node).toEqual(["the ", expect.anything(), " that follows"]);
  });
});
