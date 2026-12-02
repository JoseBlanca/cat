import { describe, expect, test } from "vitest";
import { offspring, phased } from "../../core/cross.ts";
import { fraction } from "../../core/fraction.ts";
import { type Genotype, wildType } from "../../core/genotype.ts";
import {
  classWords,
  crossWords,
  decimal,
  proportionWords,
  pValueWords,
  summaryWords,
} from "./crossWords.tsx";

const en = crossWords("en");
const es = crossWords("es");

function with_(g: Genotype, changes: Partial<Genotype["autosomes"]>): Genotype {
  return { ...g, autosomes: { ...g.autosomes, ...changes } };
}

describe("the words of a proportion", () => {
  test("an exact one is its fraction and its percentage, as each language writes it", () => {
    expect(proportionWords(fraction(3, 16), false, en).text).toBe(
      "3/16 (18.75%)",
    );
    expect(proportionWords(fraction(3, 16), false, es).text).toBe(
      "3/16 (18,75\u00a0%)",
    );
    expect(proportionWords(fraction(1, 3), false, en).text).toBe(
      "1/3 (33.33%)",
    );
  });

  test("a linked one is a whole percentage, rounded half away from zero, marked approx.", () => {
    expect(proportionWords(fraction(73, 200), true, en).text).toBe(
      "≈ 37% (approx.)",
    );
    expect(proportionWords(fraction(29, 200), true, es).text).toBe(
      "≈ 15\u00a0% (aprox.)",
    );
  });
});

describe("the words of a class", () => {
  test("labels in the notation of the alleles, the dash, the either and the Y", () => {
    const mother = phased(
      with_(wildType("XX"), { KIT: ["S", "wwt"], C: ["cb", "c"] }),
    );
    const father = phased({
      ...with_(wildType("XY"), { KIT: ["wwt", "wg"], C: ["cb", "cs"] }),
      sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
    });
    const result = offspring(
      { mother, father },
      new Set(["O", "C", "KIT"] as const),
      "dominance",
    );
    if (!result.ok) throw new Error("too many");
    const names = result.value.classes.map(
      (c) => classWords(c.labels, en).text,
    );
    expect(names).toContain("O/o cb/cb or cb/c S/w+ or S/wg");
    expect(names).toContain("o/Y cs/c w+/–");
  });

  test("no label is All kittens", () => {
    expect(classWords([], es).text).toBe("Todas las crías");
  });
});

describe("the line of a locus out of focus", () => {
  test("its parts, or every kitten the same", () => {
    const mother = phased(with_(wildType("XX"), { KIT: ["S", "wwt"] }));
    const father = phased(wildType("XY"));
    const result = offspring({ mother, father }, new Set(), "dominance");
    if (!result.ok) throw new Error("too many");
    const line = (item: string): string | undefined => {
      const summary = result.value.summaries.find((s) => s.item === item);
      return summary === undefined ? undefined : summaryWords(summary, en).text;
    };
    expect(line("KIT")).toBe("KIT (white): 1/2 S/w+, 1/2 w+/w+");
    expect(line("C")).toBe("C (colour): every kitten C/C");
    expect(line("sex")).toBe("Sex: 1/2 female, 1/2 male");
  });
});

describe("the numbers of the test", () => {
  test("p to three decimals, or below 0.001", () => {
    expect(pValueWords(0.7212, en).text).toBe("0.721");
    expect(pValueWords(0.00026, es).text).toBe("< 0,001");
    expect(decimal(56.25, 1, "es")).toBe("56,3");
  });
});
