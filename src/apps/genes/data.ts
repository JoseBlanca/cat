/**
 * The content of the gene pages, as `docs/specs/data/gene-pages.md`,
 * section 1, types it: for each locus, `src/data/genePages/<LOCUS>.json`,
 * its molecular gene and place, its alleles with their changes in the
 * DNA, its statements with their marks of certainty, and the cats of its
 * typical variation; and, for every page, `interactions.json`, the
 * interactions with their cats, and `common.json`, the two statements
 * every page shows. The texts the keys name are in
 * `src/data/i18n/genePages/<LOCUS>.json` and `src/data/i18n/genePages.json`.
 *
 * The files are JSON edited by hand, so each is read by a function that
 * takes `unknown` and checks every field (`typescript.md`, "The rules of
 * the code"). Only the gene pages read them: the builder imports none.
 */

import {
  type Complement,
  type Genotype,
  type XChromosome,
  wildType,
} from "../../core/genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type Alleles,
  type AutosomalLocus,
  LOCI,
  type LocusId,
  type OAllele,
} from "../../core/loci.ts";
import type { AlleleSymbol } from "../../core/lociData.ts";
import type { WhiteNameClass } from "../../core/phenotype.ts";
import {
  EYE_OUTCOMES,
  type EyeOutcome,
  WHITE_NAME_CLASSES,
} from "../../core/phenotypeData.ts";
import { isSeed, type Seed } from "../../core/rng.ts";
import { fail, ok, type Result } from "../../core/result.ts";

/** How sure a statement is: the research's own labels (`gene-pages.md`, section 3). */
export const MARKS = [
  "shown",
  "stated",
  "review",
  "inferred",
  "suggested",
  "analogy",
  "proposal",
  "registry",
  "classical",
  "assumed",
  "unverified",
  "computed",
] as const;

/** A mark of certainty, written after a statement in words. */
export type Mark = (typeof MARKS)[number];

/**
 * A key of the texts of the gene pages, in the locus's text file or in
 * `genePages.json`; the data test checks that each one exists.
 */
export type GenePagesKey = string;

/** An id of `src/data/sources.json`, `"R17"` or `"research 11.2"`; the data test checks it. */
export type SourceId = string;

/** One statement the page shows, with its marks; none for a fact read in a database. */
export interface Statement {
  /** The key of its text. */
  readonly text: GenePagesKey;
  /** Its marks of certainty, in the order the spec gives them. */
  readonly marks: readonly Mark[];
  /** The paper behind it was read in its abstract only. */
  readonly abstractOnly?: true;
}

/** The kinds of change in the DNA, each with its words, `genePages.kind.<kind>`. */
export const VARIANT_KINDS = [
  "regulatoryDeletion",
  "regulatoryInsertion",
  "distantDeletion",
  "frameshift",
  "nonsense",
  "missense",
  "splice",
  "inFrame",
  "haplotype",
  "unknown",
] as const;

/** A kind of change in the DNA. */
export type VariantKind = (typeof VARIANT_KINDS)[number];

/** One change of the DNA, as OMIA and RefSeq name it. */
export interface Variant {
  /** Its name, `"S59*"`, `"M1"`; shown when an allele has several. */
  readonly name: string;
  /** The HGVS name on the RefSeq mRNA; null for a change outside the transcript. */
  readonly c: string | null;
  /** The HGVS name on the chromosome; null when none is given. */
  readonly g: string | null;
  /** The HGVS protein name; null when the protein is unchanged. */
  readonly p: string | null;
  /** The kind of change. */
  readonly kind: VariantKind;
  /** The name it was published under, when it differs. */
  readonly published: string | null;
  /** Its OMIA variant number, when OMIA lists it. */
  readonly omiaVariant: number | null;
  /** True when the reference genome carries it; null when not known. */
  readonly inReference: boolean | null;
  /** The marks of what the row states. */
  readonly marks: readonly Mark[];
  /** Where it comes from. */
  readonly sources: readonly SourceId[];
  /** The assembly of a g. name not on Fca126, O's deletion alone. */
  readonly assembly?: "felCat9";
}

/** A row of the allele table for an allele of the builder. */
export interface BuilderAlleleRow<L extends LocusId> {
  /** The allele, of the locus's `ALLELES`. */
  readonly allele: AlleleOf[L];
  /** Its changes in the DNA; none for the wild type and for I and Sp. */
  readonly variants: readonly Variant[];
}

/**
 * A row of the allele table for an allele the builder does not offer;
 * its texts are `genePages.<LOCUS>.extra.<key>.name`, `.dna` and `.looks`.
 */
export interface ExtraAlleleRow {
  /** Not an allele of the builder. */
  readonly allele: null;
  /** Its id in the texts, `"cm"`. */
  readonly key: string;
  /** Its symbol, drawn as an allele of the builder is. */
  readonly symbol: AlleleSymbol;
  /** Its changes in the DNA. */
  readonly variants: readonly Variant[];
  /** The marks of the row, of what its look says. */
  readonly marks: readonly Mark[];
}

/** A row of the allele table. */
export type AlleleRow<L extends LocusId> = BuilderAlleleRow<L> | ExtraAlleleRow;

/** Where the gene is: known on Fca126, mapped on an older assembly, or not known. */
export type Location =
  | {
      /** On the reference genome, F.catus_Fca126_mat1.0. */
      readonly kind: "known";
      /** The chromosome, `"D1"`. */
      readonly chromosome: string;
      /** The RefSeq accession of the chromosome, `"NC_058377.1"`. */
      readonly refseq: string;
      /** The first base of the gene, 1-based. */
      readonly start: number;
      /** The last base of the gene, 1-based. */
      readonly end: number;
      /** The strand it is read from. */
      readonly strand: "+" | "-";
    }
  | {
      /** Mapped by linkage alone: `genePages.I.location`. */
      readonly kind: "mappedOnly";
      /** The marks of that text. */
      readonly marks: readonly Mark[];
    }
  | {
      /** Not mapped: `genePages.Sp.location`. */
      readonly kind: "unknown";
      /** The marks of that text. */
      readonly marks: readonly Mark[];
    };

/** The molecular gene of a locus, as NCBI gives it. */
export interface MolecularGene {
  /** Its symbol, `"TYR"`. */
  readonly symbol: string;
  /** NCBI's name, in English; the Spanish page shows `genePages.<LOCUS>.geneName` before it. */
  readonly officialName: string;
  /** Its NCBI Gene id. */
  readonly ncbiGeneId: number;
  /** The RefSeq accession of its mRNA. */
  readonly mrna: string;
  /** The RefSeq accession of its protein. */
  readonly protein: string;
  /** The length of the protein, in amino acids. */
  readonly length: number;
  /** Whether the mRNA record was read from cat mRNA, NM, or predicted, XM. */
  readonly record: "NM" | "XM";
}

/**
 * A genotype as the data writes it: the loci named, the rest wild type;
 * XY when no complement is given. O holds one allele per X.
 */
export type CatGenotype = {
  /** The sex-chromosome complement; XY when absent. */
  readonly complement?: Complement;
  /** The alleles of the X chromosomes at O; o on each when absent. */
  readonly O?: readonly OAllele[];
} & {
  readonly [L in AutosomalLocus]?: Alleles<AlleleOf[L]>;
};

/** One cat drawn on a page, with its caption. */
export interface DrawnCat {
  /** The genotype drawn. */
  readonly genotype: CatGenotype;
  /** Other genotypes the drawing stands for, which give the same cat. */
  readonly also?: readonly CatGenotype[];
  /** The words of its look, `genePages.look.<id>`. */
  readonly look: GenePagesKey;
  /** The marks of its look, written after it: the W/W cat's eyes. */
  readonly lookMarks?: readonly Mark[];
  /** The seed of its environment; present when its plan has seeded parts. */
  readonly seed?: Seed;
  /** The class of white the seed must draw, for a cat with S. */
  readonly white?: WhiteNameClass;
  /** The eyes the seed must draw, for a cat white by W whose caption needs them. */
  readonly eyes?: EyeOutcome;
  /** Under the caption: a genotype drawn alike that nobody compared in cats, and the like. */
  readonly notes?: readonly Statement[];
}

/** The content of a locus's page, `src/data/genePages/<LOCUS>.json`. */
export interface LocusPage<L extends LocusId = LocusId> {
  /** The molecular gene; null for I and Sp. */
  readonly gene: MolecularGene | null;
  /** Where it is. */
  readonly location: Location;
  /** Its OMIA phene pages, `"000202-9685"`. */
  readonly omia: readonly string[];
  /** What the gene does, or what is known instead. */
  readonly about: readonly Statement[];
  /** The allele table: the builder's alleles in order, then the others. */
  readonly alleles: readonly AlleleRow<L>[];
  /** The notes under the table. */
  readonly notes: readonly Statement[];
  /** Why one allele is dominant over another. */
  readonly dominance: readonly Statement[];
  /**
   * The sentence above the cats of its typical variation,
   * `genePages.drawings.background`, O's `.backgroundO`, C's `.backgroundC`.
   */
  readonly background: GenePagesKey;
  /** The cats of the typical variation, one per class, in order of dominance. */
  readonly variation: readonly DrawnCat[];
}

/** A row of the cats of an interaction. */
export interface InteractionRow {
  /** The cats, side by side. */
  readonly cats: readonly DrawnCat[];
  /** Whether the point is that they look the same. */
  readonly alike: boolean;
  /**
   * A row alike without the line `genePages.interactions.alike`, whose
   * statement says what a real cat would show (`tickedOnSolid`).
   */
  readonly withoutAlikeLine?: true;
}

/** How one locus hides or changes another, or is inherited with it. */
export interface Interaction {
  /** Its id, `"orangeAgouti"`. */
  readonly id: string;
  /** The pages that show it. */
  readonly loci: readonly LocusId[];
  /** The key of its heading. */
  readonly heading: GenePagesKey;
  /** Its statements. */
  readonly text: readonly Statement[];
  /** Its rows of cats; none for linkage and hair length. */
  readonly rows: readonly InteractionRow[];
}

/**
 * The line that says a white cat hides the locus,
 * `genePages.interactions.hiddenBy`, with its marks on every page, and
 * the marks of the pages that differ, O's (`gene-pages.md`, section 1).
 */
export interface HiddenByLine extends Statement {
  readonly marksAt: Readonly<Partial<Record<LocusId, readonly Mark[]>>>;
}

/** The statements every page shows, `src/data/genePages/common.json`. */
export interface GenePagesCommon {
  /** The general principle of dominance, before the locus's statements. */
  readonly dominanceIntro: Statement;
  /** The sentence on epistasis, before the interactions. */
  readonly interactionsIntro: Statement;
  /** The line on white, where the core says that white hides the locus. */
  readonly hiddenBy: HiddenByLine;
}

/**
 * The seed of a cat with no seed in the data, whose plan has no seeded
 * part but its warmth: 7, the first seed from 1 that draws the middle
 * warmth, level 3, which every cat of the gene pages draws, so that two
 * cats side by side differ only at their loci (`gene-pages.md`, section
 * 1, "The warmth of the coat"; it was 1 before the warmth was drawn).
 */
export const DEFAULT_SEED: Seed = 7;

/** The level of warmth every cat of the gene pages draws, the middle one. */
export const GENE_PAGES_WARMTH = 3;

/**
 * The seed a cat is drawn with: the data's, or 7 for a cat whose plan
 * has no seeded part but its warmth (`gene-pages.md`, section 1). The
 * page and the data test both read it here.
 */
export function seedOf(cat: DrawnCat): Seed {
  return cat.seed ?? DEFAULT_SEED;
}

/**
 * Why a file of the gene pages was refused. `path` names the place,
 * `"alleles.2.variants.0.kind"`; `found` is the value there, as JSON.
 */
export type GenePagesDataError =
  | { readonly kind: "notAnObject"; readonly path: string }
  | { readonly kind: "unknownField"; readonly path: string }
  | { readonly kind: "missingField"; readonly path: string }
  | {
      readonly kind: "invalidField";
      readonly path: string;
      readonly found: string;
    };

/**
 * The genotype of the chain for a genotype of the data: the wild type of
 * its complement with the loci it names. Throws a defect when O has not
 * one allele per X, which the readers refuse.
 */
export function genotypeOf(cat: CatGenotype): Genotype {
  const complement = cat.complement ?? "XY";
  const wild = wildType(complement);
  const w = wild.autosomes;
  const autosomes = {
    A: cat.A ?? w.A,
    B: cat.B ?? w.B,
    C: cat.C ?? w.C,
    D: cat.D ?? w.D,
    I: cat.I ?? w.I,
    T: cat.T ?? w.T,
    Ti: cat.Ti ?? w.Ti,
    Sp: cat.Sp ?? w.Sp,
    KIT: cat.KIT ?? w.KIT,
    L: cat.L ?? w.L,
  };
  const x = (
    cat.O ?? wild.sexChromosomes.x.map((chromosome) => chromosome.O)
  ).map((allele): XChromosome => ({ O: allele }));
  const [first, second] = x;
  if (first !== undefined) {
    switch (complement) {
      case "XY":
        if (second === undefined) {
          return { autosomes, sexChromosomes: { complement, x: [first] } };
        }
        break;
      case "XX":
      case "XXY":
        if (second !== undefined && x.length === 2) {
          return {
            autosomes,
            sexChromosomes: { complement, x: [first, second] },
          };
        }
        break;
    }
  }
  throw new Error(
    `cat_coat defect: a ${complement} cat of the gene pages has ${String(x.length)} alleles at O.`,
  );
}

/** Reads `src/data/genePages/<locus>.json`; fails with the first problem found. */
export function readLocusPage<L extends LocusId>(
  locus: L,
  json: unknown,
): Result<LocusPage<L>, GenePagesDataError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, PAGE_FIELDS, [], "");
  if (problem !== null) return fail(problem);
  const gene = json["gene"] === null ? ok(null) : readGene(json["gene"]);
  if (!gene.ok) return gene;
  const location = readLocation(json["location"]);
  if (!location.ok) return location;
  const omia = json["omia"];
  if (!isTextList(omia)) return invalid("omia", omia);
  const about = readStatements(json["about"], "about");
  if (!about.ok) return about;
  const alleles = readList(json["alleles"], "alleles", (raw, path) =>
    readAlleleRow(locus, raw, path),
  );
  if (!alleles.ok) return alleles;
  const notes = readStatements(json["notes"], "notes");
  if (!notes.ok) return notes;
  const dominance = readStatements(json["dominance"], "dominance");
  if (!dominance.ok) return dominance;
  const background = json["background"];
  if (!isOneOf(BACKGROUNDS, background)) {
    return invalid("background", background);
  }
  const variation = readList(json["variation"], "variation", readCat);
  if (!variation.ok) return variation;
  return ok({
    gene: gene.value,
    location: location.value,
    omia,
    about: about.value,
    alleles: alleles.value,
    notes: notes.value,
    dominance: dominance.value,
    background,
    variation: variation.value,
  });
}

/** Reads `src/data/genePages/interactions.json`; fails with the first problem found. */
export function readInteractions(
  json: unknown,
): Result<readonly Interaction[], GenePagesDataError> {
  return readList(json, "", readInteraction);
}

/** Reads `src/data/genePages/common.json`; fails with the first problem found. */
export function readCommon(
  json: unknown,
): Result<GenePagesCommon, GenePagesDataError> {
  if (!isObject(json)) return fail({ kind: "notAnObject", path: "" });
  const problem = fieldsProblem(json, COMMON_FIELDS, [], "");
  if (problem !== null) return fail(problem);
  const dominanceIntro = readStatement(
    json["dominanceIntro"],
    "dominanceIntro",
  );
  if (!dominanceIntro.ok) return dominanceIntro;
  const interactionsIntro = readStatement(
    json["interactionsIntro"],
    "interactionsIntro",
  );
  if (!interactionsIntro.ok) return interactionsIntro;
  const hiddenBy = readHiddenBy(json["hiddenBy"]);
  if (!hiddenBy.ok) return hiddenBy;
  return ok({
    dominanceIntro: dominanceIntro.value,
    interactionsIntro: interactionsIntro.value,
    hiddenBy: hiddenBy.value,
  });
}

function readHiddenBy(raw: unknown): Read<HiddenByLine> {
  const path = "hiddenBy";
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(
    raw,
    ["text", "marks", "marksAt"],
    [],
    "hiddenBy.",
  );
  if (problem !== null) return fail(problem);
  const statement = readStatement(
    { text: raw["text"], marks: raw["marks"] },
    path,
  );
  if (!statement.ok) return statement;
  const marksAtRaw = raw["marksAt"];
  if (!isObject(marksAtRaw))
    return fail({ kind: "notAnObject", path: "hiddenBy.marksAt" });
  const marksAt: Partial<Record<LocusId, readonly Mark[]>> = {};
  for (const [locus, marksRaw] of Object.entries(marksAtRaw)) {
    if (!isOneOf(LOCI, locus))
      return invalid(at("hiddenBy.marksAt", locus), locus);
    const marks = readMarks(marksRaw, at("hiddenBy.marksAt", locus));
    if (!marks.ok) return marks;
    marksAt[locus] = marks.value;
  }
  return ok({ ...statement.value, marksAt });
}

/** A JSON object, read field by field. */
type JsonObject = Readonly<Partial<Record<string, unknown>>>;

/** A result of a reader of this file. */
type Read<T> = Result<T, GenePagesDataError>;

const PAGE_FIELDS = [
  "gene",
  "location",
  "omia",
  "about",
  "alleles",
  "notes",
  "dominance",
  "background",
  "variation",
] as const;
const GENE_FIELDS = [
  "symbol",
  "officialName",
  "ncbiGeneId",
  "mrna",
  "protein",
  "length",
  "record",
] as const;
const KNOWN_FIELDS = [
  "kind",
  "chromosome",
  "refseq",
  "start",
  "end",
  "strand",
] as const;
const STATEMENT_FIELDS = ["text", "marks"] as const;
const VARIANT_FIELDS = [
  "name",
  "c",
  "g",
  "p",
  "kind",
  "published",
  "omiaVariant",
  "inReference",
  "marks",
  "sources",
] as const;
const BUILDER_ROW_FIELDS = ["allele", "variants"] as const;
const EXTRA_ROW_FIELDS = [
  "allele",
  "key",
  "symbol",
  "variants",
  "marks",
] as const;
const SYMBOL_FIELDS = ["base", "sup"] as const;
const CAT_FIELDS = ["genotype", "look"] as const;
const CAT_OPTIONAL = [
  "also",
  "lookMarks",
  "seed",
  "white",
  "eyes",
  "notes",
] as const;
const ROW_FIELDS = ["cats", "alike"] as const;
const INTERACTION_FIELDS = ["id", "loci", "heading", "text", "rows"] as const;
const COMMON_FIELDS = [
  "dominanceIntro",
  "interactionsIntro",
  "hiddenBy",
] as const;
const BACKGROUNDS = [
  "genePages.drawings.background",
  "genePages.drawings.backgroundO",
  "genePages.drawings.backgroundC",
] as const;
const COMPLEMENTS = ["XX", "XY", "XXY"] as const;
const RECORDS = ["NM", "XM"] as const;
const STRANDS = ["+", "-"] as const;

/** The number of X chromosomes of each complement, which O has an allele on. */
const X_COUNT: Readonly<Record<Complement, number>> = { XX: 2, XY: 1, XXY: 2 };

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value !== "";
}

function isTextList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every(isText);
}

function isOneOf<T extends string>(
  options: readonly T[],
  value: unknown,
): value is T {
  return options.some((option) => option === value);
}

function invalid(
  path: string,
  found: unknown,
): { ok: false; error: GenePagesDataError } {
  return fail({
    kind: "invalidField",
    path,
    found: found === undefined ? "undefined" : JSON.stringify(found),
  });
}

/** The first field missing or unknown, given the required and optional fields. */
function fieldsProblem(
  raw: JsonObject,
  required: readonly string[],
  optional: readonly string[],
  prefix: string,
): GenePagesDataError | null {
  for (const field of required) {
    if (!Object.hasOwn(raw, field)) {
      return { kind: "missingField", path: `${prefix}${field}` };
    }
  }
  for (const field of Object.keys(raw)) {
    if (!required.includes(field) && !optional.includes(field)) {
      return { kind: "unknownField", path: `${prefix}${field}` };
    }
  }
  return null;
}

function at(path: string, field: string | number): string {
  return path === "" ? String(field) : `${path}.${String(field)}`;
}

/** Each item of a list, read by `readItem`; fails on the first refused. */
function readList<T>(
  raw: unknown,
  path: string,
  readItem: (item: unknown, path: string) => Read<T>,
): Read<readonly T[]> {
  if (!Array.isArray(raw)) return invalid(path, raw);
  const items: T[] = [];
  for (const [index, item] of raw.entries()) {
    const read = readItem(item, at(path, index));
    if (!read.ok) return read;
    items.push(read.value);
  }
  return ok(items);
}

function readMarks(raw: unknown, path: string): Read<readonly Mark[]> {
  if (
    !Array.isArray(raw) ||
    !raw.every((mark) => isOneOf(MARKS, mark)) ||
    new Set(raw).size !== raw.length
  ) {
    return invalid(path, raw);
  }
  return ok(raw.filter((mark) => isOneOf(MARKS, mark)));
}

function readStatement(raw: unknown, path: string): Read<Statement> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(
    raw,
    STATEMENT_FIELDS,
    ["abstractOnly"],
    `${path}.`,
  );
  if (problem !== null) return fail(problem);
  const text = raw["text"];
  if (!isText(text)) return invalid(at(path, "text"), text);
  const marks = readMarks(raw["marks"], at(path, "marks"));
  if (!marks.ok) return marks;
  if (!Object.hasOwn(raw, "abstractOnly")) {
    return ok({ text, marks: marks.value });
  }
  if (raw["abstractOnly"] !== true) {
    return invalid(at(path, "abstractOnly"), raw["abstractOnly"]);
  }
  return ok({ text, marks: marks.value, abstractOnly: true });
}

function readStatements(
  raw: unknown,
  path: string,
): Read<readonly Statement[]> {
  return readList(raw, path, readStatement);
}

function readGene(raw: unknown): Read<MolecularGene> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path: "gene" });
  const problem = fieldsProblem(raw, GENE_FIELDS, [], "gene.");
  if (problem !== null) return fail(problem);
  const { symbol, officialName, ncbiGeneId, mrna, protein, length, record } =
    raw;
  if (!isText(symbol)) return invalid("gene.symbol", symbol);
  if (!isText(officialName)) return invalid("gene.officialName", officialName);
  if (!isCount(ncbiGeneId)) return invalid("gene.ncbiGeneId", ncbiGeneId);
  if (!isText(mrna)) return invalid("gene.mrna", mrna);
  if (!isText(protein)) return invalid("gene.protein", protein);
  if (!isCount(length)) return invalid("gene.length", length);
  if (!isOneOf(RECORDS, record)) return invalid("gene.record", record);
  return ok({
    symbol,
    officialName,
    ncbiGeneId,
    mrna,
    protein,
    length,
    record,
  });
}

/** A whole number above zero. */
function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function readLocation(raw: unknown): Read<Location> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path: "location" });
  const kind = raw["kind"];
  if (kind === "mappedOnly" || kind === "unknown") {
    const problem = fieldsProblem(raw, ["kind", "marks"], [], "location.");
    if (problem !== null) return fail(problem);
    const marks = readMarks(raw["marks"], "location.marks");
    return marks.ok ? ok({ kind, marks: marks.value }) : marks;
  }
  if (kind !== "known") return invalid("location.kind", kind);
  const problem = fieldsProblem(raw, KNOWN_FIELDS, [], "location.");
  if (problem !== null) return fail(problem);
  const { chromosome, refseq, start, end, strand } = raw;
  if (!isText(chromosome)) return invalid("location.chromosome", chromosome);
  if (!isText(refseq)) return invalid("location.refseq", refseq);
  if (!isCount(start)) return invalid("location.start", start);
  if (!isCount(end) || end < start) return invalid("location.end", end);
  if (!isOneOf(STRANDS, strand)) return invalid("location.strand", strand);
  return ok({ kind, chromosome, refseq, start, end, strand });
}

function readVariant(raw: unknown, path: string): Read<Variant> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, VARIANT_FIELDS, ["assembly"], `${path}.`);
  if (problem !== null) return fail(problem);
  const { name, c, g, p, kind, published, omiaVariant, inReference, sources } =
    raw;
  if (!isText(name)) return invalid(at(path, "name"), name);
  if (c !== null && !isText(c)) return invalid(at(path, "c"), c);
  if (g !== null && !isText(g)) return invalid(at(path, "g"), g);
  if (p !== null && !isText(p)) return invalid(at(path, "p"), p);
  if (!isOneOf(VARIANT_KINDS, kind)) return invalid(at(path, "kind"), kind);
  if (published !== null && !isText(published)) {
    return invalid(at(path, "published"), published);
  }
  if (omiaVariant !== null && !isCount(omiaVariant)) {
    return invalid(at(path, "omiaVariant"), omiaVariant);
  }
  if (inReference !== null && typeof inReference !== "boolean") {
    return invalid(at(path, "inReference"), inReference);
  }
  const marks = readMarks(raw["marks"], at(path, "marks"));
  if (!marks.ok) return marks;
  if (!isTextList(sources) || sources.length === 0) {
    return invalid(at(path, "sources"), sources);
  }
  const variant: Variant = {
    name,
    c,
    g,
    p,
    kind,
    published,
    omiaVariant,
    inReference,
    marks: marks.value,
    sources,
  };
  if (!Object.hasOwn(raw, "assembly")) return ok(variant);
  const assembly = raw["assembly"];
  if (assembly !== "felCat9") return invalid(at(path, "assembly"), assembly);
  return ok({ ...variant, assembly });
}

function readAlleleRow<L extends LocusId>(
  locus: L,
  raw: unknown,
  path: string,
): Read<AlleleRow<L>> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const allele = raw["allele"];
  const variants = readList(raw["variants"], at(path, "variants"), readVariant);
  if (allele !== null) {
    const problem = fieldsProblem(raw, BUILDER_ROW_FIELDS, [], `${path}.`);
    if (problem !== null) return fail(problem);
    const found = ALLELES[locus].find((id) => id === allele);
    if (found === undefined) return invalid(at(path, "allele"), allele);
    if (!variants.ok) return variants;
    return ok({ allele: found, variants: variants.value });
  }
  const problem = fieldsProblem(raw, EXTRA_ROW_FIELDS, [], `${path}.`);
  if (problem !== null) return fail(problem);
  const key = raw["key"];
  if (!isText(key) || !/^\w+$/.test(key)) return invalid(at(path, "key"), key);
  const symbol = readSymbol(raw["symbol"], at(path, "symbol"));
  if (!symbol.ok) return symbol;
  if (!variants.ok) return variants;
  const marks = readMarks(raw["marks"], at(path, "marks"));
  if (!marks.ok) return marks;
  return ok({
    allele: null,
    key,
    symbol: symbol.value,
    variants: variants.value,
    marks: marks.value,
  });
}

function readSymbol(raw: unknown, path: string): Read<AlleleSymbol> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, SYMBOL_FIELDS, [], `${path}.`);
  if (problem !== null) return fail(problem);
  const { base, sup } = raw;
  if (!isText(base)) return invalid(at(path, "base"), base);
  if (sup !== null && !isText(sup)) return invalid(at(path, "sup"), sup);
  return ok({ base, sup });
}

/** A pair of alleles of an autosomal locus. */
function readPair<L extends AutosomalLocus>(
  locus: L,
  raw: unknown,
  path: string,
): Read<Alleles<AlleleOf[L]>> {
  if (!Array.isArray(raw) || raw.length !== 2) return invalid(path, raw);
  const alleles: readonly AlleleOf[L][] = ALLELES[locus];
  const first = alleles.find((id) => id === raw[0]);
  const second = alleles.find((id) => id === raw[1]);
  if (first === undefined || second === undefined) return invalid(path, raw);
  return ok([first, second]);
}

/** The pair of `locus` in a genotype of the data, or undefined when it names none. */
function optionalPair<L extends AutosomalLocus>(
  locus: L,
  raw: JsonObject,
  path: string,
): Read<Alleles<AlleleOf[L]> | undefined> {
  return Object.hasOwn(raw, locus)
    ? readPair(locus, raw[locus], at(path, locus))
    : ok(undefined);
}

function readGenotype(raw: unknown, path: string): Read<CatGenotype> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, [], ["complement", ...LOCI], `${path}.`);
  if (problem !== null) return fail(problem);
  const complementRaw = raw["complement"];
  let complement: Complement | undefined;
  if (Object.hasOwn(raw, "complement")) {
    if (!isOneOf(COMPLEMENTS, complementRaw)) {
      return invalid(at(path, "complement"), complementRaw);
    }
    complement = complementRaw;
  }
  const A = optionalPair("A", raw, path);
  if (!A.ok) return A;
  const B = optionalPair("B", raw, path);
  if (!B.ok) return B;
  const C = optionalPair("C", raw, path);
  if (!C.ok) return C;
  const D = optionalPair("D", raw, path);
  if (!D.ok) return D;
  const I = optionalPair("I", raw, path);
  if (!I.ok) return I;
  const T = optionalPair("T", raw, path);
  if (!T.ok) return T;
  const Ti = optionalPair("Ti", raw, path);
  if (!Ti.ok) return Ti;
  const Sp = optionalPair("Sp", raw, path);
  if (!Sp.ok) return Sp;
  const KIT = optionalPair("KIT", raw, path);
  if (!KIT.ok) return KIT;
  const L = optionalPair("L", raw, path);
  if (!L.ok) return L;
  const pairs: CatGenotype = {
    ...(A.value === undefined ? {} : { A: A.value }),
    ...(B.value === undefined ? {} : { B: B.value }),
    ...(C.value === undefined ? {} : { C: C.value }),
    ...(D.value === undefined ? {} : { D: D.value }),
    ...(I.value === undefined ? {} : { I: I.value }),
    ...(T.value === undefined ? {} : { T: T.value }),
    ...(Ti.value === undefined ? {} : { Ti: Ti.value }),
    ...(Sp.value === undefined ? {} : { Sp: Sp.value }),
    ...(KIT.value === undefined ? {} : { KIT: KIT.value }),
    ...(L.value === undefined ? {} : { L: L.value }),
  };
  const base: CatGenotype =
    complement === undefined ? pairs : { ...pairs, complement };
  if (!Object.hasOwn(raw, "O")) return ok(base);
  const oRaw = raw["O"];
  const xCount = X_COUNT[complement ?? "XY"];
  if (
    !Array.isArray(oRaw) ||
    oRaw.length !== xCount ||
    !oRaw.every((allele) => isOneOf(ALLELES.O, allele))
  ) {
    return invalid(at(path, "O"), oRaw);
  }
  return ok({
    ...base,
    O: oRaw.filter((allele) => isOneOf(ALLELES.O, allele)),
  });
}

function readCat(raw: unknown, path: string): Read<DrawnCat> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, CAT_FIELDS, CAT_OPTIONAL, `${path}.`);
  if (problem !== null) return fail(problem);
  const genotype = readGenotype(raw["genotype"], at(path, "genotype"));
  if (!genotype.ok) return genotype;
  const look = raw["look"];
  if (!isText(look)) return invalid(at(path, "look"), look);
  let cat: DrawnCat = { genotype: genotype.value, look };
  if (Object.hasOwn(raw, "also")) {
    const also = readList(raw["also"], at(path, "also"), readGenotype);
    if (!also.ok) return also;
    cat = { ...cat, also: also.value };
  }
  if (Object.hasOwn(raw, "lookMarks")) {
    const lookMarks = readMarks(raw["lookMarks"], at(path, "lookMarks"));
    if (!lookMarks.ok) return lookMarks;
    cat = { ...cat, lookMarks: lookMarks.value };
  }
  if (Object.hasOwn(raw, "seed")) {
    const seed = raw["seed"];
    if (typeof seed !== "number" || !isSeed(seed)) {
      return invalid(at(path, "seed"), seed);
    }
    cat = { ...cat, seed };
  }
  if (Object.hasOwn(raw, "white")) {
    const white = raw["white"];
    if (!isOneOf(WHITE_NAME_CLASSES, white))
      return invalid(at(path, "white"), white);
    cat = { ...cat, white };
  }
  if (Object.hasOwn(raw, "eyes")) {
    const eyes = raw["eyes"];
    if (!isOneOf(EYE_OUTCOMES, eyes)) return invalid(at(path, "eyes"), eyes);
    cat = { ...cat, eyes };
  }
  if (Object.hasOwn(raw, "notes")) {
    const notes = readStatements(raw["notes"], at(path, "notes"));
    if (!notes.ok) return notes;
    cat = { ...cat, notes: notes.value };
  }
  return ok(cat);
}

function readRow(raw: unknown, path: string): Read<InteractionRow> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(
    raw,
    ROW_FIELDS,
    ["withoutAlikeLine"],
    `${path}.`,
  );
  if (problem !== null) return fail(problem);
  const cats = readList(raw["cats"], at(path, "cats"), readCat);
  if (!cats.ok) return cats;
  const alike = raw["alike"];
  if (typeof alike !== "boolean") return invalid(at(path, "alike"), alike);
  if (!Object.hasOwn(raw, "withoutAlikeLine")) {
    return ok({ cats: cats.value, alike });
  }
  if (raw["withoutAlikeLine"] !== true || !alike) {
    return invalid(at(path, "withoutAlikeLine"), raw["withoutAlikeLine"]);
  }
  return ok({ cats: cats.value, alike, withoutAlikeLine: true });
}

function readInteraction(raw: unknown, path: string): Read<Interaction> {
  if (!isObject(raw)) return fail({ kind: "notAnObject", path });
  const problem = fieldsProblem(raw, INTERACTION_FIELDS, [], `${path}.`);
  if (problem !== null) return fail(problem);
  const { id, loci, heading } = raw;
  if (!isText(id)) return invalid(at(path, "id"), id);
  if (
    !Array.isArray(loci) ||
    loci.length === 0 ||
    !loci.every((locus) => isOneOf(LOCI, locus))
  ) {
    return invalid(at(path, "loci"), loci);
  }
  if (!isText(heading)) return invalid(at(path, "heading"), heading);
  const text = readStatements(raw["text"], at(path, "text"));
  if (!text.ok) return text;
  const rows = readList(raw["rows"], at(path, "rows"), readRow);
  if (!rows.ok) return rows;
  return ok({
    id,
    loci: loci.filter((locus) => isOneOf(LOCI, locus)),
    heading,
    text: text.value,
    rows: rows.value,
  });
}
