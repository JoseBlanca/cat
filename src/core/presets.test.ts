/**
 * The reader of `presets.json` refuses each fault of
 * `docs/specs/ui/breed-menu.md`, section 3, naming the preset and the
 * locus; the file itself is checked in `src/data/presets.test.ts`.
 */
import { describe, expect, test } from "vitest";
import {
  type PresetsError,
  ratingByMarks,
  readBreedList,
  readPresets,
} from "./presets.ts";

/** The Siamese seal point of the spec's section 3, with some fields replaced. */
function siamese(fields: Record<string, unknown> = {}): unknown {
  return {
    breeds: [
      {
        id: "siamese",
        sources: ["R87", "R88", "R89", "R13", "research 12.2"],
        presets: [
          {
            id: "sealPoint",
            genotype: {
              O: "o/Y",
              A: "a/a",
              B: "B/B",
              C: "cs/cs",
              D: "D/D",
              I: "i/i",
              T: "TM/TM",
              Ti: "Tiwt/Tiwt",
              Sp: "sp/sp",
              KIT: "wwt/wwt",
              L: "L/L",
            },
            assumed: ["B", "D", "T", "Ti"],
            measured: { C: 146, KIT: 146 },
            rating: "partly",
            notes: [],
            ...fields,
          },
        ],
      },
    ],
  };
}

/** The genotype of the fixture with some loci replaced, or removed when `null`. */
function genotypeWith(loci: Record<string, string | null>): unknown {
  const genotype: Record<string, string> = {
    O: "o/Y",
    A: "a/a",
    B: "B/B",
    C: "cs/cs",
    D: "D/D",
    I: "i/i",
    T: "TM/TM",
    Ti: "Tiwt/Tiwt",
    Sp: "sp/sp",
    KIT: "wwt/wwt",
    L: "L/L",
  };
  for (const [locus, value] of Object.entries(loci)) {
    if (value === null) {
      // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- a fixture with one locus missing
      delete genotype[locus];
    } else {
      genotype[locus] = value;
    }
  }
  return genotype;
}

/** The error of a refusal; fails the test when the file is read. */
function refusal(json: unknown): PresetsError {
  const read = readPresets(json);
  if (read.ok) throw new Error("the fixture was read");
  return read.error;
}

describe("readPresets", () => {
  test("reads the Siamese seal point of the spec", () => {
    const read = readPresets(siamese());
    if (!read.ok) throw new Error(JSON.stringify(read.error));
    const [preset] = read.value;
    expect(preset?.id).toBe("siamese.sealPoint");
    expect(preset?.breed).toBe("siamese");
    expect(preset?.variety).toBe("sealPoint");
    expect(preset?.genotype.autosomes.C).toEqual(["cs", "cs"]);
    expect(preset?.genotype.sexChromosomes).toEqual({
      complement: "XY",
      x: [{ O: "o" }],
    });
    expect([...(preset?.assumed ?? [])]).toEqual(["B", "D", "T", "Ti"]);
    expect(preset?.measured).toEqual(
      new Map([
        ["C", 146],
        ["KIT", 146],
      ]),
    );
    expect(preset?.sources).toEqual([
      "R87",
      "R88",
      "R89",
      "R13",
      "research 12.2",
    ]);
  });

  test("reads an XX and an XXY cat from the O field", () => {
    const xx = readPresets(siamese({ genotype: genotypeWith({ O: "O/o" }) }));
    const xxy = readPresets(
      siamese({ genotype: genotypeWith({ O: "O/o/Y" }) }),
    );
    if (!xx.ok || !xxy.ok) throw new Error("refused");
    expect(xx.value[0]?.genotype.sexChromosomes).toEqual({
      complement: "XX",
      x: [{ O: "O" }, { O: "o" }],
    });
    expect(xxy.value[0]?.genotype.sexChromosomes.complement).toBe("XXY");
  });

  test("refuses ch at C, an allele C does not have", () => {
    expect(
      refusal(siamese({ genotype: genotypeWith({ C: "ch/cs" }) })),
    ).toEqual({
      kind: "unknownAllele",
      preset: "siamese.sealPoint",
      locus: "C",
      found: "ch",
    });
  });

  test("refuses the O field O/o/o", () => {
    expect(
      refusal(siamese({ genotype: genotypeWith({ O: "O/o/o" }) })),
    ).toEqual({
      kind: "invalidComplement",
      preset: "siamese.sealPoint",
      found: "O/o/o",
    });
  });

  test("refuses a missing L", () => {
    expect(refusal(siamese({ genotype: genotypeWith({ L: null }) }))).toEqual({
      kind: "missingLocus",
      preset: "siamese.sealPoint",
      locus: "L",
    });
  });

  test("refuses an extra locus", () => {
    expect(
      refusal(siamese({ genotype: genotypeWith({ Wb: "Wb/Wb" }) })),
    ).toEqual({
      kind: "unknownLocus",
      preset: "siamese.sealPoint",
      found: "Wb",
    });
  });

  test("refuses A both assumed and measured", () => {
    expect(
      refusal(
        siamese({
          assumed: ["A", "B", "D", "T", "Ti"],
          measured: { C: 146, KIT: 146, A: 146 },
        }),
      ),
    ).toEqual({
      kind: "assumedAndMeasured",
      preset: "siamese.sealPoint",
      locus: "A",
    });
  });

  test("refuses an established Siamese, which its marks make partly established", () => {
    expect(refusal(siamese({ rating: "established" }))).toEqual({
      kind: "ratingContradicted",
      preset: "siamese.sealPoint",
      found: "established",
      expected: "partly",
    });
  });

  test("refuses a measured I", () => {
    expect(
      refusal(siamese({ measured: { C: 146, KIT: 146, I: 146 } })),
    ).toEqual({
      kind: "notMeasurable",
      preset: "siamese.sealPoint",
      locus: "I",
    });
  });

  test("refuses a measured locus with fewer than 30 cats", () => {
    expect(refusal(siamese({ measured: { C: 146, KIT: 29 } }))).toEqual({
      kind: "tooFewCats",
      preset: "siamese.sealPoint",
      locus: "KIT",
      cats: 29,
    });
  });

  test("refuses a model whose KIT is not assumed", () => {
    expect(refusal(siamese({ rating: "model" }))).toEqual({
      kind: "modelKitNotAssumed",
      preset: "siamese.sealPoint",
    });
  });

  test("refuses a model with no assumed locus besides KIT, which its line would leave with none", () => {
    expect(
      refusal(
        siamese({
          rating: "model",
          assumed: ["KIT"],
          measured: { C: 146 },
        }),
      ),
    ).toEqual({ kind: "modelOnlyKitAssumed", preset: "siamese.sealPoint" });
  });

  test("refuses an entry with no assumed locus", () => {
    expect(
      refusal(
        siamese({
          assumed: [],
          measured: { C: 146, KIT: 146 },
        }),
      ),
    ).toEqual({ kind: "nothingAssumed", preset: "siamese.sealPoint" });
  });

  test("refuses two presets with one id", () => {
    const json = siamese();
    const twice = {
      breeds: [
        {
          id: "siamese",
          sources: ["R87"],
          presets: [
            ...(json as { breeds: [{ presets: unknown[] }] }).breeds[0].presets,
            ...(json as { breeds: [{ presets: unknown[] }] }).breeds[0].presets,
          ],
        },
      ],
    };
    expect(refusal(twice)).toEqual({
      kind: "duplicateId",
      preset: "siamese.sealPoint",
    });
  });

  test("refuses an unknown field, naming its path", () => {
    expect(refusal(siamese({ colour: "seal" }))).toEqual({
      kind: "unknownField",
      path: "breeds.0.presets.0.colour",
    });
  });
});

describe("the rule of the ratings", () => {
  test("every locus neither assumed nor O, I or Sp measured is established; some, partly; none, the standard", () => {
    const assumed = new Set(["B", "D", "T", "Ti"] as const);
    expect(
      ratingByMarks(
        assumed,
        new Map([
          ["A", 30],
          ["C", 30],
          ["KIT", 30],
          ["L", 30],
        ]),
      ),
    ).toBe("established");
    expect(ratingByMarks(assumed, new Map([["C", 30]]))).toBe("partly");
    expect(ratingByMarks(assumed, new Map())).toBe("standard");
  });
});

describe("readBreedList", () => {
  test("reads the breeds and their varieties, and refuses a breed twice or with no variety", () => {
    const one = { id: "bombay", varieties: ["black"] };
    expect(readBreedList({ breeds: [one] })).toEqual({
      ok: true,
      value: [one],
    });
    expect(readBreedList({ breeds: [one, one] })).toEqual({
      ok: false,
      error: { kind: "duplicateId", preset: "bombay" },
    });
    expect(
      readBreedList({ breeds: [{ id: "bombay", varieties: [] }] }),
    ).toMatchObject({ ok: false, error: { kind: "invalidField" } });
  });
});
