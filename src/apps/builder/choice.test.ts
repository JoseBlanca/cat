/**
 * The page's choice (`docs/specs/apps/builder/screen.md`, section 9;
 * `docs/specs/ui/breed-menu.md`, sections 4 and 7): the seeds, choosing
 * an entry, "No breed", a change of the editor, and the way back.
 */
import fc from "fast-check";
import { describe, expect, test } from "vitest";
import presetsJson from "../../data/presets.json";
import {
  type Genotype,
  sameGenotype,
  wildType,
  withComplement,
  type XChromosome,
} from "../../core/genotype.ts";
import { type Preset, readPresets } from "../../core/presets.ts";
import {
  type Choice,
  chooseEntry,
  chooseNone,
  firstChoice,
  goBack,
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
      entry: null,
      before: null,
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

const PRESETS: readonly Preset[] = (() => {
  const read = readPresets(presetsJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
})();

function presetOf(id: string): Preset {
  const found = PRESETS.find((preset) => preset.id === id);
  if (found === undefined) throw new Error(`no preset ${id}`);
  return found;
}

/** An XX O/o cat with b/b at B, and no spare X. */
const TORTIE_CHOCOLATE: Genotype = (() => {
  const wild = wildType("XX");
  return {
    autosomes: { ...wild.autosomes, B: ["b", "b"] },
    sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
  };
})();

/** The wild type, XY, with seeds 7 to 11, the main cat's first. */
const WILD: Choice = firstChoice(wildType("XY"), null, [7, 8, 9, 10, 11]);

describe("choosing an entry", () => {
  test("sets the genotype, no spare X and the entry, and keeps all five seeds", () => {
    const withSpare: Choice = {
      ...WILD,
      genotype: withComplement(TORTIE_CHOCOLATE, "XY", null).genotype,
      spare: { O: "o" },
    };
    const next = chooseEntry(withSpare, presetOf("siamese.sealPoint"));
    expect(next.genotype).toEqual(presetOf("siamese.sealPoint").genotype);
    expect(next.spare).toBeNull();
    expect(next.entry).toBe("siamese.sealPoint");
    expect(next.seed).toBe(7);
    expect(next.others).toEqual([8, 9, 10, 11]);
  });

  test("from first open keeps the wild type as the cat before", () => {
    const next = chooseEntry(WILD, presetOf("burmese.sable"));
    expect(next.before).toEqual({ genotype: wildType("XY"), spare: null });
  });

  test("No breed leaves the genotype, and keeps the cat before", () => {
    const chosen = chooseEntry(WILD, presetOf("burmese.sable"));
    const none = chooseNone(chosen);
    expect(none.genotype).toBe(chosen.genotype);
    expect(none.entry).toBeNull();
    expect(none.before).toEqual(chosen.before);
  });
});

describe("a change of the editor", () => {
  test("sets the entry to none and ends the cat before", () => {
    const chosen = chooseEntry(WILD, presetOf("siamese.sealPoint"));
    const next = withGenotype(chosen, TORTIE_CHOCOLATE, null);
    expect(next.entry).toBeNull();
    expect(next.before).toBeNull();
    expect(next.seed).toBe(7);
  });
});

describe("the way back", () => {
  test("an XY cat with a spare X, a choice, then back gives the spare X again", () => {
    const male: Choice = { ...WILD, spare: { O: "O" } };
    const back = goBack(chooseEntry(male, presetOf("siamese.sealPoint")));
    expect(back.spare).toEqual({ O: "O" });
    expect(back.genotype).toEqual(wildType("XY"));
  });

  test("an XX O/o cat, three choices, then back gives the XX O/o cat, No breed and the same seed", () => {
    const built: Choice = { ...WILD, genotype: TORTIE_CHOCOLATE };
    const third = [
      presetOf("siamese.sealPoint"),
      presetOf("burmese.sable"),
      presetOf("korat.silverTippedBlue"),
    ].reduce(chooseEntry, built);
    const back = goBack(chooseNone(third));
    expect(back).toEqual({
      genotype: TORTIE_CHOCOLATE,
      spare: null,
      seed: 7,
      others: [8, 9, 10, 11],
      entry: null,
      before: null,
    });
  });

  test("a press of a small cat, and Four other cats, keep the entry and the cat before", () => {
    const chosen = chooseEntry(WILD, presetOf("turkishVan.redVan"));
    const next = withOthers(swapped(chosen, 2), [20, 21, 22, 23]);
    expect(next.seed).toBe(10);
    expect(next.entry).toBe("turkishVan.redVan");
    expect(next.before).toEqual(chosen.before);
  });
});

describe("whatever the user does", () => {
  test("whenever an entry is chosen, its genotype is the page's", () => {
    type Action =
      | { kind: "choose"; index: number }
      | { kind: "none" }
      | { kind: "edit" }
      | { kind: "back" };
    const action: fc.Arbitrary<Action> = fc.oneof(
      fc
        .integer({ min: 0, max: PRESETS.length - 1 })
        .map((index) => ({ kind: "choose" as const, index })),
      fc.constant({ kind: "none" as const }),
      fc.constant({ kind: "edit" as const }),
      fc.constant({ kind: "back" as const }),
    );
    fc.assert(
      fc.property(
        fc.constantFrom<XChromosome | null>(null, { O: "O" }, { O: "o" }),
        fc.array(action, { maxLength: 20 }),
        (spare, actions) => {
          const first: Choice = { ...WILD, spare };
          let choice = first;
          // The spare X the cat before keeps, which the way back restores.
          let keptSpare: XChromosome | null = spare;
          for (const step of actions) {
            switch (step.kind) {
              case "choose": {
                const preset = PRESETS[step.index];
                if (preset !== undefined) choice = chooseEntry(choice, preset);
                break;
              }
              case "none":
                choice = chooseNone(choice);
                break;
              case "edit":
                choice = withGenotype(choice, TORTIE_CHOCOLATE, null);
                keptSpare = null;
                break;
              case "back":
                if (choice.before !== null) {
                  choice = goBack(choice);
                  expect(choice.spare).toEqual(keptSpare);
                }
                break;
            }
            if (choice.entry !== null) {
              const shown = presetOf(choice.entry);
              expect(sameGenotype(shown.genotype, choice.genotype)).toBe(true);
              expect(choice.before).not.toBeNull();
            }
          }
        },
      ),
    );
  });
});
