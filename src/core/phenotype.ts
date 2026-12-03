/**
 * The phenotype: one cat, its reaction norm in an environment
 * (`docs/specs/core/phenotype.md`, sections 1 and 4;
 * `docs/architecture.md`, section 1).
 *
 * The environment is what the model leaves to the seed: developmental
 * noise and the genes it does not model. Within the ranges of the
 * reaction norm it draws the grade of white of a cat with S, which the
 * migration of the pigment cells from the neural crest decides, with
 * other loci (research, sections 4.5 and 9.10), and the eyes of a cat
 * white by W, which the same migration to the iris decides, beside
 * polygenic effects (research, sections 2.1 and 4.1), and the warmth of
 * a coat that shows phaeomelanin, which is polygenic (research, section
 * 7, problem 12). Where no locus
 * decides the eyes they are a fixed gold: iris colour there is polygenic
 * (research, table 2.2), the model leaves those genes out, and so it
 * draws one colour and leaves it out of the seed. `phenotype` reads the
 * reaction norm alone, never the genotype.
 */

import phenotypeJson from "../data/phenotype.json";
import {
  EYE_OUTCOMES,
  type EyeOutcome,
  type PhenotypeData,
  readPhenotypeData,
} from "./phenotypeData.ts";
import type {
  ColouredCoat,
  ForcedEyeColour,
  ReactionNorm,
} from "./reactionNorm.ts";
import type { KitAllele } from "./loci.ts";
import { isSeed, type Seed, stream, weightedIndex } from "./rng.ts";

/** Every colour an eye can have: blue, aqua, gold and pale blue. Gold is also the fixed colour. */
export type EyeColour = ForcedEyeColour;

/**
 * The colour of the eyes where no locus of the model decides them, and of
 * a non-blue eye under W: gold, the domain spec's default (Colour
 * palette, Eyes). Iris colour there is polygenic (research, table 2.2).
 */
export const FIXED_EYE_COLOUR = "gold" satisfies EyeColour;

/** What the model leaves to the seed: developmental noise and the genes it does not model. */
export interface Environment {
  /** The seed, shown on the page; the whole environment. */
  readonly seed: Seed;
}

/** A grade of white, the breeders' scale from 1, a few white hairs, to 10, almost all white. */
export type WhiteGrade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

/** The class of white for the names: under 25% white, 25% to 50%, 50% and over (research, section 4.5). */
export type WhiteNameClass = "low" | "bicolour" | "high";

/** The white spotting of this cat. `none` also for a white coat. */
export type PhenotypeWhite =
  | {
      /** No white spotting, or a white coat that hides it. */
      readonly kind: "none";
    }
  | {
      /** White on the paws only, w<sup>g</sup>/w<sup>g</sup>, the same for every seed. */
      readonly kind: "gloves";
    }
  | {
      /** White spotting of S, with the grade the environment drew. */
      readonly kind: "graded";
      /** The grade drawn. */
      readonly grade: WhiteGrade;
      /** The target % of the coat that is white, from the table. */
      readonly share: number;
      /** The class of white for the names. */
      readonly nameClass: WhiteNameClass;
      /** The weights of the grades are illustrative. */
      readonly certainty: "illustrative";
    };

/** The eyes of this cat; "left" is the viewer's left, as in the artwork. */
export type PhenotypeEyes =
  | {
      /** TYR sets the colour of both eyes. */
      readonly kind: "forced";
      /** The colour TYR forces. */
      readonly colour: ForcedEyeColour;
    }
  | {
      /** No locus decides: both eyes are the fixed gold. */
      readonly kind: "fixed";
      /** The fixed colour, gold. */
      readonly colour: typeof FIXED_EYE_COLOUR;
    }
  | {
      /** White by W, with no colour forced: the environment drew which irises are blue. */
      readonly kind: "drawnUnderW";
      /** What was drawn: both eyes blue, one blue, or neither. */
      readonly outcome: EyeOutcome;
      /** The viewer's left eye: blue, or gold. */
      readonly left: EyeColour;
      /** The viewer's right eye: blue, or gold. */
      readonly right: EyeColour;
      /** The weights of the outcomes are illustrative. */
      readonly certainty: "illustrative";
    };

/** A level of the warmth of the coat, 1 coolest to 5 warmest. */
export type WarmthLevel = 1 | 2 | 3 | 4 | 5;

/**
 * The warmth of the coat: how red its phaeomelanin looks, in the banded
 * ground of a tabby and in orange. Rufism is polygenic (research, section
 * 7, problem 12), so the environment draws it; `none` where the coat
 * shows no phaeomelanin, or has I, which pales it.
 */
export type PhenotypeWarmth =
  | {
      /** A white coat, a non-orange a/a coat, or a coat with I. */
      readonly kind: "none";
    }
  | {
      /** Drawn from the stream `warmth`. */
      readonly kind: "drawn";
      /** 1, a cool greyish tone, to 5, a warm reddish one. */
      readonly level: WarmthLevel;
      /** The five levels and their weights are illustrative. */
      readonly certainty: "illustrative";
    };

/** One cat: its reaction norm and environment, and what they gave. */
export interface Phenotype {
  /** The reaction norm it was made from, unchanged. */
  readonly norm: ReactionNorm;
  /** The environment it was made in, unchanged. */
  readonly environment: Environment;
  /** Its white spotting. */
  readonly white: PhenotypeWhite;
  /** Its eyes. */
  readonly eyes: PhenotypeEyes;
  /** The warmth of its coat. */
  readonly warmth: PhenotypeWarmth;
}

/**
 * One cat of this reaction norm in this environment. Pure; throws only on
 * a seed that is not a Seed, a defect.
 */
export function phenotype(
  norm: ReactionNorm,
  environment: Environment,
): Phenotype {
  if (!isSeed(environment.seed)) {
    throw new Error(
      `cat_coat defect: a seed must be an integer in [0, 2**32), found ${String(environment.seed)}`,
    );
  }
  return {
    norm,
    environment,
    white:
      norm.coat.kind === "white"
        ? { kind: "none" }
        : white(norm.coat, environment.seed),
    eyes: eyes(norm, environment.seed),
    warmth:
      norm.coat.kind === "white"
        ? { kind: "none" }
        : warmth(norm.coat, environment.seed),
  };
}

/** The data of `phenotype.json`, once it has been asked for. */
let data: PhenotypeData | null = null;

/**
 * The data of `phenotype.json`, read the first time a cat is made, so
 * that a refusal, a defect of the build, is thrown while a page draws
 * its cat, under the page's error boundary, and not while the module
 * loads. The genotype finder reads the same weights, to know which
 * amounts of white and which eyes under W a class can give
 * (`docs/specs/core/inference.md`, section 1).
 */
export function phenotypeData(): PhenotypeData {
  data ??= readData();
  return data;
}

function readData(): PhenotypeData {
  const read = readPhenotypeData(phenotypeJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: phenotype.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** The white spotting of a coloured coat, its grade drawn from the stream `whiteGrade`. */
function white(coat: ColouredCoat, seed: Seed): PhenotypeWhite {
  switch (coat.whiteSpotting) {
    case "none":
      return { kind: "none" };
    case "gloves":
      return { kind: "gloves" };
    case "spottingLow":
    case "spottingHigh": {
      const table = phenotypeData().whiteGrade;
      const index = weightedIndex(
        stream(seed, "whiteGrade"),
        table[coat.whiteSpotting],
      );
      const grade = GRADES[index];
      const share = table.share[index];
      const nameClass = table.nameClass[index];
      if (
        grade === undefined ||
        share === undefined ||
        nameClass === undefined
      ) {
        throw new Error(
          `cat_coat defect: no grade of white at index ${String(index)}`,
        );
      }
      return {
        kind: "graded",
        grade,
        share,
        nameClass,
        certainty: "illustrative",
      };
    }
  }
}

const WARMTH_LEVELS = [1, 2, 3, 4, 5] as const;

/**
 * The warmth of a coloured coat, from the first value of the stream
 * `warmth`: drawn where the coat shows phaeomelanin, an orange area or an
 * agouti ground, and has no I (phenotype.md, "The warmth of the coat").
 */
function warmth(coat: ColouredCoat, seed: Seed): PhenotypeWarmth {
  const showsPhaeomelanin = coat.orange.kind !== "none" || coat.agouti;
  if (!showsPhaeomelanin || coat.silver !== "none") {
    return { kind: "none" };
  }
  const index = weightedIndex(
    stream(seed, "warmth"),
    phenotypeData().warmth.weights,
  );
  const level = WARMTH_LEVELS[index];
  if (level === undefined) {
    throw new Error(
      `cat_coat defect: no level of warmth at index ${String(index)}`,
    );
  }
  return { kind: "drawn", level, certainty: "illustrative" };
}

/** The eyes: forced by TYR, the fixed gold, or drawn from the stream `eyes` under W. */
function eyes(norm: ReactionNorm, seed: Seed): PhenotypeEyes {
  switch (norm.eyes.kind) {
    case "forced":
      return { kind: "forced", colour: norm.eyes.colour };
    case "free":
      return { kind: "fixed", colour: FIXED_EYE_COLOUR };
    case "kitWhite":
      return eyesUnderW(norm.eyes.kit[1], seed);
  }
}

/**
 * The eyes of a cat white by W with the KIT pair W/`partner`: the outcome
 * from the first value of the stream `eyes` and, for odd eyes, the blue
 * side from the second. A non-blue eye is the fixed gold.
 */
function eyesUnderW(partner: KitAllele, seed: Seed): PhenotypeEyes {
  const s = stream(seed, "eyes");
  const outcome =
    EYE_OUTCOMES[
      weightedIndex(s, phenotypeData().eyesUnderW.byPartner[partner])
    ];
  if (outcome === undefined) {
    throw new Error("cat_coat defect: no outcome of the eyes was drawn");
  }
  const other = FIXED_EYE_COLOUR;
  switch (outcome) {
    case "bothBlue":
      return drawn(outcome, "blue", "blue");
    case "neitherBlue":
      return drawn(outcome, other, other);
    case "odd":
      // Which eye is blue: each side with weight 1, the left first.
      return weightedIndex(s, [1, 1]) === 0
        ? drawn(outcome, "blue", other)
        : drawn(outcome, other, "blue");
  }
}

function drawn(
  outcome: EyeOutcome,
  left: EyeColour,
  right: EyeColour,
): PhenotypeEyes {
  return {
    kind: "drawnUnderW",
    outcome,
    left,
    right,
    certainty: "illustrative",
  };
}
