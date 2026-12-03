/**
 * The genotypes of the cats of the home page's pictures are those of the
 * spec (`docs/specs/apps/home/cards.md`, section 1, "The pictures"): the
 * calico, female, a/a O/o S/w+, wild type elsewhere; the solid black
 * female, a/a o/o, wild type elsewhere; the orange mackerel tabby male,
 * O/Y, wild type elsewhere. And the plans drawn from them show what the
 * spec says each shows.
 */
import { describe, expect, test } from "vitest";
import type { Genotype } from "../../src/core/genotype.ts";
import {
  AUTOSOMAL_LOCI,
  type AutosomalLocus,
  WILD_TYPE,
} from "../../src/core/loci.ts";
import { reactionNorm } from "../../src/core/reactionNorm.ts";
import {
  blackFemaleGenotype,
  calicoGenotype,
  catPlans,
  orangeMaleGenotype,
} from "./plans.ts";

/** The autosomal loci at which a genotype is not wild type on both copies. */
function notWild(genotype: Genotype): AutosomalLocus[] {
  return AUTOSOMAL_LOCI.filter((locus) =>
    genotype.autosomes[locus].some((allele) => allele !== WILD_TYPE[locus]),
  );
}

describe("the genotypes of the cats of the pictures", () => {
  test("the calico is female, a/a O/o S/w+, wild type elsewhere", () => {
    const genotype = calicoGenotype();
    expect(genotype.sexChromosomes.complement).toBe("XX");
    expect(genotype.sexChromosomes.x.map((x) => x.O).toSorted()).toEqual([
      "O",
      "o",
    ]);
    expect(genotype.autosomes.A).toEqual(["a", "a"]);
    expect([...genotype.autosomes.KIT].toSorted()).toEqual(["S", "wwt"]);
    expect(notWild(genotype).toSorted()).toEqual(["A", "KIT"]);
    expect(genotype.autosomes.T).toEqual(["TM", "TM"]);
  });

  test("the black female is a/a o/o, wild type elsewhere", () => {
    const genotype = blackFemaleGenotype();
    expect(genotype.sexChromosomes.complement).toBe("XX");
    expect(genotype.sexChromosomes.x.map((x) => x.O)).toEqual(["o", "o"]);
    expect(genotype.autosomes.A).toEqual(["a", "a"]);
    expect(notWild(genotype)).toEqual(["A"]);
  });

  test("the orange male is O/Y, a mackerel tabby, wild type elsewhere", () => {
    const genotype = orangeMaleGenotype();
    expect(genotype.sexChromosomes.complement).toBe("XY");
    expect(genotype.sexChromosomes.x.map((x) => x.O)).toEqual(["O"]);
    expect(notWild(genotype)).toEqual([]);
    expect(genotype.autosomes.T).toEqual(["TM", "TM"]);
    expect(reactionNorm(genotype).coat.kind).toBe("coloured");
  });
});

describe("the plans drawn from them", () => {
  const plans = catPlans({ calico: 102, orangeMale: 7 });

  test("the calico has orange patches, striped, and white", () => {
    expect(plans.calico.shown["layer-tortie"]).toBe(true);
    expect(plans.calico.tortiePattern).toBe("pattern-mackerel");
    expect(plans.calico.tortieBlobs.length).toBeGreaterThan(0);
    expect(plans.calico.shown["layer-pattern"]).toBe(false);
    expect(plans.calico.white?.kind).toBe("graded");
  });

  test("the black female is solid, with no orange and no white", () => {
    expect(plans.blackFemale.shown["layer-pattern"]).toBe(false);
    expect(plans.blackFemale.shown["layer-tortie"]).toBe(false);
    expect(plans.blackFemale.white).toBeNull();
  });

  test("the orange male is a mackerel tabby, with no white", () => {
    expect(plans.orangeMale.pattern).toBe("pattern-mackerel");
    expect(plans.orangeMale.shown["layer-tortie"]).toBe(false);
    expect(plans.orangeMale.white).toBeNull();
  });
});
