/**
 * The page's choice (`docs/specs/ui/breed-menu.md`, sections 4 and 7):
 * choosing an entry, "No breed", a change of the editor, and the way back.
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
  edit,
  goBack,
  reroll,
} from "./choice.ts";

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

const FIRST: Choice = {
  genotype: wildType("XY"),
  spare: null,
  seed: 7,
  entry: null,
  before: null,
};

describe("choosing an entry", () => {
  test("sets the genotype, no spare X and the entry, and keeps the seed", () => {
    const withSpare: Choice = {
      ...FIRST,
      genotype: withComplement(TORTIE_CHOCOLATE, "XY", null).genotype,
      spare: { O: "o" },
    };
    const next = chooseEntry(withSpare, presetOf("siamese.sealPoint"));
    expect(next.genotype).toEqual(presetOf("siamese.sealPoint").genotype);
    expect(next.spare).toBeNull();
    expect(next.entry).toBe("siamese.sealPoint");
    expect(next.seed).toBe(7);
  });

  test("from first open keeps the wild type as the cat before", () => {
    const next = chooseEntry(FIRST, presetOf("burmese.sable"));
    expect(next.before).toEqual({ genotype: wildType("XY"), spare: null });
  });

  test("No breed leaves the genotype, and keeps the cat before", () => {
    const chosen = chooseEntry(FIRST, presetOf("burmese.sable"));
    const none = chooseNone(chosen);
    expect(none.genotype).toBe(chosen.genotype);
    expect(none.entry).toBeNull();
    expect(none.before).toEqual(chosen.before);
  });
});

describe("a change of the editor", () => {
  test("sets the entry to none and ends the cat before", () => {
    const chosen = chooseEntry(FIRST, presetOf("siamese.sealPoint"));
    const next = edit(chosen, TORTIE_CHOCOLATE, null);
    expect(next.entry).toBeNull();
    expect(next.before).toBeNull();
    expect(next.seed).toBe(7);
  });
});

describe("the way back", () => {
  test("an XY cat with a spare X, a choice, then back gives the spare X again", () => {
    const male: Choice = { ...FIRST, spare: { O: "O" } };
    const back = goBack(chooseEntry(male, presetOf("siamese.sealPoint")));
    expect(back.spare).toEqual({ O: "O" });
    expect(back.genotype).toEqual(wildType("XY"));
  });

  test("an XX O/o cat, three choices, then back gives the XX O/o cat, No breed and the same seed", () => {
    const built: Choice = { ...FIRST, genotype: TORTIE_CHOCOLATE };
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
      entry: null,
      before: null,
    });
  });

  test("a re-roll keeps the entry and the cat before", () => {
    const chosen = chooseEntry(FIRST, presetOf("turkishVan.redVan"));
    const next = reroll(chosen, 8);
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
          const first: Choice = { ...FIRST, spare };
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
                choice = edit(choice, TORTIE_CHOCOLATE, null);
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
