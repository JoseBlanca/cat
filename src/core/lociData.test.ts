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
    expect(read.ok).toBe(true);
    expect(new Set(Object.keys(lociJson))).toEqual(new Set(LOCI));
  });

  test.each(LOCI)("%s has the alleles of loci.ts, in its order", (locus) => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(read.error.kind);
    expect(read.value[locus].alleles.map((allele) => allele.id)).toEqual(
      ALLELES[locus],
    );
  });

  test.each(LOCI)("%s flags as wild type the allele loci.ts names", (locus) => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(read.error.kind);
    const wild = read.value[locus].alleles.filter((allele) => allele.wildType);
    expect(wild.map((allele) => allele.id)).toEqual([WILD_TYPE[locus]]);
  });

  test("the symbols are those of the spec's table", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(read.error.kind);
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

  test("Sp's dominance is marked assumed, and no other locus's", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(read.error.kind);
    const assumed = LOCI.filter(
      (locus) => read.value[locus].dominance === "assumed",
    );
    expect(assumed).toEqual(["Sp"]);
  });

  test("I's position is on the 2009 assembly and marked unverified; the others are confirmed on Fca126", () => {
    const read = readLociData(lociJson);
    if (!read.ok) throw new Error(read.error.kind);
    expect(read.value.I.position).toEqual({
      assembly: "2009",
      startMb: 95.87,
      endMb: 99.21,
      certainty: "unverified",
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
    if (!read.ok) throw new Error(read.error.kind);
    const rows = Object.fromEntries(
      LOCI.map((locus) => {
        const { gene, chromosome, inheritance, status } = read.value[locus];
        return [locus, [gene, chromosome, inheritance, status]];
      }),
    );
    expect(rows).toEqual({
      O: ["ARHGAP36", "X", "xLinked", "geneAndVariant"],
      A: ["ASIP", "A3", "autosomal", "geneAndVariant"],
      B: ["TYRP1", "D4", "autosomal", "geneAndVariant"],
      C: ["TYR", "D1", "autosomal", "geneAndVariant"],
      D: ["MLPH", "C1", "autosomal", "geneAndVariant"],
      I: [null, "D2", "autosomal", "mappedOnly"],
      T: ["LVRN", "A1", "autosomal", "geneAndVariant"],
      Ti: ["DKK4", "B1", "autosomal", "geneAndVariant"],
      Sp: [null, null, "autosomal", "mappedOnly"],
      KIT: ["KIT", "B1", "autosomal", "geneAndVariant"],
      L: ["FGF5", "B1", "autosomal", "geneAndVariant"],
    });
  });
});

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

  test("a status that is not one of the three", () => {
    const json = withLocus("D", { status: "known" });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "invalidField", path: "D.status", found: '"known"' },
    });
  });

  test("an autosomal O", () => {
    const json = withLocus("O", { inheritance: "autosomal" });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: {
        kind: "invalidField",
        path: "O.inheritance",
        found: '"autosomal"',
      },
    });
  });

  test("a position that ends before it starts", () => {
    const json = withLocus("A", {
      position: {
        assembly: "Fca126",
        startMb: 25,
        endMb: 24,
        certainty: "confirmed",
      },
    });
    expect(readLociData(json)).toEqual({
      ok: false,
      error: { kind: "invalidField", path: "A.position.endMb", found: "24" },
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
