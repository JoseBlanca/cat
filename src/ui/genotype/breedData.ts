/**
 * The breed data the menu loads when it is first used
 * (`docs/specs/ui/breed-menu.md`, section 8, decided by the owner on 2
 * December 2026): the genotypes of `presets.json`, and the notes of the
 * line with the text of "What does this mean?" from
 * `i18n/breedNotes.json`. Both arrive as JSON fetched by
 * `loadBreedData.ts`, so they are read here from `unknown` and checked.
 */
import { type Preset, readPresets } from "../../core/presets.ts";
import type { Language } from "../language.ts";
import { alleleMessage, genotypeMessage } from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
} from "../text/formatMessage.tsx";
import { entryOf } from "../text/texts.ts";

/** A note the line adds: its id, which keys it in a list, and its words. */
export interface BreedNote {
  /** The id of the note, `"tabbyHiddenByA"`. */
  readonly id: string;
  /** Its words, with the alleles in their notation. */
  readonly message: Message;
}

/** What the menu loads: every entry by its full id, its notes, and the meaning of the line. */
export interface BreedData {
  /** Every entry of `presets.json`, by its full id, in the file's order. */
  readonly presets: ReadonlyMap<string, Preset>;
  /** The notes of an entry, in the order its preset lists them. */
  readonly notes: (preset: Preset, language: Language) => readonly BreedNote[];
  /** "What does this mean?" and its text. */
  readonly meaning: (language: Language) => {
    readonly summary: Message;
    readonly text: Message;
  };
}

/**
 * The breed data from the content of `presets.json` and of
 * `breedNotes.json`, or why it was refused: a fault of `presets.json` as
 * its reader names it, or a text that is not an entry of both languages,
 * which a response that is not the file, a page of the server, would
 * give.
 */
export function readBreedData(
  presetsJson: unknown,
  notesJson: unknown,
): { ok: true; value: BreedData } | { ok: false; error: string } {
  const presets = readPresets(presetsJson);
  if (!presets.ok) return { ok: false, error: JSON.stringify(presets.error) };
  if (
    typeof notesJson !== "object" ||
    notesJson === null ||
    Array.isArray(notesJson)
  ) {
    return { ok: false, error: "breedNotes.json is not an object" };
  }
  const texts = new Map<string, Entry>();
  for (const [key, value] of Object.entries(notesJson)) {
    if (!isEntry(value)) return { ok: false, error: `no entry at ${key}` };
    texts.set(key, value);
  }
  const NOTES = Object.fromEntries(texts);
  for (const key of ["breeds.meaning.summary", "breeds.meaning.text"]) {
    if (!texts.has(key)) return { ok: false, error: `no text ${key}` };
  }
  const notes = (preset: Preset, language: Language): readonly BreedNote[] =>
    preset.notes.map((id) => ({
      id,
      message: formatMessage(
        entryOf(NOTES, `breeds.note.${id}`),
        language,
        noteAlleles(),
      ),
    }));
  return {
    ok: true,
    value: {
      presets: new Map(presets.value.map((preset) => [preset.id, preset])),
      notes,
      meaning: (language) => ({
        summary: formatMessage(
          entryOf(NOTES, "breeds.meaning.summary"),
          language,
        ),
        text: formatMessage(entryOf(NOTES, "breeds.meaning.text"), language),
      }),
    },
  };
}

/** The alleles the notes name: a/a, tb/tb, TiA/TiA, wg, w+/w+, S/w+, S/S, W and l. */
function noteAlleles(): Readonly<Record<string, Message>> {
  return {
    aa: genotypeMessage("A", ["a", "a"]),
    tbtb: genotypeMessage("T", ["tb", "tb"]),
    TiATiA: genotypeMessage("Ti", ["TiA", "TiA"]),
    wg: alleleMessage("KIT", "wg"),
    ww: genotypeMessage("KIT", ["wwt", "wwt"]),
    Sw: genotypeMessage("KIT", ["S", "wwt"]),
    SS: genotypeMessage("KIT", ["S", "S"]),
    W: alleleMessage("KIT", "W"),
    l: alleleMessage("L", "l"),
  };
}

function isEntry(value: unknown): value is Entry {
  return (
    typeof value === "object" &&
    value !== null &&
    "es" in value &&
    "en" in value &&
    typeof value.es === "string" &&
    typeof value.en === "string"
  );
}
