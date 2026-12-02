/**
 * The palette: everything the drawing tunes by eye, read from
 * `src/data/palette.json` and checked (`docs/specs/render/plan-cat.md`,
 * section 4; `docs/architecture.md`, section 6).
 *
 * The file holds the base colours of the fur, the seal shift, the shares
 * of the derived colours, the eyes, the colours of the nose and the lines
 * of the face, the constants of the artwork, the threshold of the white
 * for each grade and the parameters of the tortoiseshell patches. Each
 * value in the file names its source; the reader keeps the values and
 * checks that the sources are there. The threshold table and the patch
 * parameters give another cat for a seed already shared when they change,
 * so the file has a `version`, raised with each such change.
 */

import type { EyeColour } from "../core/phenotype.ts";
import type { Eumelanin, Restriction } from "../core/reactionNorm.ts";
import { fail, ok, type Result } from "../core/result.ts";

/** The six colours of eumelanin, dense and dilute (domain spec, Colour palette). */
export const EUMELANIN_COLOURS = [
  "black",
  "blue",
  "chocolate",
  "lilac",
  "cinnamon",
  "fawn",
] as const;

/** A colour of eumelanin: the type of eumelanin, dense or dilute. */
export type EumelaninColour = (typeof EUMELANIN_COLOURS)[number];

/** The two colours of phaeomelanin, dense and dilute. */
export const PHAEOMELANIN_COLOURS = ["red", "cream"] as const;

/** A colour of phaeomelanin. */
export type PhaeomelaninColour = (typeof PHAEOMELANIN_COLOURS)[number];

/** Every colour an eye can have, as `phenotype.md` gives them. */
export const EYE_COLOURS = [
  "gold",
  "blue",
  "aqua",
  "paleBlue",
] as const satisfies readonly EyeColour[];

/** The restrictions that pale the body: every TYR class of a coloured coat but full. */
export const PALING_RESTRICTIONS = [
  "point",
  "mink",
  "sepia",
] as const satisfies readonly Restriction[];

/** A restriction that pales the body toward ivory. */
export type PalingRestriction = (typeof PALING_RESTRICTIONS)[number];

/** The keys of the table of details: the colour of the non-orange area, a full orange coat, or a white coat. */
export const DETAIL_KEYS = [...EUMELANIN_COLOURS, "orange", "white"] as const;

/** A row of the table of details. */
export type DetailKey = (typeof DETAIL_KEYS)[number];

/** The colour of eumelanin of a type, dense or dilute: black or blue, chocolate or lilac, cinnamon or fawn. */
export function eumelaninColour(
  eumelanin: Eumelanin,
  dilute: boolean,
): EumelaninColour {
  switch (eumelanin) {
    case "black":
      return dilute ? "blue" : "black";
    case "chocolate":
      return dilute ? "lilac" : "chocolate";
    case "cinnamon":
      return dilute ? "fawn" : "cinnamon";
  }
}

/** The colour of phaeomelanin, red or, dilute, cream. */
export function phaeomelaninColour(dilute: boolean): PhaeomelaninColour {
  return dilute ? "cream" : "red";
}

/** A colour written out, `#rrggbb`. */
export type Hex = string;

/** The shares of the derived colours, each a whole percentage. */
export interface MixingShares {
  /** The warm tan a tabby's ground is mixed toward. */
  readonly tan: Hex;
  /** The near white a silver's or a cameo's ground is mixed toward. */
  readonly nearWhite: Hex;
  /** The share of eumelanin in the ground of a tabby, mixed with the tan. */
  readonly tabbyGround: number;
  /** The share of eumelanin in the ground of a silver tabby, mixed with the near white. */
  readonly silverGround: number;
  /** How much the phaeomelanin is lightened for the ground of an orange area. */
  readonly orangeGroundLightened: number;
  /** How much the phaeomelanin is darkened for the pattern of an orange area. */
  readonly orangePatternDarkened: number;
  /** The share of phaeomelanin in the ground of a cameo tabby, mixed with the near white. */
  readonly cameoGround: number;
}

/** The colours of the nose, the mouth and the whiskers of one row. */
export interface Details {
  /** The nose leather, `--nose`. */
  readonly nose: Hex;
  /** The mouth, `--face-line`. */
  readonly faceLine: Hex;
  /** The whiskers, `--whisker`. */
  readonly whisker: Hex;
}

/** The keys of the constants of the artwork, in the order of the file. */
export const ARTWORK_KEYS = [
  "white",
  "outline",
  "shade",
  "pupil",
  "innerEar",
  "blush",
  "shadow",
  "pointBody",
  "smokeUndercoat",
] as const satisfies readonly (keyof ArtworkColours)[];

/** The constants of the artwork, which no phenotype changes. */
export interface ArtworkColours {
  /** The white of white spotting and of a white coat, `--white`. */
  readonly white: Hex;
  /** The outline, `--outline`. */
  readonly outline: Hex;
  /** The contact shadows, `--shade`. */
  readonly shade: Hex;
  /** The pupils, `--pupil`. */
  readonly pupil: Hex;
  /** The inner ears, `--inner-ear`. */
  readonly innerEar: Hex;
  /** The blush, `--blush`. */
  readonly blush: Hex;
  /** The floor shadow, `--shadow`. */
  readonly shadow: Hex;
  /** The ivory a colourpoint's body is paled toward, `--point-body`. */
  readonly pointBody: Hex;
  /** The pale undercoat of a smoke, `--smoke-undercoat`. */
  readonly smokeUndercoat: Hex;
}

/** An ellipse of the patch field, in whole units of the `viewBox`. */
export interface FieldEllipse {
  /** The x of the centre. */
  readonly cx: number;
  /** The y of the centre. */
  readonly cy: number;
  /** The horizontal radius. */
  readonly rx: number;
  /** The vertical radius. */
  readonly ry: number;
}

/** The number and the radii of the blobs of one patch size, in whole units. */
export interface PatchSize {
  /** How many blobs are drawn. */
  readonly count: number;
  /** The smallest radius. */
  readonly minRadius: number;
  /** The largest radius, at least the smallest. */
  readonly maxRadius: number;
}

/** The parameters of the tortoiseshell patches (spec, section 3). */
export interface TortiePatches {
  /** The ellipses whose union covers the long-hair silhouette; the centres are drawn in it. */
  readonly field: readonly FieldEllipse[];
  /** A tortoiseshell's patches. */
  readonly small: PatchSize;
  /** A calico's patches. */
  readonly large: PatchSize;
}

/** The number of levels of the warmth of the coat, 1 coolest to 5 warmest. */
export const WARMTH_LEVELS = 5;

/** What the warmth of the coat colours: the tan of a tabby's ground, and each phaeomelanin. */
export const WARMTH_KEYS = ["tan", ...PHAEOMELANIN_COLOURS] as const;

/** A colour that the warmth of the coat chooses. */
export type WarmthKey = (typeof WARMTH_KEYS)[number];

/**
 * The colours of the five levels of warmth, level 1 first, for the tan
 * and each phaeomelanin; level 3 is the palette's own tan, red and cream.
 */
export type WarmthColours = Readonly<Record<WarmthKey, readonly Hex[]>>;

/** What `palette.json` holds, checked, without its sources. */
export interface Palette {
  /** The version of the numbers that turn a seed into a cat, raised with each change of them. */
  readonly version: number;
  /** The colours of eumelanin. */
  readonly eumelanin: Readonly<Record<EumelaninColour, Hex>>;
  /** The colours of phaeomelanin. */
  readonly phaeomelanin: Readonly<Record<PhaeomelaninColour, Hex>>;
  /** What every channel of a eumelanin gains under a restriction, clamped at 255. */
  readonly sealShift: readonly [number, number, number];
  /** The colours and shares of the derived colours. */
  readonly mixing: MixingShares;
  /** The tan and the phaeomelanins of each level of the warmth of the coat. */
  readonly warmth: WarmthColours;
  /** The opacity of the ivory over the body, as a whole percentage, for each paling restriction. */
  readonly pointK: Readonly<Record<PalingRestriction, number>>;
  /** The colour of each eye colour. */
  readonly eyes: Readonly<Record<EyeColour, Hex>>;
  /** The nose, mouth and whiskers, by row. */
  readonly details: Readonly<Record<DetailKey, Details>>;
  /** The constants of the artwork. */
  readonly artwork: ArtworkColours;
  /** The threshold *t* of each grade, 1 to 10, in hundredths, rising. */
  readonly whiteThreshold: readonly number[];
  /** The parameters of the tortoiseshell patches. */
  readonly tortiePatches: TortiePatches;
}

/**
 * Why `palette.json` was refused. `path` names the place,
 * `"eyes.gold.value"`; `found` is the value there, as JSON.
 */
export type PaletteError =
  | { readonly kind: "notAnObject"; readonly path: string }
  | { readonly kind: "missingField"; readonly path: string }
  | { readonly kind: "unknownField"; readonly path: string }
  | {
      /** A colour that is not `#rrggbb`. */
      readonly kind: "invalidColour";
      readonly path: string;
      readonly found: string;
    }
  | {
      /** A share that is not a whole number from 0 to 100. */
      readonly kind: "invalidShare";
      readonly path: string;
      readonly found: string;
    }
  | {
      /** A threshold table that does not rise from grade to grade. */
      readonly kind: "thresholdsNotRising";
      readonly path: string;
      readonly found: string;
    }
  | {
      /** Any other value of the wrong type or out of its range. */
      readonly kind: "invalidField";
      readonly path: string;
      readonly found: string;
    };

/**
 * Reads the content of `palette.json` and checks it. Fails with the first
 * problem found: a field missing or unknown; a colour that is not
 * `#rrggbb`; a share or a `pointK` that is not a whole number from 0 to
 * 100; a threshold table that is not ten whole hundredths from 1 to 100,
 * or that does not rise from grade to grade; a source that is not a
 * text; a `version` that is not a positive integer; a seal shift that is
 * not three whole numbers from 0 to 255; a patch field that is empty or
 * has an ellipse whose numbers are not positive integers; a patch size
 * whose count and radii are not positive integers, or whose smallest
 * radius passes the largest; a row of warmth that is not five colours, or
 * whose level 3 is not the palette's tan, red or cream.
 */
export function readPalette(json: unknown): Result<Palette, PaletteError> {
  const top = readFields(json, "", TOP_KEYS);
  if (!top.ok) return top;
  const field = top.value;
  const version = field("version");
  if (!isPositiveInteger(version)) return invalid("version", version);
  const colour = valued(readColour);
  const eumelanin = readTable(
    field("eumelanin"),
    "eumelanin",
    EUMELANIN_COLOURS,
    colour,
  );
  if (!eumelanin.ok) return eumelanin;
  const phaeomelanin = readTable(
    field("phaeomelanin"),
    "phaeomelanin",
    PHAEOMELANIN_COLOURS,
    colour,
  );
  if (!phaeomelanin.ok) return phaeomelanin;
  const sealShift = valued(readShift)(field("sealShift"), "sealShift");
  if (!sealShift.ok) return sealShift;
  const mixing = readMixing(field("mixing"));
  if (!mixing.ok) return mixing;
  const warmth = readWarmth(field("warmth"), {
    tan: mixing.value.tan,
    ...phaeomelanin.value,
  });
  if (!warmth.ok) return warmth;
  const pointK = readTable(
    field("pointK"),
    "pointK",
    PALING_RESTRICTIONS,
    valued(readShare),
  );
  if (!pointK.ok) return pointK;
  const eyes = readTable(field("eyes"), "eyes", EYE_COLOURS, colour);
  if (!eyes.ok) return eyes;
  const details = readTable(
    field("details"),
    "details",
    DETAIL_KEYS,
    readDetails,
  );
  if (!details.ok) return details;
  const artwork = readTable(field("artwork"), "artwork", ARTWORK_KEYS, colour);
  if (!artwork.ok) return artwork;
  const whiteThreshold = readThresholds(field("whiteThreshold"));
  if (!whiteThreshold.ok) return whiteThreshold;
  const tortiePatches = readTortiePatches(field("tortiePatches"));
  if (!tortiePatches.ok) return tortiePatches;
  return ok({
    version,
    eumelanin: eumelanin.value,
    phaeomelanin: phaeomelanin.value,
    sealShift: sealShift.value,
    mixing: mixing.value,
    warmth: warmth.value,
    pointK: pointK.value,
    eyes: eyes.value,
    details: details.value,
    artwork: artwork.value,
    whiteThreshold: whiteThreshold.value,
    tortiePatches: tortiePatches.value,
  });
}

/** The number of grades of white, 1 to 10 (domain spec, Stochastic traits). */
const GRADE_COUNT = 10;

const TOP_KEYS = [
  "version",
  "eumelanin",
  "phaeomelanin",
  "sealShift",
  "mixing",
  "warmth",
  "pointK",
  "eyes",
  "details",
  "artwork",
  "whiteThreshold",
  "tortiePatches",
] as const;

const SHARE_KEYS = [
  "tabbyGround",
  "silverGround",
  "orangeGroundLightened",
  "orangePatternDarkened",
  "cameoGround",
] as const satisfies readonly (keyof MixingShares)[];

const MIXING_KEYS = ["tan", "nearWhite", ...SHARE_KEYS] as const;

const PATCH_SIZE_KEYS = ["count", "minRadius", "maxRadius"] as const;

const ELLIPSE_KEYS = ["cx", "cy", "rx", "ry"] as const;

/** A colour written out: `#` and six hexadecimal digits. */
const HEX = /^#[0-9A-Fa-f]{6}$/u;

/** A reader of one value at a path. */
type Reader<T> = (value: unknown, path: string) => Result<T, PaletteError>;

/** A refusal, which every reader returns as its own failure. */
interface Refused {
  readonly ok: false;
  readonly error: PaletteError;
}

/** A JSON object, read field by field. */
type JsonObject = Readonly<Partial<Record<string, unknown>>>;

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isIntegerIn(
  value: unknown,
  low: number,
  high: number,
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= low &&
    value <= high
  );
}

function join(path: string, key: string): string {
  return path === "" ? key : `${path}.${key}`;
}

function invalid(path: string, found: unknown): Refused {
  return fail({ kind: "invalidField", path, found: JSON.stringify(found) });
}

/**
 * The fields of an object that has exactly `keys`, as a getter: missing
 * keys are refused before unknown ones.
 */
function readFields<K extends string>(
  value: unknown,
  path: string,
  keys: readonly K[],
): Result<(key: K) => unknown, PaletteError> {
  if (!isObject(value)) return fail({ kind: "notAnObject", path });
  for (const key of keys) {
    if (!Object.hasOwn(value, key)) {
      return fail({ kind: "missingField", path: join(path, key) });
    }
  }
  for (const key of Object.keys(value)) {
    if (!keys.some((known) => known === key)) {
      return fail({ kind: "unknownField", path: join(path, key) });
    }
  }
  return ok((key: K) => value[key]);
}

/** An object with exactly `keys`, each value read by `read`. */
function readTable<K extends string, V>(
  value: unknown,
  path: string,
  keys: readonly K[],
  read: Reader<V>,
): Result<Readonly<Record<K, V>>, PaletteError> {
  const fields = readFields(value, path, keys);
  if (!fields.ok) return fields;
  const out: Partial<Record<K, V>> = {};
  for (const key of keys) {
    const entry = read(fields.value(key), join(path, key));
    if (!entry.ok) return entry;
    out[key] = entry.value;
  }
  if (!isComplete(out, keys)) {
    throw new Error(`cat_coat defect: a key of ${path} was not read`);
  }
  return ok(out);
}

function isComplete<K extends string, V>(
  partial: Partial<Record<K, V>>,
  keys: readonly K[],
): partial is Record<K, V> {
  return keys.every((key) => partial[key] !== undefined);
}

/** A value with its source, `{ "value": …, "source": "…" }`, the value read by `read`. */
function valued<T>(read: Reader<T>): Reader<T> {
  return (value, path) => {
    const fields = readFields(value, path, ["value", "source"]);
    if (!fields.ok) return fields;
    const source = readSource(fields.value("source"), join(path, "source"));
    if (source !== null) return source;
    return read(fields.value("value"), join(path, "value"));
  };
}

/** Null when the source is a text, else the refusal. */
function readSource(value: unknown, path: string): Refused | null {
  return typeof value === "string" && value !== ""
    ? null
    : invalid(path, value);
}

function readColour(value: unknown, path: string): Result<Hex, PaletteError> {
  if (typeof value !== "string" || !HEX.test(value)) {
    return fail({ kind: "invalidColour", path, found: JSON.stringify(value) });
  }
  return ok(value);
}

function readShare(value: unknown, path: string): Result<number, PaletteError> {
  if (!isIntegerIn(value, 0, 100)) {
    return fail({ kind: "invalidShare", path, found: JSON.stringify(value) });
  }
  return ok(value);
}

function readShift(
  value: unknown,
  path: string,
): Result<readonly [number, number, number], PaletteError> {
  if (!Array.isArray(value) || value.length !== 3) return invalid(path, value);
  const channels: readonly unknown[] = value;
  const [red, green, blue] = channels;
  if (
    !isIntegerIn(red, 0, 255) ||
    !isIntegerIn(green, 0, 255) ||
    !isIntegerIn(blue, 0, 255)
  ) {
    return invalid(path, value);
  }
  return ok([red, green, blue]);
}

function readMixing(value: unknown): Result<MixingShares, PaletteError> {
  const path = "mixing";
  const fields = readFields(value, path, MIXING_KEYS);
  if (!fields.ok) return fields;
  const tan = valued(readColour)(fields.value("tan"), join(path, "tan"));
  if (!tan.ok) return tan;
  const nearWhite = valued(readColour)(
    fields.value("nearWhite"),
    join(path, "nearWhite"),
  );
  if (!nearWhite.ok) return nearWhite;
  const shares: Partial<Record<(typeof SHARE_KEYS)[number], number>> = {};
  for (const key of SHARE_KEYS) {
    const share = valued(readShare)(fields.value(key), join(path, key));
    if (!share.ok) return share;
    shares[key] = share.value;
  }
  if (!isComplete(shares, SHARE_KEYS)) {
    throw new Error("cat_coat defect: a share of mixing was not read");
  }
  return ok({ tan: tan.value, nearWhite: nearWhite.value, ...shares });
}

function readDetails(
  value: unknown,
  path: string,
): Result<Details, PaletteError> {
  const fields = readFields(value, path, [
    "nose",
    "faceLine",
    "whisker",
    "source",
  ]);
  if (!fields.ok) return fields;
  const source = readSource(fields.value("source"), join(path, "source"));
  if (source !== null) return source;
  const nose = readColour(fields.value("nose"), join(path, "nose"));
  if (!nose.ok) return nose;
  const faceLine = readColour(fields.value("faceLine"), join(path, "faceLine"));
  if (!faceLine.ok) return faceLine;
  const whisker = readColour(fields.value("whisker"), join(path, "whisker"));
  if (!whisker.ok) return whisker;
  return ok({
    nose: nose.value,
    faceLine: faceLine.value,
    whisker: whisker.value,
  });
}

function readThresholds(
  value: unknown,
): Result<readonly number[], PaletteError> {
  const path = "whiteThreshold";
  const fields = readFields(value, path, ["source", "tPercent"]);
  if (!fields.ok) return fields;
  const source = readSource(fields.value("source"), join(path, "source"));
  if (source !== null) return source;
  const table = fields.value("tPercent");
  const tablePath = join(path, "tPercent");
  if (!Array.isArray(table) || table.length !== GRADE_COUNT) {
    return invalid(tablePath, table);
  }
  const thresholds: number[] = [];
  for (const entry of table) {
    if (!isIntegerIn(entry, 1, 100)) return invalid(tablePath, table);
    const previous = thresholds.at(-1);
    if (previous !== undefined && entry <= previous) {
      return fail({
        kind: "thresholdsNotRising",
        path: tablePath,
        found: JSON.stringify(table),
      });
    }
    thresholds.push(entry);
  }
  return ok(thresholds);
}

/**
 * The rows of the warmth: five colours each, whose level 3 is `middle`,
 * the palette's own tan, red and cream, so that a cat of level 3 has the
 * colours of the domain spec (plan-cat.md, section 2, "The warmth").
 */
function readWarmth(
  value: unknown,
  middle: Readonly<Record<WarmthKey, Hex>>,
): Result<WarmthColours, PaletteError> {
  const path = "warmth";
  const fields = readFields(value, path, ["source", ...WARMTH_KEYS]);
  if (!fields.ok) return fields;
  const source = readSource(fields.value("source"), join(path, "source"));
  if (source !== null) return source;
  const rows: Partial<Record<WarmthKey, readonly Hex[]>> = {};
  for (const key of WARMTH_KEYS) {
    const rowPath = join(path, key);
    const row = fields.value(key);
    if (!Array.isArray(row) || row.length !== WARMTH_LEVELS) {
      return invalid(rowPath, row);
    }
    const colours: Hex[] = [];
    for (const [index, entry] of row.entries()) {
      const read = readColour(entry, `${rowPath}.${String(index)}`);
      if (!read.ok) return read;
      colours.push(read.value);
    }
    if (colours[2]?.toUpperCase() !== middle[key].toUpperCase()) {
      return invalid(rowPath, row);
    }
    rows[key] = colours;
  }
  const { tan, red, cream } = rows;
  if (tan === undefined || red === undefined || cream === undefined) {
    return invalid(path, value);
  }
  return ok({ tan, red, cream });
}

function readTortiePatches(
  value: unknown,
): Result<TortiePatches, PaletteError> {
  const path = "tortiePatches";
  const fields = readFields(value, path, ["source", "field", "small", "large"]);
  if (!fields.ok) return fields;
  const source = readSource(fields.value("source"), join(path, "source"));
  if (source !== null) return source;
  const field = readField(fields.value("field"), join(path, "field"));
  if (!field.ok) return field;
  const small = readPatchSize(fields.value("small"), join(path, "small"));
  if (!small.ok) return small;
  const large = readPatchSize(fields.value("large"), join(path, "large"));
  if (!large.ok) return large;
  return ok({ field: field.value, small: small.value, large: large.value });
}

function readPositiveInteger(
  value: unknown,
  path: string,
): Result<number, PaletteError> {
  return isPositiveInteger(value) ? ok(value) : invalid(path, value);
}

function readField(
  value: unknown,
  path: string,
): Result<readonly FieldEllipse[], PaletteError> {
  if (!Array.isArray(value) || value.length === 0) return invalid(path, value);
  const ellipses: FieldEllipse[] = [];
  for (const [index, entry] of value.entries()) {
    const ellipse = readTable(
      entry,
      `${path}[${String(index)}]`,
      ELLIPSE_KEYS,
      readPositiveInteger,
    );
    if (!ellipse.ok) return ellipse;
    ellipses.push(ellipse.value);
  }
  return ok(ellipses);
}

function readPatchSize(
  value: unknown,
  path: string,
): Result<PatchSize, PaletteError> {
  const size = readTable(value, path, PATCH_SIZE_KEYS, readPositiveInteger);
  if (!size.ok) return size;
  if (size.value.minRadius > size.value.maxRadius) return invalid(path, value);
  return ok(size.value);
}
