/**
 * The description of a phenotype class in words, shared by the cross and
 * the genotype finder (`docs/specs/apps/infer/screen.md`, section 4,
 * "The description of a cat, moved to a shared file"), with words made
 * from `phenotypeClass.json` alone.
 */
import { describe, expect, test } from "vitest";
import type { PhenotypeClass } from "../core/phenotypeClass.ts";
import type { Language } from "./language.ts";
import {
  PHENO_ENTRIES,
  type PhenoWords,
  phenotypeWords,
} from "./phenotypeWords.tsx";
import { formatMessage } from "./text/formatMessage.tsx";

/** The words of `phenotypeClass.json` in `language`. */
function words(language: Language): PhenoWords {
  return {
    say: (key, values) => formatMessage(PHENO_ENTRIES[key], language, values),
  };
}

const en = words("en");
const es = words("es");

describe("the feminine forms of a female, in Spanish (infer screen spec, section 4)", () => {
  test("every class written for a female has no masculine adjective, and the English is the male's", () => {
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
      // "de color naranja" names the colour, and "blanco" in the white spotting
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
