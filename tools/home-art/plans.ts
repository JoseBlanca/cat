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
import { type Palette, readPalette } from "../../src/render/palette.ts";
import { type CatPlan, planCat } from "../../src/render/planCat.ts";

/** The plans of the three cats the pictures draw. */
export interface CatPlans {
  /** The calico of the builder's and the finder's pictures, on the present cat. */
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

/** The palette of the file; a refusal stops the script. */
function filePalette(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) {
    throw new Error(`palette.json was refused: ${JSON.stringify(read.error)}`);
  }
  return read.value;
}

/**
 * The plans of the three cats for these seeds. The black female draws
 * nothing from her seed, a solid a/a coat with no white and no orange,
 * so she takes the orange male's.
 */
export function catPlans(seeds: CatSeeds): CatPlans {
  const palette = filePalette();
  const plan = (genotype: Genotype, seed: number): CatPlan =>
    planCat(phenotype(reactionNorm(genotype), { seed }), palette);
  return {
    calico: plan(calicoGenotype(), seeds.calico),
    blackFemale: plan(blackFemaleGenotype(), seeds.orangeMale),
    orangeMale: plan(orangeMaleGenotype(), seeds.orangeMale),
  };
}

/** The colour of the lines of the artwork, for the helices, the arrow and the ×. */
export function lineColour(): string {
  return filePalette().artwork.outline;
}
