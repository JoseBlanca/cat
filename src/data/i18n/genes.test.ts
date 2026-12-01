/**
 * The texts of the genes, `genes.json` (`docs/specs/data/genes.md`,
 * section 3). That every entry has both languages with the same marks is
 * the test of every file of texts, `texts.test.ts`; that every term it
 * names is in the glossary is `glossary.test.ts`'s. This one checks what
 * is particular to the genes: the sources of every entry, a text for
 * every locus, allele and status of the model and nothing else under a
 * locus, and allele placeholders that name an allele of their own locus.
 */
import { describe, expect, test } from "vitest";
import { ALLELES, LOCI, type LocusId } from "../../core/loci.ts";
import { STATUSES } from "../../core/lociData.ts";
import loci from "../loci.json";
import sources from "../sources.json";
import genes from "./genes.json";

const ENTRIES: Readonly<
  Record<string, { es: string; en: string; sources: string[] }>
> = genes;

/** The wild type of a locus, from `loci.json`. */
function wildTypeOf(locus: LocusId): string {
  const alleles: readonly { id: string; wildType: boolean }[] =
    loci[locus].alleles;
  const found = alleles.find((allele) => allele.wildType);
  if (found === undefined) throw new Error(`no wild type at ${locus}`);
  return found.id;
}

describe("genes.json", () => {
  test("every entry names its sources, and each exists in sources.json", () => {
    for (const [key, entry] of Object.entries(ENTRIES)) {
      expect(entry.sources.length, key).toBeGreaterThan(0);
      for (const source of entry.sources) {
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
  // known, and genes.md gives Sp no DNA line (its section 2, Sp).
  test("every locus has its molecular line, every allele its first line, and every allele but the wild type its DNA line where the gene is known or mapped; nothing else", () => {
    const expected = LOCI.flatMap((locus) => [
      `genes.${locus}.molecular`,
      ...ALLELES[locus].flatMap((allele: string) => [
        `genes.${locus}.allele.${allele}.looks`,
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
      "genes.panel.locus",
      "genes.editorHint.wide",
      "genes.editorHint.narrow",
      "genes.info",
      "genes.link",
      "genes.line.known",
      "genes.line.mappedOnly",
      "genes.line.unknown",
      ...STATUSES.map((status) => `genes.status.${status}`),
    ];
    for (const key of expected) {
      expect(Object.hasOwn(ENTRIES, key), key).toBe(true);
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
});
