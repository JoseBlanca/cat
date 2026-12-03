import { describe, expect, test } from "vitest";
import {
  ANSWERS,
  FINDER_MARKS,
  OVERLAP_REASONS,
  QUESTIONS,
  UNIT_NOTES,
} from "../../core/inference.ts";
import {
  answerKey,
  CAUSE_KEYS,
  hasKey,
  headingKey,
  inferWords,
  markKey,
  noteKey,
  reasonKey,
  shortKey,
  STATE_KEYS,
} from "./inferWords.tsx";

// The screen spec, section 6: every kind the core gives has its words.
describe("the finder's words for every kind of the core", () => {
  test("every question has its heading and its short name", () => {
    for (const q of QUESTIONS) {
      expect(hasKey(headingKey(q)), q).toBe(true);
      expect(hasKey(shortKey(q)), q).toBe(true);
    }
  });

  test("every answer of every question has its words", () => {
    for (const q of QUESTIONS) {
      for (const answer of ANSWERS[q]) {
        expect(hasKey(answerKey(q, answer)), `${q}.${answer}`).toBe(true);
      }
    }
  });

  test("every kind of state has its short word and its sentence", () => {
    for (const [kind, key] of Object.entries(STATE_KEYS)) {
      expect(hasKey(key), kind).toBe(true);
      expect(hasKey(`${key}.text`), kind).toBe(true);
    }
    expect(Object.keys(STATE_KEYS).toSorted()).toEqual(
      [
        "couldNotTell",
        "hidden",
        "known",
        "notYetAsked",
        "oneAllele",
        "overlap",
      ].toSorted(),
    );
  });

  test("every cause of a hiding has its words in a row and on the last screen", () => {
    for (const [cause, keys] of Object.entries(CAUSE_KEYS)) {
      expect(hasKey(keys.row), cause).toBe(true);
      expect(hasKey(keys.last), cause).toBe(true);
    }
    expect(Object.keys(CAUSE_KEYS)).toHaveLength(9);
  });

  test("every reason, mark and note has its sentence", () => {
    for (const reason of OVERLAP_REASONS) {
      expect(hasKey(reasonKey(reason)), reason).toBe(true);
    }
    for (const mark of FINDER_MARKS) {
      expect(hasKey(markKey(mark)), mark).toBe(true);
    }
    for (const note of UNIT_NOTES) {
      expect(hasKey(noteKey(note)), note).toBe(true);
    }
  });

  test("the four marks of an assumption take the cross's words, the others the finder's", () => {
    expect(markKey("pairAssumed")).toBe("pheno.mark.pairAssumed");
    expect(markKey("breedersModel")).toBe("infer.mark.breedersModel");
    expect(markKey("inferred")).toBe("infer.mark.inferred");
  });

  test("the mark that one copy of S and two overlap says nothing of a drawing, which no row shows", () => {
    expect(markKey("whiteOverlaps")).toBe("infer.mark.whiteOverlaps");
    for (const language of ["en", "es"] as const) {
      const text = inferWords(language).say(markKey("whiteOverlaps")).text;
      expect(text).toMatch(/S\/S/);
      expect(text).not.toMatch(/drawing|dibujo/);
    }
  });

  test("a message with a term is written in both languages", () => {
    expect(
      inferWords("en").say("infer.state.hidden.text", { causes: "x" }).text,
    ).toBe("Hidden by another gene (epistasis): x.");
    expect(
      inferWords("es").say("infer.state.hidden.text", { causes: "x" }).text,
    ).toBe("Lo oculta otro gen (epistasia): x.");
  });
});
