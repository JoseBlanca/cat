/**
 * The ranges the environment draws from, read from
 * `src/data/phenotype.json` and checked (`docs/specs/core/phenotype.md`,
 * section 3; `docs/architecture.md`, sections 6 and 13).
 *
 * The file holds the weights of the grade of white for one copy of S and
 * for two, each grade's target share of white and its class for the
 * names, and the weights of the eyes of a cat white by W, by the second
 * allele of its KIT pair, and the weights of the five levels of the
 * warmth of the coat. They are illustrative numbers to be tuned, so
 * they are data. Changing any number gives another cat for a seed
 * already shared, so the file has a `version`, raised with each such
 * change.
 */

import { KIT_ALLELES, type KitAllele } from "./loci.ts";
import type { WhiteNameClass } from "./phenotype.ts";
import { fail, ok, type Result } from "./result.ts";

/** The number of grades of white, 1 to 10 (domain spec, Stochastic traits). */
export const GRADE_COUNT = 10;

/** The highest target share of white, %: no grade whitens the top of the head or the tail. */
export const MAX_SHARE = 80;

/** The classes of white for the names, from the groups of Górska et al. 2022 (research, section 4.5). */
export const WHITE_NAME_CLASSES = ["low", "bicolour", "high"] as const;

/** The outcomes of the eyes under W, in the order of the weights. */
export const EYE_OUTCOMES = ["bothBlue", "odd", "neitherBlue"] as const;

/** An outcome of the eyes under W. */
export type EyeOutcome = (typeof EYE_OUTCOMES)[number];

/** The table of the grade of white; each row has one entry per grade, grade 1 first. */
export interface WhiteGradeData {
  /** The tables are illustrative: no study gives them. */
  readonly certainty: "illustrative";
  /** The ids of `sources.json` they rest on; the data test checks that each is there. */
  readonly sources: readonly string[];
  /** The weights of each grade for `spottingLow`, one copy of S. */
  readonly spottingLow: readonly number[];
  /** The weights of each grade for `spottingHigh`, two copies of S. */
  readonly spottingHigh: readonly number[];
  /** The target share of the coat that is white, %, rising with the grade. */
  readonly share: readonly number[];
  /** The class of white for the names. */
  readonly nameClass: readonly WhiteNameClass[];
}

/** The weights of the eyes of a cat white by W. */
export interface EyesUnderWData {
  /** The weights are illustrative. */
  readonly certainty: "illustrative";
  /** The ids of `sources.json` they rest on; the data test checks that each is there. */
  readonly sources: readonly string[];
  /** The weights of both blue, odd and neither blue, keyed by the second allele of the KIT pair, whose first is W. */
  readonly byPartner: Readonly<
    Record<KitAllele, readonly [number, number, number]>
  >;
}

/** The number of levels of the warmth of the coat, 1 coolest to 5 warmest. */
export const WARMTH_LEVELS = 5;

/** The weights of the levels of the warmth of the coat (rufism, polygenic). */
export interface WarmthData {
  /** The weights are illustrative: no study measures the distribution of rufism. */
  readonly certainty: "illustrative";
  /** The ids of `sources.json` they rest on; the data test checks that each is there. */
  readonly sources: readonly string[];
  /** The weight of each level, level 1 first. */
  readonly weights: readonly number[];
}

/** What `phenotype.json` holds, checked. */
export interface PhenotypeData {
  /** The version of the numbers, raised with each change of them. */
  readonly version: number;
  /** The grade of white. */
  readonly whiteGrade: WhiteGradeData;
  /** The eyes under W. */
  readonly eyesUnderW: EyesUnderWData;
  /** The warmth of the coat. */
  readonly warmth: WarmthData;
}

/**
 * Why `phenotype.json` was refused. `path` names the place,
 * `"whiteGrade.share"`; `found` is the value there, as JSON.
 */
export type PhenotypeDataError =
  | { readonly kind: "notAnObject"; readonly path: string }
  | { readonly kind: "unknownField"; readonly path: string }
  | { readonly kind: "missingField"; readonly path: string }
  | {
      /** A value of the wrong type or out of its range. */
      readonly kind: "invalidField";
      readonly path: string;
      readonly found: string;
    }
  | {
      /** A row of weights that are all zero, from which nothing can be drawn. */
      readonly kind: "noPositiveWeight";
      readonly path: string;
    }
  | {
      /** Shares that do not rise from one grade to the next. */
      readonly kind: "sharesNotRising";
      readonly path: string;
      readonly found: string;
    };

/**
 * Reads the content of `phenotype.json` and checks it. Fails with the
 * first problem found: a field missing, unknown or of the wrong type; a
 * `version` that is not a positive integer; a row of grades that is not
 * ten non-negative integers; a row of weights with no positive weight;
 * shares that do not rise from grade to grade, or fall outside 0 to 80;
 * a class other than the three; outcomes other than both blue, odd and
 * neither blue in that order; a `byPartner` without exactly the four KIT
 * alleles; a row of warmth weights that is not five non-negative
 * integers with one positive; a certainty other than `"illustrative"`; a list of sources
 * that is empty or holds something other than a text. Whether each
 * source is in `sources.json` is checked by the data test,
 * `src/data/sources.test.ts`, as for `loci.json`, so that the page does
 * not download the sources.
 */
export function readPhenotypeData(
  json: unknown,
): Result<PhenotypeData, PhenotypeDataError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, TOP_FIELDS, "");
  if (problem !== null) return fail(problem);
  const { version } = json;
  if (
    typeof version !== "number" ||
    !Number.isInteger(version) ||
    version < 1
  ) {
    return invalid("version", version);
  }
  const whiteGrade = readWhiteGrade(json["whiteGrade"]);
  if (!whiteGrade.ok) return whiteGrade;
  const eyesUnderW = readEyesUnderW(json["eyesUnderW"]);
  if (!eyesUnderW.ok) return eyesUnderW;
  const warmth = readWarmth(json["warmth"]);
  if (!warmth.ok) return warmth;
  return ok({
    version,
    whiteGrade: whiteGrade.value,
    eyesUnderW: eyesUnderW.value,
    warmth: warmth.value,
  });
}

/** A JSON object, read field by field. */
type JsonObject = Readonly<Partial<Record<string, unknown>>>;

const TOP_FIELDS = ["version", "whiteGrade", "eyesUnderW", "warmth"] as const;
const WHITE_GRADE_FIELDS = [
  "certainty",
  "sources",
  "spottingLow",
  "spottingHigh",
  "share",
  "nameClass",
] as const;
const EYES_FIELDS = ["certainty", "sources", "outcomes", "byPartner"] as const;

const WARMTH_FIELDS = ["certainty", "sources", "weights"] as const;

function readWhiteGrade(
  raw: unknown,
): Result<WhiteGradeData, PhenotypeDataError> {
  const path = "whiteGrade";
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, WHITE_GRADE_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const sourcesRead = readHeader(raw, path);
  if (!sourcesRead.ok) return sourcesRead;
  const spottingLow = readWeights(
    raw["spottingLow"],
    `${path}.spottingLow`,
    GRADE_COUNT,
  );
  if (!spottingLow.ok) return spottingLow;
  const spottingHigh = readWeights(
    raw["spottingHigh"],
    `${path}.spottingHigh`,
    GRADE_COUNT,
  );
  if (!spottingHigh.ok) return spottingHigh;
  const share = readShares(raw["share"], `${path}.share`);
  if (!share.ok) return share;
  const nameClass = readNameClasses(raw["nameClass"], `${path}.nameClass`);
  if (!nameClass.ok) return nameClass;
  return ok({
    certainty: "illustrative",
    sources: sourcesRead.value,
    spottingLow: spottingLow.value,
    spottingHigh: spottingHigh.value,
    share: share.value,
    nameClass: nameClass.value,
  });
}

function readEyesUnderW(
  raw: unknown,
): Result<EyesUnderWData, PhenotypeDataError> {
  const path = "eyesUnderW";
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, EYES_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const sourcesRead = readHeader(raw, path);
  if (!sourcesRead.ok) return sourcesRead;
  const { outcomes, byPartner } = raw;
  if (
    !Array.isArray(outcomes) ||
    outcomes.length !== EYE_OUTCOMES.length ||
    !EYE_OUTCOMES.every((outcome, index) => outcomes[index] === outcome)
  ) {
    return invalid(`${path}.outcomes`, outcomes);
  }
  const partnersPath = `${path}.byPartner`;
  if (!isObject(byPartner))
    return fail({ kind: "notAnObject", path: partnersPath });
  const partnersProblem = fieldsProblem(
    byPartner,
    KIT_ALLELES,
    `${partnersPath}.`,
  );
  if (partnersProblem !== null) return fail(partnersProblem);
  const W = readTriple(byPartner["W"], `${partnersPath}.W`);
  if (!W.ok) return W;
  const S = readTriple(byPartner["S"], `${partnersPath}.S`);
  if (!S.ok) return S;
  const wwt = readTriple(byPartner["wwt"], `${partnersPath}.wwt`);
  if (!wwt.ok) return wwt;
  const wg = readTriple(byPartner["wg"], `${partnersPath}.wg`);
  if (!wg.ok) return wg;
  return ok({
    certainty: "illustrative",
    sources: sourcesRead.value,
    byPartner: { W: W.value, S: S.value, wwt: wwt.value, wg: wg.value },
  });
}

function readWarmth(raw: unknown): Result<WarmthData, PhenotypeDataError> {
  const path = "warmth";
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, WARMTH_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const sourcesRead = readHeader(raw, path);
  if (!sourcesRead.ok) return sourcesRead;
  const weights = readWeights(raw["weights"], `${path}.weights`, WARMTH_LEVELS);
  if (!weights.ok) return weights;
  return ok({
    certainty: "illustrative",
    sources: sourcesRead.value,
    weights: weights.value,
  });
}

/** The certainty, which must be illustrative, and the sources, a list of texts that is not empty. */
function readHeader(
  raw: JsonObject,
  path: string,
): Result<readonly string[], PhenotypeDataError> {
  const { certainty, sources: named } = raw;
  if (certainty !== "illustrative")
    return invalid(`${path}.certainty`, certainty);
  if (!Array.isArray(named) || named.length === 0) {
    return invalid(`${path}.sources`, named);
  }
  const read: string[] = [];
  for (const [index, source] of named.entries()) {
    if (typeof source !== "string")
      return invalid(`${path}.sources.${String(index)}`, source);
    read.push(source);
  }
  return ok(read);
}

/** A row of `length` non-negative integers with at least one positive. */
function readWeights(
  raw: unknown,
  path: string,
  length: number,
): Result<readonly number[], PhenotypeDataError> {
  if (
    !Array.isArray(raw) ||
    raw.length !== length ||
    !raw.every(isNonNegativeInteger)
  ) {
    return invalid(path, raw);
  }
  const row: readonly number[] = raw;
  if (!row.some((weight) => weight > 0))
    return fail({ kind: "noPositiveWeight", path });
  return ok(row);
}

/** The three weights of the eyes under W. */
function readTriple(
  raw: unknown,
  path: string,
): Result<readonly [number, number, number], PhenotypeDataError> {
  const row = readWeights(raw, path, EYE_OUTCOMES.length);
  if (!row.ok) return row;
  const [bothBlue, odd, neitherBlue] = row.value;
  if (
    bothBlue === undefined ||
    odd === undefined ||
    neitherBlue === undefined
  ) {
    throw new Error("cat_coat defect: a row of three weights lost a weight");
  }
  return ok([bothBlue, odd, neitherBlue]);
}

/** Ten shares, integers or not, rising from grade to grade, within 0 to 80. */
function readShares(
  raw: unknown,
  path: string,
): Result<readonly number[], PhenotypeDataError> {
  if (
    !Array.isArray(raw) ||
    raw.length !== GRADE_COUNT ||
    !raw.every(
      (share) =>
        typeof share === "number" &&
        Number.isFinite(share) &&
        share >= 0 &&
        share <= MAX_SHARE,
    )
  ) {
    return invalid(path, raw);
  }
  const shares: readonly number[] = raw;
  for (const [index, share] of shares.entries()) {
    const before = shares[index - 1];
    if (before !== undefined && share <= before) {
      return fail({
        kind: "sharesNotRising",
        path,
        found: JSON.stringify(raw),
      });
    }
  }
  return ok(shares);
}

/** Ten classes of white for the names. */
function readNameClasses(
  raw: unknown,
  path: string,
): Result<readonly WhiteNameClass[], PhenotypeDataError> {
  if (!Array.isArray(raw) || raw.length !== GRADE_COUNT)
    return invalid(path, raw);
  const classes: WhiteNameClass[] = [];
  for (const [index, value] of raw.entries()) {
    const nameClass = WHITE_NAME_CLASSES.find((known) => known === value);
    if (nameClass === undefined)
      return invalid(`${path}.${String(index)}`, value);
    classes.push(nameClass);
  }
  return ok(classes);
}

/** The first field missing or unknown, or null when the fields are exactly `fields`. */
function fieldsProblem(
  raw: JsonObject,
  fields: readonly string[],
  prefix: string,
): PhenotypeDataError | null {
  for (const field of fields) {
    if (!Object.hasOwn(raw, field))
      return { kind: "missingField", path: `${prefix}${field}` };
  }
  for (const field of Object.keys(raw)) {
    if (!fields.includes(field))
      return { kind: "unknownField", path: `${prefix}${field}` };
  }
  return null;
}

function invalid(
  path: string,
  found: unknown,
): { readonly ok: false; readonly error: PhenotypeDataError } {
  return fail({
    kind: "invalidField",
    path,
    found: found === undefined ? "undefined" : JSON.stringify(found),
  });
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}
