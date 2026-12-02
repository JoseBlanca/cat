/**
 * The texts of the breed menu: every breed, variety and note that
 * `presets.json` names has its entry in `breeds.json`, in both languages,
 * and every note's sources exist in `sources.json`
 * (`docs/specs/ui/breed-menu.md`, section 7).
 */
import { describe, expect, test } from "vitest";
import presetsJson from "../presets.json";
import sources from "../sources.json";
import breedNotes from "./breedNotes.json";
import breeds from "./breeds.json";

const TEXTS: Readonly<
  Record<string, { es: string; en: string; sources?: string[] }>
> = { ...breeds, ...breedNotes };

function hasBoth(key: string): boolean {
  const entry = Object.hasOwn(TEXTS, key) ? TEXTS[key] : undefined;
  return entry !== undefined && entry.es !== "" && entry.en !== "";
}

describe("breeds.json", () => {
  test("every breed, variety and note of presets.json has its text in both languages", () => {
    for (const breed of presetsJson.breeds) {
      expect(hasBoth(`breeds.breed.${breed.id}`), breed.id).toBe(true);
      for (const preset of breed.presets) {
        expect(hasBoth(`breeds.variety.${preset.id}`), preset.id).toBe(true);
        for (const note of preset.notes) {
          expect(hasBoth(`breeds.note.${note}`), note).toBe(true);
        }
      }
    }
  });

  test("every note names its sources, and each exists in sources.json", () => {
    const notes = Object.entries(TEXTS).filter(([key]) =>
      key.startsWith("breeds.note."),
    );
    expect(notes).toHaveLength(18);
    for (const [key, entry] of notes) {
      expect(entry.sources?.length, key).toBeGreaterThan(0);
      for (const source of entry.sources ?? []) {
        expect(Object.hasOwn(sources, source), `${key}: ${source}`).toBe(true);
      }
    }
  });

  test("no Spanish text has an ordinary space before a per cent sign", () => {
    for (const [key, entry] of Object.entries(TEXTS)) {
      expect(entry.es, key).not.toMatch(/ %/);
    }
  });
});
