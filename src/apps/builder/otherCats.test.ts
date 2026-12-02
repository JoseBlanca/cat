import { describe, expect, test } from "vitest";
import {
  type Autosomes,
  type Genotype,
  type SexChromosomes,
  wildType,
} from "../../core/genotype.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import type { Language } from "../../ui/language.ts";
import { otherCatName, otherCatTraits } from "./otherCats.ts";

/** The wild type, XY, but at the pairs and sex chromosomes given. */
function genotypeOf(
  changes: Partial<Autosomes>,
  sexChromosomes?: SexChromosomes,
): Genotype {
  const wild = wildType("XY");
  return {
    autosomes: { ...wild.autosomes, ...changes },
    sexChromosomes: sexChromosomes ?? wild.sexChromosomes,
  };
}

/** A female O/o, a tortoiseshell. */
const TORTIE_XX: SexChromosomes = {
  complement: "XX",
  x: [{ O: "O" }, { O: "o" }],
};

/** The traits of a genotype's cat for a seed, in `language`. */
function traits(genotype: Genotype, seed: number, language: Language): string {
  const cat = phenotype(reactionNorm(genotype), { seed });
  return otherCatTraits(cat, planCat(cat, catPalette()), language);
}

// The seeds and what they give were computed on 2 December 2026 with
// src/core/rng.ts and src/data/phenotype.json (screen.md, section 9, "How
// it is verified"), and are pinned in src/core/phenotype.test.ts.
describe("the traits of a small cat", () => {
  const SS = genotypeOf({ KIT: ["S", "S"] });
  const WW = genotypeOf({ KIT: ["W", "W"] });

  test("S/S with seed 1 is white of grade 7 of 10, and warmth 2 of 5", () => {
    expect(traits(SS, 1, "en")).toBe("white of grade 7 of 10; warmth 2 of 5");
    expect(traits(SS, 1, "es")).toBe("blanco de grado 7 de 10; calidez 2 de 5");
  });

  test("W/W with seed 4 has odd eyes, one blue and one gold", () => {
    expect(traits(WW, 4, "en")).toBe("one blue eye, one gold");
    expect(traits(WW, 4, "es")).toBe("un ojo azul y otro dorado");
  });

  test("W/W with seed 13 has gold eyes, and with seed 1 blue ones", () => {
    expect(traits(WW, 13, "en")).toBe("gold eyes");
    expect(traits(WW, 13, "es")).toBe("ojos de color dorado");
    expect(traits(WW, 1, "en")).toBe("blue eyes");
    expect(traits(WW, 1, "es")).toBe("ojos de color azul");
  });

  test("a calico has its grade, then its patches, then its warmth", () => {
    const calico = genotypeOf({ KIT: ["S", "S"] }, TORTIE_XX);
    expect(traits(calico, 1, "en")).toBe(
      "white of grade 7 of 10; the patches elsewhere; warmth 2 of 5",
    );
    expect(traits(calico, 1, "es")).toBe(
      "blanco de grado 7 de 10; las manchas en otro sitio; calidez 2 de 5",
    );
  });

  test("an a/a tortoiseshell without white has its patches and its warmth", () => {
    const tortie = genotypeOf({ A: ["a", "a"] }, TORTIE_XX);
    expect(traits(tortie, 1, "en")).toBe(
      "the patches elsewhere; warmth 2 of 5",
    );
    expect(traits(tortie, 1, "es")).toBe(
      "las manchas en otro sitio; calidez 2 de 5",
    );
  });

  test("O/o under W/w+ has its eyes and no patches, which W does not draw", () => {
    const white = genotypeOf({ KIT: ["W", "wwt"] }, TORTIE_XX);
    for (const seed of [1, 4, 13]) {
      expect(traits(white, seed, "en")).toMatch(
        /^(blue eyes|gold eyes|one blue eye, one gold)$/,
      );
      expect(traits(white, seed, "es")).toMatch(
        /^(ojos de color azul|ojos de color dorado|un ojo azul y otro dorado)$/,
      );
    }
  });

  test("the wild type has its warmth decided by the seed: 2 of 5 with seed 1", () => {
    expect(traits(wildType("XY"), 1, "en")).toBe("warmth 2 of 5");
    expect(traits(wildType("XY"), 1, "es")).toBe("calidez 2 de 5");
  });

  test("a solid black a/a cat has nothing decided by the seed", () => {
    expect(traits(genotypeOf({ A: ["a", "a"] }), 1, "en")).toBe("");
  });
});

describe("the name of a small cat", () => {
  test("is its place from 1, then its traits", () => {
    const cat = phenotype(reactionNorm(genotypeOf({ KIT: ["S", "S"] })), {
      seed: 1,
    });
    const plan = planCat(cat, catPalette());
    expect(otherCatName(1, cat, plan, "en").text).toBe(
      "Other cat 2: white of grade 7 of 10; warmth 2 of 5",
    );
    expect(otherCatName(2, cat, plan, "es").text).toBe(
      "Otro gato 3: blanco de grado 7 de 10; calidez 2 de 5",
    );
  });
});
