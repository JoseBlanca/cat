import fc from "fast-check";
import { describe, expect, test } from "vitest";
import {
  type Autosomes,
  canonical,
  type Genotype,
  type SexChromosomes,
  wildType,
} from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  AUTOSOMAL_LOCI,
  type AutosomalLocus,
  LOCI,
  type LocusId,
} from "./loci.ts";
import {
  allelesInView,
  areas,
  type CoatColour,
  type ColouredCoat,
  type Eyes,
  type ReactionNorm,
  reactionNorm,
  stepOf,
  type WhiteCoat,
} from "./reactionNorm.ts";
import phenotypeJson from "../data/phenotype.json";
import { readPhenotypeData } from "./phenotypeData.ts";
import { genotypeArbitrary } from "./testSupport.ts";

const WILD_AUTOSOMES: Autosomes = {
  A: ["A", "A"],
  B: ["B", "B"],
  C: ["C", "C"],
  D: ["D", "D"],
  I: ["i", "i"],
  T: ["TM", "TM"],
  Ti: ["Tiwt", "Tiwt"],
  Sp: ["sp", "sp"],
  KIT: ["wwt", "wwt"],
  L: ["L", "L"],
};

const MALE_O: SexChromosomes = { complement: "XY", x: [{ O: "o" }] };
const MALE_ORANGE: SexChromosomes = { complement: "XY", x: [{ O: "O" }] };
const FEMALE_TORTIE: SexChromosomes = {
  complement: "XX",
  x: [{ O: "O" }, { O: "o" }],
};

/** A genotype wild type but at the pairs given, an XY o male unless said. */
function cat(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes = MALE_O,
): Genotype {
  return { autosomes: { ...WILD_AUTOSOMES, ...changes }, sexChromosomes };
}

/** The coat of a reaction norm, which the test expects to be coloured. */
function colouredCoat(norm: ReactionNorm): ColouredCoat {
  if (norm.coat.kind !== "coloured") {
    throw new Error("expected a coloured coat, found a white one");
  }
  return norm.coat;
}

/** The coat of a reaction norm, which the test expects to be white. */
function whiteCoat(norm: ReactionNorm): WhiteCoat {
  if (norm.coat.kind !== "white") {
    throw new Error("expected a white coat, found a coloured one");
  }
  return norm.coat;
}

/** The kinds of the eleven steps, in the order of the spec's section 3. */
const STEP_KINDS = [
  "kit",
  "albino",
  "orange",
  "pigments",
  "pattern",
  "patternVisibility",
  "silver",
  "colourpoint",
  "whiteSpotting",
  "hairLength",
  "eyes",
];

/** The loci of each step, in order (spec, section 3). */
const STEP_LOCI = [
  ["KIT"],
  ["C"],
  ["O"],
  ["B", "D"],
  ["Ti", "T", "Sp"],
  ["A"],
  ["I", "A"],
  ["C"],
  ["KIT"],
  ["L"],
  ["C", "KIT"],
];

describe("the first test", () => {
  test("the wild-type male is a short-haired brown mackerel tabby with free eyes and eleven plain steps", () => {
    expect(reactionNorm(wildType("XY"))).toEqual({
      complement: "XY",
      coat: {
        kind: "coloured",
        orange: { kind: "none" },
        eumelanin: "black",
        dilute: false,
        agouti: true,
        pattern: "mackerel",
        silver: "none",
        tyr: "full",
        whiteSpotting: "none",
        longHair: false,
      },
      eyes: { kind: "free" },
      steps: [
        {
          kind: "kit",
          loci: ["KIT"],
          alleles: { KIT: ["wwt", "wwt"] },
          hidden: false,
          stops: false,
        },
        {
          kind: "albino",
          loci: ["C"],
          alleles: { C: ["C", "C"] },
          hidden: false,
          stops: false,
        },
        {
          kind: "orange",
          loci: ["O"],
          alleles: { O: ["o"] },
          hidden: false,
          complement: "XY",
          orange: "none",
        },
        {
          kind: "pigments",
          loci: ["B", "D"],
          alleles: { B: ["B", "B"], D: ["D", "D"] },
          hidden: false,
          eumelanin: "black",
          dilute: false,
        },
        {
          kind: "pattern",
          loci: ["Ti", "T", "Sp"],
          alleles: {
            Ti: ["Tiwt", "Tiwt"],
            T: ["TM", "TM"],
            Sp: ["sp", "sp"],
          },
          hidden: false,
          pattern: "mackerel",
          ti: "none",
          t: "mackerel",
          sp: "none",
        },
        {
          kind: "patternVisibility",
          loci: ["A"],
          alleles: { A: ["A", "A"] },
          hidden: false,
          agouti: true,
          hasOrangeArea: false,
        },
        {
          kind: "silver",
          loci: ["I", "A"],
          alleles: { I: ["i", "i"], A: ["A", "A"] },
          hidden: false,
          silver: "none",
        },
        {
          kind: "colourpoint",
          loci: ["C"],
          alleles: { C: ["C", "C"] },
          hidden: false,
          tyr: "full",
        },
        {
          kind: "whiteSpotting",
          loci: ["KIT"],
          alleles: { KIT: ["wwt", "wwt"] },
          hidden: false,
          whiteSpotting: "none",
        },
        {
          kind: "hairLength",
          loci: ["L"],
          alleles: { L: ["L", "L"] },
          hidden: false,
          longHair: false,
        },
        {
          kind: "eyes",
          loci: ["C", "KIT"],
          alleles: { C: ["C", "C"], KIT: ["wwt", "wwt"] },
          hidden: false,
          eyes: { kind: "free" },
        },
      ],
    });
  });
});

/**
 * One row of the class table of the spec's section 1: the genotypes of
 * the row, every other locus wild type, and the fields of the coat the
 * class sets.
 */
interface ClassRow {
  readonly row: string;
  readonly genotypes: readonly Partial<Autosomes>[];
  readonly coat: Partial<ColouredCoat> | Partial<WhiteCoat>;
}

const CLASS_ROWS: readonly ClassRow[] = [
  {
    row: "A A/- agouti",
    genotypes: [{ A: ["A", "A"] }, { A: ["A", "a"] }],
    coat: { agouti: true },
  },
  {
    row: "A a/a nonAgouti",
    genotypes: [{ A: ["a", "a"] }],
    coat: { agouti: false },
  },
  {
    row: "B B/- black",
    genotypes: [{ B: ["B", "B"] }, { B: ["B", "b"] }, { B: ["B", "bl"] }],
    coat: { eumelanin: "black" },
  },
  {
    row: "B b/b, b/bl chocolate",
    genotypes: [{ B: ["b", "b"] }, { B: ["b", "bl"] }],
    coat: { eumelanin: "chocolate" },
  },
  {
    row: "B bl/bl cinnamon",
    genotypes: [{ B: ["bl", "bl"] }],
    coat: { eumelanin: "cinnamon" },
  },
  {
    row: "C C/- full",
    genotypes: [
      { C: ["C", "C"] },
      { C: ["C", "cb"] },
      { C: ["C", "cs"] },
      { C: ["C", "c"] },
    ],
    coat: { kind: "coloured", tyr: "full" },
  },
  {
    row: "C cb/cb, cb/c sepia",
    genotypes: [{ C: ["cb", "cb"] }, { C: ["cb", "c"] }],
    coat: { kind: "coloured", tyr: "sepia" },
  },
  {
    row: "C cb/cs mink",
    genotypes: [{ C: ["cb", "cs"] }],
    coat: { kind: "coloured", tyr: "mink" },
  },
  {
    row: "C cs/cs, cs/c point",
    genotypes: [{ C: ["cs", "cs"] }, { C: ["cs", "c"] }],
    coat: { kind: "coloured", tyr: "point" },
  },
  {
    row: "C c/c albino",
    genotypes: [{ C: ["c", "c"] }],
    coat: { kind: "white", causes: ["albino"] },
  },
  {
    row: "D D/- dense",
    genotypes: [{ D: ["D", "D"] }, { D: ["D", "d"] }],
    coat: { dilute: false },
  },
  {
    row: "D d/d dilute",
    genotypes: [{ D: ["d", "d"] }],
    coat: { dilute: true },
  },
  {
    row: "I I/- silver",
    genotypes: [{ I: ["I", "I"] }, { I: ["I", "i"] }],
    coat: { silver: "silver" },
  },
  {
    row: "I i/i none",
    genotypes: [{ I: ["i", "i"] }],
    coat: { silver: "none" },
  },
  {
    row: "T TM/- mackerel",
    genotypes: [{ T: ["TM", "TM"] }, { T: ["TM", "tb"] }],
    coat: { pattern: "mackerel" },
  },
  {
    row: "T tb/tb blotched",
    genotypes: [{ T: ["tb", "tb"] }],
    coat: { pattern: "blotched" },
  },
  {
    row: "Ti TiA/TiA ticked",
    genotypes: [{ Ti: ["TiA", "TiA"] }],
    coat: { pattern: "ticked" },
  },
  {
    row: "Ti TiA/Tiwt tickedResidual",
    genotypes: [{ Ti: ["TiA", "Tiwt"] }],
    coat: { pattern: "tickedResidual" },
  },
  {
    row: "Ti Tiwt/Tiwt none",
    genotypes: [{ Ti: ["Tiwt", "Tiwt"] }],
    coat: { pattern: "mackerel" },
  },
  {
    row: "Sp Sp/- spotted",
    genotypes: [{ Sp: ["Sp", "Sp"] }, { Sp: ["Sp", "sp"] }],
    coat: { pattern: "spotted" },
  },
  {
    row: "Sp sp/sp none",
    genotypes: [{ Sp: ["sp", "sp"] }],
    coat: { pattern: "mackerel" },
  },
  {
    row: "KIT W/- white",
    genotypes: [
      { KIT: ["W", "W"] },
      { KIT: ["W", "S"] },
      { KIT: ["W", "wwt"] },
      { KIT: ["W", "wg"] },
    ],
    coat: { kind: "white", causes: ["kit"] },
  },
  {
    row: "KIT S/S spottingHigh",
    genotypes: [{ KIT: ["S", "S"] }],
    coat: { whiteSpotting: "spottingHigh" },
  },
  {
    row: "KIT S/wwt, S/wg spottingLow",
    genotypes: [{ KIT: ["S", "wwt"] }, { KIT: ["S", "wg"] }],
    coat: { whiteSpotting: "spottingLow" },
  },
  {
    row: "KIT wg/wg gloves",
    genotypes: [{ KIT: ["wg", "wg"] }],
    coat: { whiteSpotting: "gloves" },
  },
  {
    row: "KIT wwt/wwt, wwt/wg none",
    genotypes: [{ KIT: ["wwt", "wwt"] }, { KIT: ["wwt", "wg"] }],
    coat: { kind: "coloured", whiteSpotting: "none" },
  },
  {
    row: "L L/- short",
    genotypes: [{ L: ["L", "L"] }, { L: ["L", "l"] }],
    coat: { longHair: false },
  },
  {
    row: "L l/l long",
    genotypes: [{ L: ["l", "l"] }],
    coat: { longHair: true },
  },
];

describe("the classes of each locus, through reactionNorm", () => {
  test.each(CLASS_ROWS)("$row", ({ genotypes, coat }) => {
    for (const changes of genotypes) {
      expect(reactionNorm(cat(changes)).coat).toMatchObject(coat);
    }
  });
});

describe("a step found by its kind", () => {
  test("stepOf gives the step of each kind, and the eyes step reads C and KIT", () => {
    const p = reactionNorm(cat({ C: ["cs", "cb"] }));
    for (const step of p.steps) {
      expect(stepOf(p, step.kind)).toBe(step);
    }
    const eyes = stepOf(p, "eyes");
    expect(eyes.kind).toBe("eyes");
    expect(eyes.alleles.C).toEqual(["cb", "cs"]);
  });
});

describe("the research's rows, section 2.1", () => {
  test("row 1: W with cs/cs is white because of KIT, with eyes forced blue by TYR", () => {
    const p = reactionNorm(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }));
    expect(whiteCoat(p).causes).toEqual(["kit"]);
    expect(p.eyes).toEqual({ kind: "forced", colour: "blue", by: "TYR" });
    expect(p.steps[0].stops).toBe(true);
    expect(p.steps[1].stops).toBe(false);
    expect(p.steps.map((step) => step.hidden)).toEqual([
      false,
      false,
      true,
      true,
      true,
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  test("row 1: W alone gives eyes drawn from the KIT pair W/wwt", () => {
    const p = reactionNorm(cat({ KIT: ["W", "wwt"] }));
    expect(p.coat.kind).toBe("white");
    expect(p.eyes).toEqual({ kind: "kitWhite", kit: ["W", "wwt"] });
  });

  test("row 1: W with cb/cs gives eyes forced aqua", () => {
    const p = reactionNorm(cat({ KIT: ["W", "wwt"], C: ["cb", "cs"] }));
    expect(p.coat.kind).toBe("white");
    expect(p.eyes).toEqual({ kind: "forced", colour: "aqua", by: "TYR" });
  });

  test("row 1: W with cb/cb gives eyes from the KIT pair, not forced gold", () => {
    const p = reactionNorm(cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] }));
    expect(p.coat.kind).toBe("white");
    expect(p.eyes).toEqual({ kind: "kitWhite", kit: ["W", "wwt"] });
  });

  test("row 2: W with c/c is white for both reasons, with pale blue eyes and the albino step shown", () => {
    const p = reactionNorm(cat({ KIT: ["W", "wwt"], C: ["c", "c"] }));
    expect(whiteCoat(p).causes).toEqual(["kit", "albino"]);
    expect(p.eyes).toEqual({ kind: "forced", colour: "paleBlue", by: "TYR" });
    expect(p.steps[0].stops).toBe(true);
    expect(p.steps[1].stops).toBe(true);
    expect(p.steps[1].hidden).toBe(false);
  });

  test("row 2: c/c alone is white because of albino, hides the TYR class albino, and has eyes forced pale blue", () => {
    const p = reactionNorm(cat({ C: ["c", "c"] }));
    const coat = whiteCoat(p);
    expect(coat.causes).toEqual(["albino"]);
    expect(coat.hidden.tyr).toBe("albino");
    expect(p.eyes).toEqual({ kind: "forced", colour: "paleBlue", by: "TYR" });
  });

  test("row 4: a red a/a male shows his pattern in his one orange area", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"] }, MALE_ORANGE)),
    );
    expect(coat.orange).toEqual({ kind: "full" });
    expect(areas(coat)).toEqual([{ orange: true, patternVisible: true }]);
  });

  test("row 7: a red a/a male with I is a red smoke, not a cameo tabby", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"], I: ["I", "i"] }, MALE_ORANGE)),
    );
    expect(coat.orange).toEqual({ kind: "full" });
    expect(coat.silver).toBe("smoke");
  });

  test("row 5: ticked on a/a is ticked, and hidden in the one non-orange area", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ Ti: ["TiA", "TiA"], A: ["a", "a"] })),
    );
    expect(coat.pattern).toBe("ticked");
    expect(areas(coat)).toEqual([{ orange: false, patternVisible: false }]);
  });

  test("row 5: ticked over tb/tb is ticked, and the pattern step keeps T blotched", () => {
    const p = reactionNorm(cat({ Ti: ["TiA", "TiA"], T: ["tb", "tb"] }));
    expect(colouredCoat(p).pattern).toBe("ticked");
    expect(p.steps[4].t).toBe("blotched");
  });

  test("row 7: a silver a/a tortoiseshell is a smoke tortie, its orange area patterned", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ I: ["I", "i"], A: ["a", "a"] }, FEMALE_TORTIE)),
    );
    expect(coat.orange.kind).toBe("tortie");
    expect(coat.silver).toBe("smoke");
    expect(areas(coat)).toEqual([
      { orange: true, patternVisible: true },
      { orange: false, patternVisible: false },
    ]);
  });

  test("row 7: a silver agouti tortoiseshell is a silver torbie", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ I: ["I", "i"] }, FEMALE_TORTIE)),
    );
    expect(coat.silver).toBe("silver");
  });

  test("row 9: a red cs/cs male is a red point with eyes forced blue", () => {
    const p = reactionNorm(cat({ C: ["cs", "cs"] }, MALE_ORANGE));
    const coat = colouredCoat(p);
    expect(coat.orange).toEqual({ kind: "full" });
    expect(coat.tyr).toBe("point");
    expect(p.eyes).toEqual({ kind: "forced", colour: "blue", by: "TYR" });
  });
});

describe("the domain spec's naming table, at the reaction norm", () => {
  test("A/a B/B D/d TM/tb o male: brown mackerel tabby", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["A", "a"], D: ["D", "d"], T: ["TM", "tb"] })),
    );
    expect(coat).toMatchObject({
      orange: { kind: "none" },
      eumelanin: "black",
      dilute: false,
      agouti: true,
      pattern: "mackerel",
      silver: "none",
      tyr: "full",
      whiteSpotting: "none",
    });
  });

  test("a/a B/b d/d O/o female: blue-cream", () => {
    const coat = colouredCoat(
      reactionNorm(
        cat({ A: ["a", "a"], B: ["B", "b"], D: ["d", "d"] }, FEMALE_TORTIE),
      ),
    );
    expect(coat).toMatchObject({
      orange: {
        kind: "tortie",
        patchSize: "small",
        patchSizeCertainty: "unverified",
      },
      eumelanin: "black",
      dilute: true,
      agouti: false,
      whiteSpotting: "none",
    });
  });

  test("a/a B/B D/D O/o S/wwt female: calico", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"], KIT: ["S", "wwt"] }, FEMALE_TORTIE)),
    );
    expect(coat).toMatchObject({
      orange: {
        kind: "tortie",
        patchSize: "large",
        patchSizeCertainty: "unverified",
      },
      eumelanin: "black",
      dilute: false,
      agouti: false,
      whiteSpotting: "spottingLow",
    });
  });

  test("a/a B/B D/D O/o S/S female: calico too, with high white spotting", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"], KIT: ["S", "S"] }, FEMALE_TORTIE)),
    );
    expect(coat).toMatchObject({
      orange: {
        kind: "tortie",
        patchSize: "large",
        patchSizeCertainty: "unverified",
      },
      whiteSpotting: "spottingHigh",
    });
  });

  test("A/A b/b D/d I/i tb/tb o male: chocolate silver classic tabby", () => {
    const coat = colouredCoat(
      reactionNorm(
        cat({ B: ["b", "b"], D: ["D", "d"], I: ["I", "i"], T: ["tb", "tb"] }),
      ),
    );
    expect(coat).toMatchObject({
      orange: { kind: "none" },
      eumelanin: "chocolate",
      dilute: false,
      agouti: true,
      pattern: "blotched",
      silver: "silver",
    });
  });

  test("a/a B/B I/i o male: black smoke", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"], I: ["I", "i"] })),
    );
    expect(coat).toMatchObject({
      orange: { kind: "none" },
      eumelanin: "black",
      dilute: false,
      agouti: false,
      silver: "smoke",
    });
  });

  test("A/a B/B d/d cs/cs o male: blue lynx point", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["A", "a"], D: ["d", "d"], C: ["cs", "cs"] })),
    );
    expect(coat).toMatchObject({
      eumelanin: "black",
      dilute: true,
      agouti: true,
      pattern: "mackerel",
      tyr: "point",
    });
    expect(areas(coat)).toEqual([{ orange: false, patternVisible: true }]);
  });

  test("a/a B/B cb/cs o male: mink", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ A: ["a", "a"], C: ["cb", "cs"] })),
    );
    expect(coat).toMatchObject({
      eumelanin: "black",
      agouti: false,
      tyr: "mink",
    });
  });

  test("an O male, D/D, A/- or a/a: red tabby, the pattern always visible", () => {
    for (const a of [
      ["A", "A"],
      ["A", "a"],
      ["a", "a"],
    ] as const) {
      const coat = colouredCoat(reactionNorm(cat({ A: a }, MALE_ORANGE)));
      expect(coat.orange).toEqual({ kind: "full" });
      expect(coat.dilute).toBe(false);
      expect(areas(coat)).toEqual([{ orange: true, patternVisible: true }]);
    }
  });

  test("W/- with anything: white, and with cs/c eyes forced blue by TYR", () => {
    for (const kit of [
      ["W", "W"],
      ["W", "S"],
      ["W", "wwt"],
      ["W", "wg"],
    ] as const) {
      const p = reactionNorm(
        cat(
          {
            KIT: kit,
            A: ["a", "a"],
            B: ["bl", "bl"],
            C: ["cs", "c"],
            D: ["d", "d"],
          },
          FEMALE_TORTIE,
        ),
      );
      expect(whiteCoat(p).causes).toEqual(["kit"]);
      expect(p.eyes).toEqual({ kind: "forced", colour: "blue", by: "TYR" });
    }
  });
});

/** The eight canonical combinations of complement and O alleles, and their areas on an agouti coat. */
const X_COMBINATIONS: readonly {
  readonly name: string;
  readonly sexChromosomes: SexChromosomes;
  readonly areas: readonly { orange: boolean; patternVisible: boolean }[];
}[] = [
  {
    name: "XY O",
    sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
    areas: [{ orange: true, patternVisible: true }],
  },
  {
    name: "XY o",
    sexChromosomes: { complement: "XY", x: [{ O: "o" }] },
    areas: [{ orange: false, patternVisible: true }],
  },
  {
    name: "XX O/O",
    sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "O" }] },
    areas: [{ orange: true, patternVisible: true }],
  },
  {
    name: "XX O/o",
    sexChromosomes: { complement: "XX", x: [{ O: "O" }, { O: "o" }] },
    areas: [
      { orange: true, patternVisible: true },
      { orange: false, patternVisible: true },
    ],
  },
  {
    name: "XX o/o",
    sexChromosomes: { complement: "XX", x: [{ O: "o" }, { O: "o" }] },
    areas: [{ orange: false, patternVisible: true }],
  },
  {
    name: "XXY O/O",
    sexChromosomes: { complement: "XXY", x: [{ O: "O" }, { O: "O" }] },
    areas: [{ orange: true, patternVisible: true }],
  },
  {
    name: "XXY O/o",
    sexChromosomes: { complement: "XXY", x: [{ O: "O" }, { O: "o" }] },
    areas: [
      { orange: true, patternVisible: true },
      { orange: false, patternVisible: true },
    ],
  },
  {
    name: "XXY o/o",
    sexChromosomes: { complement: "XXY", x: [{ O: "o" }, { O: "o" }] },
    areas: [{ orange: false, patternVisible: true }],
  },
];

describe("the X chromosomes", () => {
  test.each(X_COMBINATIONS)(
    "$name gives its areas",
    ({ sexChromosomes, areas: expected }) => {
      expect(
        areas(colouredCoat(reactionNorm(cat({}, sexChromosomes)))),
      ).toEqual(expected);
    },
  );

  test.each(X_COMBINATIONS)(
    "$name under W/wwt hides the same areas",
    ({ sexChromosomes, areas: expected }) => {
      const coat = whiteCoat(
        reactionNorm(cat({ KIT: ["W", "wwt"] }, sexChromosomes)),
      );
      expect(areas(coat.hidden)).toEqual(expected);
    },
  );

  test("an O/o XXY cat is a tortoiseshell male, and is evaluated at O as a female", () => {
    const p = reactionNorm(
      cat({}, { complement: "XXY", x: [{ O: "o" }, { O: "O" }] }),
    );
    expect(p.complement).toBe("XXY");
    expect(colouredCoat(p).orange.kind).toBe("tortie");
    expect(p.steps[2]).toMatchObject({ complement: "XXY", orange: "tortie" });
  });
});

describe("cases a reader might not expect", () => {
  test("an a/a tortoiseshell says it has an orange area", () => {
    const p = reactionNorm(cat({ A: ["a", "a"] }, FEMALE_TORTIE));
    expect(p.steps[5]).toMatchObject({ agouti: false, hasOrangeArea: true });
  });

  test("a tortoiseshell under W has small patches and its spotting masked by W", () => {
    const coat = whiteCoat(
      reactionNorm(cat({ KIT: ["W", "S"] }, FEMALE_TORTIE)),
    );
    expect(coat.hidden.whiteSpotting).toBe("maskedByW");
    expect(coat.hidden.orange).toEqual({
      kind: "tortie",
      patchSize: "small",
      patchSizeCertainty: "unverified",
    });
  });

  test("a gloved tortoiseshell has small patches", () => {
    const coat = colouredCoat(
      reactionNorm(cat({ KIT: ["wg", "wg"] }, FEMALE_TORTIE)),
    );
    expect(coat.orange).toEqual({
      kind: "tortie",
      patchSize: "small",
      patchSizeCertainty: "unverified",
    });
  });

  test("an albino S/S cat keeps its white spotting in what its coat hides", () => {
    const p = reactionNorm(cat({ C: ["c", "c"], KIT: ["S", "S"] }));
    expect(whiteCoat(p).hidden.whiteSpotting).toBe("spottingHigh");
    expect(p.steps[8].whiteSpotting).toBe("spottingHigh");
  });

  test("a coloured sepia cat has eyes forced gold", () => {
    expect(reactionNorm(cat({ C: ["cb", "cb"] })).eyes).toEqual({
      kind: "forced",
      colour: "gold",
      by: "TYR",
    });
  });

  test("Sp leaves blotched as it is", () => {
    const p = reactionNorm(cat({ T: ["tb", "tb"], Sp: ["Sp", "sp"] }));
    expect(colouredCoat(p).pattern).toBe("blotched");
    expect(p.steps[4]).toMatchObject({ t: "blotched", sp: "spotted" });
  });

  test("Ti hides Sp: TiA/TiA with Sp/sp is ticked, and the pattern step keeps Sp spotted", () => {
    const p = reactionNorm(cat({ Ti: ["TiA", "TiA"], Sp: ["Sp", "sp"] }));
    expect(colouredCoat(p).pattern).toBe("ticked");
    expect(p.steps[4].sp).toBe("spotted");
  });

  test("each step gives the canonical pairs of the loci it read, the X of a female at O", () => {
    const p = reactionNorm(
      cat(
        {
          B: ["bl", "b"],
          D: ["d", "D"],
          I: ["i", "I"],
          A: ["a", "A"],
          C: ["c", "cs"],
          KIT: ["wg", "S"],
        },
        { complement: "XX", x: [{ O: "o" }, { O: "O" }] },
      ),
    );
    expect(p.steps[2].alleles).toEqual({ O: ["O", "o"] });
    expect(p.steps[3].alleles).toEqual({ B: ["b", "bl"], D: ["D", "d"] });
    expect(p.steps[6].alleles).toEqual({ I: ["I", "i"], A: ["A", "a"] });
    expect(p.steps[10].alleles).toEqual({
      C: ["cs", "c"],
      KIT: ["S", "wg"],
    });
  });

  test("the KIT step and the eyes under W give the pair in order of dominance", () => {
    const p = reactionNorm(cat({ KIT: ["wg", "W"] }));
    expect(p.steps[0].alleles).toEqual({ KIT: ["W", "wg"] });
    expect(p.eyes).toEqual({ kind: "kitWhite", kit: ["W", "wg"] });
  });
});

describe("what a white coat hides", () => {
  test("a W/wwt cat hides its whole colour, its TYR class and its spotting masked by W", () => {
    const coat = whiteCoat(
      reactionNorm(
        cat(
          {
            KIT: ["W", "wwt"],
            A: ["a", "a"],
            B: ["bl", "bl"],
            C: ["cs", "cs"],
            D: ["d", "d"],
            I: ["I", "i"],
            T: ["tb", "tb"],
          },
          FEMALE_TORTIE,
        ),
      ),
    );
    expect(coat.hidden).toEqual({
      orange: {
        kind: "tortie",
        patchSize: "small",
        patchSizeCertainty: "unverified",
      },
      eumelanin: "cinnamon",
      dilute: true,
      agouti: false,
      pattern: "blotched",
      silver: "smoke",
      tyr: "point",
      whiteSpotting: "maskedByW",
    });
  });

  test("a c/c cat without W hides its whole colour, the TYR class albino and its white spotting", () => {
    const coat = whiteCoat(
      reactionNorm(
        cat(
          {
            KIT: ["S", "S"],
            A: ["a", "a"],
            B: ["bl", "bl"],
            C: ["c", "c"],
            D: ["d", "d"],
            I: ["I", "i"],
            T: ["tb", "tb"],
          },
          FEMALE_TORTIE,
        ),
      ),
    );
    expect(coat.hidden).toEqual({
      orange: {
        kind: "tortie",
        patchSize: "large",
        patchSizeCertainty: "unverified",
      },
      eumelanin: "cinnamon",
      dilute: true,
      agouti: false,
      pattern: "blotched",
      silver: "smoke",
      tyr: "albino",
      whiteSpotting: "spottingHigh",
    });
  });
});

/** The colour of the wild type, to build coats by hand for the type tests. */
const WILD_COLOUR: CoatColour = {
  orange: { kind: "none" },
  eumelanin: "black",
  dilute: false,
  agouti: true,
  pattern: "mackerel",
  silver: "none",
};

describe("which carried alleles show, allelesInView", () => {
  /** The alleles at `locus` of the cat, as "allele:shows" or "allele:hidden". */
  function inView(genotype: Genotype, locus: LocusId): string[] {
    return allelesInView(reactionNorm(genotype), locus).map(
      ({ allele, shows }) => `${allele}:${shows ? "shows" : "hidden"}`,
    );
  }

  test("A/a: A shows, a is hidden by dominance", () => {
    expect(inView(cat({ A: ["a", "A"] }), "A")).toEqual([
      "A:shows",
      "a:hidden",
    ]);
  });

  test("a homozygote shows its one allele, once", () => {
    expect(inView(cat({ A: ["a", "a"] }), "A")).toEqual(["a:shows"]);
  });

  test("W/w+ with B/b: at B both hidden, at KIT W shows and w+ is hidden", () => {
    const genotype = cat({ KIT: ["wwt", "W"], B: ["B", "b"] });
    expect(inView(genotype, "B")).toEqual(["B:hidden", "b:hidden"]);
    expect(inView(genotype, "KIT")).toEqual(["W:shows", "wwt:hidden"]);
  });

  test("c^s/c: c is hidden; c^b/c^s: both show, mink", () => {
    expect(inView(cat({ C: ["c", "cs"] }), "C")).toEqual([
      "cs:shows",
      "c:hidden",
    ]);
    expect(inView(cat({ C: ["cb", "cs"] }), "C")).toEqual([
      "cb:shows",
      "cs:shows",
    ]);
  });

  test("b/b^l: b^l is hidden; Ti^A/Ti+ and S/w+: both show", () => {
    expect(inView(cat({ B: ["b", "bl"] }), "B")).toEqual([
      "b:shows",
      "bl:hidden",
    ]);
    expect(inView(cat({ Ti: ["Tiwt", "TiA"] }), "Ti")).toEqual([
      "TiA:shows",
      "Tiwt:shows",
    ]);
    expect(inView(cat({ KIT: ["S", "wwt"] }), "KIT")).toEqual([
      "S:shows",
      "wwt:shows",
    ]);
  });

  test("S/wg: wg is hidden, since S/wg has the class of S/w+", () => {
    expect(inView(cat({ KIT: ["wg", "S"] }), "KIT")).toEqual([
      "S:shows",
      "wg:hidden",
    ]);
  });

  test("w+/wg: wg is hidden by dominance; W/S: S is hidden", () => {
    expect(inView(cat({ KIT: ["wg", "wwt"] }), "KIT")).toEqual([
      "wwt:shows",
      "wg:hidden",
    ]);
    expect(inView(cat({ KIT: ["S", "W"] }), "KIT")).toEqual([
      "W:shows",
      "S:hidden",
    ]);
  });

  test("c/c with A/a: at A both hidden, and c itself shows", () => {
    const genotype = cat({ C: ["c", "c"], A: ["A", "a"] });
    expect(inView(genotype, "A")).toEqual(["A:hidden", "a:hidden"]);
    expect(inView(genotype, "C")).toEqual(["c:shows"]);
  });

  test("c/c with S/w+: at KIT both hidden, since an albino shows no white spotting", () => {
    const genotype = cat({ C: ["c", "c"], KIT: ["wwt", "S"] });
    expect(inView(genotype, "KIT")).toEqual(["S:hidden", "wwt:hidden"]);
    expect(inView(genotype, "C")).toEqual(["c:shows"]);
  });

  test("a/a with no orange area hides T, Ti and Sp, and shows a", () => {
    const genotype = cat({
      A: ["a", "a"],
      T: ["tb", "TM"],
      Ti: ["Tiwt", "TiA"],
      Sp: ["sp", "Sp"],
    });
    expect(inView(genotype, "A")).toEqual(["a:shows"]);
    expect(inView(genotype, "T")).toEqual(["TM:hidden", "tb:hidden"]);
    expect(inView(genotype, "Ti")).toEqual(["TiA:hidden", "Tiwt:hidden"]);
    expect(inView(genotype, "Sp")).toEqual(["Sp:hidden", "sp:hidden"]);
  });

  test("a/a with Sp/sp: both hidden", () => {
    expect(inView(cat({ A: ["a", "a"], Sp: ["Sp", "sp"] }), "Sp")).toEqual([
      "Sp:hidden",
      "sp:hidden",
    ]);
  });

  test("a/a with an orange area hides nothing of the pattern: a red male and a tortoiseshell", () => {
    expect(
      inView(cat({ A: ["a", "a"], T: ["tb", "tb"] }, MALE_ORANGE), "T"),
    ).toEqual(["tb:shows"]);
    const tortie = cat(
      { A: ["a", "a"], Ti: ["TiA", "Tiwt"], Sp: ["Sp", "sp"] },
      FEMALE_TORTIE,
    );
    expect(inView(tortie, "Ti")).toEqual(["TiA:shows", "Tiwt:shows"]);
    const spottedTortie = cat(
      { A: ["a", "a"], Sp: ["Sp", "sp"] },
      FEMALE_TORTIE,
    );
    expect(inView(spottedTortie, "Sp")).toEqual(["Sp:shows", "sp:hidden"]);
  });

  test("Ti^A/Ti^A hides T and Sp: t^b hidden in Ti^A/Ti^A t^b/t^b", () => {
    const genotype = cat({
      Ti: ["TiA", "TiA"],
      T: ["tb", "tb"],
      Sp: ["Sp", "Sp"],
    });
    expect(inView(genotype, "Ti")).toEqual(["TiA:shows"]);
    expect(inView(genotype, "T")).toEqual(["tb:hidden"]);
    expect(inView(genotype, "Sp")).toEqual(["Sp:hidden"]);
  });

  test("Ti^A/Ti+ hides T and Sp: ticked with bars, whatever T and Sp hold", () => {
    const genotype = cat({
      Ti: ["TiA", "Tiwt"],
      T: ["tb", "tb"],
      Sp: ["Sp", "sp"],
    });
    expect(inView(genotype, "Ti")).toEqual(["TiA:shows", "Tiwt:shows"]);
    expect(inView(genotype, "T")).toEqual(["tb:hidden"]);
    expect(inView(genotype, "Sp")).toEqual(["Sp:hidden", "sp:hidden"]);
  });

  test("an orange male hides B: b hidden in O/Y b/b, D still shows", () => {
    const genotype = cat({ B: ["b", "b"], D: ["d", "d"] }, MALE_ORANGE);
    expect(inView(genotype, "B")).toEqual(["b:hidden"]);
    expect(inView(genotype, "D")).toEqual(["d:shows"]);
  });

  test("an orange male without silver hides A; with I/i, a shows", () => {
    expect(inView(cat({ A: ["a", "a"] }, MALE_ORANGE), "A")).toEqual([
      "a:hidden",
    ]);
    expect(
      inView(cat({ A: ["a", "a"], I: ["I", "i"] }, MALE_ORANGE), "A"),
    ).toEqual(["a:shows"]);
  });

  test("an O/O female hides A and B, as a male does", () => {
    const genotype = cat(
      { A: ["A", "a"], B: ["B", "b"] },
      { complement: "XX", x: [{ O: "O" }, { O: "O" }] },
    );
    expect(inView(genotype, "A")).toEqual(["A:hidden", "a:hidden"]);
    expect(inView(genotype, "B")).toEqual(["B:hidden", "b:hidden"]);
  });

  test("a tortoiseshell shows its B and A in the patches that are not orange", () => {
    const genotype = cat({ A: ["a", "a"], B: ["b", "b"] }, FEMALE_TORTIE);
    expect(inView(genotype, "A")).toEqual(["a:shows"]);
    expect(inView(genotype, "B")).toEqual(["b:shows"]);
  });

  test("W with c/c: white for two reasons, W and c both show", () => {
    const genotype = cat({ KIT: ["W", "wwt"], C: ["c", "c"] });
    expect(inView(genotype, "KIT")).toEqual(["W:shows", "wwt:hidden"]);
    expect(inView(genotype, "C")).toEqual(["c:shows"]);
    expect(inView(genotype, "B")).toEqual(["B:hidden"]);
  });

  test("a blotched T class hides Sp, which acts on mackerel only", () => {
    expect(inView(cat({ T: ["tb", "tb"], Sp: ["Sp", "sp"] }), "Sp")).toEqual([
      "Sp:hidden",
      "sp:hidden",
    ]);
    const mackerel = cat({ T: ["TM", "tb"], Sp: ["Sp", "sp"] });
    expect(inView(mackerel, "Sp")).toEqual(["Sp:shows", "sp:hidden"]);
    expect(inView(mackerel, "T")).toEqual(["TM:shows", "tb:hidden"]);
  });

  test("under W, C is hidden in the coat unless TYR forces the eyes", () => {
    expect(inView(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), "C")).toEqual([
      "cs:shows",
    ]);
    expect(inView(cat({ KIT: ["W", "wwt"], C: ["C", "cs"] }), "C")).toEqual([
      "C:hidden",
      "cs:hidden",
    ]);
  });

  test("under W the hair and O's of a white cat: L shows, O is hidden", () => {
    const genotype = cat({ KIT: ["W", "W"], L: ["l", "l"] }, FEMALE_TORTIE);
    expect(inView(genotype, "L")).toEqual(["l:shows"]);
    expect(inView(genotype, "O")).toEqual(["O:hidden", "o:hidden"]);
  });

  test("XX O/o: both show; an XY male shows his one allele", () => {
    expect(inView(cat({}, FEMALE_TORTIE), "O")).toEqual(["O:shows", "o:shows"]);
    expect(inView(cat({}, MALE_ORANGE), "O")).toEqual(["O:shows"]);
  });

  /** The alleles at `locus` with their flag of the eyes and their mark: "wwt:hidden:eyes:suggested". */
  function withMarks(genotype: Genotype, locus: LocusId): string[] {
    return allelesInView(reactionNorm(genotype), locus).map(
      ({ allele, shows, changesEyeOdds, actsOnEyes, mark }) =>
        [
          allele,
          shows ? "shows" : "hidden",
          ...(changesEyeOdds ? ["eyes"] : []),
          ...(actsOnEyes ? ["actsOnEyes"] : []),
          ...(mark === null ? [] : [mark]),
        ].join(":"),
    );
  }

  test("the partner of a single W is hidden in the coat and changes the odds of blue eyes, suggested", () => {
    expect(withMarks(cat({ KIT: ["wwt", "W"] }), "KIT")).toEqual([
      "W:shows",
      "wwt:hidden:eyes:suggested",
    ]);
    expect(withMarks(cat({ KIT: ["S", "W"] }), "KIT")).toEqual([
      "W:shows",
      "S:hidden:eyes:suggested",
    ]);
    expect(withMarks(cat({ KIT: ["W", "wg"] }), "KIT")).toEqual([
      "W:shows",
      "wg:hidden:eyes:suggested",
    ]);
  });

  test("W/W: W shows, with no mark", () => {
    expect(withMarks(cat({ KIT: ["W", "W"] }), "KIT")).toEqual(["W:shows"]);
  });

  test("where TYR forces the eyes, the partner of W changes nothing; a sepia's eyes are KIT's", () => {
    expect(
      withMarks(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), "KIT"),
    ).toEqual(["W:shows", "wwt:hidden"]);
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["c", "c"] }), "KIT")).toEqual(
      ["W:shows", "wwt:hidden"],
    );
    expect(
      withMarks(cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] }), "KIT"),
    ).toEqual(["W:shows", "wwt:hidden:eyes:suggested"]);
  });

  test("under W, C is hidden in the coat and acts on the eyes, shown in cats, while TYR does not force them", () => {
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["C", "cs"] }), "C")).toEqual([
      "C:hidden:actsOnEyes:shown",
      "cs:hidden",
    ]);
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["C", "c"] }), "C")).toEqual([
      "C:hidden:actsOnEyes:shown",
      "c:hidden",
    ]);
    expect(withMarks(cat({ KIT: ["W", "W"], C: ["C", "C"] }), "C")).toEqual([
      "C:hidden:actsOnEyes:shown",
    ]);
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["C", "cb"] }), "C")).toEqual([
      "C:hidden:actsOnEyes:shown",
      "cb:hidden",
    ]);
  });

  test("C acts on the eyes only under W: forced eyes show C, a white sepia's are KIT's, no W shows C", () => {
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["cs", "cs"] }), "C")).toEqual(
      ["cs:shows"],
    );
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["cb", "cb"] }), "C")).toEqual(
      ["cb:hidden"],
    );
    expect(withMarks(cat({ KIT: ["W", "wwt"], C: ["c", "c"] }), "C")).toEqual([
      "c:shows",
    ]);
    expect(withMarks(cat({ C: ["C", "cs"] }), "C")).toEqual([
      "C:shows",
      "cs:hidden",
    ]);
    expect(withMarks(cat({ KIT: ["S", "wwt"], C: ["C", "cs"] }), "C")).toEqual([
      "C:shows",
      "cs:hidden",
    ]);
  });

  test("no allele but C under W acts on the eyes, over every genotype", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        const norm = reactionNorm(genotype);
        for (const locus of LOCI) {
          for (const inView of allelesInView(norm, locus)) {
            const cUnderW =
              locus === "C" &&
              inView.allele === "C" &&
              norm.eyes.kind === "kitWhite";
            expect(inView.actsOnEyes, locus).toBe(cUnderW);
            if (inView.actsOnEyes) {
              expect(inView.shows).toBe(false);
              expect(inView.mark).toBe("shown");
            }
          }
        }
      }),
      { seed: 1, numRuns: 2000 },
    );
  });

  test("no allele but the partner of W changes the eyes' odds, over every genotype", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        const norm = reactionNorm(genotype);
        for (const locus of LOCI) {
          for (const inView of allelesInView(norm, locus)) {
            const partnerOfW =
              locus === "KIT" &&
              norm.eyes.kind === "kitWhite" &&
              norm.eyes.kit[1] === inView.allele &&
              inView.allele !== "W";
            expect(inView.changesEyeOdds, locus).toBe(partnerOfW);
            if (inView.changesEyeOdds) {
              expect(inView.shows).toBe(false);
              expect(inView.mark).toBe("suggested");
            }
          }
        }
      }),
      { seed: 1, numRuns: 2000 },
    );
  });

  test("the odds of the eyes agree: every partner flagged gives other odds than W", () => {
    const byPartner = readPhenotypeData(phenotypeJson);
    if (!byPartner.ok) throw new Error(JSON.stringify(byPartner.error));
    const odds = byPartner.value.eyesUnderW.byPartner;
    for (const partner of ["wwt", "S", "wg"] as const) {
      const [flagged] = allelesInView(
        reactionNorm(cat({ KIT: ["W", partner] })),
        "KIT",
      ).filter(({ allele }) => allele === partner);
      expect(flagged?.changesEyeOdds, partner).toBe(true);
      expect(odds[partner], partner).not.toEqual(odds.W);
    }
  });

  test("B hidden by an orange coat is inferred; by W, it is not; A hidden by orange is not", () => {
    expect(withMarks(cat({ B: ["b", "b"] }, MALE_ORANGE), "B")).toEqual([
      "b:hidden:inferred",
    ]);
    expect(withMarks(cat({ B: ["B", "b"] }, MALE_ORANGE), "B")).toEqual([
      "B:hidden:inferred",
      "b:hidden:inferred",
    ]);
    expect(
      withMarks(cat({ B: ["b", "b"], KIT: ["W", "wwt"] }, MALE_ORANGE), "B"),
    ).toEqual(["b:hidden"]);
    expect(
      withMarks(cat({ B: ["b", "b"], C: ["c", "c"] }, MALE_ORANGE), "B"),
    ).toEqual(["b:hidden"]);
    expect(withMarks(cat({ A: ["a", "a"] }, MALE_ORANGE), "A")).toEqual([
      "a:hidden",
    ]);
    expect(withMarks(cat({ B: ["B", "b"] }), "B")).toEqual([
      "B:shows",
      "b:hidden",
    ]);
    expect(withMarks(cat({ B: ["b", "b"] }, FEMALE_TORTIE), "B")).toEqual([
      "b:shows",
    ]);
  });

  test("every allele carried, and no other, over every locus", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        const norm = reactionNorm(genotype);
        for (const locus of LOCI) {
          const carried =
            locus === "O"
              ? genotype.sexChromosomes.x.map((x) => x.O)
              : genotype.autosomes[locus];
          const listed = allelesInView(norm, locus).map(({ allele }) => allele);
          expect(new Set(listed)).toEqual(new Set<string>(carried));
          expect(listed.length).toBe(new Set(listed).size);
        }
      }),
      { seed: 1, numRuns: 2000 },
    );
  });
});

describe("where each carried allele shows, per kind of patch, and the marks of its hiding", () => {
  // docs/specs/apps/genes/diagram.md, section 3, "What allelesInView
  // gains", and section 8, the rows at allelesInView.

  /** The alleles at `locus`, each "allele:shows|hidden[:area][:marks]". */
  function inView(genotype: Genotype, locus: LocusId): string[] {
    return allelesInView(reactionNorm(genotype), locus).map(
      ({ allele, shows, hiddenIn, hiddenMarks }) =>
        [
          allele,
          shows ? "shows" : "hidden",
          ...(hiddenIn === null ? [] : [`in ${hiddenIn}`]),
          ...(hiddenMarks.length === 0 ? [] : [hiddenMarks.join(",")]),
        ].join(":"),
    );
  }

  const MALE_ORANGE_XY: SexChromosomes = MALE_ORANGE;

  test("O/Y b/b: b hidden, inferred, since TYRP1 acts on eumelanin alone", () => {
    expect(inView(cat({ B: ["b", "b"] }, MALE_ORANGE_XY), "B")).toEqual([
      "b:hidden:inferred",
    ]);
  });

  test("O/Y: A hidden, by a rule shown in cats; O/Y a/a: a hidden", () => {
    expect(inView(cat({}, MALE_ORANGE_XY), "A")).toEqual(["A:hidden"]);
    expect(inView(cat({ A: ["a", "a"] }, MALE_ORANGE_XY), "A")).toEqual([
      "a:hidden",
    ]);
  });

  test("O/Y a/a I/i: a shows everywhere, since it decides red smoke", () => {
    expect(
      inView(cat({ A: ["a", "a"], I: ["I", "i"] }, MALE_ORANGE_XY), "A"),
    ).toEqual(["a:shows"]);
  });

  test("XX O/o b/b: b shows, hidden in the orange patches, inferred", () => {
    expect(inView(cat({ B: ["b", "b"] }, FEMALE_TORTIE), "B")).toEqual([
      "b:shows:in orange:inferred",
    ]);
  });

  test("XX O/o a/a: T shows, hidden in the non-orange patches; a shows, hidden in the orange ones", () => {
    const genotype = cat({ A: ["a", "a"] }, FEMALE_TORTIE);
    expect(inView(genotype, "T")).toEqual(["TM:shows:in nonOrange"]);
    expect(inView(genotype, "Ti")).toEqual(["Tiwt:shows:in nonOrange"]);
    expect(inView(genotype, "Sp")).toEqual(["sp:shows:in nonOrange"]);
    expect(inView(genotype, "A")).toEqual(["a:shows:in orange"]);
    expect(inView(genotype, "B")).toEqual(["B:shows:in orange:inferred"]);
  });

  test("XX O/o A/a: A shows, hidden in the orange patches; a is hidden by dominance", () => {
    expect(inView(cat({ A: ["A", "a"] }, FEMALE_TORTIE), "A")).toEqual([
      "A:shows:in orange",
      "a:hidden",
    ]);
  });

  test("XX O/o a/a I/i: A shows in every patch, since it decides smoke there", () => {
    expect(
      inView(cat({ A: ["a", "a"], I: ["I", "i"] }, FEMALE_TORTIE), "A"),
    ).toEqual(["a:shows"]);
  });

  test("XX O/o d/d: d shows in every patch", () => {
    expect(inView(cat({ D: ["d", "d"] }, FEMALE_TORTIE), "D")).toEqual([
      "d:shows",
    ]);
  });

  test("a tortoiseshell white by W hides every pattern locus in the whole cat", () => {
    const genotype = cat({ A: ["a", "a"], KIT: ["W", "wwt"] }, FEMALE_TORTIE);
    expect(inView(genotype, "T")).toEqual(["TM:hidden"]);
    expect(inView(genotype, "B")).toEqual(["B:hidden"]);
  });

  test("Ti^A/Ti+: T and Sp hidden, an assumption of this site", () => {
    const genotype = cat({ Ti: ["TiA", "Tiwt"] });
    expect(inView(genotype, "T")).toEqual(["TM:hidden:assumed"]);
    expect(inView(genotype, "Sp")).toEqual(["sp:hidden:assumed"]);
  });

  test("Ti^A/Ti^A: Sp hidden, classical and not confirmed; T hidden, stated by the source", () => {
    const genotype = cat({ Ti: ["TiA", "TiA"] });
    expect(inView(genotype, "Sp")).toEqual(["sp:hidden:classical,unverified"]);
    expect(inView(genotype, "T")).toEqual(["TM:hidden:stated"]);
    expect(inView(cat({ Ti: ["TiA", "TiA"], A: ["a", "a"] }), "T")).toEqual([
      "TM:hidden",
    ]);
  });

  test("W/w+ c^s/c: C shows, since it forces blue eyes, as c^s/c^s does", () => {
    expect(inView(cat({ KIT: ["W", "wwt"], C: ["cs", "c"] }), "C")).toEqual([
      "cs:shows",
      "c:hidden",
    ]);
  });

  test("a/a Ti^A/Ti^A: Sp hidden with no mark, since a/a is surest", () => {
    expect(inView(cat({ A: ["a", "a"], Ti: ["TiA", "TiA"] }), "Sp")).toEqual([
      "sp:hidden",
    ]);
  });

  test("a blotched T class hides Sp, an assumption of this site; with Ti^A/Ti^A, the first rule of the table wins", () => {
    expect(inView(cat({ T: ["tb", "tb"] }), "Sp")).toEqual([
      "sp:hidden:assumed",
    ]);
    expect(inView(cat({ T: ["tb", "tb"], Ti: ["TiA", "TiA"] }), "Sp")).toEqual([
      "sp:hidden:classical,unverified",
    ]);
  });

  test("c/c: O hidden, inferred; with W, O hidden with no mark", () => {
    expect(inView(cat({ C: ["c", "c"] }, MALE_ORANGE_XY), "O")).toEqual([
      "O:hidden:inferred",
    ]);
    expect(
      inView(cat({ C: ["c", "c"], KIT: ["W", "wwt"] }, MALE_ORANGE_XY), "O"),
    ).toEqual(["O:hidden"]);
  });

  test("O/Y c/c: B hidden with no mark, since c/c is surest", () => {
    expect(
      inView(cat({ C: ["c", "c"], B: ["b", "b"] }, MALE_ORANGE_XY), "B"),
    ).toEqual(["b:hidden"]);
  });

  test("XX O/o a/a Ti^A/Ti+: T hidden in the whole cat, with the mark of its hiding in the orange patches", () => {
    expect(
      inView(cat({ A: ["a", "a"], Ti: ["TiA", "Tiwt"] }, FEMALE_TORTIE), "T"),
    ).toEqual(["TM:hidden:assumed"]);
  });

  test("W/w+ c/c: W and c show, with no area and no mark", () => {
    const genotype = cat({ KIT: ["W", "wwt"], C: ["c", "c"] });
    expect(inView(genotype, "KIT")).toEqual(["W:shows", "wwt:hidden"]);
    expect(inView(genotype, "C")).toEqual(["c:shows"]);
  });

  test("a coat with one area never names a kind of patch, and a shown allele never carries a mark", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        const norm = reactionNorm(genotype);
        const tortie =
          norm.coat.kind === "coloured" && norm.coat.orange.kind === "tortie";
        for (const locus of LOCI) {
          for (const { shows, hiddenIn, hiddenMarks } of allelesInView(
            norm,
            locus,
          )) {
            if (!tortie || !shows) expect(hiddenIn).toBeNull();
            if (shows && hiddenIn === null) expect(hiddenMarks).toEqual([]);
          }
        }
      }),
      { seed: 1, numRuns: 2000 },
    );
  });
});

describe("what hides each allele, hiddenBy", () => {
  // docs/specs/core/inference.md, section 2, and its decided point 1.

  /** The alleles at `locus`, each "allele:cause,cause" or "allele:" when none. */
  function hiddenBy(genotype: Genotype, locus: LocusId): string[] {
    return allelesInView(reactionNorm(genotype), locus).map(
      ({ allele, hiddenBy: causes }) => `${allele}:${causes.join(",")}`,
    );
  }

  test.each<[string, Genotype, LocusId, string[]]>([
    [
      "kit: W/w+ hides B/b",
      cat({ KIT: ["W", "wwt"], B: ["B", "b"] }),
      "B",
      ["B:kit", "b:kit"],
    ],
    [
      "albino: c/c hides A/a",
      cat({ C: ["c", "c"], A: ["A", "a"] }),
      "A",
      ["A:albino", "a:albino"],
    ],
    [
      "orangeHidesB: O/Y hides b/b",
      cat({ B: ["b", "b"] }, MALE_ORANGE),
      "B",
      ["b:orangeHidesB"],
    ],
    [
      "tickedHidesSp: Ti^A/Ti^A hides Sp",
      cat({ Ti: ["TiA", "TiA"], Sp: ["Sp", "sp"] }),
      "Sp",
      ["Sp:tickedHidesSp", "sp:tickedHidesSp"],
    ],
    [
      "tickedHidesT: Ti^A/Ti^A hides T",
      cat({ Ti: ["TiA", "TiA"] }),
      "T",
      ["TM:tickedHidesT"],
    ],
    [
      "residualHidesTAndSp: Ti^A/Ti+ hides T and Sp",
      cat({ Ti: ["TiA", "Tiwt"], T: ["TM", "tb"] }),
      "T",
      ["TM:residualHidesTAndSp", "tb:residualHidesTAndSp"],
    ],
    [
      "blotchedHidesSp: t^b/t^b hides Sp",
      cat({ T: ["tb", "tb"] }),
      "Sp",
      ["sp:blotchedHidesSp"],
    ],
    [
      "solidHidesPattern: a/a hides Ti",
      cat({ A: ["a", "a"], Ti: ["TiA", "Tiwt"] }),
      "Ti",
      ["TiA:solidHidesPattern", "Tiwt:solidHidesPattern"],
    ],
    [
      "orangeHidesA: O/Y hides A/a",
      cat({ A: ["A", "a"] }, MALE_ORANGE),
      "A",
      ["A:orangeHidesA", "a:orangeHidesA"],
    ],
  ])("one cause: %s", (_, genotype, locus, expected) => {
    expect(hiddenBy(genotype, locus)).toEqual(expected);
  });

  test("A/a under W: a, hidden by dominance and by W, gets kit, as A does", () => {
    expect(hiddenBy(cat({ KIT: ["W", "wwt"], A: ["A", "a"] }), "A")).toEqual([
      "A:kit",
      "a:kit",
    ]);
  });

  test("a tortoiseshell B/b: B shows, hidden by orange in the orange patches; b too, and hidden by dominance in the others", () => {
    const norm = reactionNorm(cat({ B: ["B", "b"] }, FEMALE_TORTIE));
    expect(
      allelesInView(norm, "B").map(({ allele, shows, hiddenIn, hiddenBy }) => ({
        allele,
        shows,
        hiddenIn,
        hiddenBy,
      })),
    ).toEqual([
      {
        allele: "B",
        shows: true,
        hiddenIn: "orange",
        hiddenBy: ["orangeHidesB"],
      },
      { allele: "b", shows: false, hiddenIn: null, hiddenBy: ["orangeHidesB"] },
    ]);
  });

  test("an allele that shows, or is hidden by dominance alone, has no cause", () => {
    expect(hiddenBy(cat({ A: ["A", "a"] }), "A")).toEqual(["A:", "a:"]);
    expect(hiddenBy(cat({ KIT: ["W", "wwt"] }), "KIT")).toEqual(["W:", "wwt:"]);
  });

  test("W with c/c: both causes, in the order of the chain", () => {
    expect(hiddenBy(cat({ KIT: ["W", "wwt"], C: ["c", "c"] }), "B")).toEqual([
      "B:kit,albino",
    ]);
  });

  test("every rule in force is named, not only the surest: a/a Ti^A/Ti^A at Sp", () => {
    expect(hiddenBy(cat({ A: ["a", "a"], Ti: ["TiA", "TiA"] }), "Sp")).toEqual([
      "sp:tickedHidesSp,solidHidesPattern",
    ]);
  });

  test("a cause exactly when a rule other than dominance hides the locus, and a white cause only in a white coat of that cause", () => {
    fc.assert(
      fc.property(genotypeArbitrary, (genotype) => {
        hiddenByHoldsItsProperty(reactionNorm(genotype));
      }),
      { seed: 1, numRuns: 5000 },
    );
  });
});

/**
 * `hiddenBy` is empty exactly when the allele shows everywhere, or is
 * hidden by dominance and by no other rule, which is when another allele
 * of its locus shows everywhere, since every other rule hides every
 * allele of a locus; `kit` and `albino` only in a white coat of that
 * cause, and the rules of an area only in a coloured coat.
 */
function hiddenByHoldsItsProperty(norm: ReactionNorm): void {
  const { coat } = norm;
  const causes = coat.kind === "white" ? coat.causes : [];
  for (const locus of LOCI) {
    const inView = allelesInView(norm, locus);
    const showsEverywhere = inView.some(
      ({ shows, hiddenIn }) => shows && hiddenIn === null,
    );
    for (const { hiddenBy } of inView) {
      expect(hiddenBy.length === 0).toBe(showsEverywhere);
      for (const cause of hiddenBy) {
        if (cause === "kit" || cause === "albino") {
          expect(causes).toContain(cause);
        } else {
          expect(coat.kind).toBe("coloured");
        }
      }
    }
  }
}

describe("the types forbid what cannot happen", () => {
  // Each @ts-expect-error below fails the type check, `npm run typecheck`,
  // when the line under it compiles: the test is the compiler's, and the
  // assertions only keep the values used.

  test("a white coat whose hidden colour disagrees with its causes does not compile", () => {
    const kitHidingSpotting = {
      kind: "white",
      causes: ["kit"],
      hidden: { ...WILD_COLOUR, tyr: "full", whiteSpotting: "none" },
      longHair: false,
    } as const;
    const kitHidingAlbino = {
      kind: "white",
      causes: ["kit"],
      hidden: { ...WILD_COLOUR, tyr: "albino", whiteSpotting: "maskedByW" },
      longHair: false,
    } as const;
    const albinoNotAlbino = {
      kind: "white",
      causes: ["albino"],
      hidden: { ...WILD_COLOUR, tyr: "point", whiteSpotting: "none" },
      longHair: false,
    } as const;
    const albinoMaskedByW = {
      kind: "white",
      causes: ["albino"],
      hidden: { ...WILD_COLOUR, tyr: "albino", whiteSpotting: "maskedByW" },
      longHair: false,
    } as const;
    const bothNotMasked = {
      kind: "white",
      causes: ["kit", "albino"],
      hidden: { ...WILD_COLOUR, tyr: "albino", whiteSpotting: "spottingLow" },
      longHair: false,
    } as const;
    const bothNotAlbino = {
      kind: "white",
      causes: ["kit", "albino"],
      hidden: { ...WILD_COLOUR, tyr: "point", whiteSpotting: "maskedByW" },
      longHair: false,
    } as const;
    const kitAsItIs = {
      kind: "white",
      causes: ["kit"],
      hidden: { ...WILD_COLOUR, tyr: "point", whiteSpotting: "maskedByW" },
      longHair: false,
    } as const;
    const coats: readonly WhiteCoat[] = [
      // @ts-expect-error -- W masks the white spotting.
      kitHidingSpotting,
      // @ts-expect-error -- c/c would make albino a cause.
      kitHidingAlbino,
      // @ts-expect-error -- albino as the cause is the TYR class albino.
      albinoNotAlbino,
      // @ts-expect-error -- W would make kit a cause.
      albinoMaskedByW,
      // @ts-expect-error -- W, a cause, masks the white spotting.
      bothNotMasked,
      // @ts-expect-error -- albino, a cause, is the TYR class albino.
      bothNotAlbino,
      kitAsItIs,
    ];
    expect(coats).toHaveLength(7);
  });

  test("a coloured coat with the TYR class albino does not compile", () => {
    const albinoColoured = {
      ...WILD_COLOUR,
      kind: "coloured",
      tyr: "albino",
      whiteSpotting: "none",
      longHair: false,
    } as const;
    // @ts-expect-error -- c/c makes the coat white.
    const coat: ColouredCoat = albinoColoured;
    expect(coat.kind).toBe("coloured");
  });

  test("eyes from a KIT pair without W first do not compile", () => {
    const withoutW = { kind: "kitWhite", kit: ["S", "wwt"] } as const;
    const wSecond = { kind: "kitWhite", kit: ["S", "W"] } as const;
    const wFirst = { kind: "kitWhite", kit: ["W", "S"] } as const;
    const eyes: readonly Eyes[] = [
      // @ts-expect-error -- eyes come from the KIT pair only under W.
      withoutW,
      // @ts-expect-error -- the pair is canonical, so W comes first.
      wSecond,
      wFirst,
    ];
    expect(eyes).toHaveLength(3);
  });
});

/** The properties every genotype holds (spec, section 4, "Over many genotypes"). */
function holdsTheProperties(g: Genotype): void {
  const norm = reactionNorm(g);
  const { steps } = norm;
  expect(steps.map((step) => step.kind)).toEqual(STEP_KINDS);
  expect(steps.map((step) => step.loci)).toEqual(STEP_LOCI);
  const stops = steps[0].stops || steps[1].stops;
  expect(norm.coat.kind === "white").toBe(stops);
  expect(steps.map((step) => step.hidden)).toEqual([
    false,
    false,
    stops,
    stops,
    stops,
    stops,
    stops,
    stops,
    stops,
    false,
    false,
  ]);
  expect(reactionNorm(g)).toEqual(norm);
  expect(reactionNorm(canonical(g))).toEqual(norm);
  stepsAgreeWithTheCoat(g, norm);
  stepsCarryTheirAlleles(g, norm);
}

/**
 * Each step's alleles are the canonical pair of each locus it read, and,
 * for O, the alleles of the X chromosomes in canonical order.
 */
function stepsCarryTheirAlleles(g: Genotype, norm: ReactionNorm): void {
  const { autosomes, sexChromosomes } = canonical(g);
  for (const step of norm.steps) {
    expect(step.alleles).toEqual(
      Object.fromEntries(
        step.loci.map((locus) => [
          locus,
          locus === "O" ? sexChromosomes.x.map((x) => x.O) : autosomes[locus],
        ]),
      ),
    );
  }
}

/**
 * Each step's facts are the coat's, or, for a white coat, those of the
 * colour it hides; the pattern step's classes give its pattern by the
 * rule of the spec's section 3, step 5; and the TYR class is albino
 * exactly on c/c.
 */
function stepsAgreeWithTheCoat(g: Genotype, norm: ReactionNorm): void {
  const { coat, eyes, complement, steps } = norm;
  const colour = coat.kind === "white" ? coat.hidden : coat;
  const tyr = coat.kind === "white" ? coat.hidden.tyr : coat.tyr;
  const isCC = g.autosomes.C[0] === "c" && g.autosomes.C[1] === "c";
  if (coat.kind === "white") {
    const causes = [
      ...(steps[0].stops ? ["kit"] : []),
      ...(steps[1].stops ? ["albino"] : []),
    ];
    expect(coat.causes).toEqual(causes);
  }
  expect(steps[1].stops).toBe(isCC);
  expect(steps[2].complement).toBe(complement);
  expect(steps[2].orange).toBe(colour.orange.kind);
  expect(steps[3].eumelanin).toBe(colour.eumelanin);
  expect(steps[3].dilute).toBe(colour.dilute);
  const { pattern, ti, t, sp } = steps[4];
  expect(pattern).toBe(colour.pattern);
  const byRule =
    ti !== "none" ? ti : t === "mackerel" && sp === "spotted" ? "spotted" : t;
  expect(pattern).toBe(byRule);
  expect(steps[5].agouti).toBe(colour.agouti);
  expect(steps[5].hasOrangeArea).toBe(colour.orange.kind !== "none");
  expect(steps[6].silver).toBe(colour.silver);
  expect(steps[7].tyr).toBe(tyr);
  expect(tyr === "albino").toBe(isCC);
  expect(steps[8].whiteSpotting).toBe(colour.whiteSpotting);
  expect(steps[9].longHair).toBe(coat.longHair);
  expect(steps[10].eyes).toEqual(eyes);
}

/** Every pair of the alleles of one locus, in both orders, on a background. */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- L ties the alleles read to the locus whose pair they replace
function withEveryPairOf<L extends AutosomalLocus>(
  background: Autosomes,
  locus: L,
): Autosomes[] {
  const alleles: readonly AlleleOf[L][] = ALLELES[locus];
  return alleles.flatMap((first) =>
    alleles.map((second) => ({ ...background, [locus]: [first, second] })),
  );
}

/** Every sex chromosomes, the X of a female or an XXY cat in both orders. */
const EVERY_SEX_CHROMOSOMES: readonly SexChromosomes[] = [
  { complement: "XY", x: [{ O: "O" }] },
  { complement: "XY", x: [{ O: "o" }] },
  ...(["XX", "XXY"] as const).flatMap((complement) =>
    ALLELES.O.flatMap((first) =>
      ALLELES.O.map((second) => ({
        complement,
        x: [{ O: first }, { O: second }] as const,
      })),
    ),
  ),
];

describe("over many genotypes", () => {
  test("every pair of every locus, on the wild type, a/a and W/wwt, with every X", () => {
    const backgrounds: readonly Autosomes[] = [
      WILD_AUTOSOMES,
      { ...WILD_AUTOSOMES, A: ["a", "a"] },
      { ...WILD_AUTOSOMES, KIT: ["W", "wwt"] },
    ];
    let count = 0;
    for (const background of backgrounds) {
      for (const locus of AUTOSOMAL_LOCI) {
        for (const autosomes of withEveryPairOf(background, locus)) {
          for (const sexChromosomes of EVERY_SEX_CHROMOSOMES) {
            holdsTheProperties({ autosomes, sexChromosomes });
            count += 1;
          }
        }
      }
    }
    // 69 ordered pairs over the ten loci, 3 backgrounds, 10 sex chromosomes.
    expect(count).toBe(2070);
  });

  test(
    "100,000 genotypes drawn from a fixed seed",
    { timeout: 120_000 },
    () => {
      fc.assert(fc.property(genotypeArbitrary, holdsTheProperties), {
        seed: 1,
        numRuns: 100_000,
      });
    },
  );
});
