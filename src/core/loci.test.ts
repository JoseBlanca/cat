import { describe, expect, test } from "vitest";
import {
  ALLELES,
  AUTOSOMAL_LOCI,
  CLASSES,
  classOf,
  LOCI,
  WILD_TYPE,
} from "./loci.ts";

describe("the loci and their alleles", () => {
  test("the alleles of each locus are those of the spec, in order of dominance", () => {
    expect(ALLELES).toEqual({
      O: ["O", "o"],
      A: ["A", "a"],
      B: ["B", "b", "bl"],
      C: ["C", "cb", "cs", "c"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      KIT: ["W", "S", "wwt", "wg"],
      L: ["L", "l"],
    });
  });

  test("O is the only locus that is not autosomal", () => {
    expect(LOCI.filter((locus) => locus !== "O")).toEqual([...AUTOSOMAL_LOCI]);
    expect(LOCI).toHaveLength(11);
  });

  test("the wild type of each locus is that of the spec", () => {
    expect(WILD_TYPE).toEqual({
      O: "o",
      A: "A",
      B: "B",
      C: "C",
      D: "D",
      I: "i",
      T: "TM",
      Ti: "Tiwt",
      Sp: "sp",
      KIT: "wwt",
      L: "L",
    });
  });
});

/** The rows of the class table of the spec, section 1: a pair and its class. */
const ROWS = [
  ["A", "A", "A", "agouti"],
  ["A", "A", "a", "agouti"],
  ["A", "a", "a", "nonAgouti"],
  ["B", "B", "B", "black"],
  ["B", "B", "b", "black"],
  ["B", "B", "bl", "black"],
  ["B", "b", "b", "chocolate"],
  ["B", "b", "bl", "chocolate"],
  ["B", "bl", "bl", "cinnamon"],
  ["C", "C", "C", "full"],
  ["C", "C", "cb", "full"],
  ["C", "C", "cs", "full"],
  ["C", "C", "c", "full"],
  ["C", "cb", "cb", "sepia"],
  ["C", "cb", "c", "sepia"],
  ["C", "cb", "cs", "mink"],
  ["C", "cs", "cs", "point"],
  ["C", "cs", "c", "point"],
  ["C", "c", "c", "albino"],
  ["D", "D", "D", "dense"],
  ["D", "D", "d", "dense"],
  ["D", "d", "d", "dilute"],
  ["I", "I", "I", "silver"],
  ["I", "I", "i", "silver"],
  ["I", "i", "i", "none"],
  ["T", "TM", "TM", "mackerel"],
  ["T", "TM", "tb", "mackerel"],
  ["T", "tb", "tb", "blotched"],
  ["Ti", "TiA", "TiA", "ticked"],
  ["Ti", "TiA", "Tiwt", "tickedResidual"],
  ["Ti", "Tiwt", "Tiwt", "none"],
  ["Sp", "Sp", "Sp", "spotted"],
  ["Sp", "Sp", "sp", "spotted"],
  ["Sp", "sp", "sp", "none"],
  ["KIT", "W", "W", "white"],
  ["KIT", "W", "S", "white"],
  ["KIT", "W", "wwt", "white"],
  ["KIT", "W", "wg", "white"],
  ["KIT", "S", "S", "spottingHigh"],
  ["KIT", "S", "wwt", "spottingLow"],
  ["KIT", "S", "wg", "spottingLow"],
  ["KIT", "wg", "wg", "gloves"],
  ["KIT", "wwt", "wwt", "none"],
  ["KIT", "wwt", "wg", "none"],
  ["L", "L", "L", "short"],
  ["L", "L", "l", "short"],
  ["L", "l", "l", "long"],
] as const;

describe("the classes within a locus", () => {
  test("the table has one row for every unordered pair of every autosomal locus", () => {
    const expected = AUTOSOMAL_LOCI.reduce((sum, locus) => {
      const count = ALLELES[locus].length;
      return sum + (count * (count + 1)) / 2;
    }, 0);
    expect(ROWS).toHaveLength(expected);
  });

  test.each(ROWS)(
    "%s %s/%s is %s, in either order",
    (locus, first, second, expected) => {
      // A row's alleles are those of its locus; the cast-free call goes
      // through a switch, so the compiler checks each pair.
      expect(classOfRow(locus, first, second)).toBe(expected);
      expect(classOfRow(locus, second, first)).toBe(expected);
    },
  );

  test("the class list of each locus holds the classes of its rows once, in order of dominance", () => {
    expect(CLASSES).toEqual({
      A: ["agouti", "nonAgouti"],
      B: ["black", "chocolate", "cinnamon"],
      C: ["full", "sepia", "mink", "point", "albino"],
      D: ["dense", "dilute"],
      I: ["silver", "none"],
      T: ["mackerel", "blotched"],
      Ti: ["ticked", "tickedResidual", "none"],
      Sp: ["spotted", "none"],
      KIT: ["white", "spottingHigh", "spottingLow", "gloves", "none"],
      L: ["short", "long"],
    });
    for (const locus of AUTOSOMAL_LOCI) {
      const ofRows = new Set(
        ROWS.filter((row) => row[0] === locus).map((row) => row[3]),
      );
      expect(new Set<string>(CLASSES[locus])).toEqual(ofRows);
    }
  });
});

test("classOf called with a union of loci refuses, at compile time, a pair mixed from two of them", () => {
  const locus: "A" | "B" = ALLELES.A.includes("A") ? "A" : "B";
  // @ts-expect-error -- A is an allele of A and b of B: no locus has both.
  expect(() => classOf(locus, ["A", "b"])).toThrow(/cat_coat defect/);
  // A pair of one of the loci compiles.
  expect(classOf(locus, ["a", "A"])).toBe("agouti");
});

/** `classOf` for a row of `ROWS`, whose locus and alleles are literals. */
function classOfRow(
  locus: (typeof ROWS)[number][0],
  first: string,
  second: string,
): string {
  const pick = <X extends string>(alleles: readonly X[]): [X, X] => {
    const a = alleles.find((allele) => allele === first);
    const b = alleles.find((allele) => allele === second);
    if (a === undefined || b === undefined) {
      throw new Error(`${first}/${second} is not a pair of ${locus}.`);
    }
    return [a, b];
  };
  switch (locus) {
    case "A":
      return classOf(locus, pick(ALLELES.A));
    case "B":
      return classOf(locus, pick(ALLELES.B));
    case "C":
      return classOf(locus, pick(ALLELES.C));
    case "D":
      return classOf(locus, pick(ALLELES.D));
    case "I":
      return classOf(locus, pick(ALLELES.I));
    case "T":
      return classOf(locus, pick(ALLELES.T));
    case "Ti":
      return classOf(locus, pick(ALLELES.Ti));
    case "Sp":
      return classOf(locus, pick(ALLELES.Sp));
    case "KIT":
      return classOf(locus, pick(ALLELES.KIT));
    case "L":
      return classOf(locus, pick(ALLELES.L));
  }
}
