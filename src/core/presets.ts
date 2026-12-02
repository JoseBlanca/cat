/**
 * The entries of the coat builder's breed menu, read from
 * `src/data/presets.json` and checked (`docs/specs/ui/breed-menu.md`,
 * section 3; `docs/architecture.md`, section 6).
 *
 * The file is one object, `{ "breeds": [...] }`, the breeds in the order
 * of the research's table (section 12.10). Each breed is
 * `{ id, sources, presets }`, and each preset
 * `{ id, genotype, assumed, measured, rating, notes }`:
 *
 * - `genotype`: every locus of `loci.ts` and no other, each two allele
 *   ids with a slash, `"cs/cs"`, the mother's first; O carries the sex
 *   chromosomes, `"o/Y"` for XY, `"O/o"` for XX, `"O/o/Y"` for XXY.
 * - `assumed`: the loci the builder chose, the research's asterisk
 *   (section 12, "The asterisk"); at least one, since the line under the
 *   menu names them.
 * - `measured`: each locus measured in the breed, with the number of
 *   genotyped cats, 30 or more (section 12, "How a preset is rated"); never
 *   O, I or Sp, which no study typed in breeds (section 12.1); never a
 *   locus that is also assumed.
 * - `rating`: `"established"`, `"partly"` and `"standard"` follow from the
 *   marks (`ratingByMarks`); `"example"` and `"model"` are the research's
 *   word for the entry, whatever its marks, and a model assumes KIT and
 *   at least one other locus.
 * - `notes`: the ids of the notes of the line, in order.
 */

import type { Genotype, SexChromosomes, XChromosome } from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type AutosomalLocus,
  LOCI,
  type LocusId,
} from "./loci.ts";
import { fail, ok, type Result } from "./result.ts";

/** The ratings of a preset, in the research's words (section 12). */
export const RATINGS = [
  "established",
  "partly",
  "standard",
  "example",
  "model",
] as const;

/**
 * How sure a preset's genotype is: established, partly established, set by
 * the breed's standard alone, an example of a breed of many colours, or a
 * breeders' model.
 */
export type Rating = (typeof RATINGS)[number];

/** One entry of the breed menu: a breed's genotype, and how sure each locus is. */
export interface Preset {
  /** The full id, the breed's and the preset's: `"siamese.sealPoint"`. */
  readonly id: string;
  /** The breed's id, `"siamese"`, which keys its name in the texts. */
  readonly breed: string;
  /** The preset's own id, `"sealPoint"`, which keys the variety's name. */
  readonly variety: string;
  /** The genotype the entry sets. */
  readonly genotype: Genotype;
  /** The loci the builder chose, not measured: the research's asterisk. */
  readonly assumed: ReadonlySet<LocusId>;
  /** The measured loci, with the number of genotyped cats of each. */
  readonly measured: ReadonlyMap<LocusId, number>;
  /** How sure the genotype is. */
  readonly rating: Rating;
  /** The ids of the notes the line adds, in order. */
  readonly notes: readonly string[];
  /** The ids of `sources.json` that the breed's genotypes come from. */
  readonly sources: readonly string[];
}

/**
 * Why `presets.json` was refused. A fault of the shape names its `path`,
 * `"breeds.2.presets.0.assumed"`; a fault of a preset names the preset by
 * its full id, and the locus where there is one.
 */
export type PresetsError =
  | { readonly kind: "notAnObject"; readonly path: string }
  | { readonly kind: "unknownField"; readonly path: string }
  | { readonly kind: "missingField"; readonly path: string }
  | {
      readonly kind: "invalidField";
      readonly path: string;
      readonly found: string;
    }
  | {
      readonly kind: "missingLocus";
      readonly preset: string;
      readonly locus: LocusId;
    }
  | {
      readonly kind: "unknownLocus";
      readonly preset: string;
      readonly found: string;
    }
  | {
      readonly kind: "unknownAllele";
      readonly preset: string;
      readonly locus: LocusId;
      readonly found: string;
    }
  | {
      readonly kind: "invalidComplement";
      readonly preset: string;
      readonly found: string;
    }
  | {
      readonly kind: "assumedAndMeasured";
      readonly preset: string;
      readonly locus: LocusId;
    }
  | {
      readonly kind: "notMeasurable";
      readonly preset: string;
      readonly locus: LocusId;
    }
  | {
      readonly kind: "tooFewCats";
      readonly preset: string;
      readonly locus: LocusId;
      readonly cats: number;
    }
  | {
      readonly kind: "ratingContradicted";
      readonly preset: string;
      readonly found: Rating;
      readonly expected: Rating;
    }
  | { readonly kind: "modelKitNotAssumed"; readonly preset: string }
  | { readonly kind: "modelOnlyKitAssumed"; readonly preset: string }
  | { readonly kind: "nothingAssumed"; readonly preset: string }
  | { readonly kind: "duplicateId"; readonly preset: string };

/**
 * The loci no study typed in breeds, so never measured (research, section
 * 12.1).
 */
export const NEVER_MEASURED: readonly LocusId[] = ["O", "I", "Sp"];

/**
 * The fewest genotyped cats for a locus rated "by data" (research, section
 * 12, "How a preset is rated").
 */
export const MIN_CATS = 30;

/**
 * The rating the marks of a preset give (`breed-menu.md`, section 2):
 * established when every locus that is neither assumed nor O, I or Sp is
 * measured, partly established when some are, set by the standard when
 * none is.
 */
export function ratingByMarks(
  assumed: ReadonlySet<LocusId>,
  measured: ReadonlyMap<LocusId, number>,
): "established" | "partly" | "standard" {
  const rated = LOCI.filter(
    (locus) => !assumed.has(locus) && !NEVER_MEASURED.includes(locus),
  );
  const numMeasured = rated.filter((locus) => measured.has(locus)).length;
  if (numMeasured === 0) return "standard";
  return numMeasured === rated.length ? "established" : "partly";
}

/**
 * Reads the content of `presets.json`: the presets in the file's order,
 * or the first fault found. It refuses, naming the preset and the locus,
 * a missing or extra locus, an allele the locus does not have, an O field
 * that is not one of the three forms, a locus both assumed and measured,
 * a measured O, I or Sp, a measured locus with fewer than 30 cats, a
 * rating its marks contradict, a model whose KIT is not assumed or that
 * assumes nothing but KIT, which its line names apart, a preset
 * with no assumed locus, and two presets with one id; and, naming the
 * path, a field missing, unknown or of the wrong type.
 */
export function readPresets(
  json: unknown,
): Result<readonly Preset[], PresetsError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, ["breeds"], "");
  if (problem !== null) return fail(problem);
  const { breeds } = json;
  if (!Array.isArray(breeds)) return invalid("breeds", breeds);
  const presets: Preset[] = [];
  const ids = new Set<string>();
  for (const [index, breed] of breeds.entries()) {
    const read = readBreed(breed, `breeds.${String(index)}`);
    if (!read.ok) return read;
    for (const preset of read.value) {
      if (ids.has(preset.id)) {
        return fail({ kind: "duplicateId", preset: preset.id });
      }
      ids.add(preset.id);
      presets.push(preset);
    }
  }
  return ok(presets);
}

/** A JSON object, read field by field. */
type JsonObject = Readonly<Partial<Record<string, unknown>>>;

const BREED_FIELDS = ["id", "sources", "presets"] as const;
const PRESET_FIELDS = [
  "id",
  "genotype",
  "assumed",
  "measured",
  "rating",
  "notes",
] as const;

/** An id of a breed or a preset: camel case, a letter first. */
const ID = /^[a-z][A-Za-z0-9]*$/;

function readBreed(
  raw: unknown,
  path: string,
): Result<readonly Preset[], PresetsError> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, BREED_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const { id, sources, presets } = raw;
  if (!isText(id) || !ID.test(id)) return invalid(`${path}.id`, id);
  if (
    !Array.isArray(sources) ||
    sources.length === 0 ||
    !sources.every(isText)
  ) {
    return invalid(`${path}.sources`, sources);
  }
  if (!Array.isArray(presets) || presets.length === 0) {
    return invalid(`${path}.presets`, presets);
  }
  const read: Preset[] = [];
  for (const [index, preset] of presets.entries()) {
    const one = readPreset(
      preset,
      `${path}.presets.${String(index)}`,
      id,
      sources,
    );
    if (!one.ok) return one;
    read.push(one.value);
  }
  return ok(read);
}

function readPreset(
  raw: unknown,
  path: string,
  breed: string,
  sources: readonly string[],
): Result<Preset, PresetsError> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, PRESET_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const { id: variety, rating, notes } = raw;
  if (!isText(variety) || !ID.test(variety)) {
    return invalid(`${path}.id`, variety);
  }
  const id = `${breed}.${variety}`;
  const genotype = readGenotype(raw["genotype"], id, `${path}.genotype`);
  if (!genotype.ok) return genotype;
  const assumed = readAssumed(raw["assumed"], id, `${path}.assumed`);
  if (!assumed.ok) return assumed;
  const measured = readMeasured(raw["measured"], id, `${path}.measured`);
  if (!measured.ok) return measured;
  if (!isOneOf(RATINGS, rating)) return invalid(`${path}.rating`, rating);
  if (
    !Array.isArray(notes) ||
    !notes.every(isText) ||
    new Set(notes).size !== notes.length
  ) {
    return invalid(`${path}.notes`, notes);
  }

  for (const locus of LOCI) {
    if (assumed.value.has(locus) && measured.value.has(locus)) {
      return fail({ kind: "assumedAndMeasured", preset: id, locus });
    }
  }
  if (assumed.value.size === 0) {
    return fail({ kind: "nothingAssumed", preset: id });
  }
  if (rating === "model" && !assumed.value.has("KIT")) {
    return fail({ kind: "modelKitNotAssumed", preset: id });
  }
  // A model's line names KIT apart, so it needs another assumed locus.
  if (rating === "model" && assumed.value.size === 1) {
    return fail({ kind: "modelOnlyKitAssumed", preset: id });
  }
  if (rating !== "example" && rating !== "model") {
    const expected = ratingByMarks(assumed.value, measured.value);
    if (rating !== expected) {
      return fail({
        kind: "ratingContradicted",
        preset: id,
        found: rating,
        expected,
      });
    }
  }
  return ok({
    id,
    breed,
    variety,
    genotype: genotype.value,
    assumed: assumed.value,
    measured: measured.value,
    rating,
    notes,
    sources,
  });
}

/** The loci as a list of strings, for checking a key against them. */
const LOCUS_IDS: readonly string[] = LOCI;

function isLocus(value: string): value is LocusId {
  return LOCUS_IDS.includes(value);
}

function readGenotype(
  raw: unknown,
  preset: string,
  path: string,
): Result<Genotype, PresetsError> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const extra = Object.keys(raw).find((key) => !isLocus(key));
  if (extra !== undefined) {
    return fail({ kind: "unknownLocus", preset, found: extra });
  }
  const missing = LOCI.find((locus) => !Object.hasOwn(raw, locus));
  if (missing !== undefined) {
    return fail({ kind: "missingLocus", preset, locus: missing });
  }
  const sexChromosomes = readSexChromosomes(raw["O"], preset, `${path}.O`);
  if (!sexChromosomes.ok) return sexChromosomes;
  const A = readPair("A", raw["A"], preset, path);
  if (!A.ok) return A;
  const B = readPair("B", raw["B"], preset, path);
  if (!B.ok) return B;
  const C = readPair("C", raw["C"], preset, path);
  if (!C.ok) return C;
  const D = readPair("D", raw["D"], preset, path);
  if (!D.ok) return D;
  const I = readPair("I", raw["I"], preset, path);
  if (!I.ok) return I;
  const T = readPair("T", raw["T"], preset, path);
  if (!T.ok) return T;
  const Ti = readPair("Ti", raw["Ti"], preset, path);
  if (!Ti.ok) return Ti;
  const Sp = readPair("Sp", raw["Sp"], preset, path);
  if (!Sp.ok) return Sp;
  const KIT = readPair("KIT", raw["KIT"], preset, path);
  if (!KIT.ok) return KIT;
  const L = readPair("L", raw["L"], preset, path);
  if (!L.ok) return L;
  return ok({
    autosomes: {
      A: A.value,
      B: B.value,
      C: C.value,
      D: D.value,
      I: I.value,
      T: T.value,
      Ti: Ti.value,
      Sp: Sp.value,
      KIT: KIT.value,
      L: L.value,
    },
    sexChromosomes: sexChromosomes.value,
  });
}

/** An allele of `locus` read from its id; `null` when the locus has none of that id. */
function alleleOf<L extends LocusId>(locus: L, id: string): AlleleOf[L] | null {
  const alleles: readonly AlleleOf[L][] = ALLELES[locus];
  return alleles.find((allele) => allele === id) ?? null;
}

function readPair<L extends AutosomalLocus>(
  locus: L,
  raw: unknown,
  preset: string,
  path: string,
): Result<readonly [AlleleOf[L], AlleleOf[L]], PresetsError> {
  if (!isText(raw)) return invalid(`${path}.${locus}`, raw);
  const parts = raw.split("/");
  const [first, second] = parts;
  if (parts.length !== 2 || first === undefined || second === undefined) {
    return invalid(`${path}.${locus}`, raw);
  }
  const maternal = alleleOf(locus, first);
  if (maternal === null) {
    return fail({ kind: "unknownAllele", preset, locus, found: first });
  }
  const paternal = alleleOf(locus, second);
  if (paternal === null) {
    return fail({ kind: "unknownAllele", preset, locus, found: second });
  }
  return ok([maternal, paternal]);
}

/** The chromosome that carries no allele of O, as the field writes it. */
const Y = "Y";

/**
 * The sex chromosomes of an O field: `"o/Y"` for XY, `"O/o"` for XX,
 * `"O/o/Y"` for XXY.
 */
function readSexChromosomes(
  raw: unknown,
  preset: string,
  path: string,
): Result<SexChromosomes, PresetsError> {
  if (!isText(raw)) return invalid(path, raw);
  const parts = raw.split("/");
  const hasY = parts.at(-1) === Y;
  const xs = hasY ? parts.slice(0, -1) : parts;
  const complement =
    xs.length === 1 && hasY
      ? "XY"
      : xs.length === 2 && !hasY
        ? "XX"
        : xs.length === 2
          ? "XXY"
          : null;
  if (complement === null) {
    return fail({ kind: "invalidComplement", preset, found: raw });
  }
  const chromosomes: XChromosome[] = [];
  for (const id of xs) {
    const allele = alleleOf("O", id);
    if (allele === null) {
      return fail({ kind: "unknownAllele", preset, locus: "O", found: id });
    }
    chromosomes.push({ O: allele });
  }
  const [first, second] = chromosomes;
  if (first === undefined) {
    throw new Error(`cat_coat defect: ${preset} lost its X at ${path}.`);
  }
  if (complement === "XY") return ok({ complement, x: [first] });
  if (second === undefined) {
    throw new Error(`cat_coat defect: ${preset} lost its second X at ${path}.`);
  }
  return ok({ complement, x: [first, second] });
}

function readAssumed(
  raw: unknown,
  preset: string,
  path: string,
): Result<ReadonlySet<LocusId>, PresetsError> {
  if (!Array.isArray(raw)) return invalid(path, raw);
  const loci = new Set<LocusId>();
  for (const value of raw) {
    if (!isText(value)) return invalid(path, raw);
    if (!isLocus(value)) {
      return fail({ kind: "unknownLocus", preset, found: value });
    }
    if (loci.has(value)) return invalid(path, raw);
    loci.add(value);
  }
  return ok(loci);
}

function readMeasured(
  raw: unknown,
  preset: string,
  path: string,
): Result<ReadonlyMap<LocusId, number>, PresetsError> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const measured = new Map<LocusId, number>();
  for (const [key, cats] of Object.entries(raw)) {
    if (!isLocus(key)) {
      return fail({ kind: "unknownLocus", preset, found: key });
    }
    if (typeof cats !== "number" || !Number.isSafeInteger(cats) || cats < 1) {
      return invalid(`${path}.${key}`, cats);
    }
    if (NEVER_MEASURED.includes(key)) {
      return fail({ kind: "notMeasurable", preset, locus: key });
    }
    if (cats < MIN_CATS) {
      return fail({ kind: "tooFewCats", preset, locus: key, cats });
    }
    measured.set(key, cats);
  }
  return ok(measured);
}

/** The first field of `object` not in `fields`, or the first of `fields` it lacks. */
function fieldsProblem(
  object: JsonObject,
  fields: readonly string[],
  prefix: string,
): PresetsError | null {
  const unknown = Object.keys(object).find((key) => !fields.includes(key));
  if (unknown !== undefined) {
    return { kind: "unknownField", path: `${prefix}${unknown}` };
  }
  const missing = fields.find((field) => !Object.hasOwn(object, field));
  if (missing !== undefined) {
    return { kind: "missingField", path: `${prefix}${missing}` };
  }
  return null;
}

function invalid(
  path: string,
  found: unknown,
): { readonly ok: false; readonly error: PresetsError } {
  return fail({
    kind: "invalidField",
    path,
    found: stringify(found) ?? String(found),
  });
}

/**
 * `JSON.stringify` with the type it has: it gives undefined, whatever its
 * declaration says, for undefined, a function or a symbol.
 */
function stringify(value: unknown): string | undefined {
  const write: (value: unknown) => string | undefined = JSON.stringify;
  return write(value);
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value !== "";
}

function isOneOf<T extends string>(
  values: readonly T[],
  value: unknown,
): value is T {
  return values.some((candidate) => candidate === value);
}

/** A breed of the menu's list: its id and its varieties' ids, in order. */
export interface BreedListing {
  /** The breed's id, `"siamese"`. */
  readonly id: string;
  /** Its varieties' ids, the base first: `["sealPoint", "chocolatePoint", …]`. */
  readonly varieties: readonly string[];
}

/**
 * Reads `breedList.json`, the breeds and their varieties that the menu
 * shows before the genotypes of `presets.json` are loaded
 * (`docs/specs/ui/breed-menu.md`, section 8): `{ "breeds": [{ id,
 * varieties }] }`, each id camel case, each breed with a variety at least,
 * no id twice. A data test holds it equal to `presets.json`.
 */
export function readBreedList(
  json: unknown,
): Result<readonly BreedListing[], PresetsError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, ["breeds"], "");
  if (problem !== null) return fail(problem);
  const { breeds } = json;
  if (!Array.isArray(breeds)) return invalid("breeds", breeds);
  const listings: BreedListing[] = [];
  const ids = new Set<string>();
  for (const [index, raw] of breeds.entries()) {
    const path = `breeds.${String(index)}`;
    if (!isObject(raw)) return fail({ kind: "notAnObject", path });
    const fields = fieldsProblem(raw, ["id", "varieties"], `${path}.`);
    if (fields !== null) return fail(fields);
    const { id, varieties } = raw;
    if (!isText(id) || !ID.test(id)) return invalid(`${path}.id`, id);
    if (
      !Array.isArray(varieties) ||
      varieties.length === 0 ||
      !varieties.every((variety) => isText(variety) && ID.test(variety)) ||
      new Set(varieties).size !== varieties.length
    ) {
      return invalid(`${path}.varieties`, varieties);
    }
    if (ids.has(id)) return fail({ kind: "duplicateId", preset: id });
    ids.add(id);
    listings.push({ id, varieties });
  }
  return ok(listings);
}
