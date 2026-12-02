/**
 * The content of the gene pages (`docs/specs/data/gene-pages.md`, section
 * 7): the files of every locus, the interactions and the statements every
 * page shows; their texts in both languages, with their sources and
 * marks; the HGVS names and the ids the links are made from; and every
 * cat against its caption, through the chain with its seed
 * (`docs/specs/apps/genes/page.md`, section 8).
 *
 * The texts of `src/data/i18n/genePages/` are in a folder that
 * `texts.test.ts` and `glossary.test.ts` do not read, so the checks of
 * both languages and of the glossary are made here for them.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  type CatGenotype,
  type DrawnCat,
  genotypeOf,
  GENE_PAGES_WARMTH,
  seedOf,
  type GenePagesCommon,
  type Interaction,
  type LocusPage,
  MARKS,
  readCommon,
  readInteractions,
  readLocusPage,
  type Statement,
  VARIANT_KINDS,
} from "../../apps/genes/data.ts";
import { canonical, type Genotype } from "../../core/genotype.ts";
import { ALLELES, LOCI, type LocusId } from "../../core/loci.ts";
import { type Phenotype, phenotype } from "../../core/phenotype.ts";
import { areas, reactionNorm } from "../../core/reactionNorm.ts";
import {
  eumelaninColour,
  phaeomelaninColour,
  readPalette,
} from "../../render/palette.ts";
import { type CatPlan, planCat, samePlan } from "../../render/planCat.ts";
import paletteJson from "../palette.json";
import lociJson from "../loci.json";
import { readLociData } from "../../core/lociData.ts";
import { hiddenByWhite } from "../../apps/genes/pageFacts.ts";
import {
  coverage,
  gridOfField,
  polygon,
} from "../../render/testing/tortieCoverage.ts";
import sources from "../sources.json";
import genePagesTexts from "../i18n/genePages.json";
import genesTexts from "../i18n/genes.json";
import glossary from "../i18n/glossary.json";

/** A text entry as the files hold it. */
interface Entry {
  readonly es: string;
  readonly en: string;
  readonly sources?: readonly string[];
}

const LANGUAGES = ["es", "en"] as const;

/** A file of this folder or of the texts' folder, parsed. */
function parsed(url: URL): unknown {
  return JSON.parse(readFileSync(url, { encoding: "utf8" }));
}

const DATA_FOLDER = new URL("./", import.meta.url);
const TEXTS_FOLDER = new URL("../i18n/genePages/", import.meta.url);

/** The page of every locus, read; the test fails on a file refused. */
const PAGES: ReadonlyMap<LocusId, LocusPage> = new Map(
  LOCI.map((locus) => {
    const read = readLocusPage(
      locus,
      parsed(new URL(`${locus}.json`, DATA_FOLDER)),
    );
    if (!read.ok) {
      throw new Error(`${locus}.json: ${JSON.stringify(read.error)}`);
    }
    return [locus, read.value];
  }),
);

const INTERACTIONS: readonly Interaction[] = (() => {
  const read = readInteractions(
    parsed(new URL("interactions.json", DATA_FOLDER)),
  );
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
})();

const COMMON: GenePagesCommon = (() => {
  const read = readCommon(parsed(new URL("common.json", DATA_FOLDER)));
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
})();

/** The texts of each locus's file. */
const LOCUS_TEXTS: ReadonlyMap<
  LocusId,
  Readonly<Record<string, Entry>>
> = new Map(
  LOCI.map((locus) => {
    const texts = parsed(new URL(`${locus}.json`, TEXTS_FOLDER));
    // A file of texts, whose every entry is checked below.
    return [locus, texts as Record<string, Entry>];
  }),
);

/** The common texts of the gene pages, `genePages.*` of `genePages.json`. */
const COMMON_TEXTS: Readonly<Record<string, Entry>> = Object.fromEntries(
  Object.entries(genePagesTexts as Record<string, Entry>).filter(([key]) =>
    key.startsWith("genePages."),
  ),
);

function pageOf(locus: LocusId): LocusPage {
  const page = PAGES.get(locus);
  if (page === undefined) throw new Error(`no page for ${locus}`);
  return page;
}

function textsOf(locus: LocusId): Readonly<Record<string, Entry>> {
  const texts = LOCUS_TEXTS.get(locus);
  if (texts === undefined) throw new Error(`no texts for ${locus}`);
  return texts;
}

/** The entry of a key, in the locus's file or the common one. */
function entryOf(locus: LocusId | null, key: string): Entry | undefined {
  const own = locus === null ? {} : textsOf(locus);
  if (Object.hasOwn(own, key)) return own[key];
  return Object.hasOwn(COMMON_TEXTS, key) ? COMMON_TEXTS[key] : undefined;
}

/** The interactions shown on a locus's page. */
function interactionsOf(locus: LocusId): readonly Interaction[] {
  return INTERACTIONS.filter((interaction) => interaction.loci.includes(locus));
}

/** Every statement of a page, with where it is. */
function statementsOf(page: LocusPage): readonly Statement[] {
  return [
    ...page.about,
    ...page.notes,
    ...page.dominance,
    ...page.variation.flatMap((cat) => cat.notes ?? []),
  ];
}

/** Every key a locus's structure names, with the page that reads it. */
function keysOf(locus: LocusId): string[] {
  const page = pageOf(locus);
  return [
    ...statementsOf(page).map((statement) => statement.text),
    ...page.variation.map((cat) => cat.look),
    ...page.alleles.flatMap((row) =>
      row.allele === null
        ? ["name", "dna", "looks"].map(
            (part) => `genePages.${locus}.extra.${row.key}.${part}`,
          )
        : [],
    ),
    ...(page.gene === null ? [] : [`genePages.${locus}.geneName`]),
    ...(page.location.kind === "known" ? [] : [`genePages.${locus}.location`]),
    page.background,
  ];
}

/** Every cat of the data, with a name for the messages. */
function everyCat(): [string, DrawnCat][] {
  return [
    ...LOCI.flatMap((locus) =>
      pageOf(locus).variation.map((cat, index): [string, DrawnCat] => [
        `${locus} variation ${String(index)}`,
        cat,
      ]),
    ),
    ...INTERACTIONS.flatMap((interaction) =>
      interaction.rows.flatMap((row, r) =>
        row.cats.map((cat, c): [string, DrawnCat] => [
          `${interaction.id} row ${String(r)} cat ${String(c)}`,
          cat,
        ]),
      ),
    ),
  ];
}

describe("every locus is covered", () => {
  test("there is one structure file and one text file per locus of LOCI, the index's diagram, and no other", () => {
    const data = readdirSync(DATA_FOLDER).filter((file) =>
      file.endsWith(".json"),
    );
    expect(data.toSorted()).toEqual(
      [
        ...LOCI.map((locus) => `${locus}.json`),
        "citations.json",
        "common.json",
        "diagram.json",
        "interactions.json",
      ].toSorted(),
    );
    const texts = readdirSync(TEXTS_FOLDER);
    expect(texts.toSorted()).toEqual(
      LOCI.map((locus) => `${locus}.json`).toSorted(),
    );
  });

  // The entries are built in phase 3 of the plan; each that exists must
  // import no other locus's files.
  test("an entry of a locus imports no other locus's files", () => {
    for (const locus of LOCI) {
      const entry = new URL(
        `../../apps/genes/loci/${locus}.tsx`,
        import.meta.url,
      );
      if (!existsSync(entry)) continue;
      const code = readFileSync(entry, { encoding: "utf8" });
      for (const other of LOCI) {
        if (other === locus) continue;
        expect(code, `${locus} imports ${other}`).not.toMatch(
          new RegExp(`genePages/${other}\\.json`),
        );
      }
    }
  });

  test("every allele of ALLELES has a row, in their order, before the alleles the builder does not offer", () => {
    for (const locus of LOCI) {
      const rows = pageOf(locus).alleles;
      const builder = rows.filter((row) => row.allele !== null);
      expect(
        builder.map((row) => row.allele),
        locus,
      ).toEqual(ALLELES[locus]);
      expect(
        rows.slice(0, builder.length).every((row) => row.allele !== null),
        locus,
      ).toBe(true);
    }
  });

  test("the typical variation covers every canonical genotype of its locus exactly once", () => {
    for (const locus of LOCI) {
      const found = pageOf(locus).variation.flatMap((cat) =>
        [cat.genotype, ...(cat.also ?? [])].map((genotype) =>
          genotypeAt(locus, genotype),
        ),
      );
      expect(found.toSorted(), locus).toEqual(
        canonicalGenotypes(locus).toSorted(),
      );
    }
  });

  test("every interaction names a locus, and every locus but L has one with cats", () => {
    for (const interaction of INTERACTIONS) {
      expect(interaction.loci.length, interaction.id).toBeGreaterThan(0);
    }
    for (const locus of LOCI) {
      const withCats = interactionsOf(locus).filter(
        (interaction) => interaction.rows.length > 0,
      );
      if (locus === "L") {
        expect(withCats).toEqual([]);
      } else {
        expect(withCats.length, locus).toBeGreaterThan(0);
      }
    }
    expect(new Set(INTERACTIONS.map((it) => it.id)).size).toBe(
      INTERACTIONS.length,
    );
  });

  test("each page draws the number of cats of page.md, section 2", () => {
    const expected: Readonly<Record<LocusId, number>> = {
      O: 24,
      A: 18,
      C: 17,
      KIT: 16,
      Ti: 15,
      T: 14,
      B: 13,
      D: 8,
      Sp: 8,
      I: 7,
      L: 2,
    };
    for (const locus of LOCI) {
      const drawn =
        pageOf(locus).variation.length +
        interactionsOf(locus).reduce(
          (sum, interaction) =>
            sum +
            interaction.rows.reduce((cats, row) => cats + row.cats.length, 0),
          0,
        );
      expect(drawn, locus).toBe(expected[locus]);
    }
  });

  test("a locus's text file holds its own keys alone, and each is read by its page", () => {
    for (const locus of LOCI) {
      const named = new Set(keysOf(locus));
      for (const key of Object.keys(textsOf(locus))) {
        expect(key.startsWith(`genePages.${locus}.`), key).toBe(true);
        expect(named.has(key), key).toBe(true);
      }
    }
  });
});

/** The genotype of a cat at one locus, written canonically: "C/c", "O/o/Y". */
function genotypeAt(locus: LocusId, cat: CatGenotype): string {
  const genotype = canonical(genotypeOf(cat));
  if (locus === "O") {
    const x = genotype.sexChromosomes.x.map((chromosome) => chromosome.O);
    return genotype.sexChromosomes.complement === "XX"
      ? x.join("/")
      : `${x.join("/")}/Y`;
  }
  return genotype.autosomes[locus].join("/");
}

/** Every canonical genotype of a locus; at O, those of XY and XX, and O/o/Y. */
function canonicalGenotypes(locus: LocusId): string[] {
  if (locus === "O") return ["O/Y", "o/Y", "O/O", "O/o", "o/o", "O/o/Y"];
  const alleles: readonly string[] = ALLELES[locus];
  return alleles.flatMap((first, index) =>
    alleles.slice(index).map((second) => `${first}/${second}`),
  );
}

describe("every genotype is valid", () => {
  test("every genotype of a cat reads, with the right number of alleles at O", () => {
    // The readers refuse an allele of another locus and a wrong count;
    // here, that genotypeOf takes every genotype of the data.
    for (const [where, cat] of everyCat()) {
      for (const genotype of [cat.genotype, ...(cat.also ?? [])]) {
        expect(() => genotypeOf(genotype), where).not.toThrow();
      }
    }
  });

  test("the readers refuse an allele of another locus and an O that does not fit the complement", () => {
    const page = parsed(new URL("A.json", DATA_FOLDER));
    const withCat = (genotype: unknown): unknown => ({
      ...(page as object),
      variation: [{ genotype, look: "genePages.look.tabby" }],
    });
    expect(readLocusPage("A", withCat({ A: ["A", "b"] })).ok).toBe(false);
    expect(readLocusPage("A", withCat({ A: ["A"] })).ok).toBe(false);
    expect(readLocusPage("A", withCat({ O: ["O", "o"] })).ok).toBe(false);
    expect(readLocusPage("A", withCat({ complement: "XX", O: ["O"] })).ok).toBe(
      false,
    );
    expect(readLocusPage("A", withCat({ Ta: ["TM", "TM"] })).ok).toBe(false);
    expect(
      readLocusPage("A", withCat({ complement: "XXY", O: ["O", "o"] })).ok,
    ).toBe(true);
  });
});

/**
 * The named values of the screen's texts, which are not alleles
 * (`page.md`, section 6).
 */
const NAMED_VALUES: Readonly<Record<string, readonly string[]>> = {
  "genePages.page.title": ["locus"],
  "genePages.molecular.length": ["length"],
  "genePages.links.gene": ["gene"],
  "genePages.links.mrna": ["accession"],
  "genePages.links.protein": ["accession"],
  "genePages.links.chromosome": ["chromosome", "accession"],
  "genePages.links.omia": ["phene"],
  "genePages.alleles.caption": ["locus"],
  "genePages.alleles.published": ["name"],
  "genePages.alleles.omiaVariant": ["number"],
  "genePages.drawings.cat": ["genotypes", "look"],
  "genePages.drawings.image": ["n", "total"],
  "genePages.interactions.hiddenBy": ["cc", "kitPage", "cPage"],
  "genePages.alleles.assembly": ["assembly"],
  "genePages.interactions.differ": ["loci"],
  "genePages.interactions.and": ["first", "second"],
  "genePages.location.known": ["chromosome", "start", "end", "strand"],
  "genePages.index.item": ["gene"],
};

/** The ids an allele placeholder may name: the builder's alleles and the others. */
const ALLELE_NAMES: ReadonlySet<string> = new Set([
  ...LOCI.flatMap((locus): readonly string[] => ALLELES[locus]),
  ...LOCI.flatMap((locus) =>
    pageOf(locus).alleles.flatMap((row) =>
      row.allele === null ? [row.key] : [],
    ),
  ),
]);

const TAGS = ["gene", "sup", "em", "en"];

/** The marks of a message, sorted, without `<en>`; and what is wrong with them. */
function marksOf(message: string): { marks: string[]; problems: string[] } {
  const marks = message.match(/<[^>]*>|\{[^{}]*\}|[{}]/g) ?? [];
  const problems: string[] = [];
  const open: string[] = [];
  for (const mark of marks) {
    if (mark.startsWith("{") || mark.startsWith("}")) {
      if (!/^\{(\w+|term:\w+(:plural)?)\}$/.test(mark)) problems.push(mark);
      continue;
    }
    const tag = /^<(\/?)(\w+)>$/.exec(mark);
    const name = tag?.[2];
    if (tag === null || name === undefined || !TAGS.includes(name)) {
      problems.push(mark);
    } else if (tag[1] === "") {
      open.push(name);
    } else if (open.at(-1) === name) {
      open.pop();
    } else {
      problems.push(mark);
    }
  }
  problems.push(...open.map((name) => `<${name}>`));
  return {
    marks: marks
      .filter((mark) => mark !== "<en>" && mark !== "</en>")
      .toSorted(),
    problems,
  };
}

/** Every text entry of the gene pages, with its key and its locus. */
function everyEntry(): [LocusId | null, string, Entry][] {
  return [
    ...Object.entries(COMMON_TEXTS).map(
      ([key, entry]): [LocusId | null, string, Entry] => [null, key, entry],
    ),
    ...LOCI.flatMap((locus) =>
      Object.entries(textsOf(locus)).map(
        ([key, entry]): [LocusId | null, string, Entry] => [locus, key, entry],
      ),
    ),
  ];
}

describe("both languages", () => {
  test("every key the structure files name exists, in the locus's file or the common one", () => {
    const named: [LocusId | null, string][] = [
      ...LOCI.flatMap((locus) =>
        keysOf(locus).map((key): [LocusId, string] => [locus, key]),
      ),
      ...INTERACTIONS.flatMap((interaction) => [
        interaction.heading,
        ...interaction.text.map((statement) => statement.text),
        ...interaction.rows.flatMap((row) =>
          row.cats.flatMap((cat) => [
            cat.look,
            ...(cat.notes ?? []).map((note) => note.text),
          ]),
        ),
      ]).map((key): [null, string] => [null, key]),
      [null, COMMON.dominanceIntro.text],
      [null, COMMON.interactionsIntro.text],
    ];
    for (const [locus, key] of named) {
      expect(entryOf(locus, key), key).toBeDefined();
    }
  });

  test("the words of every mark, kind and look are there", () => {
    const expected = [
      ...MARKS.flatMap((mark) => [
        `genePages.mark.${mark}`,
        `genePages.mark.${mark}.about`,
      ]),
      "genePages.mark.abstractOnly",
      "genePages.mark.abstractOnly.about",
      "genePages.certainty.intro",
      ...VARIANT_KINDS.map((kind) => `genePages.kind.${kind}`),
      "genePages.refseq.NM",
      "genePages.refseq.XM",
      "genePages.molecular.none",
      "genePages.drawings.chance.white",
      "genePages.drawings.chance.eyes",
      "genePages.drawings.chance.patches",
    ];
    for (const key of expected) {
      expect(Object.hasOwn(COMMON_TEXTS, key), key).toBe(true);
    }
    const looks = new Set(everyCat().map(([, cat]) => cat.look));
    for (const key of Object.keys(COMMON_TEXTS)) {
      if (key.startsWith("genePages.look.")) {
        expect(looks.has(key), `${key} is drawn`).toBe(true);
      }
    }
  });

  test("every entry has both languages, neither empty, with the same placeholders and tags, and Spanish quotes « »", () => {
    for (const [, key, entry] of everyEntry()) {
      expect(entry.es, `${key} es`).toMatch(/\S/);
      expect(entry.en, `${key} en`).toMatch(/\S/);
      const es = marksOf(entry.es);
      const en = marksOf(entry.en);
      expect(es.problems, `${key} es`).toEqual([]);
      expect(en.problems, `${key} en`).toEqual([]);
      expect(entry.en, key).not.toContain("<en>");
      expect(es.marks, key).toEqual(en.marks);
      expect(entry.es, key).not.toMatch(/["“”]/);
    }
  });

  test("every allele placeholder names an allele, and every term is in the glossary", () => {
    for (const [, key, entry] of everyEntry()) {
      const named = NAMED_VALUES[key] ?? [];
      for (const language of LANGUAGES) {
        for (const [, name] of entry[language].matchAll(/\{(\w+)\}/g)) {
          const ok =
            name !== undefined &&
            (ALLELE_NAMES.has(name) || named.includes(name));
          expect(ok, `${key} ${language}: {${name ?? ""}}`).toBe(true);
        }
        for (const [, id, plural] of entry[language].matchAll(
          /\{term:(\w+)(:plural)?\}/g,
        )) {
          const term = id !== undefined && Object.hasOwn(glossary, id);
          expect(term, `${key}: ${id ?? ""}`).toBe(true);
          if (plural !== undefined && id !== undefined && term) {
            expect(
              Object.hasOwn(glossary[id as keyof typeof glossary], "plural"),
              `${key}: ${id}:plural`,
            ).toBe(true);
          }
        }
      }
    }
  });
});

const SOURCE_IDS: ReadonlySet<string> = new Set(Object.keys(sources));

describe("sources exist", () => {
  test("every text entry has sources, and each is an id of sources.json", () => {
    for (const [, key, entry] of everyEntry()) {
      const named = entry.sources ?? [];
      expect(named.length, key).toBeGreaterThan(0);
      for (const source of named) {
        expect(SOURCE_IDS.has(source), `${key}: ${source}`).toBe(true);
      }
    }
  });

  test("every variant has sources, each an id of sources.json", () => {
    for (const locus of LOCI) {
      for (const row of pageOf(locus).alleles) {
        for (const variant of row.variants) {
          expect(variant.sources.length, variant.name).toBeGreaterThan(0);
          for (const source of variant.sources) {
            expect(SOURCE_IDS.has(source), `${locus} ${source}`).toBe(true);
          }
        }
      }
    }
  });
});

/** The statements the spec gives without a mark (`gene-pages.md`, Decision 5). */
const UNMARKED = [
  "genePages.Ti.note.names",
  "genePages.Sp.about.3",
  "genePages.interaction.linkage.1",
];

describe("marks", () => {
  test("every statement has a mark but those the spec gives without one", () => {
    const statements = [
      ...LOCI.flatMap((locus) => statementsOf(pageOf(locus))),
      ...INTERACTIONS.flatMap((interaction) => interaction.text),
      COMMON.dominanceIntro,
      COMMON.interactionsIntro,
    ];
    const unmarked = statements
      .filter((statement) => statement.marks.length === 0)
      .map((statement) => statement.text);
    expect(unmarked.toSorted()).toEqual(UNMARKED.toSorted());
  });
});

/** The words of a text a page shows, with its placeholders of terms removed. */
function words(text: string): string {
  return text.replace(/\{term:\w+(:plural)?\}/g, " ");
}

describe("no 'factor'", () => {
  test("no text a gene page shows has the word factor or factores, but the gene names (Decision 9)", () => {
    const shown: [string, string][] = [];
    const terms = new Set<string>();
    const add = (key: string, entry: Entry): void => {
      for (const language of LANGUAGES) {
        shown.push([`${key} ${language}`, words(entry[language])]);
        for (const [, id] of entry[language].matchAll(/\{term:(\w+)/g)) {
          if (id !== undefined) terms.add(id);
        }
      }
    };
    for (const [, key, entry] of everyEntry()) {
      if (key.endsWith(".geneName")) continue;
      add(key, entry);
    }
    for (const [key, entry] of Object.entries(
      genePagesTexts as Record<string, Entry>,
    )) {
      if (key.startsWith("genes.")) add(key, entry);
    }
    for (const [key, entry] of Object.entries(
      genesTexts as Record<string, Entry>,
    )) {
      if (/^genes\.\w+\.(molecular|allele\.\w+\.looks)$/.test(key)) {
        add(key, entry);
      }
    }
    // The glossary's "growth factor", named in FGF5's line, is exempt.
    terms.delete("growthFactor");
    const glossed = glossary as Record<
      string,
      { word: Entry; gloss: Entry; plural?: Entry }
    >;
    for (const id of terms) {
      const term = glossed[id];
      if (term === undefined) continue;
      for (const part of [term.word, term.gloss, term.plural]) {
        if (part === undefined) continue;
        for (const language of LANGUAGES) {
          shown.push([`term ${id} ${language}`, part[language]]);
        }
      }
    }
    for (const [where, text] of shown) {
      expect(text, where).not.toMatch(/(^|[^\p{L}])factor(es)?($|[^\p{L}])/iu);
    }
    expect(shown.length).toBeGreaterThan(400);
  });
});

/** A position of HGVS, with an offset into an intron. */
const POS = String.raw`\d+(?:[+-]\d+)?`;
/** A change of DNA bases. */
const CHANGE = String.raw`(?:[ACGT]>[ACGT]|delins[ACGT]+|del|dup|ins(?:[ACGT]+|N\[\d+\])|=)`;
const ONE = `${POS}(?:_${POS})?${CHANGE}`;
const AA = "(?:[A-Z][a-z]{2}|[A-Z])";
const PROTEIN_CHANGE = String.raw`(?:fs\*\d+|delins[A-Z]+|insX\[\d+\^\d+\]|ins[A-Z]+|del|dup|[A-Z*=])`;
const PROTEIN_ONE = String.raw`\(${AA}\d+(?:_${AA}\d+)?(?:${AA}fs\*\d+|${PROTEIN_CHANGE})\)`;

/** The pattern of a c. or g. name on the accession `accession`. */
function dnaName(accession: string, prefix: "c" | "g"): RegExp {
  const escaped = accession.replaceAll(".", "\\.");
  return new RegExp(
    `^${escaped}:${prefix}\\.(?:${ONE}|\\[${ONE}(?:;${ONE})+\\])$`,
  );
}

const PROTEIN_NAME = new RegExp(
  String.raw`^p\.(?:${PROTEIN_ONE}|\[${PROTEIN_ONE}(?:;${PROTEIN_ONE})+\])$`,
);

describe("the HGVS names", () => {
  test("the patterns take good names and refuse bad ones", () => {
    const c = dnaName("NM_001.1", "c");
    for (const good of [
      "NM_001.1:c.123_124del",
      "NM_001.1:c.[8C>G;1261+5G>A]",
      "NM_001.1:c.820_936delinsAATCTC",
      "NM_001.1:c.356_357insT",
      "NM_001.1:c.475=",
    ]) {
      expect(good).toMatch(c);
    }
    for (const bad of [
      "NM_001.1:c.123",
      "NM_002.1:c.123del",
      "NM_001.1:g.123del",
      "NM_001.1:c.123X>T",
      "NM_001.1:c.[8C>G]",
    ]) {
      expect(bad).not.toMatch(c);
    }
    expect("NC_1.1:g.161388687_161388688insN[617]").toMatch(
      dnaName("NC_1.1", "g"),
    );
    expect("NC_1.1:g.161388687").not.toMatch(dnaName("NC_1.1", "g"));
    for (const good of [
      "p.(M42Efs*59)",
      "p.(S59*)",
      "p.(E345_H346delinsDN)",
      "p.[(A3G);(A420_D421insX[17^18])]",
      "p.(N139=)",
    ]) {
      expect(good).toMatch(PROTEIN_NAME);
    }
    for (const bad of ["p.M42E", "p.(42E)", "p.(M42Efs)", "(S59*)"]) {
      expect(bad).not.toMatch(PROTEIN_NAME);
    }
  });

  test("every variant's names are well formed, on its gene's mRNA and its chromosome", () => {
    for (const locus of LOCI) {
      const page = pageOf(locus);
      for (const row of page.alleles) {
        for (const variant of row.variants) {
          const where = `${locus} ${variant.name}`;
          if (variant.c !== null) {
            expect(page.gene, where).not.toBeNull();
            expect(variant.c, where).toMatch(
              dnaName(page.gene?.mrna ?? "", "c"),
            );
          }
          if (variant.g !== null) {
            const chromosome =
              locus === "O"
                ? "NC_018741.3"
                : page.location.kind === "known"
                  ? page.location.refseq
                  : "";
            expect(variant.g, where).toMatch(dnaName(chromosome, "g"));
          }
          if (variant.p !== null) {
            expect(variant.p, where).toMatch(PROTEIN_NAME);
          }
          if (variant.omiaVariant !== null) {
            expect(Number.isSafeInteger(variant.omiaVariant), where).toBe(true);
          }
        }
      }
    }
  });
});

describe("the links", () => {
  test("each id the links are made from has its pattern", () => {
    const accession = /^(NM|XM|NP|XP|NC)_\d+\.\d+$/;
    for (const locus of LOCI) {
      const page = pageOf(locus);
      for (const phene of page.omia) {
        expect(phene, locus).toMatch(/^\d{6}-9685$/);
      }
      if (page.location.kind === "known") {
        expect(page.location.refseq, locus).toMatch(/^NC_\d+\.\d+$/);
      }
      if (page.gene === null) {
        expect(["I", "Sp"], locus).toContain(locus);
        continue;
      }
      expect(page.location.kind, locus).toBe("known");
      expect(Number.isSafeInteger(page.gene.ncbiGeneId), locus).toBe(true);
      expect(page.gene.mrna, locus).toMatch(accession);
      expect(page.gene.protein, locus).toMatch(accession);
      expect(page.gene.mrna.slice(0, 2), locus).toBe(page.gene.record);
      expect(page.gene.protein.slice(0, 2), locus).toBe(
        page.gene.record === "NM" ? "NP" : "XP",
      );
    }
  });
});

// ------------------------------------------------------------------- cats

const PALETTE = (() => {
  const read = readPalette(paletteJson);
  if (!read.ok) throw new Error(JSON.stringify(read.error));
  return read.value;
})();

/** What a caption can state of a cat, read from its phenotype. */
interface Facts {
  /** Coloured, white by W, or albino. */
  readonly coat: "coloured" | "whiteByW" | "albino";
  /** The colour of each area, the orange one first. */
  readonly colours: readonly string[];
  /** The pattern each area shows, `none` where it is hidden. */
  readonly patterns: readonly string[];
  /** The restriction of TYR; null for a white coat. */
  readonly restriction: string | null;
  /** Silver, smoke or none. */
  readonly silver: string;
  /** The white: none, gloves, a class of S, or all white. */
  readonly white: string;
  /** Short or long. */
  readonly hair: string;
  /** The eyes: their colour, or the outcome drawn under W. */
  readonly eyes: string;
  /** The size of a tortoiseshell's patches; null for no tortoiseshell. */
  readonly patches: string | null;
}

function factsOf(cat: Phenotype): Facts {
  const { coat } = cat.norm;
  const eyes =
    cat.eyes.kind === "drawnUnderW" ? cat.eyes.outcome : cat.eyes.colour;
  const hair = coat.longHair ? "long" : "short";
  if (coat.kind === "white") {
    return {
      coat: coat.causes[0] === "kit" ? "whiteByW" : "albino",
      colours: [],
      patterns: [],
      restriction: null,
      silver: "none",
      white: "all",
      hair,
      eyes,
      patches: null,
    };
  }
  const pattern =
    coat.pattern === "tickedResidual" ? "tickedBars" : coat.pattern;
  const coatAreas = areas(coat);
  return {
    coat: "coloured",
    colours: coatAreas.map((area) =>
      area.orange
        ? phaeomelaninColour(coat.dilute)
        : eumelaninColour(coat.eumelanin, coat.dilute),
    ),
    patterns: coatAreas.map((area) => (area.patternVisible ? pattern : "none")),
    restriction: coat.tyr,
    silver: coat.silver,
    white: cat.white.kind === "graded" ? cat.white.nameClass : cat.white.kind,
    hair,
    eyes,
    patches: coat.orange.kind === "tortie" ? coat.orange.patchSize : null,
  };
}

/** What a look states: each field the facts must have, `tabby` any tabby pattern, a list any of. */
type Expected = {
  readonly [F in keyof Facts]?: F extends "colours" | "patterns"
    ? readonly string[]
    : string | null | readonly string[];
};

/** A coloured cat with no restriction, silver or white, short-haired. */
const PLAIN: Expected = {
  coat: "coloured",
  restriction: "full",
  silver: "none",
  white: "none",
  hair: "short",
};
const WHITE_OF_S = ["low", "bicolour", "high"];
const POINTED: Expected = { ...PLAIN, restriction: "point", eyes: "blue" };

/**
 * The facts each look states (`gene-pages.md`, section 4, gives the
 * words). A look that does not name the colour or the pattern, `sepia`,
 * leaves them unchecked.
 */
const LOOKS: Readonly<Record<string, Expected>> = {
  tabby: { ...PLAIN, colours: ["black"], patterns: ["tabby"] },
  mackerel: { ...PLAIN, colours: ["black"], patterns: ["mackerel"] },
  blotched: { ...PLAIN, colours: ["black"], patterns: ["blotched"] },
  spotted: { ...PLAIN, colours: ["black"], patterns: ["spotted"] },
  solidBlack: { ...PLAIN, colours: ["black"], patterns: ["none"] },
  redTabby: { ...PLAIN, colours: ["red"], patterns: ["tabby"] },
  torbie: {
    ...PLAIN,
    colours: ["red", "black"],
    patterns: ["tabby", "tabby"],
  },
  tortie: { ...PLAIN, colours: ["red", "black"], patterns: ["tabby", "none"] },
  chocolateTortie: {
    ...PLAIN,
    colours: ["red", "chocolate"],
    patterns: ["tabby", "none"],
  },
  creamTabby: { ...PLAIN, colours: ["cream"], patterns: ["tabby"] },
  blueCream: {
    ...PLAIN,
    colours: ["cream", "blue"],
    patterns: ["tabby", "none"],
  },
  calico: {
    ...PLAIN,
    colours: ["red", "black"],
    patterns: ["tabby", "none"],
    white: WHITE_OF_S,
    patches: "large",
  },
  chocolateTabby: { ...PLAIN, colours: ["chocolate"], patterns: ["tabby"] },
  cinnamonTabby: { ...PLAIN, colours: ["cinnamon"], patterns: ["tabby"] },
  solidChocolate: { ...PLAIN, colours: ["chocolate"], patterns: ["none"] },
  solidLilac: { ...PLAIN, colours: ["lilac"], patterns: ["none"] },
  blueTabby: { ...PLAIN, colours: ["blue"], patterns: ["tabby"] },
  silverTabby: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["tabby"],
    silver: "silver",
  },
  smoke: { ...PLAIN, colours: ["black"], patterns: ["none"], silver: "smoke" },
  cameo: { ...PLAIN, colours: ["red"], patterns: ["tabby"], silver: "silver" },
  sepia: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["none"],
    restriction: "sepia",
    eyes: "gold",
  },
  mink: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["none"],
    restriction: "mink",
    eyes: "aqua",
  },
  tabbyPoint: { ...POINTED, colours: ["black"], patterns: ["tabby"] },
  sealPoint: { ...POINTED, colours: ["black"], patterns: ["none"] },
  chocolatePoint: { ...POINTED, colours: ["chocolate"], patterns: ["none"] },
  sealPointGloves: { ...POINTED, colours: ["black"], white: "gloves" },
  redPoint: { ...POINTED, colours: ["red"], patterns: ["tabby"] },
  albino: { coat: "albino", white: "all", eyes: "paleBlue" },
  white: { coat: "whiteByW", white: "all" },
  whiteTwoW: { coat: "whiteByW", white: "all" },
  whiteBlueEyes: { coat: "whiteByW", white: "all", eyes: "blue" },
  highWhite: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["tabby"],
    white: "high",
  },
  bicolour: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["tabby"],
    white: "bicolour",
  },
  blackAndWhite: {
    ...PLAIN,
    colours: ["black"],
    patterns: ["none"],
    white: WHITE_OF_S,
  },
  gloves: { ...PLAIN, colours: ["black"], white: "gloves" },
  ticked: { ...PLAIN, colours: ["black"], patterns: ["ticked"] },
  tickedBars: { ...PLAIN, colours: ["black"], patterns: ["tickedBars"] },
  tickedRed: { ...PLAIN, colours: ["red"], patterns: ["ticked"] },
  short: { ...PLAIN, hair: "short" },
  long: { ...PLAIN, hair: "long" },
};

const TABBY_PATTERNS = ["mackerel", "blotched", "spotted"];

/** What is wrong with the facts against what a look states. */
function mismatches(facts: Facts, expected: Expected): string[] {
  const found: string[] = [];
  for (const [field, want] of Object.entries(expected)) {
    const have: unknown = facts[field as keyof Facts];
    if (field === "patterns" && Array.isArray(want)) {
      const patterns = facts.patterns;
      const fits =
        patterns.length === want.length &&
        want.every((pattern: string, index) =>
          pattern === "tabby"
            ? TABBY_PATTERNS.includes(patterns[index] ?? "")
            : pattern === patterns[index],
        );
      if (!fits) found.push(`patterns ${JSON.stringify(patterns)}`);
    } else if (field === "colours") {
      if (JSON.stringify(have) !== JSON.stringify(want)) {
        found.push(`colours ${JSON.stringify(have)}`);
      }
    } else if (Array.isArray(want)) {
      if (!want.includes(have)) found.push(`${field} ${String(have)}`);
    } else if (have !== want) {
      found.push(`${field} ${String(have)}`);
    }
  }
  return found;
}

/** The phenotype and plan of a genotype of the data with a seed. */
function drawn(genotype: Genotype, seed: number): [Phenotype, CatPlan] {
  const cat = phenotype(reactionNorm(genotype), { seed });
  return [cat, planCat(cat, PALETTE)];
}

function planOf(cat: DrawnCat): CatPlan {
  return drawn(genotypeOf(cat.genotype), seedOf(cat))[1];
}

describe("every caption against its cat", () => {
  test("every look of the texts has its row of facts, and every row a look", () => {
    const looks = Object.keys(COMMON_TEXTS)
      .filter((key) => key.startsWith("genePages.look."))
      .map((key) => key.slice("genePages.look.".length));
    expect(looks.toSorted()).toEqual(Object.keys(LOOKS).toSorted());
  });

  test.each(everyCat())("%s is what its caption says", (_where, cat) => {
    const look = cat.look.slice("genePages.look.".length);
    const expected = LOOKS[look];
    expect(expected, look).toBeDefined();
    const [p, plan] = drawn(genotypeOf(cat.genotype), seedOf(cat));
    const facts = factsOf(p);
    expect(mismatches(facts, expected ?? {}), look).toEqual([]);
    if (cat.white !== undefined) expect(facts.white).toBe(cat.white);
    if (cat.eyes !== undefined) expect(facts.eyes).toBe(cat.eyes);
    // A seed is named exactly when the plan has seeded parts other than
    // the warmth, which every cat draws at the middle level (gene-pages.md,
    // section 1, "The warmth of the coat").
    expect(cat.seed !== undefined, "names its seed").toBe(
      plan.seeded.some((part) => part !== "warmth"),
    );
    if (p.warmth.kind === "drawn") {
      expect(p.warmth.level, "draws the middle warmth").toBe(GENE_PAGES_WARMTH);
    }
    for (const genotype of cat.also ?? []) {
      const [, other] = drawn(genotypeOf(genotype), seedOf(cat));
      expect(samePlan(plan, other), JSON.stringify(genotype)).toBe(true);
    }
  });

  test("the drawings of different classes of a locus give different plans", () => {
    for (const locus of LOCI) {
      const plans = pageOf(locus).variation.map(planOf);
      for (const [i, a] of plans.entries()) {
        for (const b of plans.slice(i + 1)) {
          expect(samePlan(a, b), locus).toBe(false);
        }
      }
    }
  });

  test("the cats of an interaction's row give different plans, and the same in a row marked alike", () => {
    for (const interaction of INTERACTIONS) {
      for (const [r, row] of interaction.rows.entries()) {
        const plans = row.cats.map(planOf);
        expect(plans.length, interaction.id).toBeGreaterThan(1);
        for (const [i, a] of plans.entries()) {
          for (const b of plans.slice(i + 1)) {
            expect(samePlan(a, b), `${interaction.id} row ${String(r)}`).toBe(
              row.alike,
            );
          }
        }
      }
    }
  });
});

// ------------------------------------------- added after the code review

describe("the pages agree with the builder's data and the core", () => {
  const lociData = (() => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    return read.value;
  })();

  test.each(LOCI)(
    "%s: the gene symbol, the chromosome and the kind of location agree with loci.json",
    (locus) => {
      const page = pageOf(locus);
      const data = lociData[locus];
      expect(page.gene?.symbol ?? null).toBe(data.gene);
      if (page.location.kind === "known") {
        expect(page.location.chromosome).toBe(data.chromosome);
        expect(data.status).toMatch(/^gene/);
      } else {
        expect(data.gene).toBeNull();
        expect(page.location.kind).toBe(
          data.chromosome === null ? "unknown" : "mappedOnly",
        );
      }
    },
  );

  test("a white cat hides O, A, B, D, I, T, Ti and Sp, as the core says, and not C, KIT or L", () => {
    expect(LOCI.filter((locus) => hiddenByWhite(locus))).toEqual([
      "O",
      "A",
      "B",
      "D",
      "I",
      "T",
      "Ti",
      "Sp",
    ]);
  });

  test("the line on white has its marks, and O's add inferred", () => {
    expect(COMMON.hiddenBy.text).toBe("genePages.interactions.hiddenBy");
    expect(COMMON.hiddenBy.marks).toEqual(["shown"]);
    expect(COMMON.hiddenBy.marksAt).toEqual({ O: ["shown", "inferred"] });
  });

  test("the background sentence is the common one but on O and on C (Decision 15)", () => {
    for (const locus of LOCI) {
      expect(pageOf(locus).background, locus).toBe(
        locus === "O"
          ? "genePages.drawings.backgroundO"
          : locus === "C"
            ? "genePages.drawings.backgroundC"
            : "genePages.drawings.background",
      );
    }
    // C's cats are solid, so that the body against the points shows.
    for (const cat of pageOf("C").variation) {
      for (const genotype of [cat.genotype, ...(cat.also ?? [])]) {
        expect(genotype.A).toEqual(["a", "a"]);
      }
    }
  });

  test("I's location is marked shown, Sp's has no mark", () => {
    expect(pageOf("I").location).toEqual({
      kind: "mappedOnly",
      marks: ["shown"],
    });
    expect(pageOf("Sp").location).toEqual({ kind: "unknown", marks: [] });
  });

  test("a seed that is not a Seed of the core is refused", () => {
    const withSeed = (seed: unknown): unknown => ({
      ...(parsed(new URL("A.json", DATA_FOLDER)) as object),
      variation: [{ genotype: {}, look: "genePages.look.tabby", seed }],
    });
    expect(readLocusPage("A", withSeed(1)).ok).toBe(true);
    for (const bad of [-1, 1.5, 2 ** 32, "1"]) {
      expect(readLocusPage("A", withSeed(bad)).ok, String(bad)).toBe(false);
    }
  });

  test("the numbers of the Spanish texts are written as Intl.NumberFormat writes them", () => {
    const spanish = new Intl.NumberFormat("es");
    const texts = [
      ...Object.entries(COMMON_TEXTS),
      ...LOCI.flatMap((locus) => Object.entries(textsOf(locus))),
    ];
    for (const [key, entry] of texts) {
      // A number of five digits or more, with or without its separators;
      // a year has fewer digits, and a number inside an accession,
      // `XM_045057766.1`, or an HGVS name is not one a reader counts.
      for (const [found] of entry.es.matchAll(
        /(?<![\w.])(?:\d{1,3}(?:[ .\u00a0]\d{3})+|\d{5,})(?![\w]|\.\d)/gu,
      )) {
        const value = Number(found.replace(/[ .\u00a0]/gu, ""));
        expect(found, key).toBe(spanish.format(value));
      }
    }
  });
});

describe("each tortoiseshell's patches show both colours", () => {
  const field = gridOfField(PALETTE.tortiePatches.field);
  const torties = everyCat().filter(
    ([, cat]) => planOf(cat).tortieBlobs.length > 0,
  );

  test("there are the ten tortoiseshell cats of the data", () => {
    expect(torties).toHaveLength(10);
  });

  // The patches are one colour over the field and the coat under them
  // the other; between a fifth and four fifths of the field each colour
  // shows. The white of a calico, drawn over both, is not subtracted.
  test.each(torties)("%s", (_where, cat) => {
    const share = coverage(planOf(cat).tortieBlobs.map(polygon), field);
    expect(share).toBeGreaterThan(0.2);
    expect(share).toBeLessThan(0.8);
  });
});
