/**
 * The diagram of the index, in node (`docs/specs/apps/genes/diagram.md`,
 * section 8): its placement names every locus once, each stage has its
 * words in both languages; and each row of section 5, the loci greyed in
 * each cat, read from the reaction norm of its genotype.
 */
import { describe, expect, test } from "vitest";
import diagramJson from "../../data/genePages/diagram.json";
import geneDiagram from "../../data/i18n/geneDiagram.json";
import sources from "../../data/sources.json";
import type {
  Autosomes,
  Genotype,
  SexChromosomes,
} from "../../core/genotype.ts";
import { LOCI } from "../../core/loci.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { diagram, diagramOrder, readDiagram } from "./diagram.ts";
import { hiddenLoci, locusInView } from "./locusInView.ts";

const WILD: Autosomes = {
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
};
const XY: SexChromosomes = { complement: "XY", x: [{ O: "o" }] };
const OY: SexChromosomes = { complement: "XY", x: [{ O: "O" }] };
const OO: SexChromosomes = { complement: "XX", x: [{ O: "O" }, { O: "O" }] };
const Oo: SexChromosomes = { complement: "XX", x: [{ O: "O" }, { O: "o" }] };
const OoY: SexChromosomes = {
  complement: "XXY",
  x: [{ O: "O" }, { O: "o" }],
};

function cat(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = XY,
): Genotype {
  return { autosomes: { ...WILD, ...changes }, sexChromosomes };
}

describe("the data of the diagram", () => {
  test("diagram.json names every locus exactly once, in KIT's place and six groups, two lanes", () => {
    expect(diagramOrder().toSorted()).toEqual([...LOCI].toSorted());
    expect(diagram().stages.map(({ id }) => id)).toEqual([
      "cells",
      "switch",
      "make",
      "dark",
      "transport",
      "pattern",
      "banding",
    ]);
    // The order read: KIT, the pigment lane on top, the pattern lane
    // under it, A last in it (the owner, 2 December 2026).
    expect(diagramOrder()).toEqual([
      "KIT",
      "O",
      "C",
      "B",
      "D",
      "Ti",
      "T",
      "Sp",
      "A",
      "I",
      "L",
    ]);
  });

  test("a file with a locus that does not exist is refused", () => {
    expect(readDiagram({ ...diagramJson, outside: ["I", "X"] })).toMatchObject({
      ok: false,
      error: { kind: "locus", found: "X" },
    });
  });

  test("every stage and every locus outside the order has its words", () => {
    const keys = new Set(Object.keys(geneDiagram));
    for (const { id } of diagram().stages) {
      expect(keys.has(`geneDiagram.stage.${id}`), id).toBe(true);
    }
    for (const locus of diagram().outside) {
      expect(keys.has(`geneDiagram.outside.${locus}`), locus).toBe(true);
    }
  });

  test("every source the files name exists", () => {
    const ids = new Set(Object.keys(sources));
    for (const source of diagramJson.sources) {
      expect(ids.has(source), source).toBe(true);
    }
    for (const [key, entry] of Object.entries(geneDiagram)) {
      expect(entry.sources.length, key).toBeGreaterThan(0);
      for (const source of entry.sources) {
        expect(ids.has(source), `${key}: ${source}`).toBe(true);
      }
    }
  });
});

/** The greyed loci of a cat, as the box writes them: "B [inferred]", "T in nonOrange". */
function greyed(genotype: Genotype): string[] {
  const norm = reactionNorm(genotype);
  return diagramOrder().flatMap((locus) => {
    const state = locusInView(norm, locus);
    switch (state.kind) {
      case "shows":
        return [];
      case "actsOnEyes":
        return [`${locus} acts on the eyes`];
      case "hidden":
        return [
          [
            locus,
            ...(state.marks.length > 0 ? [`[${state.marks.join(",")}]`] : []),
          ].join(" "),
        ];
      case "hiddenIn":
        return [
          [
            locus,
            `in ${state.area}`,
            ...(state.marks.length > 0 ? [`[${state.marks.join(",")}]`] : []),
          ].join(" "),
        ];
    }
  });
}

describe("the loci greyed in each state of section 5", () => {
  const ALL_BUT = (...shown: string[]): string[] =>
    diagramOrder().filter((locus) => !shown.includes(locus));
  /** Sorts the greyed entries in the order of the diagram, by their locus. */
  const byOrder = (x: string, y: string): number => {
    const order: readonly string[] = diagramOrder();
    return (
      order.indexOf(x.split(" ")[0] ?? "") -
      order.indexOf(y.split(" ")[0] ?? "")
    );
  };

  test.each([
    ["first open: XY, wild type", cat({}), []],
    [
      "W/w+",
      cat({ KIT: ["W", "wwt"] }),
      [...ALL_BUT("KIT", "L", "C"), "C acts on the eyes"].sort(byOrder),
    ],
    [
      "W/w+ cs/cs",
      cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }),
      ALL_BUT("KIT", "L", "C"),
    ],
    [
      "W/w+ cb/cb",
      cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] }),
      ALL_BUT("KIT", "L"),
    ],
    [
      "c/c",
      cat({ C: ["c", "c"] }),
      ["KIT", "O [inferred]", "B", "D", "Ti", "T", "Sp", "A", "I"],
    ],
    [
      "W/w+ c/c",
      cat({ KIT: ["W", "wwt"], C: ["c", "c"] }),
      ALL_BUT("KIT", "L", "C"),
    ],
    ["a/a", cat({ A: ["a", "a"] }), ["Ti", "T", "Sp"]],
    ["O/Y", cat({}, OY), ["B [inferred]", "A"]],
    ["XX O/O", cat({}, OO), ["B [inferred]", "A"]],
    ["O/Y a/a", cat({ A: ["a", "a"] }, OY), ["B [inferred]", "A"]],
    ["O/Y I/i", cat({ I: ["I", "i"] }, OY), ["B [inferred]"]],
    ["XX O/o", cat({}, Oo), ["B in orange [inferred]", "A in orange"]],
    [
      "XX O/o a/a",
      cat({ A: ["a", "a"] }, Oo),
      [
        "B in orange [inferred]",
        "Ti in nonOrange",
        "T in nonOrange",
        "Sp in nonOrange",
        "A in orange",
      ],
    ],
    ["XXY O/o/Y", cat({}, OoY), ["B in orange [inferred]", "A in orange"]],
    [
      "XX O/o W/w+",
      cat({ KIT: ["W", "wwt"] }, Oo),
      [...ALL_BUT("KIT", "L", "C"), "C acts on the eyes"].sort(byOrder),
    ],
    [
      "W/w+ C/cs",
      cat({ KIT: ["W", "wwt"], C: ["C", "cs"] }),
      [...ALL_BUT("KIT", "L", "C"), "C acts on the eyes"].sort(byOrder),
    ],
    ["cs/cs, pointed", cat({ C: ["cs", "cs"] }), []],
    ["TiA/Ti+", cat({ Ti: ["TiA", "Tiwt"] }), ["T [assumed]", "Sp [assumed]"]],
    [
      "TiA/TiA",
      cat({ Ti: ["TiA", "TiA"] }),
      ["T [stated]", "Sp [classical,unverified]"],
    ],
    ["tb/tb", cat({ T: ["tb", "tb"] }), ["Sp [assumed]"]],
    ["S/w+", cat({ KIT: ["S", "wwt"] }), []],
  ] as const)("%s", (_name, genotype, expected) => {
    expect(greyed(genotype)).toEqual(expected);
  });
});

describe("the announcement's groups", () => {
  test("XX O/o a/a: A and B in the orange patches, Ti, T and Sp in the non-orange ones, nothing in the whole cat", () => {
    const groups = hiddenLoci(reactionNorm(cat({ A: ["a", "a"] }, Oo)));
    expect(groups.hidden).toEqual([]);
    expect(groups.orange.map(({ locus }) => locus)).toEqual(["B", "A"]);
    expect(groups.orange[0]?.marks).toEqual(["inferred"]);
    expect(groups.nonOrange.map(({ locus }) => locus)).toEqual([
      "Ti",
      "T",
      "Sp",
    ]);
  });
});
