/**
 * The plan of the drawing: which layers of the artwork show, the value of
 * each colour, the tortoiseshell patches and the edge of the white, from
 * one phenotype (`docs/specs/render/plan-cat.md`; `docs/architecture.md`,
 * sections 1 and 9; `.claude/skills/coding/render.md`).
 *
 * The plan reads the phenotype alone: the coat and the areas of its
 * reaction norm, its white, its eyes and its warmth, and the seed of its
 * environment.
 * It holds no rule of genetics of its own. Every colour is written out,
 * mixed per channel with integer arithmetic; every number reached from
 * the seed is reached by integer draws, `+`, `-`, `*` and `/`, so that
 * every engine gives the same plan.
 */

import type { EyeColour, Phenotype, PhenotypeEyes } from "../core/phenotype.ts";
import {
  type Area,
  areas,
  type ColouredCoat,
  type Pattern,
} from "../core/reactionNorm.ts";
import { nextBelow, stream } from "../core/rng.ts";
import {
  eumelaninColour,
  type Hex,
  type Palette,
  phaeomelaninColour,
  type WarmthKey,
} from "./palette.ts";
import { tortieBlobs } from "./tortieBlobs.ts";

/** A pattern group of the artwork. */
export type PatternGroup =
  | "pattern-mackerel"
  | "pattern-blotched"
  | "pattern-spotted"
  | "pattern-ticked-residual";

/** The layers whose display the plan sets. */
export type ToggledLayer =
  | "layer-pattern"
  | "layer-tortie"
  | "use-tortie-pattern"
  | "layer-smoke"
  | "layer-point"
  | "layer-white";

/** The toggled layers, in the order of the render stack. */
export const TOGGLED_LAYERS = [
  "layer-pattern",
  "layer-tortie",
  "use-tortie-pattern",
  "layer-smoke",
  "layer-point",
  "layer-white",
] as const satisfies readonly ToggledLayer[];

/** The custom properties of the artwork, as the README lists them. */
export type CatProperty =
  | "--ground"
  | "--pattern"
  | "--tortie-ground"
  | "--tortie-pattern"
  | "--smoke-undercoat"
  | "--point-body"
  | "--point-k"
  | "--white"
  | "--shade"
  | "--eye-left"
  | "--eye-right"
  | "--pupil"
  | "--nose"
  | "--inner-ear"
  | "--blush"
  | "--outline"
  | "--face-line"
  | "--whisker"
  | "--shadow";

/** The custom properties, in the order of the README. */
export const CAT_PROPERTIES = [
  "--ground",
  "--pattern",
  "--tortie-ground",
  "--tortie-pattern",
  "--smoke-undercoat",
  "--point-body",
  "--point-k",
  "--white",
  "--shade",
  "--eye-left",
  "--eye-right",
  "--pupil",
  "--nose",
  "--inner-ear",
  "--blush",
  "--outline",
  "--face-line",
  "--whisker",
  "--shadow",
] as const satisfies readonly CatProperty[];

/** What a seed changed in this cat: empty when the seed changes nothing. */
export type SeededPart =
  "whiteGrade" | "whiteEdge" | "eyes" | "tortiePatches" | "warmth";

/** The white layer: its mask, and for a graded cat the filter's values. */
export type WhitePlan =
  | {
      /** White spotting of S, through `#mask-white`. */
      readonly kind: "graded";
      /** The `intercept` of `#white-threshold-func`, 25 × t with two decimals. */
      readonly intercept: string;
      /** The `seed` of `#white-noise`, an integer in [0, 10000). */
      readonly noiseSeed: number;
    }
  | {
      /** Gloves, through `#mask-gloves`: nothing seeded. */
      readonly kind: "gloves";
    };

/** The plan of one cat: what the component sets on its copy of the artwork. */
export interface CatPlan {
  /** Which silhouette clips the coat, and which outline shows. */
  readonly hair: "short" | "long";
  /** Whether each toggled layer shows. */
  readonly shown: Readonly<Record<ToggledLayer, boolean>>;
  /** The group `#use-pattern` names; null when `#layer-pattern` is hidden. */
  readonly pattern: PatternGroup | null;
  /** The group `#use-tortie-pattern` names; null when it is hidden. */
  readonly tortiePattern: PatternGroup | null;
  /** The value of every custom property, colours as `#rrggbb`. */
  readonly properties: Readonly<Record<CatProperty, string>>;
  /** Path data of the blobs of #tortie-blobs; empty unless tortie. */
  readonly tortieBlobs: readonly string[];
  /** Null when #layer-white is hidden. */
  readonly white: WhitePlan | null;
  /** What the seed changed in this cat, in the order of `SeededPart`. */
  readonly seeded: readonly SeededPart[];
}

/**
 * The plan of one cat; the seed comes from phenotype.environment. Pure,
 * no DOM; tested in node. A property whose layer is hidden still has a
 * value: the tortie colours of a coat with one area are that area's,
 * `--point-k` is 0 for a full-colour coat, and every coat colour of a
 * white coat is the white.
 */
export function planCat(phenotype: Phenotype, palette: Palette): CatPlan {
  const { coat } = phenotype.norm;
  const hair = coat.longHair ? "long" : "short";
  const [eyeLeft, eyeRight] = eyeColours(phenotype.eyes);
  const constants = {
    "--smoke-undercoat": palette.artwork.smokeUndercoat,
    "--point-body": palette.artwork.pointBody,
    "--white": palette.artwork.white,
    "--shade": palette.artwork.shade,
    "--eye-left": palette.eyes[eyeLeft],
    "--eye-right": palette.eyes[eyeRight],
    "--pupil": palette.artwork.pupil,
    "--inner-ear": palette.artwork.innerEar,
    "--blush": palette.artwork.blush,
    "--outline": palette.artwork.outline,
    "--shadow": palette.artwork.shadow,
  } as const;
  const seededEyes: readonly SeededPart[] =
    phenotype.eyes.kind === "drawnUnderW" ? ["eyes"] : [];
  if (coat.kind === "white") {
    const white = palette.artwork.white;
    const details = palette.details.white;
    return {
      hair,
      shown: HIDDEN,
      pattern: null,
      tortiePattern: null,
      properties: {
        ...constants,
        "--ground": white,
        "--pattern": white,
        "--tortie-ground": white,
        "--tortie-pattern": white,
        "--point-k": "0",
        "--nose": details.nose,
        "--face-line": details.faceLine,
        "--whisker": details.whisker,
      },
      tortieBlobs: [],
      white: null,
      seeded: seededEyes,
    };
  }
  const coatAreas = areas(coat);
  const [first, second] = coatAreas;
  // The base stack draws the non-orange area, or the only one; the
  // tortie stack the orange area of a tortoiseshell.
  const baseArea = second ?? first;
  const level =
    phenotype.warmth.kind === "drawn" ? phenotype.warmth.level : MIDDLE_WARMTH;
  const base = areaColours(baseArea, coat, palette, level);
  const orange =
    second === undefined ? base : areaColours(first, coat, palette, level);
  const group = PATTERN_GROUPS[coat.pattern];
  const tortie = coat.orange.kind === "tortie";
  const pattern = baseArea.patternVisible ? group : null;
  const tortiePattern = tortie ? group : null;
  const white = whitePlan(phenotype, palette);
  const details =
    palette.details[
      coat.orange.kind === "full"
        ? "orange"
        : eumelaninColour(coat.eumelanin, coat.dilute)
    ];
  const tortieBlobsOfCat =
    coat.orange.kind === "tortie"
      ? tortieBlobs(
          phenotype.environment.seed,
          palette.tortiePatches[coat.orange.patchSize],
          palette.tortiePatches.field,
        )
      : [];
  return {
    hair,
    shown: {
      "layer-pattern": pattern !== null,
      "layer-tortie": tortie,
      "use-tortie-pattern": tortiePattern !== null,
      "layer-smoke": coat.silver === "smoke",
      "layer-point": coat.tyr !== "full",
      "layer-white": white !== null,
    },
    pattern,
    tortiePattern,
    properties: {
      ...constants,
      "--ground": base.ground,
      "--pattern": base.pattern,
      "--tortie-ground": orange.ground,
      "--tortie-pattern": orange.pattern,
      "--point-k":
        coat.tyr === "full" ? "0" : String(palette.pointK[coat.tyr] / 100),
      "--nose": details.nose,
      "--face-line": details.faceLine,
      "--whisker": details.whisker,
    },
    tortieBlobs: tortieBlobsOfCat,
    white,
    seeded: [
      ...(white?.kind === "graded"
        ? (["whiteGrade", "whiteEdge"] as const)
        : []),
      ...seededEyes,
      ...(tortieBlobsOfCat.length > 0 ? (["tortiePatches"] as const) : []),
      ...(phenotype.warmth.kind === "drawn" ? (["warmth"] as const) : []),
    ],
  };
}

/** Whether two plans are equal, field by field: the cats they draw look the same. */
export function samePlan(a: CatPlan, b: CatPlan): boolean {
  return (
    a.hair === b.hair &&
    TOGGLED_LAYERS.every((layer) => a.shown[layer] === b.shown[layer]) &&
    a.pattern === b.pattern &&
    a.tortiePattern === b.tortiePattern &&
    CAT_PROPERTIES.every(
      (property) => a.properties[property] === b.properties[property],
    ) &&
    sameList(a.tortieBlobs, b.tortieBlobs) &&
    sameWhite(a.white, b.white) &&
    sameList(a.seeded, b.seeded)
  );
}

function sameList<T>(a: readonly T[], b: readonly T[]): boolean {
  return a.length === b.length && a.every((item, index) => item === b[index]);
}

function sameWhite(a: WhitePlan | null, b: WhitePlan | null): boolean {
  if (a === null || b === null) return a === b;
  switch (a.kind) {
    case "gloves":
      return b.kind === "gloves";
    case "graded":
      return (
        b.kind === "graded" &&
        a.intercept === b.intercept &&
        a.noiseSeed === b.noiseSeed
      );
  }
}

/** Every toggled layer hidden: a white coat. */
const HIDDEN: CatPlan["shown"] = {
  "layer-pattern": false,
  "layer-tortie": false,
  "use-tortie-pattern": false,
  "layer-smoke": false,
  "layer-point": false,
  "layer-white": false,
};

/** The group of each pattern; Ti^A/Ti^A, ticked, shows none (README). */
const PATTERN_GROUPS: Readonly<Record<Pattern, PatternGroup | null>> = {
  mackerel: "pattern-mackerel",
  blotched: "pattern-blotched",
  spotted: "pattern-spotted",
  tickedResidual: "pattern-ticked-residual",
  ticked: null,
};

/** The number of values `nextBelow` draws the seed of `#white-noise` from (README, Masks and maps). */
const NOISE_SEEDS = 10_000;

/**
 * The level of warmth whose colours are the palette's own tan, red and
 * cream: the colours of a coat that draws no warmth, a cameo or a red
 * smoke, which the inhibitor pales (spec, section 2, "The warmth").
 */
const MIDDLE_WARMTH = 3;

/** The ground and the pattern of an area. */
interface AreaColours {
  readonly ground: Hex;
  readonly pattern: Hex;
}

/**
 * The colours of an area (spec, section 2, the table of derived
 * colours): an orange area from the phaeomelanin of the level of warmth,
 * near white for a cameo tabby; a non-orange area from the eumelanin,
 * shifted to seal under a restriction, its ground mixed toward the tan
 * of the level, or the near white for a silver, when it is agouti, and
 * solid when a/a.
 */
function areaColours(
  area: Area,
  coat: ColouredCoat,
  palette: Palette,
  level: number,
): AreaColours {
  const { mixing } = palette;
  if (area.orange) {
    const phaeomelanin = rgb(
      warmthColour(palette, phaeomelaninColour(coat.dilute), level),
    );
    if (coat.silver === "silver") {
      return {
        ground: hex(
          mix(phaeomelanin, rgb(mixing.nearWhite), mixing.cameoGround),
        ),
        pattern: hex(phaeomelanin),
      };
    }
    return {
      ground: hex(mix(WHITE, phaeomelanin, mixing.orangeGroundLightened)),
      pattern: hex(mix(BLACK, phaeomelanin, mixing.orangePatternDarkened)),
    };
  }
  const plain = rgb(
    palette.eumelanin[eumelaninColour(coat.eumelanin, coat.dilute)],
  );
  const eumelanin =
    coat.tyr === "full" ? plain : shifted(plain, palette.sealShift);
  if (!coat.agouti) {
    return { ground: hex(eumelanin), pattern: hex(eumelanin) };
  }
  const ground =
    coat.silver === "silver"
      ? mix(eumelanin, rgb(mixing.nearWhite), mixing.silverGround)
      : mix(
          eumelanin,
          rgb(warmthColour(palette, "tan", level)),
          mixing.tabbyGround,
        );
  return { ground: hex(ground), pattern: hex(eumelanin) };
}

/** The tan or a phaeomelanin of a level of warmth, 1 to 5. */
function warmthColour(palette: Palette, key: WarmthKey, level: number): Hex {
  const colour = palette.warmth[key][level - 1];
  if (colour === undefined) {
    throw new Error(
      `cat_coat defect: no ${key} for the warmth ${String(level)}`,
    );
  }
  return colour;
}

/** The white layer of a coloured coat, from the phenotype's white. */
function whitePlan(phenotype: Phenotype, palette: Palette): WhitePlan | null {
  const { white } = phenotype;
  switch (white.kind) {
    case "none":
      return null;
    case "gloves":
      return { kind: "gloves" };
    case "graded": {
      const t = palette.whiteThreshold[white.grade - 1];
      if (t === undefined) {
        throw new Error(
          `cat_coat defect: no threshold for grade ${String(white.grade)}`,
        );
      }
      return {
        kind: "graded",
        // 25 × t with t in hundredths: (25 · t) / 100 = t / 4, exact.
        intercept: ((25 * t) / 100).toFixed(2),
        noiseSeed: nextBelow(
          stream(phenotype.environment.seed, "whiteEdge"),
          NOISE_SEEDS,
        ),
      };
    }
  }
}

/** The colours of the viewer's left and right eyes. */
function eyeColours(eyes: PhenotypeEyes): readonly [EyeColour, EyeColour] {
  switch (eyes.kind) {
    case "forced":
    case "fixed":
      return [eyes.colour, eyes.colour];
    case "drawnUnderW":
      return [eyes.left, eyes.right];
  }
}

/** A colour as its three channels, 0 to 255. */
type Rgb = readonly [number, number, number];

const WHITE: Rgb = [255, 255, 255];
const BLACK: Rgb = [0, 0, 0];

/** The channels of a `#rrggbb` colour, which the palette's reader checked. */
function rgb(colour: Hex): Rgb {
  const channel = (start: number): number =>
    Number.parseInt(colour.slice(start, start + 2), 16);
  return [channel(1), channel(3), channel(5)];
}

/** A colour written out, `#RRGGBB`. */
function hex(colour: Rgb): Hex {
  return `#${colour
    .map((channel) => channel.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;
}

/**
 * `s`% of `a` and the rest of `b`, per channel in sRGB:
 * ⌊(s·a + (100 − s)·b + 50) / 100⌋, integers throughout (spec, section 2).
 */
function mix(a: Rgb, b: Rgb, share: number): Rgb {
  const channel = (index: 0 | 1 | 2): number =>
    Math.floor((share * a[index] + (100 - share) * b[index] + 50) / 100);
  return [channel(0), channel(1), channel(2)];
}

/** A eumelanin under a restriction: each channel raised by the shift, clamped at 255. */
function shifted(colour: Rgb, shift: Rgb): Rgb {
  const channel = (index: 0 | 1 | 2): number =>
    Math.min(255, colour[index] + shift[index]);
  return [channel(0), channel(1), channel(2)];
}
