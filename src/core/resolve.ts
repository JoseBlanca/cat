/**
 * The chain: a genotype to its phenotype and the eleven steps that
 * explain it (`docs/specs/core/genotype-and-resolve.md`, section 3;
 * `docs/architecture.md`, sections 1 and 4).
 *
 * The phenotype holds everything the genotype decides and nothing that
 * chance does: no grade of white, no eye colour drawn, no colour value.
 * `resolve` takes no seed, so the same genotype always gives the same
 * phenotype.
 */

import type { Genotype, Karyotype, SexChromosomes } from "./genotype.ts";
import {
  type Alleles,
  type BClass,
  type CClass,
  classOf,
  inDominanceOrder,
  type KitAllele,
  type KitClass,
  type LocusId,
  type SpClass,
  type TClass,
  type TiClass,
} from "./loci.ts";

/** The type of eumelanin, the B class: black, chocolate or cinnamon. */
export type Eumelanin = BClass;

/**
 * The pattern from Ti, T and Sp. `tickedResidual` is a ticked body with
 * bars on the legs and tail.
 */
export type Pattern =
  "mackerel" | "blotched" | "spotted" | "ticked" | "tickedResidual";

/** The class of *TYR*, the C locus (research, table 2.2). */
export type TyrClass = CClass;

/** The restriction of pigment of a coloured coat: a TYR class but albino. */
export type Restriction = Exclude<TyrClass, "albino">;

/** The white spotting of KIT: its class for the coat but W's white. */
export type WhiteSpotting = Exclude<KitClass, "white">;

/** Silver from I: `silver` with A/–, `smoke` with a/a, or `none`. */
export type Silver = "none" | "silver" | "smoke";

/**
 * Orange, from the X chromosomes at O: `none`, `full`, or `tortie` for a
 * cat with two clones, one orange and one not. A tortoiseshell's patches
 * are `calico`, larger, when the coat has white spotting, and `tortie`
 * otherwise; the research marks the size UNVERIFIED (executive summary,
 * item 18), and `patchSizeCertainty` carries the mark.
 */
export type Orange =
  | { readonly kind: "none" }
  | { readonly kind: "full" }
  | {
      readonly kind: "tortie";
      readonly patchSize: "tortie" | "calico";
      readonly patchSizeCertainty: "unverified";
    };

/** What sets the colour of the coat, before white. */
export interface CoatColour {
  /** The orange state and, for a tortoiseshell, the size of its patches. */
  readonly orange: Orange;
  /** The type of eumelanin. */
  readonly eumelanin: Eumelanin;
  /** Whether D is dilute, which lightens both pigments. */
  readonly dilute: boolean;
  /** Whether A is agouti, which shows the pattern in non-orange areas. */
  readonly agouti: boolean;
  /** The pattern, computed even where it does not show. */
  readonly pattern: Pattern;
  /** Silver or smoke from I. */
  readonly silver: Silver;
}

/** A coat with pigment: its colour, the restriction, the white spotting and the hair. */
export type ColouredCoat = CoatColour & {
  /** A coat with pigment. */
  readonly kind: "coloured";
  /** The TYR class, which a coloured coat never has as albino. */
  readonly restriction: Restriction;
  /** The KIT class of white spotting; the grade is drawn by `realize`. */
  readonly whiteSpotting: WhiteSpotting;
  /** Whether L is long, l/l. */
  readonly longHair: boolean;
};

/**
 * A white coat, white because of W at KIT, of c/c at TYR, or of both,
 * with the colour it hides, which the cat passes on.
 */
export interface WhiteCoat {
  /** A white coat. */
  readonly kind: "white";
  /** The causes of the white, KIT first when both. */
  readonly causes:
    readonly ["kit"] | readonly ["albino"] | readonly ["kit", "albino"];
  /**
   * The colour under the white, with the TYR class, which may be albino,
   * and the white spotting, `maskedByW` when the cat has W.
   */
  readonly hidden: CoatColour & {
    readonly tyr: TyrClass;
    readonly whiteSpotting: WhiteSpotting | "maskedByW";
  };
  /** Whether L is long, l/l; a white cat shows its hair. */
  readonly longHair: boolean;
}

/**
 * The eyes: forced by TYR; under W, from the KIT pair, canonical, which
 * `realize` draws from; or free, the user's choice.
 */
export type Eyes =
  | {
      readonly kind: "forced";
      readonly colour: "blue" | "aqua" | "gold" | "paleBlue";
      readonly by: "TYR";
    }
  | { readonly kind: "kitWhite"; readonly kit: Alleles<KitAllele> }
  | { readonly kind: "free" };

/** The phenotype of a genotype: what the genotype decides, and its steps. */
export interface Phenotype {
  /** The karyotype; the sex is `sexOf(karyotype)`. */
  readonly karyotype: Karyotype;
  /** The coat, coloured or white. */
  readonly coat: ColouredCoat | WhiteCoat;
  /** The eyes. */
  readonly eyes: Eyes;
  /** The eleven steps of the explanation, in order. */
  readonly steps: Steps;
}

/** A part of the coat made by one clone. */
export interface Area {
  /** Whether the clone's X carries O. */
  readonly orange: boolean;
  /** Whether the pattern shows in this area. */
  readonly patternVisible: boolean;
}

/** What every step has: its kind, the loci it read, and whether it is hidden. */
interface Base<K extends string, H extends boolean = boolean> {
  /** The rule of the chain. */
  readonly kind: K;
  /** The loci the step read. */
  readonly loci: readonly LocusId[];
  /** Whether the step describes the colour that a white coat hides. */
  readonly hidden: H;
}

/**
 * The eleven steps of the explanation, in the order of the spec's section
 * 3, each a kind with its facts. `stops` is true when the step makes the
 * coat white, and steps 3 to 9 are then hidden.
 */
export type Steps = readonly [
  /** 1. KIT: its pair, in order of dominance, and whether W makes the coat white. */
  Base<"kit", false> & {
    readonly alleles: Alleles<KitAllele>;
    readonly stops: boolean;
  },
  /** 2. Albino: whether TYR is c/c, which makes the coat white. */
  Base<"albino", false> & { readonly albino: boolean; readonly stops: boolean },
  /** 3. Orange: the karyotype and the orange state from the X chromosomes. */
  Base<"orange"> & {
    readonly karyotype: Karyotype;
    readonly orange: Orange["kind"];
  },
  /** 4. Pigments: the type of eumelanin from B, and dilute from D. */
  Base<"pigments"> & {
    readonly eumelanin: Eumelanin;
    readonly dilute: boolean;
  },
  /** 5. Pattern: the result, and the classes of Ti, T and Sp, kept when hidden. */
  Base<"pattern"> & {
    readonly pattern: Pattern;
    readonly ti: TiClass;
    readonly t: TClass;
    readonly sp: SpClass;
  },
  /** 6. Pattern visibility: whether A is agouti, and whether an orange area shows the pattern anyway. */
  Base<"patternVisibility"> & {
    readonly agouti: boolean;
    readonly hasOrangeArea: boolean;
  },
  /** 7. Silver: silver, smoke or none, from I and A. */
  Base<"silver"> & { readonly silver: Silver },
  /** 8. Colourpoint: the TYR class, on both pigments. */
  Base<"colourpoint"> & { readonly tyr: TyrClass },
  /** 9. White spotting: the KIT class, or `maskedByW` under W. */
  Base<"whiteSpotting"> & {
    readonly whiteSpotting: WhiteSpotting | "maskedByW";
  },
  /** 10. Hair length: whether L is long. */
  Base<"hairLength", false> & { readonly longHair: boolean },
  /** 11. Eyes: forced by TYR, from the KIT pair under W, or free. */
  Base<"eyes", false> & { readonly eyes: Eyes },
];

/**
 * The areas of a coat: one, or two for a tortoiseshell, the orange one
 * first. An orange area always shows the pattern, since O acts
 * downstream of ASIP; a non-orange area shows it when A is agouti
 * (research, section 2.1, rows 4 and 6).
 */
export function areas(
  coat: CoatColour,
): readonly [Area] | readonly [Area, Area] {
  const orange: Area = { orange: true, patternVisible: true };
  const nonOrange: Area = { orange: false, patternVisible: coat.agouti };
  switch (coat.orange.kind) {
    case "none":
      return [nonOrange];
    case "full":
      return [orange];
    case "tortie":
      return [orange, nonOrange];
  }
}

/**
 * The phenotype of a genotype, and the steps that explain it. Never
 * throws.
 *
 * The loci are read in the order of the research, section 2.3: the
 * orange state, the TYR class, KIT, albino, the pigments, the pattern,
 * its visibility, silver, the colourpoint, the white spotting, the hair,
 * and the eyes, which need TYR and KIT. The steps are then listed in the
 * order of the explanation, KIT and albino first.
 */
export function resolve(genotype: Genotype): Phenotype {
  const { autosomes, sexChromosomes } = genotype;
  const { karyotype } = sexChromosomes;

  const orangeKind = orangeOf(sexChromosomes);
  const tyr = classOf("C", autosomes.C);
  const kit = inDominanceOrder("KIT", autosomes.KIT);
  const kitClass = classOf("KIT", kit);
  const byKit = kitClass === "white";
  const albino = tyr === "albino";
  const eumelanin = classOf("B", autosomes.B);
  const dilute = classOf("D", autosomes.D) === "dilute";
  const ti = classOf("Ti", autosomes.Ti);
  const t = classOf("T", autosomes.T);
  const sp = classOf("Sp", autosomes.Sp);
  const pattern = patternOf(ti, t, sp);
  const agouti = classOf("A", autosomes.A) === "agouti";
  const silver = silverOf(classOf("I", autosomes.I) === "silver", agouti);
  const whiteSpotting = kitClass === "white" ? "maskedByW" : kitClass;
  const longHair = classOf("L", autosomes.L) === "long";
  const eyes = eyesOf(tyr, kit, byKit);

  const colour: CoatColour = {
    orange: withPatchSize(orangeKind, whiteSpotting),
    eumelanin,
    dilute,
    agouti,
    pattern,
    silver,
  };
  const coat = coatOf(colour, tyr, whiteSpotting, longHair);
  const hidden = coat.kind === "white";

  return {
    karyotype,
    coat,
    eyes,
    steps: [
      { kind: "kit", loci: ["KIT"], hidden: false, alleles: kit, stops: byKit },
      { kind: "albino", loci: ["C"], hidden: false, albino, stops: albino },
      { kind: "orange", loci: ["O"], hidden, karyotype, orange: orangeKind },
      { kind: "pigments", loci: ["B", "D"], hidden, eumelanin, dilute },
      { kind: "pattern", loci: ["Ti", "T", "Sp"], hidden, pattern, ti, t, sp },
      {
        kind: "patternVisibility",
        loci: ["A"],
        hidden,
        agouti,
        hasOrangeArea: orangeKind !== "none",
      },
      { kind: "silver", loci: ["I", "A"], hidden, silver },
      { kind: "colourpoint", loci: ["C"], hidden, tyr },
      { kind: "whiteSpotting", loci: ["KIT"], hidden, whiteSpotting },
      { kind: "hairLength", loci: ["L"], hidden: false, longHair },
      { kind: "eyes", loci: ["C", "KIT"], hidden: false, eyes },
    ],
  };
}

/**
 * The orange state from the X chromosomes at O: one clone per distinct
 * X, so O alone is `full`, o alone `none`, and O with o a tortoiseshell,
 * in an XX female and an XXY male alike (research, sections 1.2 O and
 * 4.2; section 2.1, row 3).
 */
function orangeOf(sexChromosomes: SexChromosomes): Orange["kind"] {
  const alleles = sexChromosomes.x.map((x) => x.O);
  if (!alleles.includes("O")) {
    return "none";
  }
  return alleles.includes("o") ? "tortie" : "full";
}

/**
 * The orange state with a tortoiseshell's patch size: `calico` with
 * white spotting, low or high, and `tortie` otherwise, gloves and W
 * included (domain spec, Stochastic traits; UNVERIFIED in the research,
 * executive summary, item 18).
 */
function withPatchSize(
  kind: Orange["kind"],
  whiteSpotting: WhiteSpotting | "maskedByW",
): Orange {
  switch (kind) {
    case "none":
    case "full":
      return { kind };
    case "tortie":
      return {
        kind,
        patchSize:
          whiteSpotting === "spottingLow" || whiteSpotting === "spottingHigh"
            ? "calico"
            : "tortie",
        patchSizeCertainty: "unverified",
      };
  }
}

/**
 * The pattern: Ti over T, then Sp turning mackerel into spotted, always
 * computed (research, section 2.1, row 5). Spots from blotched are a
 * breeders' claim the research marks UNVERIFIED (section 1.2 Sp), so Sp
 * leaves blotched as it is.
 */
function patternOf(ti: TiClass, t: TClass, sp: SpClass): Pattern {
  if (ti !== "none") {
    return ti;
  }
  return t === "mackerel" && sp === "spotted" ? "spotted" : t;
}

/**
 * Silver with A/–, smoke with a/a, the same in every area, orange ones
 * included (research, section 2.1, row 7).
 */
function silverOf(inhibitor: boolean, agouti: boolean): Silver {
  if (!inhibitor) {
    return "none";
  }
  return agouti ? "silver" : "smoke";
}

/**
 * The coat: white when TYR is albino or W is at KIT, keeping the colour
 * it hides, which the cat passes on; coloured otherwise (research,
 * section 2.1, rows 1 and 2).
 */
function coatOf(
  colour: CoatColour,
  tyr: TyrClass,
  whiteSpotting: WhiteSpotting | "maskedByW",
  longHair: boolean,
): ColouredCoat | WhiteCoat {
  if (tyr === "albino") {
    return {
      kind: "white",
      causes: whiteSpotting === "maskedByW" ? ["kit", "albino"] : ["albino"],
      hidden: { ...colour, tyr, whiteSpotting },
      longHair,
    };
  }
  if (whiteSpotting === "maskedByW") {
    return {
      kind: "white",
      causes: ["kit"],
      hidden: { ...colour, tyr, whiteSpotting },
      longHair,
    };
  }
  return {
    kind: "coloured",
    ...colour,
    restriction: tyr,
    whiteSpotting,
    longHair,
  };
}

/**
 * The eyes. TYR forces them first, under W too: blue for point, aqua for
 * mink, pale blue for albino, gold for sepia on a coloured cat (research,
 * section 2.1, row 1, and table 2.2). A white sepia cat is not forced,
 * since the research has no data for it (spec, section 5, point 4).
 * Otherwise, under W, the KIT pair, from which `realize` draws; otherwise
 * free.
 */
function eyesOf(tyr: TyrClass, kit: Alleles<KitAllele>, byKit: boolean): Eyes {
  const unforced: Eyes = byKit ? { kind: "kitWhite", kit } : { kind: "free" };
  switch (tyr) {
    case "point":
      return { kind: "forced", colour: "blue", by: "TYR" };
    case "mink":
      return { kind: "forced", colour: "aqua", by: "TYR" };
    case "albino":
      return { kind: "forced", colour: "paleBlue", by: "TYR" };
    case "sepia":
      return byKit ? unforced : { kind: "forced", colour: "gold", by: "TYR" };
    case "full":
      return unforced;
  }
}
