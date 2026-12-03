import { describe, expect, test } from "vitest";
import {
  type Offspring,
  offspring,
  phased,
  sampleCounts,
  type View,
} from "../../core/cross.ts";
import { type Genotype, wildType } from "../../core/genotype.ts";
import { fraction } from "../../core/fraction.ts";
import { crossFile, type FileSample } from "./crossFile.ts";
import { crossWords } from "./crossWords.tsx";

function with_(g: Genotype, changes: Partial<Genotype["autosomes"]>): Genotype {
  return { ...g, autosomes: { ...g.autosomes, ...changes } };
}

function cross(m: Genotype, f: Genotype, view: View): Offspring {
  const result = offspring({ mother: phased(m), father: phased(f) }, view);
  if (!result.ok) throw new Error("too many");
  return result.value;
}

/** The fields of a CSV text, RFC 4180: quoted fields, doubled quotes, CR LF lines. */
function parse(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text.charAt(i);
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\r" && text[i + 1] === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else {
      cell += char;
    }
  }
  return rows;
}

const dihybridMother = with_(wildType("XX"), {
  A: ["a", "a"],
  B: ["B", "b"],
  D: ["D", "d"],
});
const dihybridFather = with_(wildType("XY"), {
  A: ["a", "a"],
  B: ["B", "b"],
  D: ["D", "d"],
});

/** Every field of a file starts with none of the signs that start a formula. */
function noFormula(rows: readonly (readonly string[])[]): void {
  for (const row of rows) {
    for (const cell of row) expect(cell, cell).not.toMatch(/^[=+\-@]/);
  }
}

describe("the file of the table (screen spec, section 5)", () => {
  test("in English: the byte-order mark, commas, a decimal point, CR LF, the fraction in two columns", () => {
    const o = cross(dihybridMother, dihybridFather, "phenotype");
    const file = crossFile({
      offspring: o,
      sample: null,
      mother: dihybridMother,
      father: dihybridFather,
      words: crossWords("en"),
    });
    expect(file.name).toBe("cross-by-phenotype.csv");
    expect(file.text.startsWith("﻿No.,Phenotype,")).toBe(true);
    expect(file.text.endsWith("\r\n")).toBe(true);
    expect(file.text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const rows = parse(file.text.slice(1), ",");
    expect(rows.slice(0, 5)).toEqual([
      ["No.", "Phenotype", "Numerator", "Denominator", "Proportion", "Notes"],
      ["1", "black", "9", "16", "0.5625", ""],
      ["2", "blue", "3", "16", "0.1875", ""],
      ["3", "chocolate", "3", "16", "0.1875", ""],
      ["4", "lilac", "1", "16", "0.0625", ""],
    ]);
    expect(rows[5]).toEqual([""]);
    expect(rows[6]).toEqual([
      "Mother",
      "o/o B/b C/C D/d i/i a/a T^M/T^M Ti^+/Ti^+ sp/sp w^+/w^+ L/L",
    ]);
    expect(rows[7]?.[0]).toBe("Father");
    expect(rows[7]?.[1]?.startsWith("o/Y B/b")).toBe(true);
    expect(rows[8]).toEqual([
      "Every kitten",
      "C/C, i/i, a/a, T^M/T^M, Ti^+/Ti^+, sp/sp, w^+/w^+, L/L",
    ]);
    expect(rows[9]?.[0]).toBe("O");
    noFormula(rows);
  });

  test("12:3:1 is written 12, 3 and 1 over 16, the table's common denominator", () => {
    const parent = with_(wildType("XX"), {
      A: ["a", "a"],
      B: ["B", "b"],
      KIT: ["W", "wwt"],
    });
    const father = { ...parent, sexChromosomes: wildType("XY").sexChromosomes };
    const o = cross(parent, father, "phenotype");
    const rows = parse(
      crossFile({
        offspring: o,
        sample: null,
        mother: parent,
        father,
        words: crossWords("en"),
      }).text.slice(1),
      ",",
    );
    expect(rows.slice(1, 4).map((row) => row.slice(1, 5))).toEqual([
      ["white", "12", "16", "0.75"],
      ["black", "3", "16", "0.1875"],
      ["chocolate", "1", "16", "0.0625"],
    ]);
  });

  test("in Spanish: semicolons, a decimal comma and the accents of the header", () => {
    const o = cross(dihybridMother, dihybridFather, "genotype");
    const file = crossFile({
      offspring: o,
      sample: null,
      mother: dihybridMother,
      father: dihybridFather,
      words: crossWords("es"),
    });
    expect(file.name).toBe("cruce-por-genotipo.csv");
    const rows = parse(file.text.slice(1), ";");
    expect(rows[0]).toEqual([
      "N.º",
      "B",
      "D",
      "Numerador",
      "Denominador",
      "Proporción",
      "Notas",
    ]);
    expect(rows[1]).toEqual(["1", "B/B", "D/D", "1", "16", "0,0625", ""]);
    expect(rows[5]).toEqual(["5", "B/b", "D/d", "4", "16", "0,25", ""]);
    expect(rows.find((row) => row[0] === "Todas las crías")).toBeDefined();
    noFormula(rows);
  });

  test("with a sample: its counts and the counts expected to two decimals, its size in the name and in a row", () => {
    const o = cross(dihybridMother, dihybridFather, "phenotype");
    const p = {
      mother: phased(dihybridMother),
      father: phased(dihybridFather),
    };
    const sample: FileSample = {
      counts: sampleCounts(p, o, 200, 12345),
      size: 200,
    };
    const file = crossFile({
      offspring: o,
      sample,
      mother: dihybridMother,
      father: dihybridFather,
      words: crossWords("es"),
    });
    expect(file.name).toBe("cruce-por-fenotipo-muestra-200.csv");
    const rows = parse(file.text.slice(1), ";");
    expect(rows[0]).toEqual([
      "N.º",
      "Fenotipo",
      "Numerador",
      "Denominador",
      "Proporción",
      "Crías en la muestra",
      "Crías esperadas",
      "Notas",
    ]);
    expect(rows[1]).toEqual([
      "1",
      "negro",
      "9",
      "16",
      "0,5625",
      "120",
      "112,50",
      "",
    ]);
    expect(rows.find((row) => row[0] === "Muestra")).toEqual([
      "Muestra",
      "200",
    ]);
  });

  test("with linkage: the columns of independent inheritance, the phase, and the note on linkage; an English description with commas is quoted", () => {
    const m = with_(wildType("XX"), { KIT: ["S", "wwt"], L: ["L", "l"] });
    const f = with_(wildType("XY"), { L: ["l", "l"] });
    const o = cross(m, f, "phenotype");
    const file = crossFile({
      offspring: o,
      sample: { counts: [70, 30, 25, 75], size: 200 },
      mother: m,
      father: f,
      words: crossWords("en"),
    });
    expect(file.text).toContain('"black mackerel tabby, with some white"');
    const rows = parse(file.text.slice(1), ",");
    expect(rows[0]).toEqual([
      "No.",
      "Phenotype",
      "Numerator",
      "Denominator",
      "Proportion",
      "Kittens in the sample",
      "Kittens expected",
      "Numerator if KIT and L were inherited independently",
      "Denominator if KIT and L were inherited independently",
      "Proportion if KIT and L were inherited independently",
      "Expected if KIT and L were inherited independently",
      "Notes",
    ]);
    expect(rows[1]).toEqual([
      "1",
      "black mackerel tabby, with some white",
      "73",
      "200",
      "0.365",
      "70",
      "73.00",
      "1",
      "4",
      "0.25",
      "50.00",
      "1",
    ]);
    expect(rows.find((row) => row[0] === "Mother's phase")).toEqual([
      "Mother's phase",
      "S and L on one chromosome; w^+ and l on the other.",
    ]);
    const notes = rows.filter((row) => row[0]?.startsWith("Note ") === true);
    expect(notes.map((row) => row[0])).toEqual(["Note 1", "Note 2"]);
    // The file marks no proportion "approx.": its note on linkage says so.
    expect(notes[1]?.[1]).toMatch(/^The proportions of this table depend/);
    expect(notes[1]?.[1]).not.toContain("approx.");
    noFormula(rows);
  });

  test.each([
    ["en", ",", "Note"],
    ["es", ";", "Nota"],
  ] as const)(
    "in %s, S/w+ × S/w+ by phenotype: the note on the amounts of white is the file's own, without the drawing",
    (language, separator, note) => {
      const mother = with_(wildType("XX"), { KIT: ["S", "wwt"] });
      const father = with_(wildType("XY"), { KIT: ["S", "wwt"] });
      const words = crossWords(language);
      const file = crossFile({
        offspring: cross(mother, father, "phenotype"),
        sample: null,
        mother,
        father,
        words,
      });
      const notes = parse(file.text.slice(1), separator).filter((row) =>
        (row[0] ?? "").startsWith(note),
      );
      expect(notes.map((row) => row[1])).toEqual([
        words.file("cross.mark.whiteOverlaps.file"),
      ]);
      expect(notes[0]?.[1]).not.toMatch(/dibujo|drawing/i);
    },
  );

  test("a note with a superscript is written in the caret form", () => {
    const parent = with_(wildType("XX"), {
      Ti: ["TiA", "Tiwt"],
      T: ["TM", "tb"],
    });
    const father = with_(wildType("XY"), {
      Ti: ["TiA", "Tiwt"],
      T: ["TM", "tb"],
    });
    const o = cross(parent, father, "phenotype");
    const file = crossFile({
      offspring: o,
      sample: null,
      mother: parent,
      father,
      words: crossWords("en"),
    });
    const rows = parse(file.text.slice(1), ",");
    const note = rows.find((row) => row[0] === "Note 1");
    expect(note?.[1]).toMatch(/^In these kittens Ti\^A\/Ti\^A hides T/);
  });

  test("a proportion that needs more than six places is written to twelve: 1/65,536 is 0.000015258789", () => {
    const o = cross(dihybridMother, dihybridFather, "phenotype");
    // The smallest class a cross under the cap can give is about 7 in 100
    // million; here a class is given 1/65,536, 4⁻⁸, by hand.
    const tiny = fraction(1, 65_536);
    const rest = fraction(65_535, 65_536);
    const [first, second] = o.classes;
    if (first === undefined || second === undefined) throw new Error("no rows");
    const small: Offspring = {
      ...o,
      classes: [
        { ...first, probability: tiny },
        { ...second, probability: rest },
      ],
    };
    const rows = parse(
      crossFile({
        offspring: small,
        sample: null,
        mother: dihybridMother,
        father: dihybridFather,
        words: crossWords("en"),
      }).text.slice(1),
      ",",
    );
    expect(rows[1]?.slice(2, 5)).toEqual(["1", "65536", "0.000015258789"]);
    expect(rows[2]?.slice(2, 5)).toEqual(["65535", "65536", "0.999984741211"]);
  });
});
