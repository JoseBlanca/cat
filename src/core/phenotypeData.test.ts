import { describe, expect, test } from "vitest";
import phenotypeJson from "../data/phenotype.json";
import { readPhenotypeData } from "./phenotypeData.ts";

type Section = "whiteGrade" | "eyesUnderW" | "warmth";

/** phenotype.json with some fields of one section replaced. */
function withSection(
  section: Section,
  fields: Record<string, unknown>,
): unknown {
  return {
    ...phenotypeJson,
    [section]: { ...phenotypeJson[section], ...fields },
  };
}

/** phenotype.json with the weights of the eyes under W replaced. */
function withPartners(byPartner: Record<string, unknown>): unknown {
  return withSection("eyesUnderW", { byPartner });
}

describe("phenotype.json", () => {
  test("is read, with the tables of the spec", () => {
    const read = readPhenotypeData(phenotypeJson);
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    expect(read.value).toEqual({
      version: 3,
      whiteGrade: {
        certainty: "illustrative",
        sources: ["R17", "R18", "research 4.5", "research 11.2"],
        spottingLow: [8, 18, 24, 20, 14, 8, 4, 2, 1, 1],
        spottingHigh: [2, 2, 2, 3, 8, 17, 20, 20, 17, 9],
        share: [8, 18, 28, 37, 46, 54, 61, 67, 74, 80],
        nameClass: [
          "low",
          "low",
          "bicolour",
          "bicolour",
          "bicolour",
          "high",
          "high",
          "high",
          "high",
          "high",
        ],
      },
      eyesUnderW: {
        certainty: "illustrative",
        sources: ["R17", "research 2.1", "research 4.1"],
        byPartner: {
          W: [70, 18, 12],
          S: [18, 12, 70],
          wwt: [18, 12, 70],
          wg: [18, 12, 70],
        },
      },
      warmth: {
        certainty: "illustrative",
        sources: ["research 7"],
        weights: [20, 20, 20, 20, 20],
      },
    });
  });

  test("each row of weights sums to 100, so a weight reads as a percentage", () => {
    const sum = (row: readonly number[]): number =>
      row.reduce((total, weight) => total + weight, 0);
    expect(sum(phenotypeJson.whiteGrade.spottingLow)).toBe(100);
    expect(sum(phenotypeJson.whiteGrade.spottingHigh)).toBe(100);
    for (const row of Object.values(phenotypeJson.eyesUnderW.byPartner)) {
      expect(sum(row)).toBe(100);
    }
    expect(sum(phenotypeJson.warmth.weights)).toBe(100);
  });
});

describe("readPhenotypeData refuses", () => {
  test.each<[string, unknown, object]>([
    [
      "a version that is not a positive integer",
      { ...phenotypeJson, version: 0 },
      { kind: "invalidField", path: "version", found: "0" },
    ],
    [
      "a version that is a fraction",
      { ...phenotypeJson, version: 1.5 },
      { kind: "invalidField", path: "version" },
    ],
    [
      "a row of grades that is not ten long",
      withSection("whiteGrade", { spottingLow: [8, 18, 24, 20, 14, 10, 6] }),
      { kind: "invalidField", path: "whiteGrade.spottingLow" },
    ],
    [
      "a row of grades with a negative weight",
      withSection("whiteGrade", {
        spottingHigh: [0, 0, 3, 5, 9, 17, 20, 20, 17, -9],
      }),
      { kind: "invalidField", path: "whiteGrade.spottingHigh" },
    ],
    [
      "a row of grades with a weight that is not an integer",
      withSection("whiteGrade", {
        spottingHigh: [0, 0, 3, 5, 9, 17, 20, 20, 17, 8.5],
      }),
      { kind: "invalidField", path: "whiteGrade.spottingHigh" },
    ],
    [
      "a row of grades with no positive weight",
      withSection("whiteGrade", {
        spottingLow: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      }),
      { kind: "noPositiveWeight", path: "whiteGrade.spottingLow" },
    ],
    [
      "a row of eye weights with no positive weight",
      withPartners({ ...phenotypeJson.eyesUnderW.byPartner, S: [0, 0, 0] }),
      { kind: "noPositiveWeight", path: "eyesUnderW.byPartner.S" },
    ],
    [
      "a row of warmth weights that is not five",
      withSection("warmth", { weights: [25, 25, 25, 25] }),
      { kind: "invalidField", path: "warmth.weights" },
    ],
    [
      "a row of warmth weights with no positive weight",
      withSection("warmth", { weights: [0, 0, 0, 0, 0] }),
      { kind: "noPositiveWeight", path: "warmth.weights" },
    ],
    [
      "a warmth whose certainty is not illustrative",
      withSection("warmth", { certainty: "measured" }),
      { kind: "invalidField", path: "warmth.certainty" },
    ],
    [
      "shares that do not rise from grade to grade",
      withSection("whiteGrade", {
        share: [8, 18, 28, 37, 46, 54, 61, 61, 74, 80],
      }),
      { kind: "sharesNotRising", path: "whiteGrade.share" },
    ],
    [
      "a share above 80",
      withSection("whiteGrade", {
        share: [8, 18, 28, 37, 46, 54, 61, 67, 74, 90],
      }),
      { kind: "invalidField", path: "whiteGrade.share" },
    ],
    [
      "a share below 0",
      withSection("whiteGrade", {
        share: [-1, 18, 28, 37, 46, 54, 61, 67, 74, 80],
      }),
      { kind: "invalidField", path: "whiteGrade.share" },
    ],
    [
      "a class other than the three",
      withSection("whiteGrade", {
        nameClass: [
          "low",
          "low",
          "bicolour",
          "bicolour",
          "bicolour",
          "van",
          "high",
          "high",
          "high",
          "high",
        ],
      }),
      { kind: "invalidField", path: "whiteGrade.nameClass.5", found: '"van"' },
    ],
    [
      "a byPartner without one of the four KIT alleles",
      withPartners({
        W: [70, 18, 12],
        S: [18, 12, 70],
        wwt: [18, 12, 70],
      }),
      { kind: "missingField", path: "eyesUnderW.byPartner.wg" },
    ],
    [
      "a byPartner with an allele that is not of KIT",
      withPartners({
        ...phenotypeJson.eyesUnderW.byPartner,
        wsal: [18, 12, 70],
      }),
      { kind: "unknownField", path: "eyesUnderW.byPartner.wsal" },
    ],
    [
      "a certainty other than illustrative",
      withSection("eyesUnderW", { certainty: "confirmed" }),
      { kind: "invalidField", path: "eyesUnderW.certainty" },
    ],
    [
      "an empty list of sources",
      withSection("eyesUnderW", { sources: [] }),
      { kind: "invalidField", path: "eyesUnderW.sources", found: "[]" },
    ],
    [
      "a source that is not a text",
      withSection("whiteGrade", { sources: ["R18", 18] }),
      { kind: "invalidField", path: "whiteGrade.sources.1", found: "18" },
    ],
    [
      "outcomes other than both blue, odd and neither blue, in order",
      withSection("eyesUnderW", {
        outcomes: ["odd", "bothBlue", "neitherBlue"],
      }),
      { kind: "invalidField", path: "eyesUnderW.outcomes" },
    ],
    [
      "a field it does not know",
      { ...phenotypeJson, extra: 1 },
      { kind: "unknownField", path: "extra" },
    ],
    [
      "a section missing",
      { version: 1, whiteGrade: phenotypeJson.whiteGrade },
      { kind: "missingField", path: "eyesUnderW" },
    ],
    ["a value that is not an object", [], { kind: "notAnObject", path: "" }],
  ])("%s", (_, json, error) => {
    expect(readPhenotypeData(json)).toMatchObject({ ok: false, error });
  });
});
