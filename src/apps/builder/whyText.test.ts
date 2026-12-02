import { describe, expect, test } from "vitest";
import {
  type Autosomes,
  type SexChromosomes,
  wildType,
} from "../../core/genotype.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import type { Language } from "../../ui/language.ts";
import { whyText } from "./whyText.tsx";

/** The text of "Why?" for a cat wild type but at the pairs given, seed 1. */
function why(
  changes: Partial<Autosomes>,
  language: Language,
  sexChromosomes?: SexChromosomes,
): string {
  const wild = wildType("XY");
  const cat = phenotype(
    reactionNorm({
      autosomes: { ...wild.autosomes, ...changes },
      sexChromosomes: sexChromosomes ?? wild.sexChromosomes,
    }),
    { seed: 1 },
  );
  return whyText(planCat(cat, catPalette()), language).text;
}

describe("the first paragraph of Why? names what chance sets in this cat (screen.md, section 9)", () => {
  test("the wild type: the warmth alone", () => {
    expect(why({}, "en")).toBe(
      "The warmth of the colour comes from genes we don't model: rufism is polygenic.",
    );
    expect(why({}, "es")).toBe(
      "La calidez del color sale de genes que no modelamos: el rufismo es poligénico.",
    );
  });

  test("a calico: the grade, the patches, then the warmth", () => {
    const text = why({ A: ["a", "a"], KIT: ["S", "wwt"] }, "en", {
      complement: "XX",
      x: [{ O: "O" }, { O: "o" }],
    });
    expect(text).toMatch(
      /^The grade of white .* The patches of a tortoiseshell .* The warmth of the colour /u,
    );
  });

  test("a white cat by W: its eyes alone", () => {
    expect(why({ KIT: ["W", "wwt"] }, "en")).toBe(
      "The eyes of a cat white by W come from chance and also from genes we don't model.",
    );
  });
});
