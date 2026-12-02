/**
 * The texts of the genes, `genes.json` (`docs/specs/data/genes.md`,
 * section 3). That every entry has both languages with the same marks is
 * the test of every file of texts, `texts.test.ts`; that every term it
 * names is in the glossary is `glossary.test.ts`'s. This one checks what
 * is particular to the genes: the sources of every entry, a text for
 * every locus, allele and status of the model and nothing else under a
 * locus, and allele placeholders that name an allele of their own locus.
 * The summary reads `.molecular` and `.looks` from `genes.json`; the
 * `.dominance` and `.dna` lines, the status and gene lines and the
 * editor's former notes are kept for the gene pages in `genePages.json`,
 * which the builder does not load (`genes.md`, section 4). The checks run
 * over both files together, and each entry must be in the right one.
 */
import { describe, expect, test } from "vitest";
import { ALLELES, LOCI, type LocusId } from "../../core/loci.ts";
import { STATUSES } from "../../core/lociData.ts";
import loci from "../loci.json";
import sources from "../sources.json";
import genePages from "./genePages.json";
import genes from "./genes.json";

/** An entry of the two files; the editor's former notes have no sources. */
interface GeneEntry {
  readonly es: string;
  readonly en: string;
  readonly sources?: readonly string[];
}

const SUMMARY: Readonly<Record<string, GeneEntry>> = genes;
const PAGES: Readonly<Record<string, GeneEntry>> = genePages;
const ENTRIES: Readonly<Record<string, GeneEntry>> = { ...SUMMARY, ...PAGES };

/**
 * Whether an entry is read by the gene pages alone: the builder's former
 * lines, and the gene pages' own texts, `genePages.*` (`gene-pages.md`,
 * section 1).
 */
function forGenePages(key: string): boolean {
  return (
    key.startsWith("genePages.") ||
    /\.(dominance|dna)$/.test(key) ||
    /^genes\.(status|line)\./.test(key) ||
    key.startsWith("genotypeEditor.")
  );
}

/** The wild type of a locus, from `loci.json`. */
function wildTypeOf(locus: LocusId): string {
  const alleles: readonly { id: string; wildType: boolean }[] =
    loci[locus].alleles;
  const found = alleles.find((allele) => allele.wildType);
  if (found === undefined) throw new Error(`no wild type at ${locus}`);
  return found.id;
}

describe("genes.json and genePages.json", () => {
  test("the builder's file holds what the summary reads, and the gene pages' file the rest, with no key in both", () => {
    for (const key of Object.keys(SUMMARY)) {
      expect(forGenePages(key), key).toBe(false);
      expect(Object.hasOwn(PAGES, key), key).toBe(false);
    }
    for (const key of Object.keys(PAGES)) {
      expect(forGenePages(key), key).toBe(true);
    }
    expect(Object.keys(PAGES)).toContain("genotypeEditor.dominanceAssumed");
    expect(Object.keys(PAGES)).toContain("genotypeEditor.pairAssumed");
  });

  test("every entry of a gene names its sources, and each exists in sources.json", () => {
    for (const [key, entry] of Object.entries(ENTRIES)) {
      if (!key.startsWith("genes.")) continue;
      const named = entry.sources ?? [];
      expect(named.length, key).toBeGreaterThan(0);
      for (const source of named) {
        expect(Object.hasOwn(sources, source), `${key}: ${source}`).toBe(true);
      }
    }
  });

  test("the sources of the research's molecular section, R75 to R80, are in sources.json", () => {
    for (const id of ["R75", "R76", "R77", "R78", "R79", "R80"]) {
      expect(Object.hasOwn(sources, id), id).toBe(true);
    }
  });

  // Sp's gene and its place are unknown, so no change of its DNA is
  // known, and genes.md gives Sp no DNA line (its section 2, Sp). The
  // alleles whose dominance genes.md's tables leave unsaid, since the
  // other allele's line says it, have no dominance line.
  test("every locus has its molecular line, every allele its summary line and its dominance where the tables give one, and every allele but the wild type its DNA line where the gene is known or mapped; nothing else", () => {
    const withoutDominance = ["O.o", "I.i", "Ti.Tiwt", "Sp.sp"];
    const expected = LOCI.flatMap((locus) => [
      `genes.${locus}.molecular`,
      ...ALLELES[locus].flatMap((allele: string) => [
        `genes.${locus}.allele.${allele}.looks`,
        ...(withoutDominance.includes(`${locus}.${allele}`)
          ? []
          : [`genes.${locus}.allele.${allele}.dominance`]),
        ...(allele === wildTypeOf(locus) || loci[locus].status === "unknown"
          ? []
          : [`genes.${locus}.allele.${allele}.dna`]),
      ]),
    ]);
    const underLoci = Object.keys(ENTRIES).filter((key) =>
      LOCI.some((locus) => key.startsWith(`genes.${locus}.`)),
    );
    expect(underLoci.toSorted()).toEqual(expected.toSorted());
  });

  test("the panel's texts and a status line for every status of loci.json are there", () => {
    const expected = [
      "genes.panel.heading",
      "genes.panel.intro",
      "genes.panel.howTo",
      "genes.panel.thisCat",
      "genes.panel.carried",
      "genes.panel.carriedHidden",
      "genes.panel.locus",
      "genes.editorHint.where",
      "genes.info",
      "genes.line.known",
      "genes.line.mappedOnly",
      "genes.line.unknown",
      ...STATUSES.map((status) => `genes.status.${status}`),
    ];
    for (const key of expected) {
      expect(Object.hasOwn(ENTRIES, key), key).toBe(true);
    }
    // The link to a gene's page comes with the gene pages.
    expect(Object.hasOwn(ENTRIES, "genes.link")).toBe(false);
  });

  test("the summary line of a recessive allele begins 'With two copies', so that it is not expected to show in one", () => {
    let recessives = 0;
    for (const [key, entry] of Object.entries(ENTRIES)) {
      if (!key.endsWith(".dominance") || !entry.en.includes("{term:recessive}"))
        continue;
      recessives += 1;
      const looks = ENTRIES[key.replace(/\.dominance$/, ".looks")];
      expect(looks?.en, key).toMatch(/^With two copies/);
      expect(looks?.es, key).toMatch(/^Con dos copias/);
    }
    expect(recessives).toBeGreaterThan(0);
  });

  test("the summary lines that rest on an assumption say so: I, Sp, and S with wg", () => {
    for (const key of [
      "genes.I.allele.I.looks",
      "genes.Sp.allele.Sp.looks",
      "genes.KIT.allele.S.looks",
    ]) {
      expect(ENTRIES[key]?.en, key).toMatch(/assumed/);
      expect(ENTRIES[key]?.es, key).toMatch(/supuest/);
    }
  });

  test("an allele placeholder names an allele of its own locus", () => {
    for (const locus of LOCI) {
      const alleles: readonly string[] = ALLELES[locus];
      for (const [key, entry] of Object.entries(ENTRIES)) {
        if (!key.startsWith(`genes.${locus}.`)) continue;
        for (const language of ["es", "en"] as const) {
          for (const [, name] of entry[language].matchAll(/\{(\w+)\}/g)) {
            expect(alleles, `${key}, ${language}: {${name ?? ""}}`).toContain(
              name,
            );
          }
        }
      }
    }
  });

  test("no allele line begins with its own symbol, which the summary draws first", () => {
    for (const locus of LOCI) {
      for (const allele of ALLELES[locus] as readonly string[]) {
        const entry = ENTRIES[`genes.${locus}.allele.${allele}.looks`];
        for (const language of ["es", "en"] as const) {
          expect(entry?.[language].startsWith(`{${allele}}`), allele).toBe(
            false,
          );
        }
      }
    }
  });

  test("the panel's marks are the gene pages' words, in brackets", () => {
    for (const mark of ["inferred", "suggested", "shown"]) {
      const panel = SUMMARY[`genes.panel.mark.${mark}`];
      const page = PAGES[`genePages.mark.${mark}`];
      for (const language of ["es", "en"] as const) {
        expect(panel?.[language], mark).toBe(`[${page?.[language] ?? ""}]`);
      }
    }
  });
});
