/**
 * The plans of the drawing of the cats of the home page's pictures
 * (`docs/specs/apps/home/cards.md`, section 1, "The pictures"), made by
 * the builder's own chain: genotype, reaction norm, phenotype for a seed,
 * and `planCat` with the palette of `src/data/palette.json`. So every
 * colour of a cat is the palette's, and no colour is written here.
 *
 * `make.ts` loads this module through Vite's module runner, which reads
 * the JSON the core and the palette import as Vite does for the site.
 */
import paletteJson from "../../src/data/palette.json";
import { type Genotype, wildType } from "../../src/core/genotype.ts";
import { phenotype } from "../../src/core/phenotype.ts";
import { reactionNorm } from "../../src/core/reactionNorm.ts";
import {
  type FieldEllipse,
  type Palette,
  readPalette,
} from "../../src/render/palette.ts";
import { type CatPlan, planCat } from "../../src/render/planCat.ts";
import { tortieBlobs } from "../../src/render/tortieBlobs.ts";

/** The plans of the three cats the pictures draw. */
export interface CatPlans {
  /** The calico of the builder's and the finder's pictures, on the first cat. */
  readonly calico: CatPlan;
  /** The solid black female of the cross's picture, on the first cat. */
  readonly blackFemale: CatPlan;
  /** The orange mackerel tabby male of the cross's picture, on the first cat. */
  readonly orangeMale: CatPlan;
}

/** The seeds of the environment of the cats. */
export interface CatSeeds {
  /** The calico's: its patches, its white and its warmth. */
  readonly calico: number;
  /** The orange male's: the warmth of his orange. */
  readonly orangeMale: number;
}

/**
 * The calico: female, a/a, O/o, S/w⁺, wild type elsewhere, so mackerel
 * tabby at T (cards.md, section 1).
 */
function calicoGenotype(): Genotype {
  const wild = wildType("XX");
  return {
    autosomes: { ...wild.autosomes, A: ["a", "a"], KIT: ["S", "wwt"] },
    sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
  };
}

/** The solid black female: a/a, o/o, wild type elsewhere. */
function blackFemaleGenotype(): Genotype {
  const wild = wildType("XX");
  return {
    autosomes: { ...wild.autosomes, A: ["a", "a"] },
    sexChromosomes: { complement: "XX", x: [{ O: "o" }, { O: "o" }] },
  };
}

/** The orange mackerel tabby male: O/Y, wild type elsewhere. */
function orangeMaleGenotype(): Genotype {
  const wild = wildType("XY");
  return {
    autosomes: wild.autosomes,
    sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
  };
}

/**
 * The field of the tortoiseshell patches on the first cat, which sat
 * facing the viewer in a 440 × 460 `viewBox`: ellipses whose union
 * covers its silhouette, the head, the body, the two haunches with the
 * hind feet, the front legs and the tail, from the landmarks of its
 * README at commit 5b44e9b. The palette's field covers the present cat,
 * whose body stands elsewhere; the blobs are drawn from this field by
 * the same function, `tortieBlobs`, with the same seed and patch size.
 */
const FIRST_CAT_FIELD: readonly FieldEllipse[] = [
  { cx: 200, cy: 140, rx: 135, ry: 115 },
  { cx: 200, cy: 320, rx: 105, ry: 125 },
  { cx: 118, cy: 385, rx: 70, ry: 60 },
  { cx: 282, cy: 385, rx: 70, ry: 60 },
  { cx: 370, cy: 330, rx: 60, ry: 110 },
];

/** The palette of the file; a refusal stops the script. */
function filePalette(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) {
    throw new Error(`palette.json was refused: ${JSON.stringify(read.error)}`);
  }
  return read.value;
}

/**
 * The plans of the three cats for these seeds, all three on the first,
 * sitting cat. The black female draws
 * nothing from her seed, a solid a/a coat with no white and no orange,
 * so she takes the orange male's.
 */
export function catPlans(seeds: CatSeeds): CatPlans {
  const palette = filePalette();
  const plan = (genotype: Genotype, seed: number): CatPlan =>
    planCat(phenotype(reactionNorm(genotype), { seed }), palette);
  return {
    calico: onFirstCat(
      plan(calicoGenotype(), seeds.calico),
      seeds.calico,
      palette,
    ),
    blackFemale: plan(blackFemaleGenotype(), seeds.orangeMale),
    orangeMale: plan(orangeMaleGenotype(), seeds.orangeMale),
  };
}

/**
 * A calico's plan moved onto the first cat: the same colours, layers,
 * pattern and white, and its patches drawn over the first cat's body.
 * planCat draws a calico's patches large, since it has white spotting
 * (`src/core/reactionNorm.ts`, `Orange`).
 */
function onFirstCat(plan: CatPlan, seed: number, palette: Palette): CatPlan {
  return {
    ...plan,
    tortieBlobs: tortieBlobs(
      seed,
      palette.tortiePatches.large,
      FIRST_CAT_FIELD,
    ),
  };
}

/** The colour of the lines of the artwork, for the helices, the arrow and the ×. */
export function lineColour(): string {
  return filePalette().artwork.outline;
}
