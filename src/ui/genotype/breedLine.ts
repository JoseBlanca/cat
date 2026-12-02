/**
 * The words of the breed menu (`docs/specs/ui/breed-menu.md`, section 5):
 * the name of an entry, its rating, the line under the menu that says how
 * sure the entry's genotype is, and the notes the line adds. All are made
 * from the preset and the page's language alone, so the line is tested in
 * node; the alleles the notes name are drawn by `AlleleSymbol`.
 */
import breeds from "../../data/i18n/breeds.json";
import type { LocusId } from "../../core/loci.ts";
import type { Preset, Rating } from "../../core/presets.ts";
import type { Language } from "../language.ts";
import { alleleMessage, genotypeMessage } from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  joinMessages,
  type Message,
  plainMessage,
} from "../text/formatMessage.tsx";
import { entryOf, locusLabelEntry } from "../text/texts.ts";
import { LOCUS_BLOCKS } from "./blocks.ts";

/** The texts of the breed menu, by key. */
const BREEDS: Readonly<Record<string, Entry>> = breeds;

/** The loci in the order of the editor's rows, in which the line names them. */
const ROW_ORDER: readonly LocusId[] = LOCUS_BLOCKS.flatMap(({ loci }) => loci);

/** The words of the menu itself, which no preset changes. */
export type MenuWord =
  | "breeds.breedLabel"
  | "breeds.colourLabel"
  | "breeds.none"
  | "breeds.hint"
  | "breeds.back"
  | "breeds.heading"
  | "breeds.colourFirst"
  | "breeds.meaning.summary"
  | "breeds.meaning.text";

/** A word of the menu in a language. */
export function menuWord(word: MenuWord, language: Language): Message {
  return formatMessage(breeds[word], language);
}

/** A breed's name, "Siamese" / "Siamés". */
export function breedName(breed: string, language: Language): Message {
  return formatMessage(entryOf(BREEDS, `breeds.breed.${breed}`), language);
}

/** A variety's name, "seal point" / "<en>seal point</en>". */
export function varietyName(variety: string, language: Language): Message {
  return formatMessage(entryOf(BREEDS, `breeds.variety.${variety}`), language);
}

/**
 * An entry's full name, the breed and the variety, "Siamese, seal point":
 * the start of its line and of its announcement, with the breeders'
 * English terms marked in Spanish.
 */
export function entryName(preset: Preset, language: Language): Message {
  return formatMessage(breeds["breeds.option"], language, {
    breed: breedName(preset.breed, language),
    variety: varietyName(preset.variety, language),
  });
}

/** How sure an entry is, "Partly established: some loci were measured". */
export function ratingMessage(rating: Rating, language: Language): Message {
  return formatMessage(breeds[`breeds.rating.${rating}`], language);
}

/**
 * The line under the menu for an entry, without its notes: its name, how
 * sure its genotype is, what was measured in how many cats, and what the
 * builder chose (section 5).
 */
export function breedLine(preset: Preset, language: Language): Message {
  const entry = entryName(preset, language);
  const rating = ratingMessage(preset.rating, language);
  const chosen = (leaveOut: readonly LocusId[]): Message =>
    lociList(
      ROW_ORDER.filter(
        (locus) => preset.assumed.has(locus) && !leaveOut.includes(locus),
      ),
      language,
    );
  switch (preset.rating) {
    case "established":
    case "partly":
      return formatMessage(breeds["breeds.line.measured"], language, {
        entry,
        rating,
        groups: measuredGroups(preset, language),
        chosen: chosen([]),
      });
    case "model":
      return formatMessage(breeds["breeds.line.model"], language, {
        entry,
        rating,
        groups: measuredGroups(preset, language),
        chosen: chosen(["KIT"]),
      });
    case "standard":
      return formatMessage(breeds["breeds.line.standard"], language, {
        entry,
        rating,
        chosen: chosen([]),
      });
    case "example":
      return formatMessage(breeds["breeds.line.example"], language, {
        entry,
        rating,
        chosen: chosen([]),
      });
  }
}

/** A note the line adds: its id, which keys it in a list, and its words. */
export interface BreedNote {
  /** The id of the note, `"tabbyHiddenByA"`. */
  readonly id: string;
  /** Its words, with the alleles in their notation. */
  readonly message: Message;
}

/** The notes of an entry, in the order its preset lists them. */
export function breedNotes(
  preset: Preset,
  language: Language,
): readonly BreedNote[] {
  const alleles = {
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
  return preset.notes.map((id) => ({
    id,
    message: formatMessage(
      entryOf(BREEDS, `breeds.note.${id}`),
      language,
      alleles,
    ),
  }));
}

/**
 * The measured loci in groups by their number of cats, the largest first,
 * each "C (colour) and KIT (white), in 146 cats", joined by "; ".
 */
function measuredGroups(preset: Preset, language: Language): Message {
  const groups = new Map<number, LocusId[]>();
  for (const locus of ROW_ORDER) {
    const cats = preset.measured.get(locus);
    if (cats !== undefined) {
      groups.set(cats, [...(groups.get(cats) ?? []), locus]);
    }
  }
  const numbers = new Intl.NumberFormat(language);
  return joinMessages(
    [...groups.entries()]
      .toSorted(([a], [b]) => b - a)
      .map(([cats, loci]) =>
        formatMessage(breeds["breeds.line.group"], language, {
          loci: lociList(loci, language),
          n: plainMessage(numbers.format(cats)),
        }),
      ),
    "; ",
  );
}

/**
 * Loci named by the labels of the editor's rows, joined by ", " and,
 * before the last, " and " / " y ": "B (brown), D (dilute) and T (tabby)".
 */
function lociList(loci: readonly LocusId[], language: Language): Message {
  const labels = loci.map((locus) =>
    formatMessage(locusLabelEntry(locus), language),
  );
  const last = labels.at(-1);
  if (last === undefined) {
    throw new Error("cat_coat defect: a list of loci with no locus.");
  }
  if (labels.length === 1) return last;
  return formatMessage(breeds["breeds.list.last"], language, {
    list: joinMessages(labels.slice(0, -1), ", "),
    last,
  });
}
