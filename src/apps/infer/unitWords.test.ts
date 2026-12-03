import { describe, expect, test } from "vitest";
import {
  type Answer,
  infer,
  makePiece,
  preparing,
  TABLE_PIECES,
  tablesFrom,
} from "../../core/inference.ts";
import { inferWords } from "./inferWords.tsx";
import {
  answeredQuestion,
  changeAnnouncement,
  marksAndNotes,
  stateSentence,
} from "./unitWords.tsx";

const tables = tablesFrom(TABLE_PIECES.map((piece) => makePiece(piece)));
const en = inferWords("en");
const es = inferWords("es");

function after(answers: readonly Answer[]): ReturnType<typeof infer> {
  return infer(answers, tables);
}

describe("what the status region says after an answer", () => {
  test("“no, it has some colour” says nothing, since every unit is still not asked", () => {
    const before = after([]);
    const now = after([{ question: "white", answer: "notWhite" }]);
    expect(changeAnnouncement(before, now, en)).toBeNull();
  });

  test("an explanation that appears is named by its heading alone", () => {
    const before = after([
      { question: "white", answer: "notWhite" },
      { question: "sex", answer: "female" },
    ]);
    const now = after([{ question: "white", answer: "white" }]);
    expect(changeAnnouncement(before, now, en)).toBe(
      "Changed: If it is white because of W at KIT; If it is albino, because of c/c at C.",
    );
  });

  test("the first answer after preparing says the same as after the tables", () => {
    const now = after([{ question: "white", answer: "notWhite" }]);
    expect(changeAnnouncement(preparing(), now, en)).toBe(
      changeAnnouncement(after([]), now, en),
    );
  });

  test("the sex of a coloured cat names the sex chromosomes, in Spanish, and not O, still not asked", () => {
    const white = [{ question: "white", answer: "notWhite" }] as const;
    const before = after(white);
    const now = after([...white, { question: "sex", answer: "female" }]);
    expect(changeAnnouncement(before, now, es)).toBe(
      "Cambios: Cromosomas sexuales, conocido: XX.",
    );
  });

  test("an answer that changes no unit's state or genotypes says nothing of units", () => {
    const path: Answer[] = [
      { question: "white", answer: "notWhite" },
      { question: "sex", answer: "male" },
      { question: "orange", answer: "none" },
      { question: "points", answer: "full" },
      { question: "colour", answer: "black" },
      { question: "tabby", answer: "oneColour" },
      { question: "roots", answer: "notWhite" },
      { question: "whiteSpotting", answer: "none" },
    ];
    const said = changeAnnouncement(
      after(path),
      after([...path, { question: "hair", answer: "short" }]),
      en,
    );
    expect(said).toBe(
      "Changed: L (long hair), one allele known: L/–. No questions are left: here is what the coat tells and what it cannot.",
    );
  });
});

describe("the name of a question in “Your answers”", () => {
  test("starts with a capital letter, in both languages", () => {
    expect(answeredQuestion("sex", en).text).toBe("The sex");
    expect(answeredQuestion("sex", es).text).toBe("El sexo");
    expect(answeredQuestion("white", es).text).toBe("Blanco del todo");
    expect(answeredQuestion("tabby", en).text).toBe("Tabby or one colour");
  });
});

describe("the note on two copies of S", () => {
  const toWhite: Answer[] = [
    { question: "white", answer: "notWhite" },
    { question: "sex", answer: "male" },
    { question: "orange", answer: "none" },
    { question: "points", answer: "full" },
    { question: "colour", answer: "black" },
    { question: "tabby", answer: "oneColour" },
    { question: "roots", answer: "notWhite" },
  ];
  function kitNotes(answer: "paws" | "little"): string[] {
    const answers: Answer[] = [
      ...toWhite,
      { question: "whiteSpotting", answer },
    ];
    const kit = after(answers).explanations[0]?.units.find(
      (r) => r.unit === "KIT",
    );
    if (kit === undefined) throw new Error("no KIT");
    return marksAndNotes(kit, en, answers).map((n) => n.message.text);
  }

  test("after white paws, it gives no figure of white on the chest or belly", () => {
    const notes = kitNotes("paws");
    expect(notes).toContain(en.say("infer.note.twoSRare.paws").text);
    expect(notes).not.toContain(en.say("infer.note.twoSRare").text);
  });

  test("after a little white, it gives the site's figure", () => {
    expect(kitNotes("little")).toContain(en.say("infer.note.twoSRare").text);
  });
});

describe("the reason the eyes of a white cat overlap", () => {
  function cSentence(eyes: "bothBlue" | "neitherBlue", words = en): string {
    const answers: Answer[] = [
      { question: "white", answer: "white" },
      { question: "eyes", answer: eyes },
    ];
    const c = after(answers)
      .explanations.find((e) => e.coat === "white")
      ?.units.find((r) => r.unit === "C");
    if (c === undefined) throw new Error("no C");
    return stateSentence(c, words, answers).text;
  }

  test("says why the Tonkinese genotype is kept after both blue, in both languages", () => {
    for (const words of [en, es]) {
      const sentence = cSentence("bothBlue", words);
      expect(sentence).toContain(words.say("infer.reason.whiteEyes").text);
      expect(sentence).toContain(
        words.say("infer.reason.whiteEyes.bothBlue").text,
      );
    }
  });

  test("does not say it after neither blue, in both languages", () => {
    for (const words of [en, es]) {
      const sentence = cSentence("neitherBlue", words);
      expect(sentence).toContain(words.say("infer.reason.whiteEyes").text);
      expect(sentence).not.toContain(
        words.say("infer.reason.whiteEyes.bothBlue").text,
      );
    }
  });
});

describe("the first view", () => {
  test("preparing() is the inference of no answers, so the tables need none of their own", () => {
    expect(preparing()).toEqual(after([]));
  });
});
