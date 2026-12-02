import { describe, expect, test } from "vitest";
import { type Autosomes, wildType } from "../../core/genotype.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { catNotes } from "./catNotes.ts";

/** The wild type, XY, but at the pairs given, with a seed. */
function cat(changes: Partial<Autosomes>, seed: number) {
  const wild = wildType("XY");
  return phenotype(
    reactionNorm({ ...wild, autosomes: { ...wild.autosomes, ...changes } }),
    { seed },
  );
}

// Seed 1 draws warmth 2 (phenotype.md, section 5).
describe("the warmth of the coat on the builder's screen (screen.md, section 9)", () => {
  test("the description of the wild type of warmth 2 names it after the coat", () => {
    expect(describeCat(cat({}, 1), "en")).toBe(
      "Coat: a brown ground of banded hairs, with black stripes. Warmth of the colour: 2 of 5, from cool to warm. Hair: short. Eyes: gold.",
    );
    expect(describeCat(cat({}, 1), "es")).toContain(
      "Calidez del color: 2 de 5, de fría a cálida.",
    );
  });

  test("a solid black a/a cat has no warmth in its description and no warmth note", () => {
    const black = cat({ A: ["a", "a"] }, 1);
    expect(describeCat(black, "en")).not.toContain("Warmth");
    expect(catNotes(black, "en").map((note) => note.key)).not.toContain(
      "builder.note.warmth",
    );
  });

  test("the wild type's notes end with the warmth note, with its level", () => {
    const notes = catNotes(cat({}, 1), "en");
    expect(notes.map((note) => note.key)).toEqual([
      "builder.eyes.fixed",
      "builder.note.warmth",
    ]);
    expect(notes.at(-1)?.message.text).toMatch(
      /^Warmth of the colour 2 of 5,/u,
    );
    expect(catNotes(cat({}, 1), "es").at(-1)?.message.text).toMatch(
      /^Calidez del color 2 de 5,/u,
    );
  });

  test("the white of grade 1 is the paws and a spot on the chest; from grade 2, from the belly and paws up", () => {
    // S/w+ draws grade 1 with seed 2 and grade 3 with seed 1 (phenotype.md, section 5).
    expect(describeCat(cat({ KIT: ["S", "wwt"] }, 2), "en")).toContain(
      "White: the paws and a spot on the chest, grade 1 of 10.",
    );
    expect(describeCat(cat({ KIT: ["S", "wwt"] }, 2), "es")).toContain(
      "Blanco: las patas y una mancha en el pecho, grado 1 de 10.",
    );
    expect(describeCat(cat({ KIT: ["S", "wwt"] }, 1), "en")).toContain(
      "White: from the belly and paws up, grade 3 of 10.",
    );
  });
});
