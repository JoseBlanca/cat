/**
 * `allelesInView` of the core against the plan of the drawing
 * (`docs/designs/gene-diagram.md`, section 6;
 * `docs/specs/apps/genes/diagram.md`, section 8): what the builder's
 * panel and the index's diagram say is hidden must be what the cat drawn
 * does not show. Two properties, per locus and per area of the coat,
 * every plan made with the seed 1:
 * - a locus that shows in an area changes that area of the plan with at
 *   least one other pair of alleles at it;
 * - a locus hidden in an area leaves that area unchanged with every other
 *   pair that `allelesInView` would also call hidden there in the new cat.
 *
 * An area of the plan is its own colours and pattern, with what covers
 * the whole coat. The details of the face take the colour of the
 * eumelanin, so they belong to the non-orange area. The one exception,
 * named by the owner on 2 December 2026: in a cat with W and c/c, KIT
 * shows, although any other pair at KIT gives the same plan, since c/c
 * keeps the coat white; a doubled cause is not a masked one.
 */
import fc from "fast-check";
import { describe, expect, test } from "vitest";
import paletteJson from "../data/palette.json";
import type { Autosomes, Genotype, SexChromosomes } from "../core/genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type AutosomalLocus,
  LOCI,
  type LocusId,
  type OAllele,
} from "../core/loci.ts";
import { phenotype } from "../core/phenotype.ts";
import {
  allelesInView,
  type AreaKind,
  type ReactionNorm,
  reactionNorm,
} from "../core/reactionNorm.ts";
import { genotypeArbitrary } from "../core/testSupport.ts";
import { type Palette, readPalette } from "./palette.ts";
import { type CatPlan, planCat, samePlan } from "./planCat.ts";

function readFilePalette(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
}

const PALETTE = readFilePalette();

/** An area of the coat as the test compares it: the only one, or a kind of patch. */
type PlanArea = "whole" | AreaKind;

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

function cat(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE_O,
): Genotype {
  return { autosomes: { ...WILD, ...changes }, sexChromosomes };
}

/** The fixed backgrounds of the design, section 6. */
const BACKGROUNDS: readonly (readonly [string, Genotype])[] = [
  ["the wild type", cat({})],
  ["O/Y", cat({}, MALE_RED)],
  ["XX O/o", cat({}, FEMALE_TORTIE)],
  ["XX O/o a/a", cat({ A: ["a", "a"] }, FEMALE_TORTIE)],
  ["a/a", cat({ A: ["a", "a"] })],
  ["W/w+", cat({ KIT: ["W", "wwt"] })],
  ["c/c", cat({ C: ["c", "c"] })],
  ["W/w+ c/c", cat({ KIT: ["W", "wwt"], C: ["c", "c"] })],
  ["cs/cs", cat({ C: ["cs", "cs"] })],
  ["S/S", cat({ KIT: ["S", "S"] })],
  ["TiA/Ti+", cat({ Ti: ["TiA", "Tiwt"] })],
  ["tb/tb", cat({ T: ["tb", "tb"] })],
  ["I/i A/A", cat({ I: ["I", "i"] })],
  ["I/i a/a", cat({ I: ["I", "i"], A: ["a", "a"] })],
];

/** The plan of a genotype, with the seed 1. */
function planOf(genotype: Genotype): CatPlan {
  return planCat(phenotype(reactionNorm(genotype), { seed: 1 }), PALETTE);
}

/** The areas the test compares in a cat: the two kinds of patch of a coloured tortoiseshell, else the whole. */
function areasOf(norm: ReactionNorm): readonly PlanArea[] {
  return norm.coat.kind === "coloured" && norm.coat.orange.kind === "tortie"
    ? ["orange", "nonOrange"]
    : ["whole"];
}

/** Whether every allele of `locus` is hidden in `area` of the cat of `norm`. */
function hiddenIn(norm: ReactionNorm, locus: LocusId, area: PlanArea): boolean {
  return allelesInView(norm, locus).every(
    ({ shows, hiddenIn: where }) =>
      !shows || (area !== "whole" && where === area),
  );
}

/** What `area` of a plan shows, with what covers the whole coat, as a string to compare. */
function projection(plan: CatPlan, area: PlanArea): string {
  if (area === "whole") return JSON.stringify(plan);
  const p = plan.properties;
  const coat = {
    hair: plan.hair,
    tortie: plan.shown["layer-tortie"],
    smoke: plan.shown["layer-smoke"],
    point: plan.shown["layer-point"],
    white: plan.white,
    shownWhite: plan.shown["layer-white"],
    blobs: plan.tortieBlobs,
    seeded: plan.seeded,
    constants: [
      p["--smoke-undercoat"],
      p["--point-body"],
      p["--point-k"],
      p["--white"],
      p["--eye-left"],
      p["--eye-right"],
    ],
  };
  const own =
    area === "orange"
      ? {
          shown: plan.shown["use-tortie-pattern"],
          pattern: plan.tortiePattern,
          colours: [p["--tortie-ground"], p["--tortie-pattern"]],
        }
      : {
          shown: plan.shown["layer-pattern"],
          pattern: plan.pattern,
          colours: [
            p["--ground"],
            p["--pattern"],
            p["--nose"],
            p["--face-line"],
            p["--whisker"],
          ],
        };
  return JSON.stringify({ coat, own });
}

/** Every pair of alleles at an autosomal locus, each once, in order of dominance. */
function pairsOf<L extends AutosomalLocus>(
  locus: L,
): readonly (readonly [AlleleOf[L], AlleleOf[L]])[] {
  const alleles = ALLELES[locus];
  return alleles.flatMap((first, index) =>
    alleles.slice(index).map((second) => [first, second] as const),
  );
}

/** Every genotype that differs from `genotype` at `locus` alone, the same complement at O. */
function othersAt(genotype: Genotype, locus: LocusId): readonly Genotype[] {
  if (locus === "O") {
    const sex = genotype.sexChromosomes;
    const xs: readonly OAllele[] = ALLELES.O;
    switch (sex.complement) {
      case "XY":
        return xs.map((O) => ({
          ...genotype,
          sexChromosomes: { complement: "XY", x: [{ O }] },
        }));
      case "XX":
      case "XXY": {
        const { complement } = sex;
        return xs.flatMap((first, index) =>
          xs.slice(index).map((second) => ({
            ...genotype,
            sexChromosomes: {
              complement,
              x: [{ O: first }, { O: second }] as const,
            },
          })),
        );
      }
    }
  }
  return pairsOf(locus).map((pair) => ({
    ...genotype,
    autosomes: { ...genotype.autosomes, [locus]: pair },
  }));
}

/** Whether a cat with W and c/c is the one exception, at KIT. */
function whiteForTwoReasons(norm: ReactionNorm, locus: LocusId): boolean {
  return (
    locus === "KIT" &&
    norm.coat.kind === "white" &&
    norm.coat.causes.length === 2
  );
}

/** The faults of `genotype` against the two properties, as sentences; none when it holds. */
function faults(genotype: Genotype): string[] {
  const norm = reactionNorm(genotype);
  const plan = planOf(genotype);
  const found: string[] = [];
  for (const locus of LOCI) {
    const others = othersAt(genotype, locus).map((other) => ({
      norm: reactionNorm(other),
      plan: planOf(other),
    }));
    for (const area of areasOf(norm)) {
      const own = projection(plan, area);
      if (hiddenIn(norm, locus, area)) {
        for (const other of others) {
          if (
            hiddenIn(other.norm, locus, area) &&
            projection(other.plan, area) !== own
          ) {
            found.push(
              `${locus} hidden in ${area}, but another pair changes it`,
            );
            break;
          }
        }
      } else if (
        !whiteForTwoReasons(norm, locus) &&
        others.every((other) => projection(other.plan, area) === own)
      ) {
        found.push(`${locus} shows in ${area}, but no pair changes it`);
      }
    }
  }
  return found;
}

describe("allelesInView agrees with the plan of the drawing", () => {
  for (const [name, genotype] of BACKGROUNDS) {
    test(`on ${name}, every locus shown changes its area, and none hidden does`, () => {
      expect(faults(genotype)).toEqual([]);
    });
  }

  test("on a sample of genotypes from a fixed seed, the same", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        expect(faults(genotype)).toEqual([]);
      }),
      { seed: 1, numRuns: 300 },
    );
  });

  test("the exception: W/w+ c/c gives the same plan with any pair at KIT, and KIT shows", () => {
    const genotype = cat({ KIT: ["W", "wwt"], C: ["c", "c"] });
    const plan = planOf(genotype);
    expect(
      othersAt(genotype, "KIT").every((other) => samePlan(planOf(other), plan)),
    ).toBe(true);
    expect(
      allelesInView(reactionNorm(genotype), "KIT").some(({ shows }) => shows),
    ).toBe(true);
  });
});
