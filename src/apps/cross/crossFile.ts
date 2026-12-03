/**
 * The file of the table of a cross (`docs/specs/apps/cross/screen.md`,
 * section 5): the classes as the page shows them, in the view and with
 * the sample shown, as a CSV file a spreadsheet opens. The fraction is
 * two columns of integers, since a spreadsheet reads "3/16" as a date;
 * the separator and the decimal mark are the page's language's, `;` and
 * a comma in Spanish, `,` and a point in English; the text is UTF-8 with
 * its byte-order mark, which tells Excel the encoding, and its lines end
 * in CR LF (RFC 4180). After the rows, what the table is: the parents,
 * their phase, the fixed loci, the sample, and the notes.
 */
import { hasPhase, type Label, type Offspring } from "../../core/cross.ts";
import type { Fraction } from "../../core/fraction.ts";
import type { Genotype } from "../../core/genotype.ts";
import { type AutosomalLocus, LOCUS_ORDER } from "../../core/loci.ts";
import { genotypeCaret } from "../../ui/text/AlleleSymbol.tsx";
import {
  classNotes,
  classWords,
  type CrossKey,
  type CrossWords,
  formatter,
  independentProportions,
  type Note,
  tableNotes,
  tableProportions,
} from "./crossWords.tsx";

/** The sample the table shows: a count per class, and its size. */
export interface FileSample {
  readonly counts: readonly number[];
  readonly size: number;
}

/** What the file is made of. */
export interface FileInput {
  readonly offspring: Offspring;
  readonly sample: FileSample | null;
  /** The parents as the user set them, each pair in the order of parent of origin. */
  readonly mother: Genotype;
  readonly father: Genotype;
  readonly words: CrossWords;
}

/** A file to save: its name and its contents. */
export interface CrossFile {
  readonly name: string;
  readonly text: string;
}

/** The byte-order mark that tells Excel the file is UTF-8. */
const BOM = "﻿";

/** The end of a line of a CSV file (RFC 4180). */
const CRLF = "\r\n";

/** The separator of the fields in each language (screen spec, section 5). */
const SEPARATOR = { es: ";", en: "," } as const;

/** The places a proportion is written to: the smallest class under the cap is about 7e-8. */
const PROPORTION_DIGITS = 12;

/** The autosomal loci in the editor's order, the order the parents are written in. */
const AUTOSOMAL_ORDER: readonly AutosomalLocus[] = LOCUS_ORDER.filter(
  (locus): locus is AutosomalLocus => locus !== "O",
);

/**
 * The notes with words of their own in the file: the file holds no
 * drawing and marks no proportion "approx." (screen spec, section 5).
 */
const FILE_WORDS: ReadonlyMap<CrossKey, CrossKey> = new Map([
  ["pheno.mark.whiteOverlaps", "cross.mark.whiteOverlaps.file"],
  ["cross.linkage.note", "cross.linkage.note.file"],
]);

/** A field, quoted when it holds the separator, a quote or a line break, its quotes doubled. */
function field(value: string, separator: string): string {
  return value.includes(separator) || /["\r\n]/.test(value)
    ? `"${value.replace(/"/g, '""')}"`
    : value;
}

/** A label of a class by genotype in the caret form: "c^s/c", "O/Y". */
function labelCaret(label: Label): string {
  switch (label.kind) {
    case "x":
      return label.alleles.length === 2
        ? genotypeCaret("O", label.alleles)
        : genotypeCaret("O", label.alleles, true);
    case "pair":
      return genotypeCaret(label.locus, label.alleles);
  }
}

/** A genotype at every locus, O first, each pair in its order: "O/o B/b C/C …". */
function genotypeLine(g: Genotype): string {
  const x = g.sexChromosomes.x.map((chromosome) => chromosome.O);
  const o =
    g.sexChromosomes.complement === "XY"
      ? genotypeCaret("O", x, true)
      : genotypeCaret("O", x);
  return [o, ...AUTOSOMAL_ORDER.map((locus) => pairCaret(locus, g))].join(" ");
}

/** The pair of `locus` of `g` in the caret form. */
function pairCaret(locus: AutosomalLocus, g: Genotype): string {
  const a = g.autosomes;
  switch (locus) {
    case "A":
      return genotypeCaret(locus, a.A);
    case "B":
      return genotypeCaret(locus, a.B);
    case "C":
      return genotypeCaret(locus, a.C);
    case "D":
      return genotypeCaret(locus, a.D);
    case "I":
      return genotypeCaret(locus, a.I);
    case "T":
      return genotypeCaret(locus, a.T);
    case "Ti":
      return genotypeCaret(locus, a.Ti);
    case "Sp":
      return genotypeCaret(locus, a.Sp);
    case "KIT":
      return genotypeCaret(locus, a.KIT);
    case "L":
      return genotypeCaret(locus, a.L);
  }
}

/** The file of the table of `input`. */
export function crossFile(input: FileInput): CrossFile {
  const { offspring: o, sample, mother, father, words } = input;
  const { language } = words;
  const separator = SEPARATOR[language];
  const proportion = (f: Fraction): string =>
    formatter(language, {
      useGrouping: false,
      maximumFractionDigits: PROPORTION_DIGITS,
    }).format(f.num / f.den);
  const twoPlaces = (n: number): string =>
    formatter(language, {
      useGrouping: false,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(n);
  const linked = o.linkageMatters;

  const notes: readonly Note[] = tableNotes(o);
  // The numerators and the denominator of each row over the table's common
  // denominator, as the table writes them: 12 and 16, not 3 and 4.
  const written = tableProportions(o);
  const writtenIndependent = independentProportions(o);
  const header = [
    words.file("cross.csv.number"),
    ...(o.view === "phenotype" ? [words.file("cross.csv.phenotype")] : o.loci),
    words.file("cross.csv.numerator"),
    words.file("cross.csv.denominator"),
    words.file("cross.csv.proportion"),
    ...(sample === null
      ? []
      : [words.file("cross.col.observed"), words.file("cross.col.expected")]),
    ...(linked
      ? [
          words.file("cross.csv.independent.numerator"),
          words.file("cross.csv.independent.denominator"),
          words.file("cross.csv.independent.proportion"),
          ...(sample === null ? [] : [words.file("cross.col.independent")]),
        ]
      : []),
    words.file("cross.csv.notes"),
  ];
  const rows = o.classes.map((c, index) => {
    const independent = c.independent ?? c.probability;
    const exact = written[index] ?? c.probability;
    const exactIndependent = writtenIndependent[index] ?? independent;
    const own = classNotes(c).map((note) =>
      String(notes.findIndex((n) => n.id === note.id) + 1),
    );
    return [
      String(index + 1),
      ...(c.view === "phenotype"
        ? [classWords(c, o, words).text]
        : c.labels.map(labelCaret)),
      String(exact.num),
      String(exact.den),
      proportion(c.probability),
      ...(sample === null
        ? []
        : [
            String(sample.counts[index] ?? 0),
            twoPlaces((sample.size * c.probability.num) / c.probability.den),
          ]),
      ...(linked
        ? [
            String(exactIndependent.num),
            String(exactIndependent.den),
            proportion(independent),
            ...(sample === null
              ? []
              : [twoPlaces((sample.size * independent.num) / independent.den)]),
          ]
        : []),
      own.join(" "),
    ];
  });

  const about: string[][] = [
    [words.file("cross.csv.mother"), genotypeLine(mother)],
    [words.file("cross.csv.father"), genotypeLine(father)],
  ];
  for (const [g, key] of [
    [mother, "cross.csv.phase.mother"],
    [father, "cross.csv.phase.father"],
  ] as const) {
    if (!hasPhase(g)) continue;
    const { KIT, L } = g.autosomes;
    about.push([
      words.file(key),
      words.file("cross.phase.value", {
        kit1: genotypeCaret("KIT", [KIT[0]]),
        l1: genotypeCaret("L", [L[0]]),
        kit2: genotypeCaret("KIT", [KIT[1]]),
        l2: genotypeCaret("L", [L[1]]),
      }),
    ]);
  }
  const autosomal = o.fixed.flatMap((f) =>
    f.locus === "O" ? [] : [genotypeCaret(f.locus, f.alleles)],
  );
  if (autosomal.length > 0) {
    about.push([words.file("cross.csv.fixed"), autosomal.join(", ")]);
  }
  for (const f of o.fixed) {
    if (f.locus !== "O") continue;
    about.push([
      "O",
      words.file("cross.fixed.o", {
        daughters: genotypeCaret("O", [f.allele, f.allele]),
        sons: genotypeCaret("O", [f.allele], true),
      }),
    ]);
  }
  if (sample !== null) {
    about.push([words.file("cross.csv.sample"), String(sample.size)]);
  }
  const noteKeys = [
    ...notes.map((note) => note.key),
    ...(o.independenceAssumed.length > 0
      ? (["cross.mark.independenceAssumed"] as const)
      : []),
    ...(linked ? (["cross.linkage.note"] as const) : []),
  ];
  noteKeys.forEach((key, index) => {
    about.push([
      words.file("cross.csv.note", { number: String(index + 1) }),
      words.file(FILE_WORDS.get(key) ?? key),
    ]);
  });

  const lines = [header, ...rows, [], ...about].map((cells) =>
    cells.map((cell) => field(cell, separator)).join(separator),
  );
  const name =
    words.file(
      o.view === "phenotype"
        ? "cross.csv.name.phenotype"
        : "cross.csv.name.genotype",
    ) +
    (sample === null
      ? ""
      : words.file("cross.csv.name.sample", { n: String(sample.size) })) +
    ".csv";
  return { name, text: BOM + lines.join(CRLF) + CRLF };
}
