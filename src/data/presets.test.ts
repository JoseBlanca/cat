/**
 * The entries of the breed menu in `presets.json`, against the tables of
 * `docs/specs/ui/breed-menu.md`, section 2, written out here in full in
 * the notation of its base table: the loci in the research's order, O,
 * A, B, C, D, I, T, Ti, Sp, KIT, L, an asterisk on an assumed locus, and
 * the measured loci with their number of cats. A change of the data is a
 * change of this reviewed table. Then the marks and the ratings against
 * the rule of section 2, and the look of a few entries at `reactionNorm`.
 */
import { describe, expect, test } from "vitest";
import breedListJson from "./breedList.json";
import presetsJson from "./presets.json";
import { canonical } from "../core/genotype.ts";
import { LOCI, type LocusId } from "../core/loci.ts";
import {
  NEVER_MEASURED,
  type Preset,
  ratingByMarks,
  readPresets,
} from "../core/presets.ts";
import { reactionNorm, stepOf } from "../core/reactionNorm.ts";

/** A row of section 2: the full id, the genotype, the measured loci, the rating, the notes. */
type Row = readonly [
  id: string,
  genotype: string,
  measured: string,
  rating: Preset["rating"],
  notes: readonly string[],
];

/** The loci in the order of the base table's genotypes. */
const ORDER: readonly LocusId[] = [
  "O",
  "A",
  "B",
  "C",
  "D",
  "I",
  "T",
  "Ti",
  "Sp",
  "KIT",
  "L",
];

const SIAMESE = "C, KIT (146)";
const BALINESE = "C (76)";
const BIRMAN = "C, KIT, L (174)";
const RAGDOLL = "C (1115)";
const BURMESE = "A, KIT, L (113)";
const TONKINESE = "A, KIT (41)";
const HAVANA = "B, A, KIT, L (30)";
const ABYSSINIAN = "C, A, KIT, L (167); Ti (37)";
const SOMALI = "C, A, KIT, L (47)";
const MAU = "B, C, KIT, L (55)";
const OCICAT = "A, L (76); KIT (75)";
const VAN = "C, L (40)";

/** The 69 entries of section 2, base and varieties, in the order of the file. */
// prettier-ignore
const ROWS: readonly Row[] = [
  // Siamese
  ["siamese.sealPoint", "o/Y a/a B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", SIAMESE, "partly", []],
  ["siamese.chocolatePoint", "o/Y a/a b/b cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", SIAMESE, "partly", []],
  ["siamese.bluePoint", "o/Y a/a B/B* cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", SIAMESE, "partly", []],
  ["siamese.lilacPoint", "o/Y a/a b/b cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", SIAMESE, "partly", []],
  // Balinese
  ["balinese.sealPoint", "o/Y a/a B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", BALINESE, "partly", []],
  ["balinese.chocolatePoint", "o/Y a/a b/b cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", BALINESE, "partly", []],
  ["balinese.bluePoint", "o/Y a/a B/B* cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", BALINESE, "partly", []],
  ["balinese.lilacPoint", "o/Y a/a b/b cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", BALINESE, "partly", []],
  // Colorpoint Shorthair
  ["colorpointShorthair.redPoint", "O/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "—", "standard", []],
  ["colorpointShorthair.creamPoint", "O/Y a/a* B/B* cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "—", "standard", []],
  // Himalayan
  ["himalayan.sealPoint", "o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l", "—", "standard", ["tabbyHiddenByA"]],
  ["himalayan.chocolatePoint", "o/Y a/a* b/b cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l", "—", "standard", ["tabbyHiddenByA"]],
  ["himalayan.bluePoint", "o/Y a/a* B/B* cs/cs d/d i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l", "—", "standard", ["tabbyHiddenByA"]],
  ["himalayan.lilacPoint", "o/Y a/a* b/b cs/cs d/d i/i tb/tb* Tiwt/Tiwt* sp/sp wwt/wwt l/l", "—", "standard", ["tabbyHiddenByA"]],
  // Birman
  ["birman.sealPoint", "o/Y a/a* B/B* cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l", BIRMAN, "established", ["tabbyHiddenByA", "whiteDepth"]],
  ["birman.chocolatePoint", "o/Y a/a* b/b cs/cs D/D* i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l", BIRMAN, "partly", ["tabbyHiddenByA", "whiteDepth"]],
  ["birman.bluePoint", "o/Y a/a* B/B* cs/cs d/d i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l", BIRMAN, "partly", ["tabbyHiddenByA", "whiteDepth"]],
  ["birman.lilacPoint", "o/Y a/a* b/b cs/cs d/d i/i tb/tb* Tiwt/Tiwt* sp/sp wg/wg l/l", BIRMAN, "partly", ["tabbyHiddenByA", "whiteDepth"]],
  // Ragdoll
  ["ragdoll.sealColourpoint", "o/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", RAGDOLL, "partly", []],
  ["ragdoll.chocolateColourpoint", "o/Y a/a* b/b cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", RAGDOLL, "partly", []],
  ["ragdoll.blueColourpoint", "o/Y a/a* B/B* cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", RAGDOLL, "partly", []],
  ["ragdoll.lilacColourpoint", "o/Y a/a* b/b cs/cs d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", RAGDOLL, "partly", []],
  ["ragdoll.sealMitted", "o/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp S/wwt* l/l", RAGDOLL, "model", ["ragdollModel", "whiteDepth"]],
  ["ragdoll.sealBicolour", "o/Y a/a* B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp S/S* l/l", RAGDOLL, "model", ["ragdollModel"]],
  // Neva Masquerade
  ["nevaMasquerade.sealTabbyPoint", "o/Y A/A* B/B cs/cs D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l", "—", "standard", ["sunshine"]],
  ["nevaMasquerade.blueTabbyPoint", "o/Y A/A* B/B cs/cs d/d i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l", "—", "standard", ["sunshine"]],
  // Burmese
  ["burmese.sable", "o/Y a/a B/B* cb/cb D/D* i/i TM/TM* TiA/TiA* sp/sp wwt/wwt L/L", BURMESE, "partly", ["burmese", "burmeseLines"]],
  ["burmese.champagne", "o/Y a/a b/b cb/cb D/D* i/i TM/TM* TiA/TiA* sp/sp wwt/wwt L/L", BURMESE, "partly", ["burmese", "burmeseLines"]],
  ["burmese.blue", "o/Y a/a B/B* cb/cb d/d i/i TM/TM* TiA/TiA* sp/sp wwt/wwt L/L", BURMESE, "partly", ["burmese", "burmeseLines"]],
  ["burmese.platinum", "o/Y a/a b/b cb/cb d/d i/i TM/TM* TiA/TiA* sp/sp wwt/wwt L/L", BURMESE, "partly", ["burmese", "burmeseLines"]],
  // Tonkinese
  ["tonkinese.naturalMink", "o/Y a/a B/B* cb/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", TONKINESE, "partly", []],
  ["tonkinese.naturalSolid", "o/Y a/a B/B* cb/cb D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", TONKINESE, "partly", []],
  ["tonkinese.naturalPoint", "o/Y a/a B/B* cs/cs D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", TONKINESE, "partly", []],
  // Singapura
  ["singapura.sepiaAgouti", "o/Y A/A B/B cb/cb D/D i/i TM/TM* TiA/TiA sp/sp wwt/wwt L/L", "C, A, KIT, L (39)", "partly", []],
  // Bombay
  ["bombay.black", "o/Y a/a B/B C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "—", "standard", []],
  // Chartreux
  ["chartreux.blue", "o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "B, C, D, A (84)", "partly", ["chartreux", "silverTips"]],
  // Russian
  ["russian.blue", "o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "B, D, A, KIT, L (64)", "partly", ["silverTips"]],
  ["russian.blackGccf", "o/Y a/a B/B C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "B, A, KIT, L (64)", "partly", []],
  // Korat
  ["korat.silverTippedBlue", "o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "B, C, D, A, KIT, L (51)", "established", ["silverTips"]],
  // Nebelung
  ["nebelung.blue", "o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt l/l", "—", "standard", ["silverTips"]],
  // Havana
  ["havana.chocolate", "o/Y a/a b/b C/C D/D i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", HAVANA, "partly", []],
  ["havana.lilacTica", "o/Y a/a b/b C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", HAVANA, "partly", []],
  // British Shorthair
  ["britishShorthair.britishBlue", "o/Y a/a B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp wwt/wwt L/L", "—", "standard", ["sunshine", "chinchilla"]],
  // Abyssinian
  ["abyssinian.ruddy", "o/Y A/A B/B* C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L", ABYSSINIAN, "established", ["tabbyHiddenByTi"]],
  ["abyssinian.sorrel", "o/Y A/A bl/bl C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L", ABYSSINIAN, "partly", ["tabbyHiddenByTi"]],
  ["abyssinian.blue", "o/Y A/A B/B* C/C d/d i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L", ABYSSINIAN, "partly", ["tabbyHiddenByTi"]],
  ["abyssinian.fawn", "o/Y A/A bl/bl C/C d/d i/i tb/tb* TiA/TiA sp/sp wwt/wwt L/L", ABYSSINIAN, "partly", ["tabbyHiddenByTi"]],
  // Somali
  ["somali.ruddy", "o/Y A/A B/B* C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt l/l", SOMALI, "partly", ["tabbyHiddenSomali"]],
  ["somali.sorrel", "o/Y A/A bl/bl C/C D/D* i/i tb/tb* TiA/TiA sp/sp wwt/wwt l/l", SOMALI, "partly", ["tabbyHiddenSomali"]],
  ["somali.blue", "o/Y A/A B/B* C/C d/d i/i tb/tb* TiA/TiA sp/sp wwt/wwt l/l", SOMALI, "partly", ["tabbyHiddenSomali"]],
  ["somali.fawn", "o/Y A/A bl/bl C/C d/d i/i tb/tb* TiA/TiA sp/sp wwt/wwt l/l", SOMALI, "partly", ["tabbyHiddenSomali"]],
  // Egyptian Mau
  ["egyptianMau.silverSpotted", "o/Y A/A* B/B C/C D/D I/i TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", MAU, "partly", ["spots", "mauGlitter"]],
  ["egyptianMau.bronzeSpotted", "o/Y A/A* B/B C/C D/D i/i TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", MAU, "partly", ["spots", "mauGlitter"]],
  ["egyptianMau.smoke", "o/Y a/a B/B C/C D/D I/i TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", MAU, "partly", ["mauGlitter"]],
  // Ocicat
  ["ocicat.tawnySpotted", "o/Y A/A B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", OCICAT, "partly", ["spots"]],
  ["ocicat.chocolateSpotted", "o/Y A/A b/b C/C D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", OCICAT, "partly", ["spots"]],
  ["ocicat.blueSpotted", "o/Y A/A B/B* C/C d/d i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", OCICAT, "partly", ["spots"]],
  ["ocicat.lavenderSpotted", "o/Y A/A b/b C/C d/d i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", OCICAT, "partly", ["spots"]],
  // Bengal
  ["bengal.brownSpotted", "o/Y A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt Sp/sp wwt/wwt L/L", "—", "example", ["spots", "bengal"]],
  // Turkish Van
  ["turkishVan.redVan", "O/Y a/a* B/B C/C D/D* i/i TM/TM* Tiwt/Tiwt* sp/sp S/S l/l", VAN, "partly", ["van"]],
  ["turkishVan.creamVan", "O/Y a/a* B/B C/C d/d i/i TM/TM* Tiwt/Tiwt* sp/sp S/S l/l", VAN, "partly", ["van"]],
  // Turkish Angora
  ["turkishAngora.white", "o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* W/wwt l/l", "—", "example", ["angora"]],
  // Oriental Shorthair
  ["orientalShorthair.ebony", "o/Y* a/a* B/B* C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* L/L", "—", "example", []],
  ["orientalShorthair.havana", "o/Y* a/a* b/b C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* L/L", "—", "example", []],
  // Persian
  ["persian.black", "o/Y* a/a* B/B* C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l", "—", "example", ["chinchilla"]],
  // Exotic Shorthair
  ["exoticShorthair.black", "o/Y* a/a* B/B* C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* L/l*", "—", "example", ["chinchilla"]],
  // Maine Coon
  ["maineCoon.brownClassicTabby", "o/Y* A/A* B/B C/C D/D* i/i* tb/tb* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l", "—", "example", ["maineCoon"]],
  // Norwegian Forest Cat
  ["norwegianForestCat.brownMackerelTabbyWithWhite", "o/Y* A/A* B/B C/C D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* S/wwt* l/l", "—", "example", ["amber"]],
  // Siberian
  ["siberian.brownMackerelTabby", "o/Y* A/A* B/B C/C* D/D* i/i* TM/TM* Tiwt/Tiwt* sp/sp* wwt/wwt* l/l", "—", "example", ["sunshine"]],
];

/** The presets of the file; a refusal fails the test that reads them. */
function presets(): readonly Preset[] {
  const read = readPresets(presetsJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
}

/** A preset by its full id. */
function presetOf(id: string): Preset {
  const found = presets().find((preset) => preset.id === id);
  if (found === undefined) throw new Error(`no preset ${id}`);
  return found;
}

/** A preset written in the notation of the table, from what the reader gave. */
function written(preset: Preset): string {
  return ORDER.map((locus) => {
    const pair =
      locus === "O"
        ? [
            ...preset.genotype.sexChromosomes.x.map((x) => x.O),
            ...(preset.genotype.sexChromosomes.complement === "XX"
              ? []
              : ["Y"]),
          ].join("/")
        : preset.genotype.autosomes[locus].join("/");
    return `${pair}${preset.assumed.has(locus) ? "*" : ""}`;
  }).join(" ");
}

/** The measured loci written as the table writes them, groups by number of cats, largest first. */
function writtenMeasured(preset: Preset): string {
  if (preset.measured.size === 0) return "—";
  const groups = new Map<number, LocusId[]>();
  for (const locus of EDITOR_ORDER) {
    const cats = preset.measured.get(locus);
    if (cats === undefined) continue;
    groups.set(cats, [...(groups.get(cats) ?? []), locus]);
  }
  return [...groups.entries()]
    .toSorted(([a], [b]) => b - a)
    .map(([cats, loci]) => `${loci.join(", ")} (${String(cats)})`)
    .join("; ");
}

/** The order of the editor's rows, in which the table lists the measured loci. */
const EDITOR_ORDER: readonly LocusId[] = [
  "O",
  "B",
  "C",
  "D",
  "I",
  "A",
  "T",
  "Ti",
  "Sp",
  "KIT",
  "L",
];

describe("presets.json", () => {
  test("is read, and holds the 69 entries of the spec, in its order", () => {
    expect(presets().map((preset) => preset.id)).toEqual(
      ROWS.map(([id]) => id),
    );
    expect(presets()).toHaveLength(69);
  });

  test.each(ROWS)(
    "%s has the genotype, the marks, the rating and the notes of the spec",
    (id, genotype, measured, rating, notes) => {
      const preset = presetOf(id);
      expect(written(preset)).toBe(genotype);
      expect(writtenMeasured(preset)).toBe(measured);
      expect(preset.rating).toBe(rating);
      expect(preset.notes).toEqual(notes);
    },
  );

  test("every entry is an XY cat, written with the mother's allele first as the canonical order", () => {
    for (const preset of presets()) {
      expect(preset.genotype.sexChromosomes.complement, preset.id).toBe("XY");
      expect(canonical(preset.genotype), preset.id).toEqual(preset.genotype);
    }
  });

  test("every rating agrees with the rule of section 2, but the examples and the models", () => {
    for (const preset of presets()) {
      if (preset.rating === "example" || preset.rating === "model") continue;
      expect(preset.rating, preset.id).toBe(
        ratingByMarks(preset.assumed, preset.measured),
      );
    }
  });

  test("no locus is both assumed and measured, none of O, I and Sp is measured, and every measured locus has 30 cats or more", () => {
    for (const preset of presets()) {
      for (const [locus, cats] of preset.measured) {
        expect(preset.assumed.has(locus), `${preset.id} ${locus}`).toBe(false);
        expect(NEVER_MEASURED, `${preset.id} ${locus}`).not.toContain(locus);
        expect(cats, `${preset.id} ${locus}`).toBeGreaterThanOrEqual(30);
      }
    }
  });

  test("the Chartreux and the Turkish Van do not measure KIT, and the Ragdoll's models assume it", () => {
    for (const preset of presets()) {
      if (preset.breed === "chartreux" || preset.breed === "turkishVan") {
        expect(preset.measured.has("KIT"), preset.id).toBe(false);
      }
      if (preset.rating === "model") {
        expect(preset.breed).toBe("ragdoll");
        expect(preset.assumed.has("KIT"), preset.id).toBe(true);
      }
    }
  });

  test("every entry has an assumed locus, and the ids are unique", () => {
    for (const preset of presets()) {
      expect(preset.assumed.size, preset.id).toBeGreaterThan(0);
    }
    const ids = presets().map((preset) => preset.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("the counts are 3 established, 44 partly, 11 standard, 9 examples and 2 models", () => {
    const counts = new Map<string, number>();
    for (const preset of presets()) {
      counts.set(preset.rating, (counts.get(preset.rating) ?? 0) + 1);
    }
    expect(Object.fromEntries(counts)).toEqual({
      established: 3,
      partly: 44,
      standard: 11,
      example: 9,
      model: 2,
    });
  });

  test("the 30 breeds each name their sources", () => {
    const breeds = new Map(presets().map((preset) => [preset.breed, preset]));
    expect(breeds.size).toBe(30);
    for (const preset of breeds.values()) {
      expect(preset.sources.length, preset.breed).toBeGreaterThan(0);
    }
  });

  test("breedList.json holds the breeds and varieties of presets.json, in its order", () => {
    expect(breedListJson.breeds).toEqual(
      presetsJson.breeds.map((breed) => ({
        id: breed.id,
        varieties: breed.presets.map((preset) => preset.id),
      })),
    );
  });

  test("every locus of the genotype is in the file, and no other", () => {
    for (const breed of presetsJson.breeds) {
      for (const preset of breed.presets) {
        expect(Object.keys(preset.genotype).toSorted()).toEqual(
          [...LOCI].toSorted(),
        );
      }
    }
  });
});

describe("the look of a few entries, at reactionNorm", () => {
  test("the Siamese seal point is pointed by TYR, and solid, non-agouti", () => {
    const norm = reactionNorm(presetOf("siamese.sealPoint").genotype);
    expect(stepOf(norm, "colourpoint").tyr).toBe("point");
    expect(stepOf(norm, "patternVisibility").agouti).toBe(false);
  });

  test("the Burmese sable is sepia", () => {
    const norm = reactionNorm(presetOf("burmese.sable").genotype);
    expect(stepOf(norm, "colourpoint").tyr).toBe("sepia");
  });

  test("the Tonkinese natural mink is mink", () => {
    const norm = reactionNorm(presetOf("tonkinese.naturalMink").genotype);
    expect(stepOf(norm, "colourpoint").tyr).toBe("mink");
  });

  test("the Birman is gloved", () => {
    const norm = reactionNorm(presetOf("birman.sealPoint").genotype);
    expect(stepOf(norm, "whiteSpotting").whiteSpotting).toBe("gloves");
  });

  test("the Abyssinian ruddy is ticked, with its blotched T hidden", () => {
    const norm = reactionNorm(presetOf("abyssinian.ruddy").genotype);
    const pattern = stepOf(norm, "pattern");
    expect(pattern.pattern).toBe("ticked");
    expect(pattern.t).toBe("blotched");
    expect(stepOf(norm, "patternVisibility").agouti).toBe(true);
  });

  test("the Turkish Van is S/S, graded white with high spotting", () => {
    const norm = reactionNorm(presetOf("turkishVan.redVan").genotype);
    expect(stepOf(norm, "whiteSpotting").whiteSpotting).toBe("spottingHigh");
    expect(norm.coat.kind).toBe("coloured");
  });

  test("the Turkish Angora is white by W", () => {
    const norm = reactionNorm(presetOf("turkishAngora.white").genotype);
    expect(norm.coat.kind).toBe("white");
    expect(stepOf(norm, "kit").stops).toBe(true);
  });

  test("no entry carries the note on the spots where its spots do not show", () => {
    for (const preset of presets()) {
      if (!preset.notes.includes("spots")) continue;
      const norm = reactionNorm(preset.genotype);
      const visibility = stepOf(norm, "patternVisibility");
      expect(stepOf(norm, "pattern").pattern, preset.id).toBe("spotted");
      expect(
        visibility.agouti || visibility.hasOrangeArea,
        `${preset.id}: the spots are hidden`,
      ).toBe(true);
    }
  });

  test("the Persian is long-haired", () => {
    const norm = reactionNorm(presetOf("persian.black").genotype);
    expect(stepOf(norm, "hairLength").longHair).toBe(true);
  });
});
