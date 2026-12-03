import { describe, expect, test } from "vitest";
import {
  type Answer,
  type AnswerOf,
  type Explanation,
  FINDER_MARKS,
  OVERLAP_REASONS,
  UNIT_NOTES,
  type Inference,
  infer,
  makePiece,
  preparing,
  questionAt,
  type QuestionId,
  type ReportUnit,
  TABLE_PIECES,
  tablesFrom,
  type UnitReport,
  withAnswer,
  type Written,
} from "./inference.ts";
import { phenotype } from "./phenotype.ts";
import { reactionNorm } from "./reactionNorm.ts";

const tables = tablesFrom(TABLE_PIECES.map(makePiece));

/** An answer: a question and one of its answers, or "I can't tell". */
function a<Q extends QuestionId>(
  question: Q,
  answer: AnswerOf[Q] | "cannotTell",
): Answer {
  // The mapped union of `Answer` is not narrowed by a generic question.
  return { question, answer } as Answer;
}

/** The list made by giving `answers` one after another, as the page does. */
function given(...answers: readonly Answer[]): readonly Answer[] {
  return answers.reduce<readonly Answer[]>(
    (list, answer) => withAnswer(list, answer, tables),
    [],
  );
}

/** A written set as text: "B/–", "S/S, S/wwt", "XXY", "O/o/Y". */
function writtenText(written: readonly Written[]): string {
  return written
    .map((w) => {
      switch (w.kind) {
        case "dash":
          return `${w.allele}/–`;
        case "pair":
          return w.alleles.join("/");
        case "complement":
          return w.complement;
        case "x":
          return [...w.o, ...(w.y ? ["Y"] : [])].join("/");
      }
    })
    .join(", ");
}

/** A unit's report as one line: "kind question written [reasons] {marks} <notes>". */
function line({ state, marks, notes }: UnitReport): string {
  const parts: string[] = [state.kind];
  switch (state.kind) {
    case "notYetAsked":
      parts.push(state.question, writtenText(state.written));
      break;
    case "couldNotTell":
      parts.push(
        `${state.question}/${state.because}`,
        writtenText(state.written),
      );
      break;
    case "hidden":
      parts.push(state.by.join(","));
      break;
    case "known":
    case "oneAllele":
      parts.push(writtenText(state.written));
      break;
    case "overlap":
      parts.push(writtenText(state.written), `[${state.reasons.join(",")}]`);
      break;
  }
  if (marks.length > 0) parts.push(`{${marks.join(",")}}`);
  if (notes.length > 0) parts.push(`<${notes.join(",")}>`);
  return parts.join(" ");
}

/** Each unit of an explanation as one line. */
function lines(
  explanation: Explanation | undefined,
): Partial<Record<ReportUnit, string>> {
  return Object.fromEntries(
    (explanation?.units ?? []).map((report) => [report.unit, line(report)]),
  );
}

/** The inference of `answers` given in order, with each kept. */
function path(...answers: readonly Answer[]): Inference {
  const list = given(...answers);
  expect(list).toEqual(answers);
  return infer(list, tables);
}

const L_DASH = "oneAllele L/–";
const W_PLUS = "oneAllele wwt/– <sWithoutWhite,wgWithoutGloves>";
const COLOURED = (q: string): string => `hidden ${q}`;

describe("the worked paths of the design, section 5", () => {
  test("a white male with eyes not blue: four questions, W hides eight loci", () => {
    const result = path(
      a("white", "white"),
      a("eyes", "neitherBlue"),
      a("sex", "male"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    expect(result.explanations.map((e) => e.coat)).toEqual(["white"]);
    const kit = COLOURED("kit");
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XY <mostMalesXY>",
      O: kit,
      B: kit,
      C: "overlap C/–, cb/cb, cb/c, cb/cs [whiteEyes] {assumed,fromReview}",
      D: kit,
      I: kit,
      A: kit,
      T: kit,
      Ti: kit,
      Sp: kit,
      KIT: "oneAllele W/– {suggested} <eyeOdds>",
      L: L_DASH,
    });
  });

  test("a calico female: ten questions, O/o, and the looks of S overlap", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "patches"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "oneColour"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
      a("whiteSpotting", "half"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    expect(result.explanations).toHaveLength(1);
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XX",
      O: "known O/o",
      B: "oneAllele B/–",
      C: "oneAllele C/–",
      D: "oneAllele D/–",
      I: "known i/i",
      A: "known a/a",
      T: "oneAllele TM/–",
      Ti: "known Tiwt/Tiwt",
      Sp: "known sp/sp {dominanceAssumed}",
      KIT: "overlap S/S, S/wwt, S/wg [whiteAmount] {pairAssumed,whiteOverlaps}",
      L: L_DASH,
    });
  });

  test("a black male: nine questions, a/a hides the three pattern loci", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "oneColour"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    const solid = "hidden solidHidesPattern";
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XY <mostMalesXY>",
      O: "known o/Y",
      B: "oneAllele B/–",
      C: "oneAllele C/–",
      D: "oneAllele D/–",
      I: "known i/i",
      A: "known a/a",
      T: solid,
      Ti: solid,
      Sp: solid,
      KIT: W_PLUS,
      L: L_DASH,
    });
  });

  test("a brown mackerel tabby female: ten questions", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "tabby"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XX",
      O: "known o/o",
      B: "oneAllele B/–",
      C: "oneAllele C/–",
      D: "oneAllele D/–",
      I: "known i/i",
      A: "oneAllele A/–",
      T: "oneAllele TM/–",
      Ti: "known Tiwt/Tiwt",
      Sp: "known sp/sp {dominanceAssumed}",
      KIT: W_PLUS,
      L: L_DASH,
    });
  });

  test("a seal point male: nine questions, c^s/–", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "none"),
      a("points", "point"),
      a("colour", "black"),
      a("tabby", "oneColour"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    const solid = "hidden solidHidesPattern";
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XY <mostMalesXY>",
      O: "known o/Y",
      B: "oneAllele B/–",
      C: "oneAllele cs/– {assumed}",
      D: "oneAllele D/–",
      I: "known i/i",
      A: "known a/a",
      T: solid,
      Ti: solid,
      Sp: solid,
      KIT: W_PLUS,
      L: L_DASH,
    });
  });

  test("a silver blotched tabby with white, female: ten questions, Sp hidden by blotched", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "tabby"),
      a("pattern", "blotched"),
      a("roots", "white"),
      a("whiteSpotting", "half"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XX",
      O: "known o/o",
      B: "oneAllele B/–",
      C: "oneAllele C/–",
      D: "oneAllele D/–",
      I: "oneAllele I/– {dosageUnshown}",
      A: "oneAllele A/–",
      T: "known tb/tb",
      Ti: "known Tiwt/Tiwt",
      Sp: "hidden blotchedHidesSp {assumed}",
      KIT: "overlap S/S, S/wwt, S/wg [whiteAmount] {pairAssumed,whiteOverlaps}",
      L: L_DASH,
    });
  });

  test("a red male: nine questions, orange hides A and B", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "full"),
      a("points", "full"),
      a("colour", "red"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    expect(lines(result.explanations[0])).toEqual({
      complement: "known XY <mostMalesXY>",
      O: "known O/Y",
      B: "hidden orangeHidesB {inferred}",
      C: "oneAllele C/–",
      D: "oneAllele D/–",
      I: "known i/i",
      A: "hidden orangeHidesA",
      T: "oneAllele TM/–",
      Ti: "known Tiwt/Tiwt",
      Sp: "known sp/sp {dominanceAssumed}",
      KIT: W_PLUS,
      L: L_DASH,
    });
  });

  const whiteBlueEyes = (sex: "female" | "male"): Inference =>
    path(
      a("white", "white"),
      a("eyes", "bothBlue"),
      a("sex", sex),
      a("hair", "short"),
    );

  test("a white female with blue eyes: white by W or albino, KIT W/– in one and overlapping in the other", () => {
    const result = whiteBlueEyes("female");
    expect(result.next).toBeNull();
    expect(result.explanations.map((e) => e.coat)).toEqual(["white", "albino"]);
    const [white, albino] = result.explanations;
    expect(lines(white)).toMatchObject({
      complement: "known XX",
      O: "hidden kit",
      B: "hidden kit",
      C: "overlap C/–, cb/cb, cb/c, cb/cs, cs/– [whiteEyes] {assumed,fromReview}",
      KIT: "oneAllele W/– {suggested} <eyeOdds>",
    });
    expect(lines(albino)).toMatchObject({
      complement: "known XX",
      // c/c masks O, inferred from the biochemistry (research, section 11.3, C).
      O: "hidden albino {inferred}",
      B: "hidden albino",
      C: "known c/c",
      KIT: "overlap W/–, S/S, S/wwt, S/wg, wg/wg, wwt/– [albinoAndW] {pairAssumed}",
    });
  });

  test("an albino male gives the same answers, and the same two explanations", () => {
    const result = whiteBlueEyes("male");
    expect(result.explanations.map((e) => e.coat)).toEqual(["white", "albino"]);
    expect(lines(result.explanations[1])).toMatchObject({
      complement: "known XY <mostMalesXY>",
      C: "known c/c",
    });
  });

  test("a red silver tabby male: I/–, and the looks of A overlap", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "full"),
      a("points", "full"),
      a("colour", "red"),
      a("pattern", "mackerel"),
      a("roots", "white"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(lines(result.explanations[0])).toMatchObject({
      I: "oneAllele I/– {dosageUnshown}",
      A: "overlap A/–, a/a [silverOrSmoke]",
    });
  });

  test("a tortoiseshell male: XXY, O/o/Y and the note of the chimeras", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "patches"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "oneColour"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(lines(result.explanations[0])).toMatchObject({
      complement: "known XXY <tortieMale>",
      O: "known O/o/Y",
    });
  });
});

describe("the answers of single genotypes", () => {
  const afterWhite = given(a("white", "white"));

  test("W/w+ c^s/c^s: odd eyes leave no c^s/c^s", () => {
    const odd = infer([...afterWhite, a("eyes", "odd")], tables);
    expect(lines(odd.explanations[0]).C).toBe(
      "overlap C/–, cb/cb, cb/c [whiteEyes] {assumed,fromReview}",
    );
    expect(odd.explanations.map((e) => e.coat)).toEqual(["white"]);
  });

  test("W/w+ c^b/c^s: both blue and neither blue keep mink, odd drops it", () => {
    for (const eyes of ["bothBlue", "neitherBlue"] as const) {
      const result = infer([...afterWhite, a("eyes", eyes)], tables);
      expect(lines(result.explanations[0]).C).toContain("cb/cs");
    }
    const odd = infer([...afterWhite, a("eyes", "odd")], tables);
    expect(lines(odd.explanations[0]).C).not.toContain("cb/cs");
  });

  const toWhite = [
    a("white", "notWhite"),
    a("sex", "female"),
    a("orange", "none"),
    a("points", "full"),
    a("colour", "black"),
    a("tabby", "tabby"),
    a("pattern", "mackerel"),
    a("roots", "notWhite"),
  ];

  test("S/S: every amount and paws keep it; after paws, the looks of KIT overlap, two copies rare", () => {
    for (const amount of ["little", "half", "mostly", "paws"] as const) {
      const result = path(...toWhite, a("whiteSpotting", amount));
      expect(lines(result.explanations[0]).KIT).toContain("S/S");
    }
    const paws = path(...toWhite, a("whiteSpotting", "paws"));
    expect(lines(paws.explanations[0]).KIT).toBe(
      "overlap S/S, S/wwt, S/wg, wg/wg [paws] {pairAssumed,whiteOverlaps,breedersModel} <twoSRare>",
    );
  });

  test("S/S at grade 1 or 2: a little white keeps it, with the note that two copies are rare", () => {
    const little = path(...toWhite, a("whiteSpotting", "little"));
    expect(lines(little.explanations[0]).KIT).toBe(
      "overlap S/S, S/wwt, S/wg [whiteAmount] {pairAssumed,whiteOverlaps} <twoSRare>",
    );
    const half = path(...toWhite, a("whiteSpotting", "half"));
    expect(lines(half.explanations[0]).KIT).not.toContain("twoSRare");
  });

  test("white spotting not seen: no mark of overlapping white", () => {
    const notTold = path(a("white", "cannotTell"), a("sex", "female"));
    expect(lines(notTold.explanations[0]).KIT).not.toContain("whiteOverlaps");
  });

  test("w+/w^g: no white gives w+/– and the two notes", () => {
    const none = path(...toWhite, a("whiteSpotting", "none"));
    expect(lines(none.explanations[0]).KIT).toBe(W_PLUS);
  });

  test("Sp/sp T^M/T^M A/A: spotted gives Sp/–, its dominance assumed", () => {
    const spotted = path(...toWhite.slice(0, 6), a("pattern", "spotted"));
    expect(lines(spotted.explanations[0]).Sp).toBe(
      "oneAllele Sp/– {dominanceAssumed}",
    );
    // That Sp acts on T^M alone is UNVERIFIED (research 11.4, 11.5).
    expect(lines(spotted.explanations[0]).T).toBe("oneAllele TM/– {assumed}");
  });

  test("I/i a/a O/Y: white roots on a red cat, the looks of A overlap", () => {
    const red = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "full"),
      a("points", "full"),
      a("colour", "red"),
      a("pattern", "mackerel"),
      a("roots", "white"),
    );
    expect(lines(red.explanations[0]).A).toBe(
      "overlap A/–, a/a [silverOrSmoke]",
    );
    const notWhite = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "full"),
      a("points", "full"),
      a("colour", "red"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
    );
    expect(lines(notWhite.explanations[0]).A).toBe("hidden orangeHidesA");
  });

  test("XXY o/o gives no answer to the sex: male leaves it out", () => {
    const male = path(a("white", "notWhite"), a("sex", "male"));
    expect(lines(male.explanations[0]).O).toBe(
      "notYetAsked orange o/Y, O/Y, O/o/Y",
    );
  });
});

describe("the look-ahead and the precedence of the states", () => {
  test("at first open every unit is not yet asked, the next question is white, and preparing() says the same", () => {
    const first = infer([], tables);
    expect(first.next?.question).toBe("white");
    expect(first.explanations.map((e) => e.coat)).toEqual([
      "coloured",
      "white",
      "albino",
    ]);
    for (const explanation of first.explanations) {
      for (const report of explanation.units) {
        expect(report.state.kind).toBe("notYetAsked");
      }
    }
    expect(preparing().explanations).toEqual(first.explanations);
    expect(preparing().next).toEqual(first.next);
  });

  test("after orange I can't tell, before the colour, A and T are not yet asked", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "cannotTell"),
    );
    expect(result.next?.question).toBe("points");
    const units = lines(result.explanations[0]);
    expect(units.A).toMatch(/^notYetAsked tabby/);
    expect(units.T).toMatch(/^notYetAsked pattern/);
  });

  test("after white I can't tell, B is could not tell in the coloured explanation and hidden in the others", () => {
    const result = path(a("white", "cannotTell"));
    expect(result.explanations.map((e) => e.coat)).toEqual([
      "coloured",
      "white",
      "albino",
    ]);
    const [coloured, white, albino] = result.explanations.map(lines);
    expect(coloured?.B).toBe("couldNotTell white/cannotTell B/–, b/–, bl/bl");
    expect(white?.B).toBe("hidden kit");
    expect(albino?.B).toBe("hidden albino");
    expect(result.next?.question).toBe("sex");
  });

  test("merged mackerel or spotted gives Sp overlap, merged, not could not tell", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "cannotTell"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "tabby"),
      a("pattern", "mackerelOrSpotted"),
    );
    expect(lines(result.explanations[0]).Sp).toBe(
      "overlap Sp/–, sp/sp [merged] {dominanceAssumed}",
    );
  });

  test("shaded leaves A open, skips the roots, and puts T, Ti and Sp at could not tell", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "shaded"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    const units = lines(result.explanations[0]);
    expect(units.A).toBe("couldNotTell tabby/shaded A/–, a/a");
    expect(units.I).toBe("oneAllele I/– {classicalHypothesis,dosageUnshown}");
    expect(units.T).toMatch(/^couldNotTell tabby\/shaded/);
    expect(units.Ti).toMatch(/^couldNotTell tabby\/shaded/);
    expect(units.Sp).toMatch(/^couldNotTell tabby\/shaded/);
  });

  test("no state of the worked paths is the overlap of the same look", () => {
    // `sameLook` has words on the screen, but no path of section 3 reaches it.
    const result = path(a("white", "notWhite"), a("sex", "male"));
    const all = result.explanations.flatMap((e) => e.units.map(line));
    expect(all.some((text) => text.includes("sameLook"))).toBe(false);
  });
});

describe("the shapes the page reads", () => {
  test("a written part is typed by its unit: the complement, the X, a pair of the locus", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "patches"),
    );
    const units = result.explanations[0]?.units ?? [];
    const complement = units.find((u) => u.unit === "complement");
    const o = units.find((u) => u.unit === "O");
    expect(complement?.state).toEqual({
      kind: "known",
      written: [{ kind: "complement", complement: "XX" }],
    });
    expect(o?.state).toEqual({
      kind: "known",
      written: [{ kind: "x", o: ["O", "o"], y: false }],
    });
    for (const report of units) {
      if (report.unit === "B" && report.state.kind === "notYetAsked") {
        const [first] = report.state.written;
        if (first?.kind === "pair") {
          // @ts-expect-error -- a pair of B holds no allele of C.
          const wrong: "cs" = first.alleles[0];
          expect(wrong).not.toBe("cs");
        }
      }
    }
  });

  test("the next question lists its merged answers", () => {
    const points = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
    ).next;
    expect(points?.question).toBe("points");
    expect(points?.merged).toEqual(["minkOrSepia", "sepiaOrNone"]);
    expect(path(a("white", "notWhite")).next?.merged).toEqual([]);
  });

  test("the kinds of reasons, marks and notes are lists for the page", () => {
    expect(OVERLAP_REASONS).toEqual([
      "whiteAmount",
      "paws",
      "whiteEyes",
      "merged",
      "silverOrSmoke",
      "albinoAndW",
      "sameLook",
    ]);
    expect(UNIT_NOTES).toEqual([
      "sWithoutWhite",
      "wgWithoutGloves",
      "mostMalesXY",
      "tortieMale",
      "eyeOdds",
      "twoSRare",
    ]);
    expect(FINDER_MARKS).toEqual([
      "inferred",
      "classical",
      "classicalHypothesis",
      "unverified",
      "stated",
      "assumed",
      "dominanceAssumed",
      "pairAssumed",
      "dosageUnshown",
      "whiteOverlaps",
      "breedersModel",
      "fromReview",
      "suggested",
    ]);
  });
});

describe("the question a state names", () => {
  test("after not white, C names the points and KIT the white spotting, not the sex", () => {
    const units = lines(path(a("white", "notWhite")).explanations[0]);
    expect(units.C).toMatch(/^notYetAsked points /);
    expect(units.KIT).toMatch(/^notYetAsked whiteSpotting /);
    expect(units.complement).toMatch(/^notYetAsked sex /);
    expect(units.O).toMatch(/^notYetAsked sex /);
  });

  test("after white all over, C names the eyes", () => {
    const units = lines(path(a("white", "white")).explanations[0]);
    expect(units.C).toMatch(/^notYetAsked eyes /);
  });

  test("after shaded, no unit names the roots", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "shaded"),
    );
    expect(result.next?.question).toBe("whiteSpotting");
    const units = lines(result.explanations[0]);
    expect(units.KIT).toMatch(/^notYetAsked whiteSpotting /);
    expect(Object.values(units).some((u) => u.includes(" roots "))).toBe(false);
  });

  test("a red male before the roots: A is not yet asked, naming the roots, with no silver or smoke", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "full"),
      a("points", "full"),
      a("colour", "red"),
      a("pattern", "mackerel"),
    );
    expect(result.next?.question).toBe("roots");
    const units = lines(result.explanations[0]);
    expect(units.A).toBe("notYetAsked roots A/–, a/a");
    expect(units.A).not.toContain("silverOrSmoke");
  });

  test("orange then colour I can't tell: B and D name the colour", () => {
    const result = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "cannotTell"),
      a("points", "full"),
      a("colour", "cannotTell"),
      a("roots", "notWhite"),
      a("whiteSpotting", "none"),
      a("hair", "short"),
    );
    expect(result.next).toBeNull();
    const units = lines(result.explanations[0]);
    expect(units.B).toBe("couldNotTell colour/cannotTell B/–, b/–, bl/bl");
    expect(units.D).toBe("couldNotTell colour/cannotTell D/–, d/d");
  });
});

describe("the pictures after an answer about chance", () => {
  test("after both blue, the pictures of the hair have both eyes blue", () => {
    const next = path(
      a("white", "white"),
      a("eyes", "bothBlue"),
      a("sex", "female"),
    ).next;
    expect(next?.question).toBe("hair");
    for (const picture of next?.pictures ?? []) {
      const eyes = phenotype(reactionNorm(picture.genotype), {
        seed: picture.seed,
      }).eyes;
      expect(eyes.kind === "drawnUnderW" ? eyes.outcome : eyes.kind).toBe(
        "bothBlue",
      );
    }
  });

  test("after mostly white, the pictures of the hair are mostly white", () => {
    const next = path(
      a("white", "notWhite"),
      a("sex", "male"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "tabby"),
      a("pattern", "mackerel"),
      a("roots", "notWhite"),
      a("whiteSpotting", "mostly"),
    ).next;
    expect(next?.question).toBe("hair");
    expect(next?.pictures).toHaveLength(2);
    for (const picture of next?.pictures ?? []) {
      const white = phenotype(reactionNorm(picture.genotype), {
        seed: picture.seed,
      }).white;
      expect(white.kind === "graded" && white.grade >= 6).toBe(true);
    }
  });
});

describe("the answers kept", () => {
  test("changing orange to I can't tell drops the mackerel the walk no longer reaches", () => {
    const list = given(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "patches"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "cannotTell"),
      a("pattern", "mackerel"),
    );
    expect(list).toHaveLength(7);
    const changed = withAnswer(list, a("orange", "cannotTell"), tables);
    expect(changed).toEqual([
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "cannotTell"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "cannotTell"),
    ]);
  });

  test("questionAt gives a kept question as it was offered", () => {
    const list = given(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "full"),
      a("points", "full"),
    );
    expect(() => questionAt(list, "colour", tables)).toThrow(/defect/);
    const orange = questionAt(list, "orange", tables);
    expect(orange.offered).toEqual(["none", "full", "patches"]);
    expect(infer(list, tables).next?.question).toBe("colour");
    expect(questionAt(list, "points", tables).offered).toEqual([
      "full",
      "sepia",
      "mink",
      "point",
      "minkOrSepia",
      "sepiaOrNone",
    ]);
  });
});

describe("lists that are not paths", () => {
  const list = given(
    a("white", "notWhite"),
    a("sex", "female"),
    a("orange", "none"),
  );

  test("infer refuses a list that is not a path of G′: a question twice, out of order, or an answer replaced in place", () => {
    expect(() => infer([...list, a("orange", "full")], tables)).toThrow(
      /cat_coat defect: the answers .* are not a path of G′/,
    );
    expect(() =>
      infer([a("sex", "female"), a("white", "notWhite")], tables),
    ).toThrow(/not a path of G′/);
    expect(() =>
      infer(
        [
          a("white", "notWhite"),
          a("sex", "female"),
          a("orange", "patches"),
          a("points", "full"),
          a("colour", "red"),
        ],
        tables,
      ),
    ).toThrow(/not a path of G′/);
  });

  test("withAnswer refuses an answer it cannot keep, naming it", () => {
    expect(() => withAnswer(list, a("pattern", "mackerel"), tables)).toThrow(
      /cat_coat defect: withAnswer cannot keep pattern\.mackerel/,
    );
    const red = given(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
    );
    expect(() => withAnswer(red, a("colour", "red"), tables)).toThrow(
      /cannot keep colour\.red/,
    );
  });
});

describe("the pictures and the cat of the last screen", () => {
  test("the first question: white is a white W/w+ C/C cat, not white the wild type", () => {
    const pictures = infer([], tables).next?.pictures ?? [];
    expect(pictures.map((p) => p.answer)).toEqual(["white", "notWhite"]);
    const [white, notWhite] = pictures;
    expect(white?.genotype.autosomes.KIT).toEqual(["W", "wwt"]);
    expect(white?.genotype.autosomes.C).toEqual(["C", "C"]);
    expect(white?.seed).toBe(1);
    expect(notWhite?.genotype).toEqual({
      autosomes: {
        A: ["A", "A"],
        B: ["B", "B"],
        C: ["C", "C"],
        D: ["D", "D"],
        I: ["i", "i"],
        T: ["TM", "TM"],
        Ti: ["Tiwt", "Tiwt"],
        Sp: ["sp", "sp"],
        KIT: ["wwt", "wwt"],
        L: ["L", "L"],
      },
      sexChromosomes: { complement: "XY", x: [{ O: "o" }] },
    });
    expect(preparing().next?.pictures).toEqual(pictures);
  });

  const toWhiteSpotting = given(
    a("white", "notWhite"),
    a("sex", "male"),
    a("orange", "none"),
    a("points", "full"),
    a("colour", "black"),
    a("tabby", "tabby"),
    a("pattern", "mackerel"),
    a("roots", "notWhite"),
  );

  test("after no orange and no points, paws is w^g/w^g, and little is S/w+ at the first seed of grade 1 or 2", () => {
    const next = infer(toWhiteSpotting, tables).next;
    expect(next?.question).toBe("whiteSpotting");
    const byAnswer = new Map((next?.pictures ?? []).map((p) => [p.answer, p]));
    expect(byAnswer.get("paws")?.genotype.autosomes.KIT).toEqual(["wg", "wg"]);
    expect(byAnswer.get("paws")?.seed).toBe(1);
    const little = byAnswer.get("little");
    expect(little?.genotype.autosomes.KIT).toEqual(["S", "wwt"]);
    if (little !== undefined) {
      const cat = phenotype(reactionNorm(little.genotype), {
        seed: little.seed,
      });
      expect(cat.white.kind === "graded" && cat.white.grade <= 2).toBe(true);
      for (let seed = 1; seed < little.seed; seed += 1) {
        const earlier = phenotype(reactionNorm(little.genotype), { seed });
        expect(
          earlier.white.kind === "graded" && earlier.white.grade <= 2,
        ).toBe(false);
      }
    }
  });

  test("after colourpoint, the picture of blue is a blue point", () => {
    const next = infer(
      given(
        a("white", "notWhite"),
        a("sex", "male"),
        a("orange", "none"),
        a("points", "point"),
      ),
      tables,
    ).next;
    const blue = next?.pictures.find((p) => p.answer === "blue");
    expect(blue?.genotype.autosomes.C).toEqual(["cs", "cs"]);
    expect(blue?.genotype.autosomes.D).toEqual(["d", "d"]);
  });

  test("the merged answers of the points and of the pattern are offered, with no picture", () => {
    const points = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
    ).next;
    expect(points?.offered).toContain("sepiaOrNone");
    expect(points?.merged).toEqual(["minkOrSepia", "sepiaOrNone"]);
    expect(points?.pictures.map((p) => p.answer)).toEqual([
      "full",
      "sepia",
      "mink",
      "point",
    ]);
    const pattern = path(
      a("white", "notWhite"),
      a("sex", "female"),
      a("orange", "none"),
      a("points", "full"),
      a("colour", "black"),
      a("tabby", "tabby"),
    ).next;
    expect(pattern?.merged).toEqual(["mackerelOrSpotted"]);
    expect(pattern?.pictures.map((p) => p.answer)).not.toContain(
      "mackerelOrSpotted",
    );
  });

  test("merged answers, I can't tell, the sex and shaded have no picture", () => {
    expect(
      infer(given(a("white", "notWhite")), tables).next?.pictures.map(
        (p) => p.answer,
      ),
    ).toEqual([]);
    const tabby = infer(
      given(
        a("white", "notWhite"),
        a("sex", "male"),
        a("orange", "none"),
        a("points", "full"),
        a("colour", "black"),
      ),
      tables,
    ).next;
    expect(tabby?.offered).toEqual(["tabby", "oneColour", "shaded"]);
    expect(tabby?.pictures.map((p) => p.answer)).toEqual([
      "tabby",
      "oneColour",
    ]);
  });

  test("the cat of the last screen: answered both blue, both eyes blue; answered mostly, grade 6 or more", () => {
    const white = infer(
      given(
        a("white", "white"),
        a("eyes", "bothBlue"),
        a("sex", "female"),
        a("hair", "short"),
      ),
      tables,
    );
    const eyes = phenotype(reactionNorm(white.cat.genotype), {
      seed: white.cat.seed,
    }).eyes;
    expect(eyes.kind === "drawnUnderW" ? eyes.outcome : eyes.kind).toBe(
      "bothBlue",
    );
    const mostly = infer(
      [...toWhiteSpotting, a("whiteSpotting", "mostly"), a("hair", "short")],
      tables,
    );
    const drawn = phenotype(reactionNorm(mostly.cat.genotype), {
      seed: mostly.cat.seed,
    }).white;
    expect(drawn.kind === "graded" && drawn.grade >= 6).toBe(true);
  });

  test("the same answers give the same pictures and seeds twice", () => {
    expect(infer(toWhiteSpotting, tables)).toEqual(
      infer(toWhiteSpotting, tables),
    );
  });
});
