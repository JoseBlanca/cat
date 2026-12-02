/**
 * What a gene page gathers from its content for its last two sections
 * (`docs/specs/apps/genes/page.md`, section 2, items 8 and 9): the marks
 * of certainty its statements use, for the legend, and the references
 * its texts and changes of the DNA cite, for the sources.
 */
import sources from "../../data/sources.json";
import type { LocusId } from "../../core/loci.ts";
import {
  type DrawnCat,
  type GenePagesCommon,
  type Interaction,
  type LocusPage,
  type Mark,
  MARKS,
  type Statement,
} from "./data.ts";
import { COMMON_TEXTS, type TextEntry, type Texts } from "./pageTexts.tsx";

/** A reference of `sources.json`, with its citation. */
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

/** The cats a page draws, of its typical variation and of its interactions. */
function catsOf(content: PageContent): readonly DrawnCat[] {
  return [
    ...content.page.variation,
    ...content.interactions.flatMap((interaction) =>
      interaction.rows.flatMap((row) => row.cats),
    ),
  ];
}

/** Every statement a page shows. */
function statementsOf(content: PageContent): readonly Statement[] {
  const { page, interactions, common } = content;
  return [
    ...page.about,
    ...page.notes,
    common.dominanceIntro,
    ...page.dominance,
    common.interactionsIntro,
    ...interactions.flatMap((interaction) => interaction.text),
    ...catsOf(content).flatMap((cat) => cat.notes ?? []),
  ];
}

/** The marks a page uses, in the order of the legend, and whether a paper was read in its abstract only. */
export function marksOnPage(content: PageContent): {
  readonly marks: readonly Mark[];
  readonly abstractOnly: boolean;
} {
  const statements = statementsOf(content);
  const used = new Set<Mark>([
    ...statements.flatMap((statement) => statement.marks),
    ...content.page.alleles.flatMap((row) => [
      ...row.variants.flatMap((variant) => variant.marks),
      ...(row.allele === null ? row.marks : []),
    ]),
  ]);
  return {
    marks: MARKS.filter((mark) => used.has(mark)),
    abstractOnly: statements.some(
      (statement) => statement.abstractOnly === true,
    ),
  };
}

/** The sources an entry of the texts names; none when no file has the key. */
function sourcesOfKey(content: PageContent, key: string): readonly string[] {
  const entry: TextEntry | undefined = Object.hasOwn(content.texts, key)
    ? content.texts[key]
    : Object.hasOwn(COMMON_TEXTS, key)
      ? COMMON_TEXTS[key]
      : undefined;
  return entry?.sources ?? [];
}

/** The references of `sources.json`, in its order, by id. */
const REFERENCES: readonly Reference[] = Object.entries(sources).flatMap(
  ([id, source]) =>
    source.kind === "reference" && "citation" in source
      ? [{ id, citation: source.citation }]
      : [],
);

/**
 * The references a page cites, in the order of `sources.json`: those of
 * every text of its locus, of the statements, headings and cats it shows,
 * of the lines of its alleles, and of its changes of the DNA. The
 * sections of the research that a text also names are not listed.
 */
export function referencesOnPage(content: PageContent): readonly Reference[] {
  const { locus, page, interactions } = content;
  const keys = [
    ...Object.keys(content.texts),
    ...statementsOf(content).map((statement) => statement.text),
    ...interactions.map((interaction) => interaction.heading),
    ...catsOf(content).map((cat) => cat.look),
    ...page.alleles.flatMap((row) =>
      row.allele === null
        ? []
        : [
            `genes.${locus}.allele.${row.allele}.dna`,
            `genes.${locus}.allele.${row.allele}.looks`,
          ],
    ),
  ];
  const cited = new Set<string>([
    ...keys.flatMap((key) => sourcesOfKey(content, key)),
    ...page.alleles.flatMap((row) =>
      row.variants.flatMap((variant) => variant.sources),
    ),
  ]);
  return REFERENCES.filter((reference) => cited.has(reference.id));
}
