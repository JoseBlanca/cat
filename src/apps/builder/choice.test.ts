import { describe, expect, test } from "vitest";
import { type Genotype, wildType } from "../../core/genotype.ts";
import {
  type Choice,
  firstChoice,
  OTHER_PLACES,
  otherSeeds,
  swapped,
  withGenotype,
  withOthers,
} from "./choice.ts";

/** The wild type, XY, at S/S. */
const SS: Genotype = {
  ...wildType("XY"),
  autosomes: { ...wildType("XY").autosomes, KIT: ["S", "S"] },
};

/** An S/S cat with seeds 1 to 5, the main cat's first. */
const FIRST: Choice = firstChoice(SS, null, [1, 2, 3, 4, 5]);

describe("the choice of the builder", () => {
  test("the first choice takes the main cat's seed first, then the row's in order", () => {
    expect(FIRST).toEqual({
      genotype: SS,
      spare: null,
      seed: 1,
      others: [2, 3, 4, 5],
    });
  });

  test("a press of each small cat exchanges its seed with the main cat's, and nothing else", () => {
    expect(swapped(FIRST, 0)).toEqual({
      ...FIRST,
      seed: 2,
      others: [1, 3, 4, 5],
    });
    expect(swapped(FIRST, 1)).toEqual({
      ...FIRST,
      seed: 3,
      others: [2, 1, 4, 5],
    });
    expect(swapped(FIRST, 2)).toEqual({
      ...FIRST,
      seed: 4,
      others: [2, 3, 1, 5],
    });
    expect(swapped(FIRST, 3)).toEqual({
      ...FIRST,
      seed: 5,
      others: [2, 3, 4, 1],
    });
    expect(swapped(FIRST, 1).genotype).toBe(SS);
  });

  test("two presses of the same small cat give the choice back", () => {
    for (const place of OTHER_PLACES) {
      expect(swapped(swapped(FIRST, place), place)).toEqual(FIRST);
    }
  });

  test("Four other cats replaces the row's seeds and keeps the main seed and the genotype", () => {
    expect(withOthers(FIRST, [10, 11, 12, 2])).toEqual({
      ...FIRST,
      others: [10, 11, 12, 2],
    });
  });

  test("a change of the genotype keeps all five seeds", () => {
    const wild = wildType("XY");
    const changed = withGenotype(FIRST, wild, null);
    expect(changed).toEqual({ ...FIRST, genotype: wild });
    expect(changed.seed).toBe(1);
    expect(changed.others).toEqual([2, 3, 4, 5]);
  });

  test("a list of seeds that is not four long is a defect", () => {
    expect(() => otherSeeds([1, 2, 3])).toThrow(/cat_coat defect/);
    expect(() => firstChoice(SS, null, [1, 2, 3, 4])).toThrow(
      /cat_coat defect/,
    );
    expect(otherSeeds([9, 8, 7, 6])).toEqual([9, 8, 7, 6]);
  });
});
