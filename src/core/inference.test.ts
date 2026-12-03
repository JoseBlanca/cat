import { describe, expect, test } from "vitest";
import {
  type Autosomes,
  type Complement,
  type Genotype,
  type SexChromosomes,
  wildType,
} from "./genotype.ts";
import {
  type AnswerOf,
  catAnswers,
  combinationOf,
  combinationsIn,
  hidingOfView,
  answersFit,
  ANSWERS,
  isMerged,
  type LocusHiding,
  makePiece,
  MERGED,
  QUESTIONS,
  type QuestionId,
  representativeOf,
  SEX_STATES,
  TABLE_PIECES,
  tableAnswers,
  tableHiding,
  tablesFrom,
} from "./inference.ts";
import type { LocusId, OAllele } from "./loci.ts";
import {
  allelesInView,
  type HidingCause,
  type HidingMark,
  reactionNorm,
} from "./reactionNorm.ts";

/** The sex chromosomes of a complement with these alleles of O, one per X. */
function sexOf(complement: Complement, o: readonly OAllele[]): SexChromosomes {
  const [first = "o", second = "o"] = o;
  switch (complement) {
    case "XY":
      return { complement, x: [{ O: first }] };
    case "XX":
    case "XXY":
      return { complement, x: [{ O: first }, { O: second }] };
  }
}

/** The wild type with these pairs, a male XY o unless the sex is given. */
function cat(
  pairs: Partial<Autosomes>,
  complement: Complement = "XY",
  o: readonly OAllele[] = ["o", "o"],
): Genotype {
  const wild = wildType(complement);
  return {
    autosomes: { ...wild.autosomes, ...pairs },
    sexChromosomes: sexOf(complement, o),
  };
}

/** What `genotype` answers to `question`. */
function answers<Q extends QuestionId>(
  genotype: Genotype,
  question: Q,
): { visible: boolean; answers: readonly AnswerOf[Q][]; byChance: boolean } {
  const {
    visible,
    answers: given,
    byChance,
  } = catAnswers(reactionNorm(genotype))[question];
  return { visible, answers: [...given], byChance };
}

const shown = <A>(
  ...given: A[]
): { visible: true; answers: A[]; byChance: false } => ({
  visible: true,
  answers: given,
  byChance: false,
});
const chance = <A>(
  ...given: A[]
): { visible: true; answers: A[]; byChance: true } => ({
  visible: true,
  answers: given,
  byChance: true,
});
const notVisible = { visible: false, answers: [], byChance: false };

describe("the questions and their answers", () => {
  test("the questions are the eleven of G′, in its order", () => {
    expect(QUESTIONS).toEqual([
      "white",
      "eyes",
      "sex",
      "orange",
      "points",
      "colour",
      "tabby",
      "pattern",
      "roots",
      "whiteSpotting",
      "hair",
    ]);
  });

  test("three answers are merged, each joining two pictures", () => {
    expect(MERGED).toEqual({
      white: {},
      eyes: {},
      sex: {},
      orange: {},
      points: {
        minkOrSepia: ["mink", "sepia"],
        sepiaOrNone: ["sepia", "full"],
      },
      colour: {},
      tabby: {},
      pattern: { mackerelOrSpotted: ["mackerel", "spotted"] },
      roots: {},
      whiteSpotting: {},
      hair: {},
    });
    expect(isMerged({ question: "points", answer: "sepiaOrNone" })).toBe(true);
    expect(isMerged({ question: "pattern", answer: "mackerelOrSpotted" })).toBe(
      true,
    );
    expect(isMerged({ question: "points", answer: "sepia" })).toBe(false);
    expect(isMerged({ question: "tabby", answer: "shaded" })).toBe(false);
    expect(isMerged({ question: "points", answer: "cannotTell" })).toBe(false);
  });

  test("the sex states are the eight, nearest the wild type first", () => {
    expect(
      SEX_STATES.map(({ complement, o }) => `${complement} ${o.join("/")}`),
    ).toEqual([
      "XY o",
      "XX o/o",
      "XXY o/o",
      "XY O",
      "XX O/o",
      "XXY O/o",
      "XX O/O",
      "XXY O/O",
    ]);
  });
});

describe("what a cat answers", () => {
  test("white all over: W or c/c is white, the wild type is not", () => {
    expect(answers(cat({}), "white")).toEqual(shown("notWhite"));
    expect(answers(cat({ KIT: ["W", "wwt"] }), "white")).toEqual(
      shown("white"),
    );
    expect(answers(cat({ C: ["c", "c"] }), "white")).toEqual(shown("white"));
    expect(answers(cat({ KIT: ["W", "S"], C: ["c", "c"] }), "white")).toEqual(
      shown("white"),
    );
  });

  test("the eyes: asked of white cats, blue forced by c^s, aqua both ways, three outcomes under W", () => {
    expect(answers(cat({}), "eyes")).toEqual(notVisible);
    expect(answers(cat({ KIT: ["W", "wwt"] }), "eyes")).toEqual(
      chance("bothBlue", "odd", "neitherBlue"),
    );
    expect(answers(cat({ KIT: ["W", "W"] }), "eyes")).toEqual(
      chance("bothBlue", "odd", "neitherBlue"),
    );
    expect(
      answers(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), "eyes"),
    ).toEqual(shown("bothBlue"));
    expect(
      answers(cat({ KIT: ["W", "wwt"], C: ["cb", "cs"] }), "eyes"),
    ).toEqual(shown("bothBlue", "neitherBlue"));
    expect(
      answers(cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] }), "eyes"),
    ).toEqual(chance("bothBlue", "odd", "neitherBlue"));
    expect(answers(cat({ C: ["c", "c"] }), "eyes")).toEqual(shown("bothBlue"));
  });

  test("the sex: XX female, XY male, XXY male only with orange patches", () => {
    expect(answers(cat({}, "XX"), "sex")).toEqual(shown("female"));
    expect(answers(cat({}, "XY", ["O"]), "sex")).toEqual(shown("male"));
    expect(answers(cat({}, "XXY", ["o", "o"]), "sex")).toEqual(shown());
    expect(answers(cat({}, "XXY", ["O", "O"]), "sex")).toEqual(shown());
    expect(answers(cat({}, "XXY", ["O", "o"]), "sex")).toEqual(shown("male"));
    expect(
      answers(cat({ KIT: ["W", "wwt"] }, "XXY", ["O", "o"]), "sex"),
    ).toEqual(shown());
  });

  test("the orange: none, all over, in patches; not asked of a white cat", () => {
    expect(answers(cat({}), "orange")).toEqual(shown("none"));
    expect(answers(cat({}, "XY", ["O"]), "orange")).toEqual(shown("full"));
    expect(answers(cat({}, "XX", ["O", "o"]), "orange")).toEqual(
      shown("patches"),
    );
    expect(answers(cat({ C: ["c", "c"] }), "orange")).toEqual(notVisible);
  });

  test("the points: the class of TYR", () => {
    expect(answers(cat({ C: ["C", "c"] }), "points")).toEqual(shown("full"));
    expect(answers(cat({ C: ["cb", "c"] }), "points")).toEqual(shown("sepia"));
    expect(answers(cat({ C: ["cb", "cs"] }), "points")).toEqual(shown("mink"));
    expect(answers(cat({ C: ["cs", "c"] }), "points")).toEqual(shown("point"));
    expect(answers(cat({ KIT: ["W", "wg"] }), "points")).toEqual(notVisible);
  });

  test("the colour: the black pigment by dilution, red or cream on a coat orange all over", () => {
    expect(answers(cat({}), "colour")).toEqual(shown("black"));
    expect(answers(cat({ D: ["D", "d"] }), "colour")).toEqual(shown("black"));
    expect(answers(cat({ D: ["d", "d"] }), "colour")).toEqual(shown("blue"));
    expect(answers(cat({ B: ["b", "bl"] }), "colour")).toEqual(
      shown("chocolate"),
    );
    expect(answers(cat({ B: ["b", "bl"], D: ["d", "d"] }), "colour")).toEqual(
      shown("lilac"),
    );
    expect(answers(cat({ B: ["bl", "bl"] }), "colour")).toEqual(
      shown("cinnamon"),
    );
    expect(answers(cat({ B: ["bl", "bl"], D: ["d", "d"] }), "colour")).toEqual(
      shown("fawn"),
    );
    expect(answers(cat({ B: ["b", "b"] }, "XY", ["O"]), "colour")).toEqual(
      shown("red"),
    );
    expect(answers(cat({ D: ["d", "d"] }, "XY", ["O"]), "colour")).toEqual(
      shown("cream"),
    );
    expect(answers(cat({ B: ["b", "b"] }, "XX", ["O", "o"]), "colour")).toEqual(
      shown("chocolate"),
    );
  });

  test("tabby or one colour: agouti or not, and shaded as well with silver", () => {
    expect(answers(cat({ A: ["A", "a"] }), "tabby")).toEqual(shown("tabby"));
    expect(answers(cat({ A: ["a", "a"] }), "tabby")).toEqual(
      shown("oneColour"),
    );
    expect(answers(cat({ A: ["A", "a"], I: ["I", "i"] }), "tabby")).toEqual(
      shown("tabby", "shaded"),
    );
    expect(answers(cat({ A: ["a", "a"], I: ["I", "I"] }), "tabby")).toEqual(
      shown("oneColour", "shaded"),
    );
    expect(answers(cat({ A: ["a", "a"] }, "XX", ["O", "o"]), "tabby")).toEqual(
      shown("oneColour"),
    );
    expect(answers(cat({}, "XY", ["O"]), "tabby")).toEqual(notVisible);
  });

  test("the pattern: asked where it shows somewhere, the orange patches of an a/a tortoiseshell among them", () => {
    expect(answers(cat({}), "pattern")).toEqual(shown("mackerel"));
    expect(answers(cat({ A: ["a", "a"] }), "pattern")).toEqual(notVisible);
    expect(
      answers(cat({ A: ["a", "a"] }, "XX", ["O", "o"]), "pattern"),
    ).toEqual(shown("mackerel"));
    expect(answers(cat({ Sp: ["Sp", "sp"] }), "pattern")).toEqual(
      shown("spotted"),
    );
    expect(
      answers(cat({ T: ["tb", "tb"], Sp: ["Sp", "Sp"] }), "pattern"),
    ).toEqual(shown("blotched"));
    expect(answers(cat({ Ti: ["TiA", "Tiwt"] }), "pattern")).toEqual(
      shown("tickedResidual"),
    );
    expect(answers(cat({ Ti: ["TiA", "TiA"] }), "pattern")).toEqual(
      shown("ticked"),
    );
  });

  test("the roots: white with silver, smoke, or silver or smoke on a red cat", () => {
    expect(answers(cat({}), "roots")).toEqual(shown("notWhite"));
    expect(answers(cat({ I: ["I", "i"] }), "roots")).toEqual(shown("white"));
    expect(
      answers(cat({ I: ["I", "i"], A: ["a", "a"] }, "XY", ["O"]), "roots"),
    ).toEqual(shown("white"));
  });

  test("the white spotting: none for w+/–, paws for gloves and every class of S, the amounts for S", () => {
    expect(answers(cat({ KIT: ["wwt", "wg"] }), "whiteSpotting")).toEqual(
      shown("none"),
    );
    expect(answers(cat({ KIT: ["wg", "wg"] }), "whiteSpotting")).toEqual(
      shown("paws"),
    );
    expect(answers(cat({ KIT: ["S", "wwt"] }), "whiteSpotting")).toEqual(
      chance("paws", "little", "half", "mostly"),
    );
    expect(answers(cat({ KIT: ["S", "wg"] }), "whiteSpotting")).toEqual(
      chance("paws", "little", "half", "mostly"),
    );
    expect(answers(cat({ KIT: ["S", "S"] }), "whiteSpotting")).toEqual(
      chance("paws", "little", "half", "mostly"),
    );
  });

  test("the hair: short or long, on every coat", () => {
    expect(answers(cat({ L: ["L", "l"] }), "hair")).toEqual(shown("short"));
    expect(answers(cat({ L: ["l", "l"], KIT: ["W", "W"] }), "hair")).toEqual(
      shown("long"),
    );
  });

  test("the same answers are one object", () => {
    const first = catAnswers(reactionNorm(cat({ A: ["A", "a"] })));
    const second = catAnswers(reactionNorm(cat({ A: ["A", "A"] })));
    expect(first.tabby).toBe(second.tabby);
    expect(first.white).toBe(second.white);
  });
});

/** Whether `locus` shows in `genotype`, by `allelesInView`. */
function hiding(genotype: Genotype, locus: LocusId): LocusHiding {
  return hidingOfView(allelesInView(reactionNorm(genotype), locus));
}

const hiddenBy = (
  by: HidingCause[],
  marks: HidingMark[] = [],
): LocusHiding => ({ kind: "hidden", by, marks });
const inView: LocusHiding = { kind: "inView" };

describe("the hiding of a locus", () => {
  test("W hides the loci of the colour, shown in cats", () => {
    const white = cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] });
    expect(hiding(white, "O")).toEqual(hiddenBy(["kit"]));
    expect(hiding(white, "B")).toEqual(hiddenBy(["kit"]));
    expect(hiding(white, "C")).toEqual(hiddenBy(["kit"]));
    expect(hiding(white, "KIT")).toEqual(inView);
    expect(hiding(white, "L")).toEqual(inView);
  });

  test("C under W is in view when it acts on the eyes or TYR forces them", () => {
    expect(hiding(cat({ KIT: ["W", "wwt"] }), "C")).toEqual(inView);
    expect(hiding(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), "C")).toEqual(
      inView,
    );
  });

  test("c/c hides the white spotting of KIT", () => {
    expect(hiding(cat({ C: ["c", "c"], KIT: ["S", "wwt"] }), "KIT")).toEqual(
      hiddenBy(["albino"]),
    );
    expect(hiding(cat({ C: ["c", "c"], KIT: ["W", "wwt"] }), "KIT")).toEqual(
      inView,
    );
  });

  test("a coat orange all over hides B, inferred, and A, shown in cats", () => {
    const red = cat({}, "XY", ["O"]);
    expect(hiding(red, "B")).toEqual(hiddenBy(["orangeHidesB"], ["inferred"]));
    expect(hiding(red, "A")).toEqual(hiddenBy(["orangeHidesA"]));
    expect(hiding(cat({ I: ["I", "i"] }, "XY", ["O"]), "A")).toEqual(inView);
  });

  test("ticking hides T, stated, and Sp, classical and unverified", () => {
    const ticked = cat({ Ti: ["TiA", "TiA"] });
    expect(hiding(ticked, "T")).toEqual(hiddenBy(["tickedHidesT"], ["stated"]));
    expect(hiding(ticked, "Sp")).toEqual(
      hiddenBy(["tickedHidesSp"], ["classical", "unverified"]),
    );
  });

  test("a/a hides the pattern but in the orange patches of a tortoiseshell", () => {
    const solid = cat({ A: ["a", "a"] });
    expect(hiding(solid, "T")).toEqual(hiddenBy(["solidHidesPattern"]));
    expect(hiding(solid, "Ti")).toEqual(hiddenBy(["solidHidesPattern"]));
    const tortie = cat({ A: ["a", "a"] }, "XX", ["O", "o"]);
    expect(hiding(tortie, "T")).toEqual(inView);
    expect(hiding(tortie, "B")).toEqual(inView);
  });
});

describe("combinations and their representatives", () => {
  test("the wild type's combination: XY o, and the class of each wild-type pair", () => {
    // sex, B, C, D, I, A, T, Ti, Sp, KIT, L, by their place in SEX_STATES and CLASSES.
    expect(combinationOf(wildType("XY"))).toEqual([
      0, 0, 0, 0, 1, 0, 0, 2, 1, 4, 0,
    ]);
  });

  test("a combination reads the X chromosomes in either order", () => {
    expect(combinationOf(cat({}, "XX", ["o", "O"]))[0]).toBe(4);
    expect(combinationOf(cat({}, "XXY", ["O", "o"]))[0]).toBe(5);
  });

  test("each class is drawn by its pair with most wild-type alleles, then the first in order of dominance", () => {
    const genotype = representativeOf(
      combinationOf(
        cat(
          {
            B: ["b", "bl"],
            C: ["cb", "c"],
            I: ["I", "I"],
            A: ["a", "a"],
            T: ["tb", "tb"],
            Ti: ["TiA", "TiA"],
            Sp: ["Sp", "Sp"],
            KIT: ["W", "S"],
            L: ["l", "l"],
          },
          "XX",
          ["O", "o"],
        ),
      ),
    );
    expect(genotype).toEqual({
      autosomes: {
        A: ["a", "a"],
        B: ["b", "b"],
        C: ["cb", "cb"],
        D: ["D", "D"],
        I: ["I", "i"],
        T: ["tb", "tb"],
        Ti: ["TiA", "TiA"],
        Sp: ["Sp", "sp"],
        KIT: ["W", "wwt"],
        L: ["l", "l"],
      },
      sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
    });
    const spotting = representativeOf(combinationOf(cat({ KIT: ["S", "wg"] })));
    expect(spotting.autosomes.KIT).toEqual(["S", "wwt"]);
  });
});

describe("the tables and their pieces", () => {
  const results = TABLE_PIECES.map(makePiece);
  const tables = tablesFrom(results);

  test("17,504 combinations in 15 pieces of at most 1,200: 7,352 of the questions, 10,152 of the hidings", () => {
    const counts = TABLE_PIECES.map(combinationsIn);
    expect(counts.every((count) => count <= 1200)).toBe(true);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(17_504);
    expect(TABLE_PIECES).toHaveLength(15);
  });

  test("a piece made twice is the same", () => {
    const [first] = TABLE_PIECES;
    expect(first).toBeDefined();
    if (first !== undefined) expect(makePiece(first)).toEqual(results[0]);
  });

  test("the tables refuse a missing piece, a defect", () => {
    expect(() => tablesFrom(results.slice(1))).toThrow(/cat_coat defect/);
    expect(() => makePiece({ id: "no such piece" })).toThrow(/cat_coat defect/);
  });

  test("the tables and a piece's result are opaque, and a result not made by makePiece is refused", () => {
    expect(Object.keys(tables)).toEqual(["ready"]);
    const [first, ...rest] = results;
    expect(first === undefined ? [] : Object.keys(first)).toEqual(["id"]);
    const forged = { id: first?.id ?? "" };
    expect(() => tablesFrom([forged, ...rest])).toThrow(
      /cat_coat defect: the piece .* was not made by makePiece/,
    );
  });

  test("every question's answers fit below the bits of the visibility and of chance", () => {
    expect(answersFit(Object.values(ANSWERS))).toBe(true);
    const thirteen = Array.from({ length: 13 }, (_, i) => `answer${String(i)}`);
    expect(answersFit([thirteen])).toBe(false);
  });

  test("a combination's answers and hidings in the tables are those of its cats", () => {
    const white = cat({ KIT: ["W", "S"], C: ["cb", "c"] }, "XX", ["O", "o"]);
    const combination = combinationOf(white);
    const norm = reactionNorm(white);
    expect(tableAnswers(tables, "white", combination)).toBe(
      catAnswers(norm).white,
    );
    expect(tableAnswers(tables, "eyes", combination)).toEqual(
      chance("bothBlue", "odd", "neitherBlue"),
    );
    expect(tableAnswers(tables, "sex", combination)).toEqual(shown("female"));
    expect(tableHiding(tables, "O", combination)).toEqual(hiddenBy(["kit"]));
    const tortie = combinationOf(cat({ A: ["a", "a"] }, "XX", ["O", "o"]));
    expect(tableAnswers(tables, "pattern", tortie)).toEqual(shown("mackerel"));
    expect(tableHiding(tables, "T", tortie)).toEqual(inView);
  });
});
