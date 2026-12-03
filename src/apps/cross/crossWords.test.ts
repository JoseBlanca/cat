import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  type Offspring,
  offspring,
  phased,
  type View,
} from "../../core/cross.ts";
import { fraction } from "../../core/fraction.ts";
import { type Genotype, wildType } from "../../core/genotype.ts";
import { AUTOSOMAL_LOCI } from "../../core/loci.ts";
import type { PhenotypeClass } from "../../core/phenotypeClass.ts";
import { genotypeArbitrary } from "../../core/testSupport.ts";
import {
  classWords,
  crossWords,
  decimal,
  fixedWords,
  formatter,
  sayCount,
  proportionWords,
  tableNotes,
  tableProportions,
} from "./crossWords.tsx";
import crossTexts from "../../data/i18n/cross.json";
import phenotypeClassWords from "../../data/i18n/phenotypeClass.json";
import { phenotypeWords } from "../../ui/phenotypeWords.tsx";

const en = crossWords("en");
const es = crossWords("es");

function with_(g: Genotype, changes: Partial<Genotype["autosomes"]>): Genotype {
  return { ...g, autosomes: { ...g.autosomes, ...changes } };
}

function orange(g: Genotype, x: readonly ("O" | "o")[]): Genotype {
  return {
    ...g,
    sexChromosomes:
      x.length === 2
        ? { complement: "XX", x: [{ O: x[0] ?? "o" }, { O: x[1] ?? "o" }] }
        : { complement: "XY", x: [{ O: x[0] ?? "o" }] },
  };
}

function cross(m: Genotype, f: Genotype, view: View): Offspring {
  const result = offspring({ mother: phased(m), father: phased(f) }, view);
  if (!result.ok) throw new Error("too many");
  return result.value;
}

/** The words of each class in a language. */
function names(o: Offspring, words = en): string[] {
  return o.classes.map((c) => classWords(c, o, words).text);
}

describe("the files the cross's words are merged from", () => {
  test("cross.json and phenotypeClass.json share no key, so the merge overwrites none", () => {
    const shared = Object.keys(crossTexts).filter((key) =>
      Object.hasOwn(phenotypeClassWords, key),
    );
    expect(shared).toEqual([]);
  });
});

describe("the words of a proportion", () => {
  test("an exact one is its fraction and its percentage, as each language writes it", () => {
    expect(proportionWords(fraction(3, 16), false, en).text).toBe(
      "3/16 (18.75%)",
    );
    expect(proportionWords(fraction(3, 16), false, es).text).toBe(
      "3/16 (18,75 %)",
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
      "≈ 15 % (aprox.)",
    );
  });
});

describe("the proportions of a table, over one common denominator (screen spec, section 1)", () => {
  test("W/w⁺ B/b × W/w⁺ B/b, a/a, is 12/16, 3/16, 1/16, not 3/4", () => {
    const parent = with_(wildType("XX"), {
      A: ["a", "a"],
      B: ["B", "b"],
      KIT: ["W", "wwt"],
    });
    const o = cross(parent, orange(parent, ["o"]), "phenotype");
    const written = tableProportions(o);
    expect(
      o.classes.map(
        (c, i) => proportionWords(c.probability, false, en, written[i]).text,
      ),
    ).toEqual(["12/16 (75%)", "3/16 (18.75%)", "1/16 (6.25%)"]);
  });
});

describe("the words of a class by phenotype (screen spec, section 4)", () => {
  const solid = { A: ["a", "a"] } as const;

  test("the first open: black, blue, chocolate, lilac, in both languages", () => {
    const parent = with_(wildType("XX"), {
      ...solid,
      B: ["B", "b"],
      D: ["D", "d"],
    });
    const o = cross(parent, orange(parent, ["o"]), "phenotype");
    expect(names(o)).toEqual(["black", "blue", "chocolate", "lilac"]);
    expect(names(o, es)).toEqual(["negro", "azul", "chocolate", "lila"]);
  });

  test("a tortoiseshell a/a and its brothers, with the sex first", () => {
    const m = orange(with_(wildType("XX"), solid), ["O", "o"]);
    const f = with_(wildType("XY"), solid);
    const o = cross(m, f, "phenotype");
    expect(names(o)).toEqual([
      "female: tortoiseshell, black and red, mackerel tabby in the red patches only",
      "female: black",
      "male: red mackerel tabby",
      "male: black",
    ]);
    expect(names(o, es)[0]).toBe(
      "hembra: carey negra y roja, atigrada rayada solo en las manchas de color rojo",
    );
  });

  test("the parts after the colour and the pattern, each after a comma", () => {
    const m = with_(wildType("XX"), {
      I: ["I", "I"],
      C: ["cs", "cs"],
      KIT: ["S", "wwt"],
      L: ["l", "l"],
    });
    const f = with_(wildType("XY"), {
      I: ["I", "I"],
      C: ["cs", "cs"],
      L: ["l", "l"],
    });
    const o = cross(m, f, "phenotype");
    expect(names(o)).toEqual([
      "seal mackerel tabby, silver, colourpoint, with some white, long hair",
      "seal mackerel tabby, silver, colourpoint, long hair",
    ]);
    expect(names(o, es)[0]).toBe(
      "seal atigrado rayado, plateado, colorpoint, con algo de blanco, de pelo largo",
    );
  });

  test("a red silver or smoke, a white and an albino", () => {
    const red = cross(
      orange(with_(wildType("XX"), { I: ["I", "i"] }), ["O", "O"]),
      orange(wildType("XY"), ["O"]),
      "phenotype",
    );
    expect(names(red)).toEqual([
      "red mackerel tabby, silver or smoke",
      "red mackerel tabby",
    ]);
    const white = cross(
      with_(wildType("XX"), { KIT: ["W", "wwt"], C: ["C", "c"] }),
      with_(wildType("XY"), { C: ["c", "c"] }),
      "phenotype",
    );
    expect(names(white, es)).toEqual([
      "blanco",
      "negro atigrado rayado",
      "albino",
    ]);
  });

  test("no locus in the table is All kittens", () => {
    const o = cross(wildType("XX"), wildType("XY"), "phenotype");
    expect(names(o, es)).toEqual(["Todas las crías"]);
  });
});

describe("the words of a class by genotype", () => {
  test("its genotypes in the notation, the Y of a son written", () => {
    const m = orange(
      with_(wildType("XX"), { KIT: ["S", "wwt"], C: ["cb", "c"] }),
      ["O", "o"],
    );
    const f = with_(wildType("XY"), { KIT: ["wwt", "wg"], C: ["cb", "cs"] });
    const o = cross(m, f, "genotype");
    expect(names(o)).toContain("O/o cb/cb S/w+");
    expect(names(o)).toContain("o/Y cs/c w+/wg");
  });
});

describe("the notes of a table", () => {
  test("each once, in the order they first appear", () => {
    const parent = with_(wildType("XX"), {
      Sp: ["Sp", "sp"],
      KIT: ["S", "wwt"],
    });
    const o = cross(
      parent,
      with_(wildType("XY"), { Sp: ["Sp", "sp"], KIT: ["S", "wwt"] }),
      "phenotype",
    );
    expect(tableNotes(o).map((note) => note.key)).toEqual([
      "pheno.mark.dominanceAssumed",
      "pheno.mark.whiteOverlaps",
    ]);
  });

  test("a hiding by Ti marks T, stated or assumed", () => {
    const parent = with_(wildType("XX"), {
      Ti: ["TiA", "Tiwt"],
      T: ["TM", "tb"],
    });
    const o = cross(
      parent,
      with_(wildType("XY"), { Ti: ["TiA", "Tiwt"], T: ["TM", "tb"] }),
      "phenotype",
    );
    expect(tableNotes(o).map((note) => note.key)).toEqual([
      "cross.hidden.T.stated",
      "cross.hidden.T.assumed",
    ]);
  });
});

describe("the names of a dense black under TYR (research, table 2.2)", () => {
  test("seal under point, sable under sepia, natural under mink; blue keeps its name", () => {
    const at = (c: Genotype["autosomes"]["C"], d: boolean) => {
      const parent = with_(wildType("XX"), {
        A: ["a", "a"],
        B: ["B", "b"],
        C: c,
        D: d ? ["d", "d"] : ["D", "D"],
      });
      return names(cross(parent, orange(parent, ["o"]), "phenotype"))[0];
    };
    expect(at(["cs", "cs"], false)).toBe("seal, colourpoint");
    expect(at(["cs", "c"], false)).toBe("seal, colourpoint");
    expect(at(["cb", "cb"], false)).toBe("sable, sepia");
    const mink = cross(
      with_(wildType("XX"), { A: ["a", "a"], B: ["B", "b"], C: ["cb", "cb"] }),
      with_(wildType("XY"), { A: ["a", "a"], B: ["B", "b"], C: ["cs", "cs"] }),
      "phenotype",
    );
    expect(names(mink)[0]).toBe("natural, mink");
    expect(at(["cs", "cs"], true)).toBe("blue, colourpoint");
  });

  test("two copies of S are with a lot of white", () => {
    const parent = with_(wildType("XX"), {
      A: ["a", "a"],
      B: ["B", "b"],
      KIT: ["S", "S"],
    });
    expect(names(cross(parent, orange(parent, ["o"]), "phenotype"))[0]).toBe(
      "black, with a lot of white",
    );
  });
});

describe("the feminine forms of a row of daughters, in Spanish", () => {
  test("every class written for a daughter has no masculine adjective, and the English is the male's", () => {
    const colouredParts = {
      orange: ["none", "full", "tortie"],
      eumelanin: ["black", "chocolate", "cinnamon"],
      dilute: [false, true],
      pattern: [
        null,
        "mackerel",
        "blotched",
        "spotted",
        "ticked",
        "tickedResidual",
      ],
      silver: ["none", "silver", "smoke", "silverOrSmoke"],
      tyr: ["full", "sepia", "mink", "point"],
      white: ["none", "gloves", "spottingLow", "spottingHigh"],
      longHair: [false, true],
    } as const;
    const classes: PhenotypeClass[] = [
      { kind: "white", longHair: true },
      { kind: "albino", longHair: false },
    ];
    for (const orangeKind of colouredParts.orange)
      for (const eumelanin of colouredParts.eumelanin)
        for (const dilute of colouredParts.dilute)
          for (const pattern of colouredParts.pattern)
            for (const silver of colouredParts.silver)
              for (const tyr of colouredParts.tyr)
                for (const white of colouredParts.white)
                  for (const longHair of colouredParts.longHair)
                    classes.push({
                      kind: "coloured",
                      orange: orangeKind,
                      eumelanin: orangeKind === "full" ? null : eumelanin,
                      dilute,
                      agouti: orangeKind === "full" ? null : pattern !== null,
                      pattern,
                      patternIn:
                        pattern === null
                          ? null
                          : orangeKind === "tortie"
                            ? "orangePatches"
                            : "coat",
                      silver,
                      tyr,
                      white,
                      longHair,
                    });
    const masculine = /\b(negro|rojo|blanco|albino|atigrado|plateado)\b/;
    for (const c of classes) {
      const female = phenotypeWords(c, es, true).text;
      // "de color rojo" names the colour, and "blanco" in the white spotting
      // is a noun.
      const adjectives = female
        .replace(/de color \S+/g, "")
        .replace(/con (algo de|mucho) blanco/g, "");
      expect(adjectives, female).not.toMatch(masculine);
      expect(phenotypeWords(c, en, true).text).toBe(
        phenotypeWords(c, en, false).text,
      );
    }
    expect(classes.length).toBeGreaterThan(10_000);
  });
});

describe("the sentence of the fixed loci", () => {
  test("why, the autosomal loci in the editor's order, and O's daughters and sons", () => {
    const parent = with_(wildType("XX"), { B: ["B", "b"], D: ["D", "d"] });
    const o = cross(parent, orange(parent, ["o"]), "genotype");
    expect(fixedWords(o, en)?.text).toBe(
      "At these loci both parents are homozygous, so every kitten has the same genotype there, and these loci are left out of the table. Every kitten: C/C, i/i, A/A, TM/TM, Ti+/Ti+, sp/sp, w+/w+, L/L. At O, the mother is homozygous and the father's X carries the same allele: o/o in the daughters and o/Y in the sons.",
    );
  });

  test("O alone fixed is its own sentence, without the homozygous parents", () => {
    const m = with_(wildType("XX"), {
      A: ["A", "a"],
      B: ["B", "b"],
      C: ["C", "c"],
      D: ["D", "d"],
      I: ["I", "i"],
      T: ["TM", "tb"],
      Ti: ["TiA", "Tiwt"],
      Sp: ["Sp", "sp"],
      KIT: ["S", "wwt"],
      L: ["L", "l"],
    });
    const result = offspring(
      { mother: phased(m), father: phased(wildType("XY")) },
      "phenotype",
    );
    if (!result.ok) throw new Error("too many");
    expect(fixedWords(result.value, en)?.text).toBe(
      "At O, the mother is homozygous and the father's X carries the same allele: o/o in the daughters and o/Y in the sons.",
    );
  });

  test("none when every locus is in the table", () => {
    const m = orange(
      with_(wildType("XX"), {
        A: ["A", "a"],
        B: ["B", "b"],
        C: ["C", "c"],
        D: ["D", "d"],
        I: ["I", "i"],
        T: ["TM", "tb"],
        Ti: ["TiA", "Tiwt"],
        Sp: ["Sp", "sp"],
        KIT: ["S", "wwt"],
        L: ["L", "l"],
      }),
      ["O", "o"],
    );
    const result = offspring(
      { mother: phased(m), father: phased(wildType("XY")) },
      "phenotype",
    );
    if (!result.ok) throw new Error("too many");
    expect(result.value.fixed).toEqual([]);
    expect(fixedWords(result.value, en)).toBeNull();
  });
});

describe("the numbers", () => {
  test("a decimal as each language writes it", () => {
    expect(decimal(56.25, 1, "es")).toBe("56,3");
    expect(decimal(56.25, 1, "en")).toBe("56.3");
  });
});

/** A genotype from `g` at the loci of `kept`, wild type elsewhere, with the complement given. */
function partly(
  g: Genotype,
  kept: readonly string[],
  complement: "XX" | "XY",
): Genotype {
  const wild = wildType(complement);
  const autosomes = { ...wild.autosomes };
  for (const locus of AUTOSOMAL_LOCI) {
    if (kept.includes(locus)) {
      Object.assign(autosomes, { [locus]: g.autosomes[locus] });
    }
  }
  const [first, second] = g.sexChromosomes.x;
  return {
    autosomes,
    sexChromosomes:
      complement === "XX"
        ? { complement, x: [first, second ?? first] }
        : { complement, x: [first] },
  };
}

describe("the notes of a hiding, over random crosses", () => {
  test("every mark of a hiding the core gives has its note, or is said by another on purpose", () => {
    const loci = fc.subarray([...AUTOSOMAL_LOCI], { maxLength: 5 });
    fc.assert(
      fc.property(
        genotypeArbitrary,
        genotypeArbitrary,
        loci,
        loci,
        (m, f, mLoci, fLoci) => {
          const result = offspring(
            {
              mother: phased(partly(m, mLoci, "XX")),
              father: phased(partly(f, fLoci, "XY")),
            },
            "phenotype",
          );
          if (!result.ok) return;
          expect(() => tableNotes(result.value)).not.toThrow();
        },
      ),
      { numRuns: 400 },
    );
  });
});

describe("the formatters of numbers", () => {
  test("two calls with different options give different formatters", () => {
    const one = formatter("en", { maximumFractionDigits: 1 });
    const three = formatter("en", { maximumFractionDigits: 3 });
    expect(one.format(0.1234)).toBe("0.1");
    expect(three.format(0.1234)).toBe("0.123");
    expect(formatter("en", { maximumFractionDigits: 1 })).toBe(one);
  });
});

describe("the messages with a plural", () => {
  test("one kitten and ten thousand, in both languages", () => {
    expect(sayCount(en, "cross.announce.sample", 1, { n: "1" }).text).toBe(
      "New sample of 1 kitten.",
    );
    expect(sayCount(es, "cross.announce.sample", 1, { n: "1" }).text).toBe(
      "Nueva muestra de 1 cría.",
    );
    expect(
      sayCount(en, "cross.sample.size.kept", 10_000, { size: "10,000" }).text,
    ).toBe("With no number, the sample stays at 10,000 kittens.");
    expect(sayCount(es, "cross.sample.size.kept", 1, { size: "1" }).text).toBe(
      "Sin un número, la muestra sigue siendo de 1 cría.",
    );
  });
});
