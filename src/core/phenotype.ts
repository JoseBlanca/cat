/**
 * The phenotype: one cat, its reaction norm in an environment and on a
 * genetic background (`docs/specs/core/phenotype.md`, sections 1 and 4;
 * `docs/architecture.md`, section 1).
 *
 * The environment is developmental noise, given as a seed. Within the
 * ranges of the reaction norm it draws the grade of white of a cat with
 * S, which the migration of the pigment cells from the neural crest
 * decides (research, sections 4.5 and 9.10), and the eyes of a cat white
 * by W, which the same migration to the iris decides (research, sections
 * 2.1 and 4.1). The genetic background is the colour of the eyes where
 * no locus decides it, which stands for the polygenic genes the model
 * leaves out (research, table 2.2); it is not environment and is not
 * drawn. `phenotype` reads the reaction norm alone, never the genotype.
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

/** The colours of the genetic background, which the user chooses; gold by default. */
export const FREE_EYE_COLOURS = ["copper", "gold", "green", "hazel"] as const;

/** A colour of the genetic background. Hazel, a green iris with a gold ring, was added by the owner. */
export type FreeEyeColour = (typeof FREE_EYE_COLOURS)[number];

/** Every colour an eye can have; gold is both a background colour and forced by sepia. */
export type EyeColour = FreeEyeColour | ForcedEyeColour;

/** The environment: developmental noise, given as a seed. */
export interface Environment {
  /** The seed, shown on the page; the whole environment. */
  readonly seed: Seed;
}

/** The genetic background: what the genes outside the model decide, chosen by the user. */
export interface Background {
  /** The colour of an iris that no locus of the model decides. */
  readonly eyeColour: FreeEyeColour;
}

/** The background the page starts with: gold eyes. */
export const DEFAULT_BACKGROUND: Background = { eyeColour: "gold" };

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
      /** No locus decides: both eyes take the background's colour. */
      readonly kind: "background";
      /** The background's colour. */
      readonly colour: FreeEyeColour;
    }
  | {
      /** White by W, with no colour forced: the environment drew which irises are blue. */
      readonly kind: "drawnUnderW";
      /** What was drawn: both eyes blue, one blue, or neither. */
      readonly outcome: EyeOutcome;
      /** The viewer's left eye: blue, or the background's colour. */
      readonly left: EyeColour;
      /** The viewer's right eye: blue, or the background's colour. */
      readonly right: EyeColour;
      /** The weights of the outcomes are illustrative. */
      readonly certainty: "illustrative";
    };

/** One cat: its reaction norm, environment and background, and what they gave. */
export interface Phenotype {
  /** The reaction norm it was made from, unchanged. */
  readonly norm: ReactionNorm;
  /** The environment it was made in, unchanged. */
  readonly environment: Environment;
  /** The genetic background it was made on, unchanged. */
  readonly background: Background;
  /** Its white spotting. */
  readonly white: PhenotypeWhite;
  /** Its eyes. */
  readonly eyes: PhenotypeEyes;
}

/**
 * One cat of this reaction norm, in this environment and on this
 * background. Pure; throws only on a seed that is not a Seed, a defect.
 */
export function phenotype(
  norm: ReactionNorm,
  environment: Environment,
  background: Background,
): Phenotype {
  if (!isSeed(environment.seed)) {
    throw new Error(
      `cat_coat defect: a seed must be an integer in [0, 2**32), found ${String(environment.seed)}`,
    );
  }
  return {
    norm,
    environment,
    background,
    white:
      norm.coat.kind === "white"
        ? { kind: "none" }
        : white(norm.coat, environment.seed),
    eyes: eyes(norm, environment.seed, background),
  };
}

/** The data of `phenotype.json`, read once; a refusal is a defect of the build. */
const DATA: PhenotypeData = readData();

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
      const table = DATA.whiteGrade;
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

/** The eyes: forced by TYR, the background's colour, or drawn from the stream `eyes` under W. */
function eyes(
  norm: ReactionNorm,
  seed: Seed,
  background: Background,
): PhenotypeEyes {
  switch (norm.eyes.kind) {
    case "forced":
      return { kind: "forced", colour: norm.eyes.colour };
    case "free":
      return { kind: "background", colour: background.eyeColour };
    case "kitWhite":
      return eyesUnderW(norm.eyes.kit[1], seed, background);
  }
}

/**
 * The eyes of a cat white by W with the KIT pair W/`partner`: the outcome
 * from the first value of the stream `eyes` and, for odd eyes, the blue
 * side from the second. A non-blue eye has the background's colour.
 */
function eyesUnderW(
  partner: KitAllele,
  seed: Seed,
  background: Background,
): PhenotypeEyes {
  const s = stream(seed, "eyes");
  const outcome =
    EYE_OUTCOMES[weightedIndex(s, DATA.eyesUnderW.byPartner[partner])];
  if (outcome === undefined) {
    throw new Error("cat_coat defect: no outcome of the eyes was drawn");
  }
  const other = background.eyeColour;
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
