import { describe, expect, test } from "vitest";
import lociJson from "../data/loci.json";
import { ALLELES, LOCI, WILD_TYPE } from "./loci.ts";
import { readLociData } from "./lociData.ts";

type LocusKey = keyof typeof lociJson;

/** loci.json with some fields of one locus replaced. */
function withLocus(locus: LocusKey, fields: Record<string, unknown>): unknown {
  return { ...lociJson, [locus]: { ...lociJson[locus], ...fields } };
}

describe("loci.json", () => {
  test("is read, and holds the loci of loci.ts and no other", () => {
    const read = readLociData(lociJson);
    expect(read).toMatchObject({ ok: true });
    expect(new Set(Object.keys(lociJson))).toEqual(new Set(LOCI));
  });

  test.each(LOCI)("%s has the alleles of loci.ts, in its order", (locus) => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    expect(read.value[locus].alleles.map((allele) => allele.id)).toEqual(
      ALLELES[locus],
    );
  });

  test.each(LOCI)("%s flags as wild type the allele loci.ts names", (locus) => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const wild = read.value[locus].alleles.filter((allele) => allele.wildType);
    expect(wild.map((allele) => allele.id)).toEqual([WILD_TYPE[locus]]);
  });

  test("the symbols are those of the spec's table", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const symbols = Object.fromEntries(
      LOCI.map((locus) => [
        locus,
        read.value[locus].alleles.map(
          ({ symbol }) =>
            `${symbol.base}${symbol.sup === null ? "" : `^${symbol.sup}`}`,
        ),
      ]),
    );
    expect(symbols).toEqual({
      O: ["O", "o"],
      A: ["A", "a"],
      B: ["B", "b", "b^l"],
      C: ["C", "c^b", "c^s", "c"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["T^M", "t^b"],
      Ti: ["Ti^A", "Ti^+"],
      Sp: ["Sp", "sp"],
      KIT: ["W", "S", "w^+", "w^g"],
      L: ["L", "l"],
    });
  });

  test("I's dosage is unshown, and no other locus has a dosage", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const dosage = Object.fromEntries(
      LOCI.map((locus) => [locus, read.value[locus].dosage]),
    );
    expect(dosage).toEqual({
      O: null,
      A: null,
      B: null,
      C: null,
      D: null,
      I: "unshown",
      T: null,
      Ti: null,
      Sp: null,
      KIT: null,
      L: null,
    });
  });

  test("Sp's dominance is assumed, KIT's S/wg is assumed, and every other order is established", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const dominance = Object.fromEntries(
      LOCI.map((locus) => [locus, read.value[locus].dominance]),
    );
    expect(dominance).toEqual({
      O: "established",
      A: "established",
      B: "established",
      C: "established",
      D: "established",
      I: "established",
      T: "established",
      Ti: "established",
      Sp: "assumed",
      KIT: { assumedPairs: ["S/wg"] },
      L: "established",
    });
  });

  test("C rests first on the papers of its alleles, R6 for point and sepia and R7 for albino", () => {
    expect(lociJson.C.sources).toEqual([
      "R6",
      "R7",
      "R8",
      "R4",
      "R5",
      "research 1.1",
      "research 1.2",
      "research 6",
      "research 2.2",
    ]);
  });

  test("the chromosomes and positions are those of the research, section 6, and I's of section 1.2", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const rows = Object.fromEntries(
      LOCI.map((locus) => {
        const { chromosome, position } = read.value[locus];
        return [
          locus,
          position === null
            ? [chromosome, null]
            : [chromosome, position.startMb, position.endMb],
        ];
      }),
    );
    expect(rows).toEqual({
      O: ["X", 107.73, 107.77],
      A: ["A3", 24.83, 24.99],
      B: ["D4", 38.13, 38.15],
      C: ["D1", 43.92, 44.02],
      D: ["C1", 218.19, 218.24],
      I: ["D2", 95.87, 99.21],
      T: ["A1", 94.48, 94.55],
      Ti: ["B1", 40.42, 40.43],
      Sp: [null, null],
      KIT: ["B1", 161.3, 161.39],
      L: ["B1", 139.63, 139.66],
    });
  });

  test("I's position is on the 2009 assembly, not lifted over; the others are confirmed on Fca126", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    expect(read.value.I.position).toEqual({
      assembly: "2009",
      startMb: 95.87,
      endMb: 99.21,
      certainty: "notLiftedOver",
    });
    expect(read.value.Sp.position).toBeNull();
    for (const locus of LOCI.filter((l) => l !== "I" && l !== "Sp")) {
      expect(read.value[locus].position, locus).toMatchObject({
        assembly: "Fca126",
        certainty: "confirmed",
      });
    }
  });

  test("the genes, chromosomes and statuses are those of the research, sections 1.1 and 6", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const rows = Object.fromEntries(
      LOCI.map((locus) => {
        const { gene, chromosome, status } = read.value[locus];
        return [locus, [gene, chromosome, status]];
      }),
    );
    expect(rows).toEqual({
      O: ["ARHGAP36", "X", "geneAndVariant"],
      A: ["ASIP", "A3", "geneAndVariant"],
      B: ["TYRP1", "D4", "geneAndVariant"],
      C: ["TYR", "D1", "geneAndVariant"],
      D: ["MLPH", "C1", "geneAndVariant"],
      I: [null, "D2", "mappedOnly"],
      T: ["LVRN", "A1", "geneAndVariant"],
      Ti: ["DKK4", "B1", "geneAndVariant"],
      Sp: [null, null, "unknown"],
      KIT: ["KIT", "B1", "geneAndVariant"],
      L: ["FGF5", "B1", "geneAndVariant"],
    });
  });
});

test.each(["A1", "B4", "C2", "D4", "E3", "F1", "F2"])(
  "readLociData accepts the chromosome %s",
  (chromosome) => {
    expect(readLociData(withLocus("A", { chromosome })).ok).toBe(true);
  },
);

describe("readLociData refuses", () => {
  test("an array", () => {
    expect(readLociData([])).toEqual({
      ok: false,
      error: { kind: "notAnObject", path: "" },
    });
  });

  test("a missing locus", () => {
    const { Sp, ...json } = lociJson;
    expect(Sp).toBeDefined();
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "missingField", path: "Sp" },
    });
  });

  test("an unknown locus", () => {
    const json = { ...lociJson, W: {} };
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "unknownField", path: "W" },
    });
  });

  test("a misspelt field", () => {
    const json = withLocus("B", { souces: [] });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "unknownField", path: "B.souces" },
    });
  });

  test("a status that is not one of the four", () => {
    const json = withLocus("D", { status: "known" });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "invalidField", path: "D.status", found: '"known"' },
    });
  });

  test("the field inheritance, which the locus id fixes", () => {
    const json = withLocus("O", { inheritance: "xLinked" });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "unknownField", path: "O.inheritance" },
    });
  });

  test.each([
    [
      "a status mapped only for a locus with a gene",
      "B",
      { status: "mappedOnly" },
      "B.gene",
      "B.status",
      "TYRP1",
    ],
    ["A on the X", "A", { chromosome: "X" }, "A.chromosome", "A", "X"],
    ["O on an autosome", "O", { chromosome: "A1" }, "O.chromosome", "O", "A1"],
    [
      "a gene unknown for a locus whose gene and variant are known",
      "B",
      { gene: null },
      "B.gene",
      "B.status",
      null,
    ],
    [
      "a gene unknown for a locus said to have one",
      "I",
      { status: "geneAndVariant" },
      "I.gene",
      "I.status",
      null,
    ],
    [
      "a gene for a locus mapped only",
      "I",
      { gene: "PMEL" },
      "I.gene",
      "I.status",
      "PMEL",
    ],
    [
      "no chromosome for a locus mapped",
      "I",
      { chromosome: null, position: null },
      "I.chromosome",
      "I.status",
      null,
    ],
    [
      "a chromosome for a locus unknown",
      "Sp",
      { chromosome: "A1" },
      "Sp.chromosome",
      "Sp.status",
      "A1",
    ],
    [
      "a position with no chromosome",
      "Sp",
      { position: lociJson.A.position },
      "Sp.position",
      "Sp.chromosome",
      lociJson.A.position,
    ],
    [
      "a position on the 2009 assembly marked confirmed",
      "I",
      { position: { ...lociJson.I.position, certainty: "confirmed" } },
      "I.position.certainty",
      "I.position.assembly",
      "confirmed",
    ],
    [
      "a position on Fca126 marked not lifted over",
      "A",
      { position: { ...lociJson.A.position, certainty: "notLiftedOver" } },
      "A.position.certainty",
      "A.position.assembly",
      "notLiftedOver",
    ],
    [
      "a position that ends before it starts",
      "A",
      { position: { ...lociJson.A.position, startMb: 25, endMb: 24 } },
      "A.position.endMb",
      "A.position.startMb",
      24,
    ],
  ] as const)(
    "%s, a contradiction that names both fields",
    (_, locus, fields, path, other, found) => {
      expect(readLociData(withLocus(locus, fields))).toEqual({
        ok: false,
        error: {
          kind: "contradiction",
          path,
          with: other,
          found: JSON.stringify(found),
        },
      });
    },
  );

  test.each([
    ["a pair out of the order of dominance", ["wg/S"]],
    ["a pair with an allele of another locus", ["S/b"]],
    ["a pair that is not two alleles", ["S"]],
    ["no pair", []],
    ["the same pair twice", ["S/wg", "S/wg"]],
  ])("an assumed pair of KIT that is %s", (_, assumedPairs) => {
    const json = withLocus("KIT", { dominance: { assumedPairs } });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: {
        kind: "invalidField",
        path: "KIT.dominance.assumedPairs",
        found: JSON.stringify(assumedPairs),
      },
    });
  });

  test.each([["shown"], [true], [null], [""]])(
    "a dosage other than unshown, %j",
    (dosage) => {
      expect(readLociData(withLocus("I", { dosage }))).toEqual({
        ok: false,
        error: {
          kind: "invalidField",
          path: "I.dosage",
          found: JSON.stringify(dosage),
        },
      });
    },
  );

  test("a dominance with a misspelt field", () => {
    const json = withLocus("KIT", { dominance: { assumedPair: ["S/wg"] } });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "unknownField", path: "KIT.dominance.assumedPair" },
    });
  });

  test.each(["A4", "E4", "F3", "C3", "Y"])(
    "a chromosome the cat does not have, %s",
    (chromosome) => {
      expect(readLociData(withLocus("A", { chromosome }))).toEqual({
        ok: false,
        error: {
          kind: "invalidField",
          path: "A.chromosome",
          found: JSON.stringify(chromosome),
        },
      });
    },
  );

  test("a value JSON cannot write, which it names in words", () => {
    const json = withLocus("B", { gene: undefined });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "invalidField", path: "B.gene", found: "undefined" },
    });
  });

  test("no sources", () => {
    const json = withLocus("L", { sources: [] });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "invalidField", path: "L.sources", found: "[]" },
    });
  });

  test("alleles out of the order of loci.ts", () => {
    const json = withLocus("B", { alleles: lociJson.B.alleles.toReversed() });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: {
        kind: "allelesMismatch",
        locus: "B",
        expected: ["B", "b", "bl"],
        found: ["bl", "b", "B"],
      },
    });
  });

  test("an id that is not its symbol run together", () => {
    const json = withLocus("C", {
      alleles: [
        { id: "C", symbol: { base: "C", sup: null }, wildType: true },
        { id: "cb", symbol: { base: "c", sup: "s" }, wildType: false },
        { id: "cs", symbol: { base: "c", sup: "s" }, wildType: false },
        { id: "c", symbol: { base: "c", sup: null }, wildType: false },
      ],
    });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: {
        kind: "symbolMismatch",
        locus: "C",
        allele: "cb",
        symbol: { base: "c", sup: "s" },
      },
    });
  });

  test("a wild type other than that of loci.ts", () => {
    const json = withLocus("I", {
      alleles: [
        { id: "I", symbol: { base: "I", sup: null }, wildType: true },
        { id: "i", symbol: { base: "i", sup: null }, wildType: true },
      ],
    });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: {
        kind: "wildTypeMismatch",
        locus: "I",
        expected: "i",
        found: ["I", "i"],
      },
    });
  });
});
