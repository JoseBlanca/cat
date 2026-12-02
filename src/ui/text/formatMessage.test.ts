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
