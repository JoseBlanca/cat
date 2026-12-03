/**
 * What is known of each locus beyond its alleles, read from
 * `src/data/loci.json` and checked against `loci.ts`
 * (`docs/architecture.md`, sections 3 and 6).
 *
 * The file is one object keyed by locus id, `"O"`, `"A"`, … `"L"`, every
 * locus of `loci.ts` and no other. Each locus holds these fields, all
 * required:
 *
 * - `gene`: the gene symbol, `"TYRP1"`, or `null` when no gene is known,
 *   exactly when the status is `"mappedOnly"` or `"unknown"` (I and Sp).
 * - `chromosome`: the cat chromosome, `"D4"`, or `null` when the locus is
 *   not mapped to one, exactly when the status is `"unknown"` (Sp). It is
 *   `"X"` for O and for no other locus.
 * - `position`: `null`, or `{ assembly, startMb, endMb, certainty }`, the
 *   interval in megabases (research, section 6); set only when the
 *   chromosome is. `assembly` is
 *   `"Fca126"`, F.catus_Fca126_mat1.0, the current one, or `"2009"`, the
 *   assembly of the 2009 mapping of I (research, section 1.2 I; R11).
 *   `certainty` is `"confirmed"` for a position on Fca126, and
 *   `"notLiftedOver"` for one on the 2009 assembly: the interval there is
 *   published, but where it falls on Fca126 is not known, which the
 *   research marks UNVERIFIED (section 6).
 * - `status`: what is known of the locus (research, section 1.1):
 *   `"geneAndVariant"`, `"gene"`, `"mappedOnly"`, or `"unknown"` for a
 *   locus with no gene and no chromosome (`docs/architecture.md`, section
 *   3).
 * - `dominance`: `"established"`; `"assumed"` when the order of the
 *   alleles in `loci.ts` is not known from the literature at all (Sp);
 *   or `{ "assumedPairs": [...] }` when it is established but for some
 *   pairs, each written as a key of `loci.ts`'s class tables, the more
 *   dominant allele first: KIT's `"S/wg"`, which the research leaves
 *   untested (executive summary, item 12).
 * - `dosage`, optional: `"unshown"` when a heterozygote is drawn as the
 *   homozygote of the dominant allele although no difference between them
 *   has been shown, as I/i is drawn as I/I (research, section 1.2 I: a
 *   dosage effect "has not been substantiated"); absent otherwise. The
 *   cross marks such a class (`docs/specs/core/cross.md`, Marks).
 * - `sources`: the ids of `src/data/sources.json` the locus rests on,
 *   references `"R17"` and sections `"research 1.2"`; at least one.
 * - `alleles`: each allele as `{ id, symbol, wildType }`, in the order of
 *   dominance of `loci.ts`. `symbol` is `{ base, sup }`, the symbol as
 *   drawn, `sup` the superscript or `null`: c<sup>s</sup> is
 *   `{ "base": "c", "sup": "s" }`, w<sup>+</sup> is `{ "base": "w",
 *   "sup": "+" }`. The id must be the symbol run together, with `+`
 *   written `wt`. `wildType` is true for one allele, the wild type of
 *   `loci.ts`.
 *
 * No other field is allowed, so that a misspelt one is found; every field
 * but `dosage` is required. How a locus
 * is inherited is not a field: the locus id fixes it, O on the X and the
 * others on autosomes (`loci.ts`). Sp, whose chromosome is unknown, is
 * taken as autosomal by assumption (`docs/architecture.md`, section 3).
 */

import lociJson from "../data/loci.json";
import {
  ALLELES,
  type AlleleOf,
  LOCI,
  type LocusId,
  WILD_TYPE,
} from "./loci.ts";
import { fail, ok, type Result } from "./result.ts";

/** An allele's symbol as drawn: c<sup>s</sup> is `{ base: "c", sup: "s" }`. */
export interface AlleleSymbol {
  /** The letters on the line. */
  readonly base: string;
  /** The superscript, `"+"` for a wild type written with one, or `null`. */
  readonly sup: string | null;
}

/** One allele of a locus, as `loci.json` describes it. */
export interface AlleleData<X extends string> {
  /** The id of `loci.ts`. */
  readonly id: X;
  /** The symbol, which the screens draw. */
  readonly symbol: AlleleSymbol;
  /** Whether it is the wild type of its locus. */
  readonly wildType: boolean;
}

/** Where a locus lies on a genome assembly (research, section 6). */
export interface Position {
  /** `"Fca126"`, the current assembly, or `"2009"`, I's mapping. */
  readonly assembly: "Fca126" | "2009";
  /** The start of the interval, in megabases. */
  readonly startMb: number;
  /** The end of the interval, in megabases, not before the start. */
  readonly endMb: number;
  /**
   * `"confirmed"` on Fca126; `"notLiftedOver"` on the 2009 assembly,
   * whose interval is published but not placed on Fca126.
   */
  readonly certainty: "confirmed" | "notLiftedOver";
}

/**
 * How well the order of dominance of a locus is known: `"established"`,
 * `"assumed"` for the whole locus, or established but for the pairs
 * named, `"S/wg"`, the more dominant allele first.
 */
export type Dominance =
  "established" | "assumed" | { readonly assumedPairs: readonly string[] };

/**
 * What is known of a locus: its gene and variant, its gene alone, only
 * its place on a chromosome, or neither gene nor chromosome.
 */
export type Status = (typeof STATUSES)[number];

/** What is known of one locus (research, sections 1.1, 1.2 and 6). */
export interface LocusData<L extends LocusId> {
  /** The gene symbol, or `null` when the gene is unknown. */
  readonly gene: string | null;
  /** The chromosome, or `null` when it is unknown. */
  readonly chromosome: string | null;
  /** The interval, or `null` when the locus has no known position. */
  readonly position: Position | null;
  /** Gene and variant known, gene known, mapped only, or unknown (research, section 1.1). */
  readonly status: Status;
  /** Whether the order of dominance is established, assumed, or assumed for some pairs. */
  readonly dominance: Dominance;
  /**
   * `"unshown"` when the heterozygote is drawn as the dominant homozygote
   * with no difference between them shown (I); `null` otherwise.
   */
  readonly dosage: "unshown" | null;
  /** The ids of `sources.json` it rests on. */
  readonly sources: readonly string[];
  /** The alleles, in the order of dominance of `loci.ts`. */
  readonly alleles: readonly AlleleData<AlleleOf[L]>[];
}

/** The data of every locus, keyed by locus id. */
export type LociData = { readonly [L in LocusId]: LocusData<L> };

/**
 * Why `loci.json` was refused. `path` names the place, `"B.alleles.2.symbol"`;
 * `found` is the value there, as JSON. A `contradiction` is a value valid
 * alone that another field refuses: `with` names that field, `"B.status"`
 * for a gene on a locus whose status says no gene is known, or the
 * locus, `"A"`, when its id is what refuses the value, as for the
 * chromosome X on any locus other than O.
 */
export type LociDataError =
  | { readonly kind: "notAnObject"; readonly path: string }
  | { readonly kind: "unknownField"; readonly path: string }
  | { readonly kind: "missingField"; readonly path: string }
  | {
      readonly kind: "invalidField";
      readonly path: string;
      readonly found: string;
    }
  | {
      readonly kind: "contradiction";
      readonly path: string;
      readonly with: string;
      readonly found: string;
    }
  | {
      readonly kind: "allelesMismatch";
      readonly locus: LocusId;
      readonly expected: readonly string[];
      readonly found: readonly string[];
    }
  | {
      readonly kind: "symbolMismatch";
      readonly locus: LocusId;
      readonly allele: string;
      readonly symbol: AlleleSymbol;
    }
  | {
      readonly kind: "wildTypeMismatch";
      readonly locus: LocusId;
      readonly expected: string;
      readonly found: readonly string[];
    };

/**
 * Reads the content of `loci.json` and checks it against `loci.ts`.
 * Fails with the first problem found: a field missing, unknown or of the
 * wrong type; a contradiction between two fields, a gene or chromosome
 * that the status refuses, a chromosome that the locus refuses, a
 * position with no chromosome, a certainty that the assembly refuses, an
 * end before the start; a locus missing or unknown; alleles that are not
 * those of `loci.ts` in its order; an id that is not its symbol run
 * together; a wild type other than that of `loci.ts`.
 */
export function readLociData(json: unknown): Result<LociData, LociDataError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, LOCI, "");
  if (problem !== null) return fail(problem);
  const O = readLocus("O", json["O"]);
  if (!O.ok) return O;
  const A = readLocus("A", json["A"]);
  if (!A.ok) return A;
  const B = readLocus("B", json["B"]);
  if (!B.ok) return B;
  const C = readLocus("C", json["C"]);
  if (!C.ok) return C;
  const D = readLocus("D", json["D"]);
  if (!D.ok) return D;
  const I = readLocus("I", json["I"]);
  if (!I.ok) return I;
  const T = readLocus("T", json["T"]);
  if (!T.ok) return T;
  const Ti = readLocus("Ti", json["Ti"]);
  if (!Ti.ok) return Ti;
  const Sp = readLocus("Sp", json["Sp"]);
  if (!Sp.ok) return Sp;
  const KIT = readLocus("KIT", json["KIT"]);
  if (!KIT.ok) return KIT;
  const L = readLocus("L", json["L"]);
  if (!L.ok) return L;
  return ok({
    O: O.value,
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
  });
}

/** The data of `loci.json`, once it has been asked for. */
let cachedLociData: LociData | null = null;

/**
 * The data of `loci.json`, read the first time it is asked for. A
 * refusal of the file is a defect of the build, which the data test
 * finds first.
 */
export function lociData(): LociData {
  if (cachedLociData === null) {
    const read = readLociData(lociJson);
    if (!read.ok) {
      throw new Error(
        `cat_coat defect: loci.json was refused: ${JSON.stringify(read.error)}`,
      );
    }
    cachedLociData = read.value;
  }
  return cachedLociData;
}

/** The statuses of a locus, which the screens name by a badge each. */
export const STATUSES = [
  "geneAndVariant",
  "gene",
  "mappedOnly",
  "unknown",
] as const;

/** A JSON object, read field by field. */
type JsonObject = Readonly<Partial<Record<string, unknown>>>;

const LOCUS_FIELDS = [
  "gene",
  "chromosome",
  "position",
  "status",
  "dominance",
  "sources",
  "alleles",
] as const;
/** The fields of a locus that may be absent. */
const OPTIONAL_LOCUS_FIELDS = ["dosage"] as const;
const POSITION_FIELDS = ["assembly", "startMb", "endMb", "certainty"] as const;
const ALLELE_FIELDS = ["id", "symbol", "wildType"] as const;
const SYMBOL_FIELDS = ["base", "sup"] as const;
const DOMINANCE_FIELDS = ["assumedPairs"] as const;

const ASSEMBLIES = ["Fca126", "2009"] as const;
const CERTAINTIES = ["confirmed", "notLiftedOver"] as const;
const DOMINANCES = ["established", "assumed"] as const;

/**
 * A cat chromosome that a locus can lie on: the 18 autosomes of the
 * haploid set, A1–A3, B1–B4, C1–C2, D1–D4, E1–E3 and F1–F2, or X. The
 * cat has 2n = 38, 18 pairs of autosomes and X and Y.
 */
const CHROMOSOME = /^(A[1-3]|B[1-4]|C[12]|D[1-4]|E[1-3]|F[12]|X)$/;

function readLocus<L extends LocusId>(
  locus: L,
  raw: unknown,
): Result<LocusData<L>, LociDataError> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path: locus });
  const problem = fieldsProblem(
    raw,
    LOCUS_FIELDS,
    `${locus}.`,
    OPTIONAL_LOCUS_FIELDS,
  );
  if (problem !== null) return fail(problem);
  const at = (field: string): string => `${locus}.${field}`;

  const { gene, chromosome, status, dominance, sources } = raw;
  if (!isOneOf(STATUSES, status)) return invalid(at("status"), status);
  // The status says whether a gene and a chromosome are known.
  const geneKnown = status === "geneAndVariant" || status === "gene";
  if (gene !== null && !isText(gene)) return invalid(at("gene"), gene);
  if ((gene !== null) !== geneKnown) {
    return contradiction(at("gene"), at("status"), gene);
  }
  if (
    chromosome !== null &&
    !(isText(chromosome) && CHROMOSOME.test(chromosome))
  ) {
    return invalid(at("chromosome"), chromosome);
  }
  if ((chromosome !== null) !== (status !== "unknown")) {
    return contradiction(at("chromosome"), at("status"), chromosome);
  }
  // O is the only locus on the X (loci.ts).
  if ((chromosome === "X") !== (locus === "O")) {
    return contradiction(at("chromosome"), locus, chromosome);
  }
  const position = readPosition(raw["position"], at("position"));
  if (!position.ok) return position;
  if (position.value !== null && chromosome === null) {
    return contradiction(at("position"), at("chromosome"), position.value);
  }
  const readDominance = readDominanceOf(locus, dominance, at("dominance"));
  if (!readDominance.ok) return readDominance;
  if (
    !Array.isArray(sources) ||
    sources.length === 0 ||
    !sources.every(isText)
  ) {
    return invalid(at("sources"), sources);
  }
  const alleles = readAlleles(locus, raw["alleles"]);
  if (!alleles.ok) return alleles;
  // Absent, or "unshown": a null written out says nothing the absence does not.
  const present = Object.hasOwn(raw, "dosage");
  if (present && raw["dosage"] !== "unshown") {
    return invalid(at("dosage"), raw["dosage"]);
  }
  const dosage = present ? "unshown" : null;

  return ok({
    gene,
    chromosome,
    position: position.value,
    status,
    dominance: readDominance.value,
    dosage,
    sources,
    alleles: alleles.value,
  });
}

function readDominanceOf(
  locus: LocusId,
  raw: unknown,
  path: string,
): Result<Dominance, LociDataError> {
  if (isOneOf(DOMINANCES, raw)) return ok(raw);
  if (!isObject(raw)) return invalid(path, raw);
  const problem = fieldsProblem(raw, DOMINANCE_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const { assumedPairs } = raw;
  const pairs = new Set(pairKeysOf(locus));
  if (
    !Array.isArray(assumedPairs) ||
    !assumedPairs.every(isText) ||
    assumedPairs.length === 0 ||
    new Set(assumedPairs).size !== assumedPairs.length ||
    !assumedPairs.every((key) => pairs.has(key))
  ) {
    return invalid(`${path}.assumedPairs`, assumedPairs);
  }
  return ok({ assumedPairs });
}

/** Every pair of a locus's alleles as a key, the more dominant first: `"S/wg"`. */
function pairKeysOf(locus: LocusId): readonly string[] {
  const alleles: readonly string[] = ALLELES[locus];
  return alleles.flatMap((first, rank) =>
    alleles.slice(rank).map((second) => `${first}/${second}`),
  );
}

function readPosition(
  raw: unknown,
  path: string,
): Result<Position | null, LociDataError> {
  if (raw === null) return ok(null);
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, POSITION_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const { assembly, startMb, endMb, certainty } = raw;
  if (!isOneOf(ASSEMBLIES, assembly))
    return invalid(`${path}.assembly`, assembly);
  if (
    typeof startMb !== "number" ||
    !Number.isFinite(startMb) ||
    startMb <= 0
  ) {
    return invalid(`${path}.startMb`, startMb);
  }
  if (typeof endMb !== "number" || !Number.isFinite(endMb)) {
    return invalid(`${path}.endMb`, endMb);
  }
  if (endMb < startMb) {
    return contradiction(`${path}.endMb`, `${path}.startMb`, endMb);
  }
  if (!isOneOf(CERTAINTIES, certainty)) {
    return invalid(`${path}.certainty`, certainty);
  }
  // Only the 2009 assembly is not lifted over to Fca126.
  if ((certainty === "notLiftedOver") !== (assembly === "2009")) {
    return contradiction(`${path}.certainty`, `${path}.assembly`, certainty);
  }
  return ok({ assembly, startMb, endMb, certainty });
}

function readAlleles<L extends LocusId>(
  locus: L,
  raw: unknown,
): Result<readonly AlleleData<AlleleOf[L]>[], LociDataError> {
  const path = `${locus}.alleles`;
  if (!Array.isArray(raw)) return invalid(path, raw);
  const entries: { id: string; symbol: AlleleSymbol; wildType: boolean }[] = [];
  for (const [index, entry] of raw.entries()) {
    const read = readAllele(entry, `${path}.${String(index)}`);
    if (!read.ok) return read;
    entries.push(read.value);
  }

  const expected = ALLELES[locus];
  const found = entries.map((entry) => entry.id);
  if (
    found.length !== expected.length ||
    found.some((id, i) => id !== expected[i])
  ) {
    return fail({ kind: "allelesMismatch", locus, expected, found });
  }
  for (const { id, symbol } of entries) {
    if (id !== idOfSymbol(symbol)) {
      return fail({ kind: "symbolMismatch", locus, allele: id, symbol });
    }
  }
  const wild = entries
    .filter((entry) => entry.wildType)
    .map((entry) => entry.id);
  if (wild.length !== 1 || wild[0] !== WILD_TYPE[locus]) {
    return fail({
      kind: "wildTypeMismatch",
      locus,
      expected: WILD_TYPE[locus],
      found: wild,
    });
  }

  // The ids are those of loci.ts, in its order: take the typed ones from there.
  return ok(
    expected.map((id, index) => {
      const entry = entries[index];
      if (entry === undefined) {
        throw new Error(`cat_coat defect: ${locus} lost the allele ${id}.`);
      }
      return { id, symbol: entry.symbol, wildType: entry.wildType };
    }),
  );
}

function readAllele(
  raw: unknown,
  path: string,
): Result<
  { id: string; symbol: AlleleSymbol; wildType: boolean },
  LociDataError
> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, ALLELE_FIELDS, `${path}.`);
  if (problem !== null) return fail(problem);
  const { id, symbol, wildType } = raw;
  if (!isText(id)) return invalid(`${path}.id`, id);
  if (typeof wildType !== "boolean")
    return invalid(`${path}.wildType`, wildType);
  const symbolPath = `${path}.symbol`;
  if (!isObject(symbol)) return fail({ kind: "notAnObject", path: symbolPath });
  const symbolProblem = fieldsProblem(symbol, SYMBOL_FIELDS, `${symbolPath}.`);
  if (symbolProblem !== null) return fail(symbolProblem);
  const { base, sup } = symbol;
  if (!isText(base)) return invalid(`${symbolPath}.base`, base);
  if (sup !== null && !isText(sup)) return invalid(`${symbolPath}.sup`, sup);
  return ok({ id, symbol: { base, sup }, wildType });
}

/** The id an allele's symbol gives: the superscript run together, `+` as `wt`. */
function idOfSymbol({ base, sup }: AlleleSymbol): string {
  if (sup === null) return base;
  return sup === "+" ? `${base}wt` : `${base}${sup}`;
}

/**
 * The first field of `object` in neither `fields` nor `optional`, or the
 * first of `fields` it lacks.
 */
function fieldsProblem(
  object: JsonObject,
  fields: readonly string[],
  prefix: string,
  optional: readonly string[] = [],
): LociDataError | null {
  const unknown = Object.keys(object).find(
    (key) => !fields.includes(key) && !optional.includes(key),
  );
  if (unknown !== undefined)
    return { kind: "unknownField", path: `${prefix}${unknown}` };
  const missing = fields.find((field) => !Object.hasOwn(object, field));
  if (missing !== undefined)
    return { kind: "missingField", path: `${prefix}${missing}` };
  return null;
}

function invalid(
  path: string,
  found: unknown,
): { readonly ok: false; readonly error: LociDataError } {
  return fail({
    kind: "invalidField",
    path,
    found: stringify(found) ?? String(found),
  });
}

/**
 * The value at `path`, valid alone, contradicts the field at `other`, or
 * the locus whose id `other` is.
 */
function contradiction(
  path: string,
  other: string,
  found: unknown,
): { readonly ok: false; readonly error: LociDataError } {
  return fail({
    kind: "contradiction",
    path,
    with: other,
    found: stringify(found) ?? String(found),
  });
}

/**
 * `JSON.stringify` with the type it has: it gives undefined, whatever
 * its declaration says, for undefined, a function or a symbol, which an
 * object built in code can hold.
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
