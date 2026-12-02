import { describe, expect, test } from "vitest";
import paletteJson from "../data/palette.json";
import type { Autosomes, Genotype } from "../core/genotype.ts";
import { ALLELES, type AlleleOf, type Alleles } from "../core/loci.ts";
import type { EyeColour } from "../core/phenotype.ts";
import { reactionNorm } from "../core/reactionNorm.ts";
import {
  eumelaninColour,
  type Palette,
  phaeomelaninColour,
  readPalette,
} from "./palette.ts";

/** The palette of the file, read; the test fails when it is refused. */
function palette(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
}

/** palette.json with one value replaced at a path of keys. */
function withValue(path: readonly string[], value: unknown): unknown {
  const copy: unknown = structuredClone(paletteJson);
  let node: unknown = copy;
  for (const key of path.slice(0, -1)) {
    node = isRecord(node) ? node[key] : undefined;
  }
  const last = path.at(-1);
  if (!isRecord(node) || last === undefined) throw new Error("bad path");
  if (value === undefined) {
    // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- the test removes a key on purpose
    delete node[last];
  } else {
    node[last] = value;
  }
  return copy;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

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

/** Every pair of alleles of a list, in one order. */
function pairs<X>(alleles: readonly X[]): Alleles<X>[] {
  return alleles.flatMap((first, index) =>
    alleles.slice(index).map((second): Alleles<X> => [first, second]),
  );
}

/** Every genotype over B, C, D and KIT, wild type elsewhere, XX O/o. */
function genotypes(): Genotype[] {
  const out: Genotype[] = [];
  for (const B of pairs<AlleleOf["B"]>(ALLELES.B)) {
    for (const C of pairs<AlleleOf["C"]>(ALLELES.C)) {
      for (const D of pairs<AlleleOf["D"]>(ALLELES.D)) {
        for (const KIT of pairs<AlleleOf["KIT"]>(ALLELES.KIT)) {
          out.push({
            autosomes: { ...WILD, B, C, D, KIT },
            sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
          });
        }
      }
    }
  }
  return out;
}

describe("palette.json", () => {
  test("is read, with the colours of the domain spec, the thresholds and the patch counts calibrated", () => {
    const read = palette();
    expect(read.version).toBe(4);
    expect(read.eumelanin).toEqual({
      black: "#1F1B1A",
      blue: "#6F7A86",
      chocolate: "#4B2E22",
      lilac: "#A8999C",
      cinnamon: "#8A5630",
      fawn: "#C7AA92",
    });
    expect(read.phaeomelanin).toEqual({ red: "#D9822B", cream: "#EFCF9E" });
    expect(read.sealShift).toEqual([27, 14, 6]);
    expect(read.mixing).toEqual({
      tan: "#C9A06A",
      nearWhite: "#E4E4E1",
      tabbyGround: 35,
      silverGround: 35,
      orangeGroundLightened: 15,
      orangePatternDarkened: 25,
      cameoGround: 20,
    });
    expect(read.pointK).toEqual({ point: 85, mink: 55, sepia: 25 });
    expect(read.eyes).toEqual({
      gold: "#C9962E",
      blue: "#6FA8DC",
      aqua: "#6FB7A8",
      paleBlue: "#B9D3E6",
    });
    expect(read.artwork.pointBody).toBe("#F1E6D3");
    expect(read.whiteThreshold).toEqual([
      10, 18, 22, 34, 50, 59, 65, 73, 85, 92,
    ]);
    expect(read.tortiePatches.small).toEqual({
      count: 52,
      minRadius: 18,
      maxRadius: 34,
    });
    expect(read.tortiePatches.large).toEqual({
      count: 13,
      minRadius: 40,
      maxRadius: 70,
    });
  });

  test("the warmth has five levels for the tan, the red and the cream, level 3 the domain spec's", () => {
    const { warmth } = palette();
    expect(warmth.tan).toHaveLength(5);
    expect(warmth.tan[2]).toBe("#C9A06A");
    expect(warmth.red[2]).toBe("#D9822B");
    expect(warmth.cream[2]).toBe("#EFCF9E");
  });

  test("black shifted to seal gives the domain spec's seal, #3A2920", () => {
    const { sealShift } = palette();
    // #1F1B1A is (31, 27, 26); seal #3A2920 is (58, 41, 32).
    expect([31 + sealShift[0], 27 + sealShift[1], 26 + sealShift[2]]).toEqual([
      58, 41, 32,
    ]);
  });

  test("has a value for every eumelanin, phaeomelanin, eye colour and restriction the core can give", () => {
    const read = palette();
    const eyeColours = [
      "blue",
      "aqua",
      "gold",
      "paleBlue",
    ] as const satisfies readonly EyeColour[];
    for (const eyeColour of eyeColours) {
      expect(read.eyes[eyeColour]).toMatch(/^#[0-9A-F]{6}$/u);
    }
    let coloured = 0;
    for (const genotype of genotypes()) {
      const norm = reactionNorm(genotype);
      if (norm.eyes.kind === "forced") {
        expect(read.eyes[norm.eyes.colour]).toMatch(/^#[0-9A-F]{6}$/u);
      }
      if (norm.coat.kind !== "coloured") continue;
      coloured += 1;
      const coat = norm.coat;
      const eumelanin = eumelaninColour(coat.eumelanin, coat.dilute);
      expect(read.eumelanin[eumelanin]).toMatch(/^#[0-9A-F]{6}$/u);
      expect(read.details[eumelanin].nose).toMatch(/^#[0-9A-F]{6}$/u);
      expect(read.phaeomelanin[phaeomelaninColour(coat.dilute)]).toMatch(
        /^#[0-9A-F]{6}$/u,
      );
      if (coat.tyr !== "full") {
        expect(read.pointK[coat.tyr]).toBeGreaterThan(0);
      }
    }
    expect(coloured).toBeGreaterThan(0);
  });
});

describe("readPalette refuses", () => {
  test.each<[string, unknown, object]>([
    ["what is not an object", [], { kind: "notAnObject", path: "" }],
    [
      "a missing key",
      withValue(["eyes", "paleBlue"], undefined),
      { kind: "missingField", path: "eyes.paleBlue" },
    ],
    [
      "an unknown key",
      withValue(["eyes", "violet"], { value: "#8040C0", source: "x" }),
      { kind: "unknownField", path: "eyes.violet" },
    ],
    [
      "a colour that is not #rrggbb",
      withValue(["eumelanin", "black", "value"], "#1F1B1"),
      {
        kind: "invalidColour",
        path: "eumelanin.black.value",
        found: '"#1F1B1"',
      },
    ],
    [
      "a colour written with var()",
      withValue(["details", "black", "nose"], "var(--nose)"),
      {
        kind: "invalidColour",
        path: "details.black.nose",
        found: '"var(--nose)"',
      },
    ],
    [
      "a share that is not a whole number",
      withValue(["mixing", "tabbyGround", "value"], 35.5),
      {
        kind: "invalidShare",
        path: "mixing.tabbyGround.value",
        found: "35.5",
      },
    ],
    [
      "a share over 100",
      withValue(["pointK", "point", "value"], 101),
      { kind: "invalidShare", path: "pointK.point.value", found: "101" },
    ],
    [
      "a threshold table that does not rise",
      withValue(
        ["whiteThreshold", "tPercent"],
        [20, 35, 45, 52, 60, 60, 72, 80, 88, 95],
      ),
      {
        kind: "thresholdsNotRising",
        path: "whiteThreshold.tPercent",
        found: "[20,35,45,52,60,60,72,80,88,95]",
      },
    ],
    [
      "a threshold table without ten grades",
      withValue(["whiteThreshold", "tPercent"], [20, 35]),
      {
        kind: "invalidField",
        path: "whiteThreshold.tPercent",
        found: "[20,35]",
      },
    ],
    [
      "a row of warmth without five levels",
      withValue(["warmth", "tan"], ["#AB987F", "#C9A06A"]),
      {
        kind: "invalidField",
        path: "warmth.tan",
        found: '["#AB987F","#C9A06A"]',
      },
    ],
    [
      "a row of warmth whose level 3 is not the palette's colour",
      withValue(
        ["warmth", "red"],
        ["#DD9C52", "#DB8F3E", "#D9822C", "#CF7024", "#C4601E"],
      ),
      {
        kind: "invalidField",
        path: "warmth.red",
        found: '["#DD9C52","#DB8F3E","#D9822C","#CF7024","#C4601E"]',
      },
    ],
    [
      "a colour of the warmth that is not #rrggbb",
      withValue(
        ["warmth", "cream"],
        ["#F0DAB6", "#EFD4AA", "#EFCF9E", "#EDC690", "cream"],
      ),
      { kind: "invalidColour", path: "warmth.cream.4", found: '"cream"' },
    ],
    [
      "a source that is not a text",
      withValue(["eyes", "gold", "source"], 1),
      { kind: "invalidField", path: "eyes.gold.source", found: "1" },
    ],
    [
      "a version that is not a positive integer",
      withValue(["version"], 0),
      { kind: "invalidField", path: "version", found: "0" },
    ],
    [
      "a seal shift that is not three channels",
      withValue(["sealShift", "value"], [27, 14]),
      { kind: "invalidField", path: "sealShift.value", found: "[27,14]" },
    ],
    [
      "a patch size whose smallest radius passes the largest",
      withValue(["tortiePatches", "small", "minRadius"], 40),
      {
        kind: "invalidField",
        path: "tortiePatches.small",
        found: '{"count":52,"minRadius":40,"maxRadius":34}',
      },
    ],
    [
      "an empty patch field",
      withValue(["tortiePatches", "field"], []),
      { kind: "invalidField", path: "tortiePatches.field", found: "[]" },
    ],
    [
      "a colour with characters after its six digits",
      withValue(["eumelanin", "black", "value"], "#1F1B1Azz"),
      {
        kind: "invalidColour",
        path: "eumelanin.black.value",
        found: '"#1F1B1Azz"',
      },
    ],
    [
      "a share below 0",
      withValue(["mixing", "silverGround", "value"], -1),
      { kind: "invalidShare", path: "mixing.silverGround.value", found: "-1" },
    ],
    [
      "a threshold above 100",
      withValue(
        ["whiteThreshold", "tPercent"],
        [12, 24, 32, 42, 57, 69, 76, 82, 86, 101],
      ),
      {
        kind: "invalidField",
        path: "whiteThreshold.tPercent",
        found: "[12,24,32,42,57,69,76,82,86,101]",
      },
    ],
    [
      "a threshold of 0",
      withValue(
        ["whiteThreshold", "tPercent"],
        [0, 24, 32, 42, 57, 69, 76, 82, 86, 93],
      ),
      {
        kind: "invalidField",
        path: "whiteThreshold.tPercent",
        found: "[0,24,32,42,57,69,76,82,86,93]",
      },
    ],
    [
      "a seal shift with a channel above 255",
      withValue(["sealShift", "value"], [27, 14, 256]),
      { kind: "invalidField", path: "sealShift.value", found: "[27,14,256]" },
    ],
    [
      "a seal shift with a negative channel",
      withValue(["sealShift", "value"], [-1, 14, 6]),
      { kind: "invalidField", path: "sealShift.value", found: "[-1,14,6]" },
    ],
    [
      "an ellipse of the patch field with a radius of 0",
      withValue(
        ["tortiePatches", "field"],
        [{ cx: 150, cy: 134, rx: 0, ry: 102 }],
      ),
      { kind: "invalidField", path: "tortiePatches.field[0].rx", found: "0" },
    ],
    [
      "an empty source",
      withValue(["eyes", "gold", "source"], ""),
      { kind: "invalidField", path: "eyes.gold.source", found: '""' },
    ],
    [
      "a row of details whose source is not a text",
      withValue(["details", "blue", "source"], null),
      { kind: "invalidField", path: "details.blue.source", found: "null" },
    ],
  ])("%s", (_, json, error) => {
    expect(readPalette(json)).toEqual({ ok: false, error });
  });
});
