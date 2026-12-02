import fc from "fast-check";
import { describe, expect, test } from "vitest";
import catSvg from "../../assets/cat/cat.svg?raw";
import paletteJson from "../data/palette.json";
import type { Autosomes, Genotype, SexChromosomes } from "../core/genotype.ts";
import { type Phenotype, phenotype } from "../core/phenotype.ts";
import { LOCI, type LocusId, type OAllele, WILD_TYPE } from "../core/loci.ts";
import { allelesInView, reactionNorm } from "../core/reactionNorm.ts";
import { genotypeArbitrary } from "../core/testSupport.ts";
import { type Palette, readPalette } from "./palette.ts";
import {
  coverage,
  gridOfField,
  type Point,
  polygon,
} from "./testing/tortieCoverage.ts";
import {
  CAT_PROPERTIES,
  type CatPlan,
  planCat,
  samePlan,
  TOGGLED_LAYERS,
  type ToggledLayer,
} from "./planCat.ts";

/** The palette of the file; the test fails when it is refused. */
function readFilePalette(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
}

const PALETTE = readFilePalette();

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

const MALE_O: SexChromosomes = { complement: "XY", x: [{ O: "o" }] };
const MALE_RED: SexChromosomes = { complement: "XY", x: [{ O: "O" }] };
const FEMALE_TORTIE: SexChromosomes = {
  complement: "XX",
  x: [{ O: "O" }, { O: "o" }],
};

/** A cat wild type but at the pairs given, an XY o male unless said. */
function genotype(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE_O,
): Genotype {
  return { autosomes: { ...WILD, ...changes }, sexChromosomes };
}

/**
 * The seed of a cat when the test names none: seed 7 draws the middle
 * warmth, level 3, whose colours are the domain spec's, so the colours
 * worked by hand below hold (plan-cat.md, section 2, "The warmth").
 */
const MIDDLE_SEED = 7;

/** The phenotype of a genotype for a seed. */
function cat(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE_O,
  seed = MIDDLE_SEED,
): Phenotype {
  return phenotype(reactionNorm(genotype(changes, sexChromosomes)), { seed });
}

/** The plan of a cat wild type but at the pairs given. */
function plan(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE_O,
  seed = MIDDLE_SEED,
): CatPlan {
  return planCat(cat(changes, sexChromosomes, seed), PALETTE);
}

/**
 * The genotypes with one copy of `allele` at `locus` replaced by the other
 * allele of the pair, or by the wild type, each that differs from it.
 */
function withOneCopyReplaced(
  g: Genotype,
  locus: LocusId,
  allele: string,
): Genotype[] {
  if (locus === "O") {
    const { x } = g.sexChromosomes;
    const index = x.findIndex((chromosome) => chromosome.O === allele);
    const other = x.find((_, i) => i !== index)?.O;
    return [...new Set([other, WILD_TYPE.O])]
      .filter((z): z is OAllele => z !== undefined && z !== allele)
      .map((z) => ({
        ...g,
        sexChromosomes: withO(g.sexChromosomes, index, z),
      }));
  }
  const pair: readonly string[] = g.autosomes[locus];
  const index = pair.indexOf(allele);
  const other = pair[1 - index];
  return [...new Set([other, WILD_TYPE[locus]])]
    .filter((z) => z !== undefined && z !== allele)
    .map((z): Genotype => {
      // Each replacement is an allele of the same locus, its partner or
      // its wild type, so the pair stays a pair of that locus.
      const replaced = pair.map((a, i) => (i === index ? z : a));
      return {
        ...g,
        autosomes: { ...g.autosomes, [locus]: replaced },
      };
    });
}

/** The sex chromosomes with the X at `index` carrying `allele` at O. */
function withO(
  sex: SexChromosomes,
  index: number,
  allele: OAllele,
): SexChromosomes {
  switch (sex.complement) {
    case "XY":
      return { complement: "XY", x: [{ O: allele }] };
    case "XX":
    case "XXY":
      return {
        complement: sex.complement,
        x: index === 0 ? [{ O: allele }, sex.x[1]] : [sex.x[0], { O: allele }],
      };
  }
}

/** The toggled layers a plan shows. */
function shownLayers(catPlan: CatPlan): ToggledLayer[] {
  return TOGGLED_LAYERS.filter((layer) => catPlan.shown[layer]);
}

/** A calico, O/o a/a S/w+, with a seed. */
function calico(seed: number): CatPlan {
  return plan({ A: ["a", "a"], KIT: ["S", "wwt"] }, FEMALE_TORTIE, seed);
}

describe("planCat, the first test", () => {
  test("the wild type of warmth 3 is a short-haired brown mackerel tabby with gold eyes and its warmth seeded", () => {
    const wild = plan({});
    expect(wild.hair).toBe("short");
    expect(wild.pattern).toBe("pattern-mackerel");
    expect(wild.tortiePattern).toBeNull();
    expect(shownLayers(wild)).toEqual(["layer-pattern"]);
    // mix(#1F1B1A, #C9A06A, 35): (35·31 + 65·201 + 50) / 100 = 142 = 0x8E,
    // (35·27 + 65·160 + 50) / 100 = 113 = 0x71, (35·26 + 65·106 + 50) / 100 = 78 = 0x4E.
    expect(wild.properties["--ground"]).toBe("#8E714E");
    expect(wild.properties["--pattern"]).toBe("#1F1B1A");
    expect(wild.properties["--eye-left"]).toBe("#C9962E");
    expect(wild.properties["--eye-right"]).toBe("#C9962E");
    expect(wild.tortieBlobs).toEqual([]);
    expect(wild.white).toBeNull();
    expect(wild.seeded).toEqual(["warmth"]);
  });
});

describe("planCat, the warmth (spec, section 2)", () => {
  test("the wild type of warmth 2 (seed 1) mixes its ground with the tan of level 2", () => {
    const wild = plan({}, MALE_O, 1);
    expect(PALETTE.warmth.tan[1]).toBe("#BA9C75");
    // mix(#1F1B1A, #BA9C75, 35): (35·31 + 65·186 + 50) / 100 = 132 = 0x84,
    // (35·27 + 65·156 + 50) / 100 = 111 = 0x6F, (35·26 + 65·117 + 50) / 100 = 85 = 0x55.
    expect(wild.properties["--ground"]).toBe("#846F55");
    expect(wild.properties["--pattern"]).toBe("#1F1B1A");
    expect(wild.seeded).toEqual(["warmth"]);
  });

  test("O/Y of warmth 2 (seed 1) takes the red of level 2, lightened 15 and darkened 25", () => {
    const red = plan({}, MALE_RED, 1);
    expect(PALETTE.warmth.red[1]).toBe("#DB8F3E");
    // mix(white, (219, 143, 62), 15) = (224, 160, 91); mix(black, it, 25) = (164, 107, 47).
    expect(red.properties["--ground"]).toBe("#E0A05B");
    expect(red.properties["--pattern"]).toBe("#A46B2F");
  });

  test("a solid black a/a cat leaves nothing to the seed", () => {
    expect(plan({ A: ["a", "a"] }, MALE_O, 1).seeded).toEqual([]);
  });

  test("a silver tabby and a cameo have the same colours for every seed", () => {
    for (const [changes, sex] of [
      [{ I: ["I", "i"] }, MALE_O],
      [{ I: ["I", "i"] }, MALE_RED],
    ] as const) {
      const first = plan(changes, sex, 0);
      expect(first.seeded).toEqual([]);
      for (const seed of [1, 2, 7, 15]) {
        expect(samePlan(first, plan(changes, sex, seed))).toBe(true);
      }
    }
  });
});

describe("planCat, the layers and the colours", () => {
  test("cs/cs black is seal: the pattern #3A2920, the ground mixed from it, k 0.85, blue eyes", () => {
    const seal = plan({ C: ["cs", "cs"] });
    expect(shownLayers(seal)).toEqual(["layer-pattern", "layer-point"]);
    expect(seal.properties["--pattern"]).toBe("#3A2920");
    // mix(#3A2920, #C9A06A, 35) = (151, 118, 80).
    expect(seal.properties["--ground"]).toBe("#977650");
    expect(seal.properties["--point-k"]).toBe("0.85");
    expect(seal.properties["--point-body"]).toBe("#F1E6D3");
    expect(seal.properties["--eye-left"]).toBe("#6FA8DC");
  });

  test("blue under point is shifted like black: #6F7A86 becomes #8A888C", () => {
    const bluePoint = plan({ C: ["cs", "cs"], D: ["d", "d"], A: ["a", "a"] });
    expect(bluePoint.properties["--ground"]).toBe("#8A888C");
    expect(shownLayers(bluePoint)).toEqual(["layer-point"]);
  });

  test("mink is k 0.55 with aqua eyes, sepia k 0.25 with gold eyes", () => {
    const mink = plan({ C: ["cb", "cs"] });
    expect(mink.properties["--point-k"]).toBe("0.55");
    expect(mink.properties["--eye-right"]).toBe("#6FB7A8");
    const sepia = plan({ C: ["cb", "cb"] });
    expect(sepia.properties["--point-k"]).toBe("0.25");
    expect(sepia.properties["--eye-right"]).toBe("#C9962E");
    expect(shownLayers(sepia)).toEqual(["layer-pattern", "layer-point"]);
  });

  test("black under mink and under sepia is shifted to seal as under point: --pattern #3A2920", () => {
    expect(plan({ C: ["cb", "cs"] }).properties["--pattern"]).toBe("#3A2920");
    expect(plan({ C: ["cb", "cb"] }).properties["--pattern"]).toBe("#3A2920");
  });

  test("a red point keeps its phaeomelanin unshifted: --ground #DF954B, --pattern #A36220", () => {
    const redPoint = plan({ C: ["cs", "cs"] }, MALE_RED);
    expect(redPoint.properties["--ground"]).toBe("#DF954B");
    expect(redPoint.properties["--pattern"]).toBe("#A36220");
    expect(redPoint.properties["--point-k"]).toBe("0.85");
  });

  test("a blue a/a cat has the details of blue: nose #5E6670, mouth #3A4048, whiskers #E4E6E8", () => {
    const blue = plan({ A: ["a", "a"], D: ["d", "d"] });
    expect(blue.properties["--ground"]).toBe("#6F7A86");
    expect(blue.properties["--nose"]).toBe("#5E6670");
    expect(blue.properties["--face-line"]).toBe("#3A4048");
    expect(blue.properties["--whisker"]).toBe("#E4E6E8");
  });

  test("W/W with seed 4 has odd eyes: the left gold, the right blue", () => {
    const odd = plan({ KIT: ["W", "W"] }, MALE_O, 4);
    expect(odd.properties["--eye-left"]).toBe("#C9962E");
    expect(odd.properties["--eye-right"]).toBe("#6FA8DC");
    expect(odd.seeded).toEqual(["eyes"]);
  });

  test("a full-colour cat does not pale its body: k 0", () => {
    expect(plan({}).properties["--point-k"]).toBe("0");
  });

  test("a/a black hides the pattern and is solid #1F1B1A", () => {
    const black = plan({ A: ["a", "a"] });
    expect(shownLayers(black)).toEqual([]);
    expect(black.pattern).toBeNull();
    expect(black.properties["--ground"]).toBe("#1F1B1A");
    expect(black.properties["--nose"]).toBe(PALETTE.details.black.nose);
  });

  test("chocolate and lilac a/a are solid #4B2E22 and #A8999C", () => {
    expect(plan({ A: ["a", "a"], B: ["b", "b"] }).properties["--ground"]).toBe(
      "#4B2E22",
    );
    expect(
      plan({ A: ["a", "a"], B: ["b", "b"], D: ["d", "d"] }).properties[
        "--ground"
      ],
    ).toBe("#A8999C");
  });

  test("O/Y red shows its pattern, the ground lightened 15 and the pattern darkened 25", () => {
    const red = plan({}, MALE_RED);
    expect(shownLayers(red)).toEqual(["layer-pattern"]);
    expect(red.pattern).toBe("pattern-mackerel");
    expect(red.properties["--ground"]).toBe("#DF954B");
    expect(red.properties["--pattern"]).toBe("#A36220");
    expect(red.properties["--nose"]).toBe(PALETTE.details.orange.nose);
  });

  test("a red a/a cat shows its pattern at full contrast", () => {
    const red = plan({ A: ["a", "a"] }, MALE_RED);
    expect(shownLayers(red)).toEqual(["layer-pattern"]);
    expect(red.properties["--pattern"]).toBe("#A36220");
  });

  test("O/Y cream gives #F1D6AD and #B39B77", () => {
    const cream = plan({ D: ["d", "d"] }, MALE_RED);
    expect(cream.properties["--ground"]).toBe("#F1D6AD");
    expect(cream.properties["--pattern"]).toBe("#B39B77");
  });

  test("a silver tabby's ground is mixed toward the near white", () => {
    const silver = plan({ I: ["I", "i"] });
    // mix(#1F1B1A, #E4E4E1, 35) = (159, 158, 155).
    expect(silver.properties["--ground"]).toBe("#9F9E9B");
    expect(silver.properties["--pattern"]).toBe("#1F1B1A");
    expect(shownLayers(silver)).toEqual(["layer-pattern"]);
  });

  test("a black smoke shows the smoke layer over solid black, with a white undercoat", () => {
    const smoke = plan({ A: ["a", "a"], I: ["I", "I"] });
    expect(shownLayers(smoke)).toEqual(["layer-smoke"]);
    expect(smoke.properties["--ground"]).toBe("#1F1B1A");
    expect(smoke.properties["--smoke-undercoat"]).toBe("#FFFFFF");
  });

  test("a cameo tabby's ground is the red mixed 20 with the near white, its pattern the red", () => {
    const cameo = plan({ I: ["I", "i"] }, MALE_RED);
    // mix(#D9822B, #E4E4E1, 20) = (226, 208, 189).
    expect(cameo.properties["--ground"]).toBe("#E2D0BD");
    expect(cameo.properties["--pattern"]).toBe("#D9822B");
  });

  test("a red smoke is coloured as orange and shows the smoke layer", () => {
    const redSmoke = plan({ A: ["a", "a"], I: ["I", "i"] }, MALE_RED);
    expect(shownLayers(redSmoke)).toEqual(["layer-pattern", "layer-smoke"]);
    expect(redSmoke.properties["--ground"]).toBe("#DF954B");
  });

  test("blotched, spotted and Ti^A/Ti^+ name their groups; Ti^A/Ti^A shows none", () => {
    expect(plan({ T: ["tb", "tb"] }).pattern).toBe("pattern-blotched");
    expect(plan({ Sp: ["Sp", "sp"] }).pattern).toBe("pattern-spotted");
    expect(plan({ Ti: ["TiA", "Tiwt"] }).pattern).toBe(
      "pattern-ticked-residual",
    );
    const ticked = plan({ Ti: ["TiA", "TiA"] });
    expect(ticked.pattern).toBeNull();
    expect(shownLayers(ticked)).toEqual([]);
  });

  test("l/l is long-haired", () => {
    expect(plan({ L: ["l", "l"] }).hair).toBe("long");
  });

  test("a tortoiseshell shows the tortie layer and its pattern, the orange area in the tortie colours", () => {
    const tortie = plan({}, FEMALE_TORTIE);
    expect(shownLayers(tortie)).toEqual([
      "layer-pattern",
      "layer-tortie",
      "use-tortie-pattern",
    ]);
    expect(tortie.pattern).toBe("pattern-mackerel");
    expect(tortie.tortiePattern).toBe("pattern-mackerel");
    expect(tortie.properties["--ground"]).toBe("#8E714E");
    expect(tortie.properties["--tortie-ground"]).toBe("#DF954B");
    expect(tortie.properties["--tortie-pattern"]).toBe("#A36220");
    expect(tortie.properties["--nose"]).toBe(PALETTE.details.black.nose);
    expect(tortie.tortieBlobs).toHaveLength(PALETTE.tortiePatches.small.count);
    expect(tortie.seeded).toEqual(["tortiePatches", "warmth"]);
  });

  test("an a/a tortoiseshell hides the pattern of the black area and keeps the orange one's", () => {
    const tortie = plan({ A: ["a", "a"] }, FEMALE_TORTIE);
    expect(shownLayers(tortie)).toEqual(["layer-tortie", "use-tortie-pattern"]);
    expect(tortie.pattern).toBeNull();
    expect(tortie.properties["--ground"]).toBe("#1F1B1A");
  });

  test("a ticked tortoiseshell hides the pattern of the orange area too", () => {
    const tortie = plan({ Ti: ["TiA", "TiA"] }, FEMALE_TORTIE);
    expect(shownLayers(tortie)).toEqual(["layer-tortie"]);
    expect(tortie.tortiePattern).toBeNull();
  });

  test("every custom property has a value", () => {
    const tortie = plan({ C: ["cs", "cs"] }, FEMALE_TORTIE);
    for (const property of CAT_PROPERTIES) {
      expect(tortie.properties[property]).not.toBe("");
    }
    expect(tortie.properties["--white"]).toBe("#FBF8F2");
    expect(tortie.properties["--outline"]).toBe("#3A2A26");
  });
});

describe("planCat, a white coat", () => {
  test.each<[string, Partial<Autosomes>, SexChromosomes]>([
    ["W/w+", { KIT: ["W", "wwt"] }, MALE_O],
    [
      "c/c, with S/S and O/o under the white",
      { C: ["c", "c"], KIT: ["S", "S"] },
      FEMALE_TORTIE,
    ],
    [
      "W and c/c, with S and O/o under the white",
      { C: ["c", "c"], KIT: ["W", "S"] },
      FEMALE_TORTIE,
    ],
  ])(
    "%s shows no toggled layer, no blobs, no white layer, every coat colour the white, and the details of white",
    (_, changes, sex) => {
      for (const seed of [0, 1, 2]) {
        const white = plan(changes, sex, seed);
        expect(shownLayers(white)).toEqual([]);
        expect(white.pattern).toBeNull();
        expect(white.tortiePattern).toBeNull();
        expect(white.tortieBlobs).toEqual([]);
        expect(white.white).toBeNull();
        expect(white.properties["--ground"]).toBe("#FBF8F2");
        expect(white.properties["--pattern"]).toBe("#FBF8F2");
        expect(white.properties["--tortie-ground"]).toBe("#FBF8F2");
        expect(white.properties["--tortie-pattern"]).toBe("#FBF8F2");
        expect(white.properties["--point-k"]).toBe("0");
        expect(white.properties["--nose"]).toBe("#F2AFA8");
        expect(white.properties["--face-line"]).toBe("#3A2A26");
        expect(white.properties["--whisker"]).toBe("#B8ADA8");
      }
    },
  );

  test("W/w+ seeds its eyes alone; an albino seeds nothing and has pale blue eyes", () => {
    expect(plan({ KIT: ["W", "wwt"] }).seeded).toEqual(["eyes"]);
    const albino = plan({ C: ["c", "c"] });
    expect(albino.seeded).toEqual([]);
    expect(albino.properties["--eye-left"]).toBe("#B9D3E6");
  });

  test("a long-haired white cat is long-haired", () => {
    expect(plan({ KIT: ["W", "wwt"], L: ["l", "l"] }).hair).toBe("long");
  });
});

describe("planCat, the white", () => {
  test("wg/wg gives gloves and nothing seeded, for seeds 0 to 99", () => {
    for (let seed = 0; seed < 100; seed += 1) {
      const gloves = plan({ KIT: ["wg", "wg"], A: ["a", "a"] }, MALE_O, seed);
      expect(gloves.white).toEqual({ kind: "gloves" });
      expect(gloves.shown["layer-white"]).toBe(true);
      expect(gloves.seeded).toEqual([]);
    }
  });

  test("a graded cat's intercept is 25 t of its grade, with two decimals", () => {
    const expected = [
      "2.50",
      "4.50",
      "5.50",
      "8.50",
      "12.50",
      "14.75",
      "16.25",
      "18.25",
      "21.25",
      "23.00",
    ];
    const seen = new Set<number>();
    for (let seed = 0; seed < 2000 && seen.size < 10; seed += 1) {
      const vanCat = cat({ KIT: ["S", "S"] }, MALE_O, seed);
      const lowCat = cat({ KIT: ["S", "wwt"] }, MALE_O, seed);
      for (const one of [vanCat, lowCat]) {
        if (one.white.kind !== "graded") throw new Error("expected graded");
        const white = planCat(one, PALETTE).white;
        if (white?.kind !== "graded") throw new Error("expected graded");
        expect(white.intercept).toBe(expected[one.white.grade - 1]);
        seen.add(one.white.grade);
      }
    }
    expect(seen.size).toBe(10);
  });

  test("grade 10 gives the intercept of its calibrated t, 0.92: 23.00", () => {
    let found = false;
    for (let seed = 0; seed < 1000 && !found; seed += 1) {
      const van = cat({ KIT: ["S", "S"] }, MALE_O, seed);
      if (van.white.kind === "graded" && van.white.grade === 10) {
        expect(planCat(van, PALETTE).white).toMatchObject({
          kind: "graded",
          intercept: "23.00",
        });
        found = true;
      }
    }
    expect(found).toBe(true);
  });

  test("the noise seed is an integer below 10,000, and differs between seeds", () => {
    const seeds = new Set<number>();
    for (let seed = 0; seed < 50; seed += 1) {
      const white = plan({ KIT: ["S", "wwt"] }, MALE_O, seed).white;
      if (white?.kind !== "graded") throw new Error("expected graded");
      expect(Number.isInteger(white.noiseSeed)).toBe(true);
      expect(white.noiseSeed).toBeGreaterThanOrEqual(0);
      expect(white.noiseSeed).toBeLessThan(10_000);
      seeds.add(white.noiseSeed);
    }
    expect(seeds.size).toBeGreaterThan(45);
  });
});

describe("planCat, the calico", () => {
  test("seed 1: its seeded parts, blobs and noise seed, pinned", () => {
    const one = calico(1);
    expect(one.seeded).toEqual([
      "whiteGrade",
      "whiteEdge",
      "tortiePatches",
      "warmth",
    ]);
    expect(shownLayers(one)).toEqual([
      "layer-tortie",
      "use-tortie-pattern",
      "layer-white",
    ]);
    expect(one.white).toEqual(CALICO_1_WHITE);
    expect(one.tortieBlobs).toEqual(CALICO_1_BLOBS);
  });

  test("seed 2 gives other blobs", () => {
    expect(calico(2).tortieBlobs).not.toEqual(calico(1).tortieBlobs);
  });

  test("O/o and o/O, in the same environment, give equal plans", () => {
    const reversed = plan(
      { A: ["a", "a"], KIT: ["S", "wwt"] },
      { complement: "XX", x: [{ O: "o" }, { O: "O" }] },
      1,
    );
    expect(reversed).toEqual(calico(1));
    expect(samePlan(reversed, calico(1))).toBe(true);
  });

  test("each blob is a closed path of eight quadratic Béziers, numbers to a tenth", () => {
    for (const blob of calico(3).tortieBlobs) {
      expect(blob).toMatch(BLOB_PATH);
    }
  });
});

/** A blob: a move, eight quadratic Béziers and a close, each number with at most one decimal. */
const NUMBER = String.raw`-?\d+(?:\.\d)?`;
const POINT = `${NUMBER},${NUMBER}`;
const BLOB_PATH = new RegExp(`^M${POINT}(?: Q${POINT} ${POINT}){8} Z$`, "u");

/** The calico of seed 1: grade 3, t 0.22 as calibrated, its noise seed drawn from the stream whiteEdge; pinned when the code first ran. */
const CALICO_1_WHITE = {
  kind: "graded" as const,
  intercept: "5.50",
  noiseSeed: 9390,
};
/** The 13 large blobs of the calico of seed 1, pinned when the code first ran. */
const CALICO_1_BLOBS: readonly string[] = [
  "M374.7,185.5 Q387.4,210.8 372.5,233.9 Q357.7,257 334.6,257.8 Q311.5,258.7 290.4,255.9 Q269.3,253 259,231.9 Q248.7,210.8 253,183.8 Q257.4,156.7 284.5,157.9 Q311.5,159.2 336.8,159.7 Q362.1,160.2 374.7,185.5 Z",
  "M371,368.5 Q375,390.3 373,414.1 Q371,437.8 347.3,445.7 Q323.5,453.6 305.5,440 Q287.5,426.3 277.5,408.3 Q267.5,390.3 272.1,366.9 Q276.8,343.6 300.1,344.5 Q323.5,345.5 345.3,346.1 Q367.1,346.7 371,368.5 Z",
  "M459.6,195.3 Q472.2,217.6 457.2,237.5 Q442.2,257.5 422.2,278.6 Q402.3,299.8 377.3,283.6 Q352.4,267.5 335.2,242.6 Q318.1,217.6 333.3,190.7 Q348.5,163.8 375.4,161.5 Q402.3,159.2 424.6,166.1 Q447,172.9 459.6,195.3 Z",
  "M283.2,362.4 Q299.1,380.7 291.5,407.3 Q284,433.9 257.4,432.2 Q230.8,430.5 210.5,425.9 Q190.2,421.3 179.2,401 Q168.3,380.7 182.4,363.6 Q196.5,346.4 213.7,323.7 Q230.8,301 249.1,322.6 Q267.3,344.2 283.2,362.4 Z",
  "M157.8,302.9 Q162.4,315.4 159.3,329.4 Q156.2,343.4 142.2,355.4 Q128.2,367.3 117,352.5 Q105.8,337.8 93.2,326.6 Q80.5,315.4 88.2,299.3 Q96,283.2 112.1,282.8 Q128.2,282.5 140.7,286.4 Q153.3,290.3 157.8,302.9 Z",
  "M166.7,258.6 Q173.9,279.2 162.8,296 Q151.8,312.8 135,322.8 Q118.2,332.9 103.4,320.8 Q88.6,308.8 73.2,294 Q57.8,279.2 72.3,263.5 Q86.8,247.8 102.5,244.2 Q118.2,240.5 138.8,239.2 Q159.4,238 166.7,258.6 Z",
  "M503.5,197.3 Q523.1,217.2 506,239.5 Q488.8,261.8 466.5,278.3 Q444.2,294.7 420.2,280 Q396.2,265.2 389.7,241.2 Q383.1,217.2 391.8,195.4 Q400.5,173.5 422.4,155.9 Q444.2,138.3 464.1,157.9 Q484,177.4 503.5,197.3 Z",
  "M239.6,216.6 Q247.8,235.1 234.8,248.8 Q221.8,262.4 208.2,275.4 Q194.5,288.4 175.5,280.8 Q156.5,273.1 153.2,254.1 Q150,235.1 152.5,215.4 Q155.1,195.7 174.8,196.6 Q194.5,197.4 213,197.8 Q231.5,198.1 239.6,216.6 Z",
  "M131.9,77.1 Q136.4,92.8 132.6,109.3 Q128.9,125.7 112.5,124.9 Q96,124.1 84.1,120.4 Q72.1,116.7 58.7,104.7 Q45.3,92.8 59,81.1 Q72.7,69.5 84.3,58.9 Q96,48.3 111.7,54.8 Q127.5,61.3 131.9,77.1 Z",
  "M532.2,117.3 Q530.5,142.1 529.8,164.5 Q529.2,187 506.7,199 Q484.3,211.1 458.6,202.3 Q432.9,193.5 424.4,167.8 Q415.9,142.1 423.3,115.3 Q430.7,88.5 457.5,83.9 Q484.3,79.3 509.1,85.9 Q534,92.4 532.2,117.3 Z",
  "M360.1,199.2 Q376.2,217.9 360.5,237 Q344.9,256.1 325.8,263.7 Q306.7,271.3 288.8,262.4 Q271,253.6 264.4,235.8 Q257.9,217.9 266.7,202.3 Q275.4,186.6 291.1,173.9 Q306.7,161.1 325.4,170.8 Q344,180.6 360.1,199.2 Z",
  "M193.6,169.7 Q200.3,188 192.9,205.5 Q185.4,223.1 167.8,227 Q150.3,231 132.9,226.9 Q115.5,222.8 111.2,205.4 Q106.8,188 109.6,169.1 Q112.4,150.1 131.4,143.4 Q150.3,136.6 168.6,144 Q186.9,151.4 193.6,169.7 Z",
  "M384.3,213.1 Q395.7,232.5 382.3,250 Q368.9,267.4 351.5,280.5 Q334,293.6 310.7,286.4 Q287.3,279.2 276.7,255.8 Q266.1,232.5 282.8,215.3 Q299.5,198 316.8,189.4 Q334,180.7 353.4,187.2 Q372.8,193.7 384.3,213.1 Z",
];

describe("planCat, the patch sizes", () => {
  const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
  const field = gridOfField(PALETTE.tortiePatches.field);

  test.each<["small" | "large", Partial<Autosomes>]>([
    ["small", {}],
    ["large", { KIT: ["S", "wwt"] }],
  ])(
    "%s patches cover between 0.45 and 0.55 of the field on average over seeds 0 to 199",
    (size, changes) => {
      const norm = reactionNorm(genotype(changes, FEMALE_TORTIE));
      if (norm.coat.kind !== "coloured" || norm.coat.orange.kind !== "tortie") {
        throw new Error("expected a tortoiseshell");
      }
      expect(norm.coat.orange.patchSize).toBe(size);
      let total = 0;
      for (const seed of SEEDS) {
        const blobs = plan(changes, FEMALE_TORTIE, seed).tortieBlobs.map(
          polygon,
        );
        total += coverage(blobs, field);
      }
      const mean = total / SEEDS.length;
      expect(mean).toBeGreaterThanOrEqual(0.45);
      expect(mean).toBeLessThanOrEqual(0.55);
    },
    // 200 cats each: about 5 s on GitHub's runners on 2 December 2026, at
    // the default limit of 5 s.
    30_000,
  );

  test("a large blob is over three times the mean area of a small one", () => {
    const meanArea = (changes: Partial<Autosomes>): number => {
      let total = 0;
      let count = 0;
      for (const seed of SEEDS) {
        for (const blob of plan(changes, FEMALE_TORTIE, seed).tortieBlobs) {
          total += area(polygon(blob));
          count += 1;
        }
      }
      return total / count;
    };
    expect(meanArea({ KIT: ["S", "wwt"] }) / meanArea({})).toBeGreaterThan(3);
  });
});

/** The area of a polygon, by the shoelace formula. */
function area(shape: readonly Point[]): number {
  let twice = 0;
  let previous = shape.at(-1);
  for (const current of shape) {
    if (previous === undefined) break;
    twice += previous[0] * current[1] - current[0] * previous[1];
    previous = current;
  }
  return Math.abs(twice) / 2;
}

describe("planCat, with a scratch palette", () => {
  test("the silver share and the tabby share are read each for its own ground", () => {
    const scratch: Palette = {
      ...PALETTE,
      mixing: { ...PALETTE.mixing, silverGround: 60 },
    };
    // mix(#1F1B1A, #E4E4E1, 60): (60·31 + 40·228 + 50) / 100 = 110 = 0x6E,
    // (60·27 + 40·228 + 50) / 100 = 107 = 0x6B, (60·26 + 40·225 + 50) / 100 = 106 = 0x6A.
    expect(
      planCat(cat({ I: ["I", "i"] }), scratch).properties["--ground"],
    ).toBe("#6E6B6A");
    expect(planCat(cat({}), scratch).properties["--ground"]).toBe("#8E714E");
  });

  test("the seal shift is clamped at 255 in each channel", () => {
    const scratch: Palette = {
      ...PALETTE,
      eumelanin: { ...PALETTE.eumelanin, black: "#F0E0D0" },
    };
    // (240 + 27, 224 + 14, 208 + 6) = (267, 238, 214), clamped to (255, 238, 214).
    expect(
      planCat(cat({ A: ["a", "a"], C: ["cs", "cs"] }), scratch).properties[
        "--ground"
      ],
    ).toBe("#FFEED6");
  });
});

describe("samePlan", () => {
  const base = calico(1);

  test("a copy of a plan is the same plan", () => {
    expect(samePlan(base, structuredClone(base))).toBe(true);
  });

  test.each<[string, CatPlan]>([
    ["the hair", { ...base, hair: "long" }],
    [
      "a shown layer",
      { ...base, shown: { ...base.shown, "layer-smoke": true } },
    ],
    ["the pattern", { ...base, pattern: "pattern-mackerel" }],
    ["the tortie pattern", { ...base, tortiePattern: "pattern-blotched" }],
    [
      "a custom property",
      { ...base, properties: { ...base.properties, "--nose": "#000000" } },
    ],
    [
      "the blobs, in another order",
      { ...base, tortieBlobs: base.tortieBlobs.toReversed() },
    ],
    ["one blob fewer", { ...base, tortieBlobs: base.tortieBlobs.slice(1) }],
    [
      "the seeded parts, one fewer",
      { ...base, seeded: ["whiteGrade", "whiteEdge"] },
    ],
    [
      "the intercept",
      { ...base, white: { ...CALICO_1_WHITE, intercept: "6.00" } },
    ],
    ["the noise seed", { ...base, white: { ...CALICO_1_WHITE, noiseSeed: 1 } }],
    ["gloves for a graded white", { ...base, white: { kind: "gloves" } }],
    ["no white for a graded white", { ...base, white: null }],
  ])(
    "a plan that differs in %s is another plan, compared either way",
    (_, other) => {
      expect(samePlan(base, other)).toBe(false);
      expect(samePlan(other, base)).toBe(false);
    },
  );

  test("two genotypes that differ at a masked locus give the same plan", () => {
    const mackerel = plan({ A: ["a", "a"] });
    const blotched = plan({ A: ["a", "a"], T: ["tb", "tb"] });
    expect(samePlan(mackerel, blotched)).toBe(true);
  });

  test("an allele marked hidden does not change the plan, but for the two that act on the eyes under W", () => {
    // genotype-editor.md, section 7, "How it is verified": replacing a
    // copy of a hidden allele by the other allele of its pair, or by the
    // wild type, gives the same plan for the same seed. The exceptions are
    // the two the core names: the partner of a single W, which changes the
    // odds of blue eyes, `changesEyeOdds`; and C under W, which keeps
    // TYR from forcing the eyes, `actsOnEyes`.
    const planOf = (g: Genotype, seed: number): CatPlan =>
      planCat(phenotype(reactionNorm(g), { seed }), PALETTE);
    fc.assert(
      fc.property(
        genotypeArbitrary,
        fc.integer({ min: 0, max: 2 ** 31 - 1 }),
        (g, seed) => {
          const norm = reactionNorm(g);
          const base = planOf(g, seed);
          for (const locus of LOCI) {
            const hidden = allelesInView(norm, locus).filter(
              ({ shows, changesEyeOdds, actsOnEyes }) =>
                !shows && !changesEyeOdds && !actsOnEyes,
            );
            for (const { allele } of hidden) {
              const others = withOneCopyReplaced(g, locus, allele);
              if (others.length === 0) continue;
              expect(
                others.some((other) => samePlan(base, planOf(other, seed))),
                `${locus} ${allele} in ${JSON.stringify(g)}, seed ${String(seed)}`,
              ).toBe(true);
            }
          }
        },
      ),
      { seed: 1, numRuns: 1000 },
    );
  });

  test("a change of seed on a calico gives another plan", () => {
    expect(samePlan(calico(1), calico(2))).toBe(false);
  });

  test("a change of one colour gives another plan", () => {
    expect(samePlan(plan({}), plan({ B: ["b", "b"] }))).toBe(false);
  });

  test("a gloved a/a black cat is the same plan for two seeds", () => {
    const gloved = { KIT: ["wg", "wg"], A: ["a", "a"] } as const;
    expect(samePlan(plan(gloved, MALE_O, 1), plan(gloved, MALE_O, 2))).toBe(
      true,
    );
  });

  test("two gloved tabbies of different warmths are different plans", () => {
    // Seed 1 draws warmth 2, seed 7 warmth 3.
    expect(
      samePlan(
        plan({ KIT: ["wg", "wg"] }, MALE_O, 1),
        plan({ KIT: ["wg", "wg"] }, MALE_O, 7),
      ),
    ).toBe(false);
  });
});

describe("the artwork", () => {
  test("has every id the plan names, mask-gloves among them", () => {
    const ids = [
      ...TOGGLED_LAYERS,
      "use-pattern",
      "pattern-mackerel",
      "pattern-blotched",
      "pattern-spotted",
      "pattern-ticked-residual",
      "silhouette-short",
      "silhouette-long",
      "outline-short",
      "outline-long",
      "coat",
      "tortie-blobs",
      "mask-white",
      "mask-gloves",
      "white-threshold-func",
      "white-noise",
    ];
    for (const id of ids) {
      expect(catSvg).toContain(`id="${id}"`);
    }
  });

  test("reads every custom property the plan sets", () => {
    for (const property of CAT_PROPERTIES) {
      expect(catSvg).toContain(`var(${property}`);
    }
  });
});
