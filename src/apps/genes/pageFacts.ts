/**
 * What a gene page gathers from its content (`docs/specs/apps/genes/page.md`,
 * sections 2, 12 and 13): whether a white cat hides its locus, as the core
 * says; its statements in the order of the page, for the first mark,
 * which links to the legend on the page of explanations; and the
 * references its texts and changes of the DNA cite, in the order of their
 * first citation, as a reader's citation.
 */
import sources from "../../data/sources.json";
import citations from "../../data/genePages/citations.json";
import type { LocusId } from "../../core/loci.ts";
import { allelesInView, reactionNorm } from "../../core/reactionNorm.ts";
import {
  type CatGenotype,
  type DrawnCat,
  type GenePagesCommon,
  genotypeOf,
  type Interaction,
  type LocusPage,
  type Mark,
  MARKS,
  type Statement,
} from "./data.ts";
import { COMMON_TEXTS, type TextEntry, type Texts } from "./pageTexts.tsx";

/** A reference of `sources.json`, with the citation a reader sees. */
export interface Reference {
  /** Its id, `"R17"`. */
  readonly id: string;
  /** The citation, in English, a journal's name between asterisks. */
  readonly citation: string;
}

/** What a page shows: its locus's content, its texts and its interactions. */
export interface PageContent<L extends LocusId = LocusId> {
  readonly locus: L;
  readonly page: LocusPage<L>;
  readonly texts: Texts;
  readonly interactions: readonly Interaction[];
  readonly common: GenePagesCommon;
}

/** Whether every allele of `locus` is hidden in the cat of `genotype`, as the core says. */
function allHidden(locus: LocusId, genotype: CatGenotype): boolean {
  return allelesInView(reactionNorm(genotypeOf(genotype)), locus).every(
    ({ shows }) => !shows,
  );
}

/**
 * Whether a white cat hides `locus`, the line `genePages.interactions.hiddenBy`
 * (`gene-pages.md`, section 1): every allele hidden both in a W/w+ cat
 * and in a c/c cat, every other locus wild type, as `allelesInView` of
 * the core decides, so that the page does not keep a copy of its rule.
 */
export function hiddenByWhite(locus: LocusId): boolean {
  return (
    allHidden(locus, { KIT: ["W", "wwt"] }) &&
    allHidden(locus, { C: ["c", "c"] })
  );
}

/** The line on white of a page, with its marks there; null where it is not shown. */
export function hiddenByLine(content: PageContent): Statement | null {
  const { locus, common } = content;
  if (!hiddenByWhite(locus)) return null;
  return {
    text: common.hiddenBy.text,
    marks: common.hiddenBy.marksAt[locus] ?? common.hiddenBy.marks,
  };
}

/** The statement of the location of a locus with no known gene: its text and marks. */
export function locationStatement(content: PageContent): Statement | null {
  const { locus, page } = content;
  return page.location.kind === "known"
    ? null
    : { text: `genePages.${locus}.location`, marks: page.location.marks };
}

/** The cats of an interaction, row by row. */
function catsOfInteraction(interaction: Interaction): readonly DrawnCat[] {
  return interaction.rows.flatMap((row) => row.cats);
}

/**
 * Every statement a page shows, in the order of the page: the location,
 * what the gene does, the notes under the table, the notes of the cats,
 * the dominance, the interactions and their cats, and the line on white.
 */
export function statementsInOrder(content: PageContent): readonly Statement[] {
  const { page, interactions } = content;
  const location = locationStatement(content);
  const hiddenBy = hiddenByLine(content);
  return [
    ...(location === null ? [] : [location]),
    ...page.about,
    ...page.notes,
    ...page.variation.flatMap((cat) => cat.notes ?? []),
    ...page.dominance,
    ...interactions.flatMap((interaction) => [
      ...interaction.text,
      ...catsOfInteraction(interaction).flatMap((cat) => cat.notes ?? []),
    ]),
    ...(hiddenBy === null ? [] : [hiddenBy]),
  ];
}

/** The key of the first statement of the page with a mark, after which the link to the legend goes. */
export function firstMarked(content: PageContent): string | null {
  return (
    statementsInOrder(content).find(
      (statement) =>
        statement.marks.length > 0 || statement.abstractOnly === true,
    )?.text ?? null
  );
}

/** The marks of every statement of `statements`, in the order of the legend, and whether a paper was read in its abstract only. */
export function marksOf(statements: readonly Statement[]): {
  readonly marks: readonly Mark[];
  readonly abstractOnly: boolean;
} {
  const used = new Set<Mark>(
    statements.flatMap((statement) => statement.marks),
  );
  return {
    marks: MARKS.filter((mark) => used.has(mark)),
    abstractOnly: statements.some(
      (statement) => statement.abstractOnly === true,
    ),
  };
}

/** The sources an entry of the texts names; none when no file has the key. */
function sourcesOfKey(texts: Texts, key: string): readonly string[] {
  const entry: TextEntry | undefined = Object.hasOwn(texts, key)
    ? texts[key]
    : Object.hasOwn(COMMON_TEXTS, key)
      ? COMMON_TEXTS[key]
      : undefined;
  return entry?.sources ?? [];
}

/** The citations a reader sees, written for the gene pages where the research's has working notes. */
const READER_CITATIONS: Readonly<Record<string, string>> = citations;

/**
 * The citation of reference `id` as a reader sees it: the gene pages'
 * own for a database entry, R75 and R76; otherwise the research's, cut
 * after its identifiers, the doi, the PMID and the PMC, so that its
 * working notes, "(general principle; abstract read)", "Cited through
 * OMIA", are not shown (`gene-pages.md`, section 1).
 */
export function readerCitation(id: string, citation: string): string {
  const own = READER_CITATIONS[id];
  if (own !== undefined) return own;
  const identifiers =
    /^.*?(?:doi:\S+\.(?=\s|$)(?:\s+PMID \d+(?:, PMC\d+)?\.)?|PMID \d+(?:, PMC\d+)?\.)/u.exec(
      citation,
    );
  return identifiers === null ? citation : identifiers[0];
}

/** The references of `sources.json`, by id. */
const REFERENCES: ReadonlyMap<string, string> = new Map(
  Object.entries(sources).flatMap(([id, source]) =>
    source.kind === "reference" && "citation" in source
      ? [[id, source.citation] as const]
      : [],
  ),
);

/**
 * The references that the keys of `keys` and the ids of `ids` cite, in
 * that order, each once, as a reader's citation; the sections of the
 * research are not listed.
 */
export function referencesOf(
  texts: Texts,
  keys: readonly (string | readonly string[])[],
): readonly Reference[] {
  const cited: string[] = [];
  for (const item of keys) {
    const ids = typeof item === "string" ? sourcesOfKey(texts, item) : item;
    for (const id of ids) {
      if (REFERENCES.has(id) && !cited.includes(id)) cited.push(id);
    }
  }
  return cited.map((id) => ({
    id,
    citation: readerCitation(id, REFERENCES.get(id) ?? ""),
  }));
}

/** The keys a cat's caption shows: its look and its notes. */
function catKeys(cat: DrawnCat): readonly string[] {
  return [cat.look, ...(cat.notes ?? []).map((note) => note.text)];
}

/**
 * The references a page cites, in the order of their first citation on
 * the page: its location, its gene and what it does, the allele table
 * row by row with the changes of the DNA, the notes, the cats, the
 * dominance, the interactions and the line on white; then those of any
 * text of the locus's file not shown above.
 */
export function referencesOnPage(content: PageContent): readonly Reference[] {
  const { locus, page, interactions, texts } = content;
  const location = locationStatement(content);
  const hiddenBy = hiddenByLine(content);
  const keys: (string | readonly string[])[] = [
    location === null ? "genePages.location.known" : location.text,
    `genePages.${locus}.geneName`,
    ...page.about.map((statement) => statement.text),
    ...(page.gene === null
      ? ["genePages.molecular.none"]
      : [`genePages.refseq.${page.gene.record}`]),
    "genePages.mendelian.intro",
    ...page.alleles.flatMap((row) => [
      ...(row.allele === null
        ? ["name", "dna", "looks"].map(
            (part) => `genePages.${locus}.extra.${row.key}.${part}`,
          )
        : [
            `genes.${locus}.allele.${row.allele}.dna`,
            `genes.${locus}.allele.${row.allele}.looks`,
          ]),
      ...row.variants.map((variant) => variant.sources),
    ]),
    ...page.notes.map((statement) => statement.text),
    page.background,
    ...page.variation.flatMap(catKeys),
    ...page.dominance.map((statement) => statement.text),
    ...interactions.flatMap((interaction) => [
      interaction.heading,
      ...interaction.text.map((statement) => statement.text),
      ...catsOfInteraction(interaction).flatMap(catKeys),
    ]),
    ...(hiddenBy === null ? [] : [hiddenBy.text]),
    ...Object.keys(texts),
  ];
  return referencesOf(texts, keys);
}
