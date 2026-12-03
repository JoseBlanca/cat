/**
 * The chain: a genotype to its reaction norm, what its genes give when
 * they interact, and the eleven steps that explain it
 * (`docs/specs/core/genotype-and-reaction-norm.md`, section 3;
 * `docs/architecture.md`, sections 1 and 4).
 *
 * The reaction norm holds everything the genotype decides and, where
 * chance still decides, the range it decides within; nothing chance
 * draws: no grade of white, no eye colour drawn, no colour value.
 * `reactionNorm` takes no seed, so the same genotype always gives the
 * same reaction norm.
 */

import {
  canonical,
  type Genotype,
  type Complement,
  type SexChromosomes,
} from "./genotype.ts";
import type {
  AlleleOf,
  Alleles,
  AutosomalLocus,
  BClass,
  CClass,
  KitAllele,
  KitClass,
  LocusId,
  OAllele,
  SpClass,
  TClass,
  TiClass,
} from "./loci.ts";
import { ALLELES, classOf, WILD_TYPE } from "./loci.ts";

/** The type of eumelanin, the B class: black, chocolate or cinnamon. */
export type Eumelanin = BClass;

/**
 * The pattern from Ti, T and Sp: Ti over T, then Sp turning mackerel
 * into spotted (research, section 2.1, row 5; section 1.2 Sp).
 * `tickedResidual` is a ticked body with bars on the legs and tail.
 */
export type Pattern =
  "mackerel" | "blotched" | "spotted" | "ticked" | "tickedResidual";

/** The class of *TYR*, the C locus (research, table 2.2). */
export type TyrClass = CClass;

/** The restriction of pigment of a coloured coat: any TYR class except albino. */
export type Restriction = Exclude<TyrClass, "albino">;

/** The white spotting of KIT: any of its classes for the coat except W's white. */
export type WhiteSpotting = Exclude<KitClass, "white">;

/** The white spotting of a white coat's hidden colour: masked under W. */
export type HiddenWhiteSpotting = WhiteSpotting | "maskedByW";

/**
 * An eye colour that TYR forces: blue for point, aqua for mink, gold for
 * sepia, pale blue for albino (research, table 2.2).
 */
export type ForcedEyeColour = "blue" | "aqua" | "gold" | "paleBlue";

/**
 * Silver from I: `silver` with A/–, `smoke` with a/a, or `none`
 * (research, section 2.1, row 7).
 */
export type Silver = "none" | "silver" | "smoke";

/**
 * Orange, from the X chromosomes at O: `none`, `full`, or `tortie` for a
 * cat with two clones, one orange and one not. A tortoiseshell's patches
 * are `large` when the coat has white spotting, low or high, and `small`
 * otherwise; the research marks the size UNVERIFIED (executive summary,
 * item 18), and `patchSizeCertainty` carries the mark.
 */
export type Orange =
  | {
      /** No X carries O: no orange area. */
      readonly kind: "none";
    }
  | {
      /** Every X carries O: the whole coat is orange. */
      readonly kind: "full";
    }
  | {
      /** One X carries O and the other o: orange and non-orange patches. */
      readonly kind: "tortie";
      /** `large` with white spotting, low or high; `small` otherwise. */
      readonly patchSize: "small" | "large";
      /** The research does not confirm the patch size: UNVERIFIED. */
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

/** A coat with pigment: its colour, the TYR class, the white spotting and the hair. */
export type ColouredCoat = CoatColour & {
  /** A coat with pigment. */
  readonly kind: "coloured";
  /** The TYR class, which a coloured coat never has as albino. */
  readonly tyr: Restriction;
  /** The KIT class of white spotting; the grade is drawn by `phenotype`. */
  readonly whiteSpotting: WhiteSpotting;
  /** Whether L is long, l/l. */
  readonly longHair: boolean;
};

/**
 * A white coat, white because of W at KIT, of c/c at TYR, or of both,
 * with the colour it hides, which the cat passes on. It is typed by its
 * cause, so that the hidden colour cannot disagree with it: W masks the
 * white spotting, and c/c is the TYR class albino.
 */
export type WhiteCoat =
  | WhiteOf<readonly ["kit"], Restriction, "maskedByW">
  | WhiteOf<readonly ["albino"], "albino", WhiteSpotting>
  | WhiteOf<readonly ["kit", "albino"], "albino", "maskedByW">;

/**
 * A white coat of the causes `C`, whose hidden colour has a TYR class of
 * `T` and a white spotting of `S`.
 */
interface WhiteOf<C, T extends TyrClass, S extends HiddenWhiteSpotting> {
  /** A white coat. */
  readonly kind: "white";
  /** The causes of the white, KIT first when both. */
  readonly causes: C;
  /**
   * The colour under the white, which the cat passes on, with the TYR
   * class, albino when c/c is a cause, and the white spotting,
   * `maskedByW` when W is.
   */
  readonly hidden: CoatColour & {
    readonly tyr: T;
    readonly whiteSpotting: S;
  };
  /** Whether L is long, l/l; a white cat shows its hair. */
  readonly longHair: boolean;
}

/**
 * The eyes: forced by TYR (research, section 2.1, row 1, and table 2.2);
 * under W, from the KIT pair, which `phenotype` draws from; or free, from the
 * genetic background the user chooses, which stands for the polygenic
 * genes the model leaves out (domain spec, Colour palette, Eyes).
 */
export type Eyes =
  | {
      /** TYR sets the colour, under W too. */
      readonly kind: "forced";
      /** The colour TYR forces. */
      readonly colour: ForcedEyeColour;
      /** The locus that forces it. */
      readonly by: "TYR";
    }
  | {
      /** W at KIT, and no colour forced by TYR. */
      readonly kind: "kitWhite";
      /** The KIT pair in order of dominance, so W first. */
      readonly kit: readonly ["W", KitAllele];
    }
  | {
      /** Nothing in the genotype sets the colour. */
      readonly kind: "free";
    };

/** The reaction norm of a genotype: what the genotype decides, and its steps. */
export interface ReactionNorm {
  /** The complement; the sex is `sexOf(complement)`. */
  readonly complement: Complement;
  /** The coat, coloured or white. */
  readonly coat: ColouredCoat | WhiteCoat;
  /** The eyes. */
  readonly eyes: Eyes;
  /** The eleven steps of the explanation, in order. */
  readonly steps: Steps;
}

/** The kind of a step, `"kit"` to `"eyes"`. */
export type StepKind = Steps[number]["kind"];

/** The step of a kind, with the facts of that kind. */
export type StepOf<K extends StepKind> = Extract<
  Steps[number],
  { readonly kind: K }
>;

/**
 * The step of `kind` in a reaction norm, found by its kind and not by its
 * place, so that a reader does not count to eleven. Every kind is in
 * every norm; a missing one is a defect.
 */
export function stepOf<K extends StepKind>(
  norm: ReactionNorm,
  kind: K,
): StepOf<K> {
  const found = norm.steps.find(
    (step): step is StepOf<K> => step.kind === kind,
  );
  if (found === undefined) {
    throw new Error(`cat_coat defect: no step of the kind ${kind}.`);
  }
  return found;
}

/** A part of the coat made by one clone. */
export interface Area {
  /** Whether the clone's X carries O. */
  readonly orange: boolean;
  /** Whether the pattern shows in this area. */
  readonly patternVisible: boolean;
}

/**
 * The canonical pairs of the loci a step read, in order of dominance;
 * O as the alleles of the X chromosomes, in order of dominance too, one
 * for an XY male. So the screen can show why a pair gives its class
 * without reading the genotype (`docs/architecture.md`, invariant 10).
 */
export type StepAlleles = {
  readonly [L in AutosomalLocus]?: Alleles<AlleleOf[L]>;
} & { readonly O?: readonly OAllele[] };

/**
 * What every step has: its kind, the loci it read with their alleles,
 * and whether it is hidden.
 */
interface Base<K extends string, H extends boolean = boolean> {
  /** The rule of the chain. */
  readonly kind: K;
  /** The loci the step read. */
  readonly loci: readonly LocusId[];
  /** The canonical pair of each locus in `loci`, and nothing else. */
  readonly alleles: StepAlleles;
  /** Whether the step describes the colour that a white coat hides. */
  readonly hidden: H;
}

/**
 * The eleven steps of the explanation, in the order of the spec's section
 * 3, each a kind with its facts. `stops` is true when the step makes the
 * coat white, and steps 3 to 9 are then hidden.
 */
export type Steps = readonly [
  /** 1. KIT: whether W makes the coat white. */
  Base<"kit", false> & {
    /** Whether W is at KIT, which makes the coat white. */
    readonly stops: boolean;
  },
  /** 2. Albino: whether TYR is c/c, which makes the coat white. */
  Base<"albino", false> & {
    /** Whether TYR is c/c, which makes the coat white. */
    readonly stops: boolean;
  },
  /** 3. Orange: the complement and the orange state from the X chromosomes. */
  Base<"orange"> & {
    /** The complement, which fixes how many X chromosomes there are. */
    readonly complement: Complement;
    /** The orange state, without the patch size. */
    readonly orange: Orange["kind"];
  },
  /** 4. Pigments: the type of eumelanin from B, and dilute from D. */
  Base<"pigments"> & {
    /** The type of eumelanin, the B class. */
    readonly eumelanin: Eumelanin;
    /** Whether D is dilute, d/d. */
    readonly dilute: boolean;
  },
  /** 5. Pattern: the result, and the classes of Ti, T and Sp, kept when hidden. */
  Base<"pattern"> & {
    /** The pattern the three classes give. */
    readonly pattern: Pattern;
    /** The Ti class, which decides first. */
    readonly ti: TiClass;
    /** The T class, mackerel or blotched, which Ti may hide. */
    readonly t: TClass;
    /** The Sp class, which turns mackerel into spotted. */
    readonly sp: SpClass;
  },
  /**
   * 6. Pattern visibility: whether A is agouti, and whether the coat has
   * an orange area, which shows the pattern anyway.
   */
  Base<"patternVisibility"> & {
    /** Whether A is agouti, which shows the pattern in non-orange areas. */
    readonly agouti: boolean;
    /** Whether the coat has an orange area at all. */
    readonly hasOrangeArea: boolean;
  },
  /** 7. Silver: silver, smoke or none, from I and A. */
  Base<"silver"> & {
    /** Silver, smoke or none. */
    readonly silver: Silver;
  },
  /** 8. Colourpoint: the TYR class, on both pigments. */
  Base<"colourpoint"> & {
    /** The TYR class, albino included. */
    readonly tyr: TyrClass;
  },
  /** 9. White spotting: the KIT class, or `maskedByW` under W. */
  Base<"whiteSpotting"> & {
    /** The KIT class for the coat, or `maskedByW` under W. */
    readonly whiteSpotting: HiddenWhiteSpotting;
  },
  /** 10. Hair length: whether L is long. */
  Base<"hairLength", false> & {
    /** Whether L is long, l/l. */
    readonly longHair: boolean;
  },
  /** 11. Eyes: forced by TYR, from the KIT pair under W, or free. */
  Base<"eyes", false> & {
    /** The eyes, as the reaction norm has them. */
    readonly eyes: Eyes;
  },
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
 * The reaction norm of a genotype, and the steps that explain it. Never
 * throws.
 *
 * The loci are read in the order of the research, section 2.3: the
 * orange state, the TYR class, KIT, albino, the pigments, the pattern,
 * its visibility, silver, the colourpoint, the white spotting, the hair,
 * and the eyes, which need TYR and KIT. The steps are then listed in the
 * order of the explanation, KIT and albino first.
 */
export function reactionNorm(genotype: Genotype): ReactionNorm {
  const { autosomes, sexChromosomes } = canonical(genotype);
  const { complement } = sexChromosomes;
  const xAlleles = sexChromosomes.x.map((x) => x.O);

  const orangeKind = orangeOf(sexChromosomes);
  const tyr = classOf("C", autosomes.C);
  const kit = autosomes.KIT;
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
  const whiteSpotting: HiddenWhiteSpotting =
    kitClass === "white" ? "maskedByW" : kitClass;
  const longHair = classOf("L", autosomes.L) === "long";
  const eyes = eyesOf(tyr, kit);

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
    complement,
    coat,
    eyes,
    steps: [
      {
        kind: "kit",
        loci: ["KIT"],
        alleles: { KIT: kit },
        hidden: false,
        stops: byKit,
      },
      {
        kind: "albino",
        loci: ["C"],
        alleles: { C: autosomes.C },
        hidden: false,
        stops: albino,
      },
      {
        kind: "orange",
        loci: ["O"],
        alleles: { O: xAlleles },
        hidden,
        complement,
        orange: orangeKind,
      },
      {
        kind: "pigments",
        loci: ["B", "D"],
        alleles: { B: autosomes.B, D: autosomes.D },
        hidden,
        eumelanin,
        dilute,
      },
      {
        kind: "pattern",
        loci: ["Ti", "T", "Sp"],
        alleles: { Ti: autosomes.Ti, T: autosomes.T, Sp: autosomes.Sp },
        hidden,
        pattern,
        ti,
        t,
        sp,
      },
      {
        kind: "patternVisibility",
        loci: ["A"],
        alleles: { A: autosomes.A },
        hidden,
        agouti,
        hasOrangeArea: orangeKind !== "none",
      },
      {
        kind: "silver",
        loci: ["I", "A"],
        alleles: { I: autosomes.I, A: autosomes.A },
        hidden,
        silver,
      },
      {
        kind: "colourpoint",
        loci: ["C"],
        alleles: { C: autosomes.C },
        hidden,
        tyr,
      },
      {
        kind: "whiteSpotting",
        loci: ["KIT"],
        alleles: { KIT: kit },
        hidden,
        whiteSpotting,
      },
      {
        kind: "hairLength",
        loci: ["L"],
        alleles: { L: autosomes.L },
        hidden: false,
        longHair,
      },
      {
        kind: "eyes",
        loci: ["C", "KIT"],
        alleles: { C: autosomes.C, KIT: kit },
        hidden: false,
        eyes,
      },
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
 * The orange state with a tortoiseshell's patch size: `large` with
 * white spotting, low or high, and `small` otherwise, gloves and W
 * included (domain spec, Stochastic traits; UNVERIFIED in the research,
 * executive summary, item 18).
 */
function withPatchSize(
  kind: Orange["kind"],
  whiteSpotting: HiddenWhiteSpotting,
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
            ? "large"
            : "small",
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
  whiteSpotting: HiddenWhiteSpotting,
  longHair: boolean,
): ColouredCoat | WhiteCoat {
  if (tyr === "albino") {
    return whiteSpotting === "maskedByW"
      ? {
          kind: "white",
          causes: ["kit", "albino"],
          hidden: { ...colour, tyr, whiteSpotting },
          longHair,
        }
      : {
          kind: "white",
          causes: ["albino"],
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
    tyr,
    whiteSpotting,
    longHair,
  };
}

/**
 * The eyes. TYR forces them first, under W too: blue for point, aqua for
 * mink, pale blue for albino, gold for sepia on a coloured cat (research,
 * section 2.1, row 1, and table 2.2). A white sepia cat is not forced,
 * since the research has no data for it (spec, section 5, point 4).
 * Otherwise, under W, the KIT pair, from which `phenotype` draws; otherwise
 * free.
 *
 * @param kit the KIT pair in order of dominance, so W first when the cat
 *   has W.
 */
function eyesOf(tyr: TyrClass, kit: Alleles<KitAllele>): Eyes {
  const [first, second] = kit;
  const byKit = first === "W";
  const unforced: Eyes = byKit
    ? { kind: "kitWhite", kit: [first, second] }
    : { kind: "free" };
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

/**
 * How sure the research is of what an answer of `allelesInView` says
 * beyond "in this cat" and "hidden": `inferred`, research 11.3's "cat,
 * inferred"; `suggested`, research 11.2's "suggested by the data";
 * `shown`, research 11.3's "shown in cats" (`docs/specs/data/gene-pages.md`,
 * section 3).
 */
export type InViewMark = "inferred" | "suggested" | "shown";

/**
 * An allele the cat carries at a locus, and whether it shows in the cat
 * (`docs/specs/ui/genotype-editor.md`, section 7, "Shows or hidden").
 */
export interface AlleleInView<L extends LocusId> {
  /** The allele, once even when the cat carries two copies. */
  readonly allele: AlleleOf[L];
  /** Whether the allele shows anywhere in the coat; false when it is hidden. */
  readonly shows: boolean;
  /**
   * On a tortoiseshell with a coloured coat, the kind of patch where the
   * allele is hidden while it shows in the other; null otherwise.
   */
  readonly hiddenIn: AreaKind | null;
  /**
   * The marks of the rule that hides it, everywhere or in `hiddenIn`,
   * when the research does not show that hiding in cats; empty when it
   * shows everywhere, or is hidden by dominance or by a rule shown in
   * cats. The diagram of the gene pages writes them.
   */
  readonly hiddenMarks: readonly HidingMark[];
  /**
   * What hides the allele, everywhere or in `hiddenIn`, other than
   * dominance: W or c/c in a white coat, or the rules in force in an area
   * of a coloured coat; empty when it shows, or is hidden by dominance
   * alone. An allele hidden by dominance and by another rule names that
   * rule (`docs/specs/core/inference.md`, section 2, and its decided
   * point 1).
   */
  readonly hiddenBy: readonly HidingCause[];
  /**
   * Whether the allele, hidden in the coat, changes the odds of blue
   * eyes: the partner of W in W/w+, W/S and W/w^g, when the eyes step
   * leaves the eyes to the KIT pair.
   */
  readonly changesEyeOdds: boolean;
  /**
   * Whether the allele, hidden in the coat, acts on the eyes: C in a cat
   * with W whose eyes the eyes step leaves to the KIT pair, since C is
   * what keeps TYR from forcing them, as c^s/c^s would (research, section
   * 11.3, KIT: "W hides all coat loci, not TYR's effect on eyes").
   */
  readonly actsOnEyes: boolean;
  /**
   * `suggested` with `changesEyeOdds` (research, section 11.2, KIT;
   * `gene-pages.md`, Decision 14); `shown` with `actsOnEyes` (research,
   * section 11.3, C and KIT); `inferred` for an allele of B hidden by a
   * coat orange all over and by no white coat (research, section 11.3,
   * O); null otherwise.
   */
  readonly mark: InViewMark | null;
}

/**
 * A kind of patch of a tortoiseshell's coat: where the X with O stayed
 * active, or where the X with o did (research, section 1.2, O).
 */
export type AreaKind = "orange" | "nonOrange";

/**
 * The research's mark of a hiding it does not show in cats
 * (`docs/specs/apps/genes/diagram.md`, section 3, "The marks of a
 * hiding"): `inferred`, it follows from what is known but nobody compared
 * the cats; `classical`, from breeding studies made before DNA;
 * `unverified`, no source shows it; `stated`, the source states it
 * without the count that shows it; `assumed`, assumed by this site so as
 * to draw the cat.
 */
export type HidingMark =
  "inferred" | "classical" | "unverified" | "stated" | "assumed";

/**
 * What hides every allele of a locus, other than dominance: `kit`, W
 * making the coat white; `albino`, c/c making it white; or a rule of an
 * area of a coloured coat (`docs/specs/core/inference.md`, section 2).
 */
export type HidingCause = "kit" | "albino" | Rule;

/**
 * The alleles the cat carries at `locus`, in order of dominance, each
 * with whether it shows, read from the reaction norm and its steps and
 * never from the genotype (`docs/architecture.md`, invariant 10;
 * `docs/specs/ui/genotype-editor.md`, section 7). An allele is hidden for
 * one of these causes:
 * - dominance: in a pair x/y, x is hidden when the class of x/y equals
 *   the class of y/y, or, when x is not the wild type, the class of y
 *   with the wild type: a in A/a, c in c^s/c, w^g in S/w^g (research,
 *   sections 1.2 and 2.2);
 * - W: when the KIT step makes the coat white, every allele of a locus
 *   whose steps are all hidden is hidden, O, B, D, Ti, T, Sp, A and I,
 *   and C's too unless TYR forces the eyes (research, section 2.1, rows 1
 *   and 2);
 * - c/c: the same when the albino step makes the coat white; c itself
 *   shows, and so does KIT's pair under W, but under c/c alone KIT's
 *   alleles are hidden too, since an albino coat shows no white spotting;
 * - in each area of a coloured coat (`areas`): a/a hides T, Ti and Sp
 *   where the pattern does not show, an area that is not orange;
 *   Ti^A/Ti^A and Ti^A/Ti+ hide T and Sp, and a blotched T class hides
 *   Sp, which acts on mackerel alone (research, section 2.1, rows 5 and
 *   6); an orange area hides B, since TYRP1 acts on eumelanin alone, and
 *   A unless the cat has silver (research, section 11.3, O; section 2.1,
 *   row 7).
 *
 * A locus hidden in every area is hidden; on a tortoiseshell, one hidden
 * in one kind of patch alone shows, and `hiddenIn` names that kind. A
 * hiding the research does not show in cats carries its marks
 * (`docs/specs/apps/genes/diagram.md`, section 3, "The marks of a
 * hiding"): of the rules in force in an area, one with no mark wins, else
 * the first of `RULES`; a locus hidden in both kinds of patch takes the
 * marks of each, since its hiding in one rests on that one's rule. An
 * allele hidden by dominance carries none. `hiddenBy` names the causes
 * other than dominance: the white coat's, W and c/c, or every rule in
 * force where the locus is hidden, in the order of `RULES`.
 *
 * A cat with W and c/c is white for two reasons, and both W and c show.
 *
 * Three answers say more (decided by the owner on 2 December 2026): the
 * partner of a single W, hidden in the coat, changes the odds of blue
 * eyes when TYR does not force them, `changesEyeOdds` with the mark
 * `suggested`; C, under W when TYR does not force the eyes, is hidden in
 * the coat and acts on the eyes, `actsOnEyes` with the mark `shown`; and
 * the alleles of B that an orange coat hides, and no white coat, carry
 * the mark `inferred`.
 *
 * Never throws for a norm made by `reactionNorm`.
 */
export function allelesInView<L extends LocusId>(
  norm: ReactionNorm,
  locus: L,
): readonly AlleleInView<L>[] {
  const { carried, hiddenByDominance } = pairAt(norm, locus);
  const where = hidingOf(norm, locus);
  // B under orange is inferred (research, section 11.3, O); a white coat
  // that hides it too is shown in cats, and its reason holds. In a
  // coloured coat only an orange coat hides B everywhere.
  const inferred =
    locus === "B" && where.kind === "hidden" && norm.coat.kind !== "white";
  const partnerOfW = partnerOfWForEyes(norm);
  const eyesLeftToKit = stepOf(norm, "eyes").eyes.kind === "kitWhite";
  return ALLELES[locus]
    .filter((allele) => carried.includes(allele))
    .map((allele): AlleleInView<L> => {
      const changesEyeOdds = locus === "KIT" && allele === partnerOfW;
      // C under W keeps TYR from forcing the eyes, as c^s/c^s would;
      // a white sepia's eyes are left to KIT for want of data, and cb
      // says nothing of them (research, section 11.3, C and KIT).
      const actsOnEyes = locus === "C" && allele === "C" && eyesLeftToKit;
      const eyesAndMark = {
        changesEyeOdds,
        actsOnEyes,
        mark: changesEyeOdds
          ? ("suggested" as const)
          : actsOnEyes
            ? ("shown" as const)
            : inferred
              ? ("inferred" as const)
              : null,
      };
      // The rules other than dominance hide every allele of the locus,
      // so one hidden by dominance names them too.
      const hiddenBy = where.kind === "shows" ? [] : where.by;
      if (hiddenByDominance.has(allele)) {
        return {
          allele,
          shows: false,
          hiddenIn: null,
          hiddenMarks: [],
          hiddenBy,
          ...eyesAndMark,
        };
      }
      switch (where.kind) {
        case "shows":
          return {
            allele,
            shows: true,
            hiddenIn: null,
            hiddenMarks: [],
            hiddenBy,
            ...eyesAndMark,
          };
        case "hidden":
          return {
            allele,
            shows: false,
            hiddenIn: null,
            hiddenMarks: where.marks,
            hiddenBy,
            ...eyesAndMark,
          };
        case "hiddenIn":
          return {
            allele,
            shows: true,
            hiddenIn: where.area,
            hiddenMarks: where.marks,
            hiddenBy,
            ...eyesAndMark,
          };
      }
    });
}

/**
 * Where the rules other than dominance hide every allele of a locus: in
 * no area, in every area, or in one kind of patch of a tortoiseshell;
 * with the marks of the hiding and its causes.
 */
type Hiding =
  | { readonly kind: "shows" }
  | {
      readonly kind: "hidden";
      readonly marks: readonly HidingMark[];
      readonly by: readonly HidingCause[];
    }
  | {
      readonly kind: "hiddenIn";
      readonly area: AreaKind;
      readonly marks: readonly HidingMark[];
      readonly by: readonly HidingCause[];
    };

/**
 * The rules that hide every allele of a locus in one area of a coloured
 * coat, in the order of the spec's table of marks, each with its marks;
 * the rules shown in cats, with none, after them.
 */
export type Rule =
  | "orangeHidesB"
  | "tickedHidesSp"
  | "tickedHidesT"
  | "residualHidesTAndSp"
  | "blotchedHidesSp"
  | "solidHidesPattern"
  | "orangeHidesA";

/** The marks of each rule (`diagram.md`, section 3, "The marks of a hiding"). */
const RULE_MARKS: Readonly<Record<Rule, readonly HidingMark[]>> = {
  // Research 11.3, O, "cat, inferred"; 11.5.
  orangeHidesB: ["inferred"],
  // Research 11.3, Ti, "classical; not tested with mapped loci (UNVERIFIED)".
  tickedHidesSp: ["classical", "unverified"],
  // Research 2.1, row 5: the chain's model for the heterozygote.
  residualHidesTAndSp: ["assumed"],
  // Research 11.4, Sp: on T^M only, UNVERIFIED.
  blotchedHidesSp: ["assumed"],
  // Research 11.3, A, shown in cats.
  solidHidesPattern: [],
  // Research 11.3, T, "cat, stated by [R14]… no cross was counted".
  tickedHidesT: ["stated"],
  // Research 11.3, O, shown in cats.
  orangeHidesA: [],
};

/** The rules in the order of the table of marks: the first marked one wins. */
const RULES: readonly Rule[] = [
  "orangeHidesB",
  "tickedHidesSp",
  "tickedHidesT",
  "residualHidesTAndSp",
  "blotchedHidesSp",
  "solidHidesPattern",
  "orangeHidesA",
];

/**
 * Where the rules other than dominance hide `locus`: the white coat's in
 * the whole cat, and those of each area of a coloured coat.
 */
function hidingOf(norm: ReactionNorm, locus: LocusId): Hiding {
  const { coat } = norm;
  if (coat.kind === "white") {
    if (!maskedByWhite(norm, locus)) {
      return { kind: "shows" };
    }
    // c/c hides O by the biochemistry, which the research infers
    // (section 11.3, C); W hides it in cats, and is surest when both act.
    const inferred = locus === "O" && !stepOf(norm, "kit").stops;
    return {
      kind: "hidden",
      marks: inferred ? ["inferred"] : [],
      by: coat.causes,
    };
  }
  const inAreas = areas(coat).map((area) => {
    const rules = rulesIn(norm, locus, area);
    return {
      kind: area.orange ? ("orange" as const) : ("nonOrange" as const),
      marks: marksOfRules(rules),
      rules,
    };
  });
  const hiddenAreas = inAreas.flatMap((area) =>
    area.marks === null
      ? []
      : [{ kind: area.kind, marks: area.marks, rules: area.rules }],
  );
  const [first] = hiddenAreas;
  if (first === undefined) {
    return { kind: "shows" };
  }
  if (hiddenAreas.length < inAreas.length) {
    return {
      kind: "hiddenIn",
      area: first.kind,
      marks: first.marks,
      by: RULES.filter((rule) => first.rules.includes(rule)),
    };
  }
  const marks = hiddenAreas.flatMap((area) => area.marks);
  const rules = hiddenAreas.flatMap((area) => area.rules);
  return {
    kind: "hidden",
    marks: RULE_MARK_ORDER.filter((mark) => marks.includes(mark)),
    by: RULES.filter((rule) => rules.includes(rule)),
  };
}

/** The marks in the order they are written, as `HidingMark` lists them. */
const RULE_MARK_ORDER: readonly HidingMark[] = [
  "inferred",
  "classical",
  "unverified",
  "stated",
  "assumed",
];

/**
 * The marks of the surest of `rules`: none when a rule with no mark is
 * among them, else those of the first; null when no rule is in force.
 */
function marksOfRules(rules: readonly Rule[]): readonly HidingMark[] | null {
  if (rules.length === 0) return null;
  if (rules.some((rule) => RULE_MARKS[rule].length === 0)) return [];
  const first = RULES.find((rule) => rules.includes(rule));
  return first === undefined ? [] : RULE_MARKS[first];
}

/**
 * The rules that hide every allele of `locus` in `area` of a coloured
 * coat, read from the steps of the pattern and of silver: the pattern's
 * epistasis, the same in every area but for a/a, which hides it only
 * where it does not show; and orange's, in an orange area.
 */
function rulesIn(norm: ReactionNorm, locus: LocusId, area: Area): Rule[] {
  const { ti, t } = stepOf(norm, "pattern");
  const solid = !area.patternVisible;
  const rules: Rule[] = [];
  switch (locus) {
    case "Ti":
      if (solid) rules.push("solidHidesPattern");
      break;
    case "T":
      if (solid) rules.push("solidHidesPattern");
      if (ti === "ticked") rules.push("tickedHidesT");
      if (ti === "tickedResidual") rules.push("residualHidesTAndSp");
      break;
    case "Sp":
      if (solid) rules.push("solidHidesPattern");
      if (ti === "ticked") rules.push("tickedHidesSp");
      if (ti === "tickedResidual") rules.push("residualHidesTAndSp");
      if (t === "blotched") rules.push("blotchedHidesSp");
      break;
    case "B":
      if (area.orange) rules.push("orangeHidesB");
      break;
    case "A":
      if (area.orange && stepOf(norm, "silver").silver === "none") {
        rules.push("orangeHidesA");
      }
      break;
    case "O":
    case "C":
    case "D":
    case "I":
    case "KIT":
    case "L":
      break;
  }
  return rules;
}

/**
 * The partner of a single W when the eyes step leaves the eyes to the KIT
 * pair, the one whose dose changes the odds of blue eyes (a W/W cat has
 * other odds than a W/w+, W/S or W/w^g one; research, section 11.2, KIT,
 * suggested by the data); null when the cat has no W, has W/W, or TYR
 * forces its eyes.
 */
function partnerOfWForEyes(norm: ReactionNorm): KitAllele | null {
  const { eyes } = stepOf(norm, "eyes");
  if (eyes.kind !== "kitWhite") return null;
  const [, partner] = eyes.kit;
  return partner === "W" ? null : partner;
}

/** The alleles of a locus read from the steps, and those its dominance hides. */
interface PairInView {
  /** The alleles the cat carries at the locus. */
  readonly carried: readonly string[];
  /** The alleles whose pair has the class of the other allele's homozygote. */
  readonly hiddenByDominance: ReadonlySet<string>;
}

/**
 * The alleles of `locus` as a step read them, and those its dominance
 * hides. Each autosomal locus is read from a step that is in every norm;
 * a step without the pair of its locus is a defect.
 */
function pairAt(norm: ReactionNorm, locus: LocusId): PairInView {
  switch (locus) {
    case "O":
      return {
        carried: stepOf(norm, "orange").alleles.O ?? missing(locus),
        hiddenByDominance: new Set(),
      };
    case "A":
      return dominanceOf(
        stepOf(norm, "patternVisibility").alleles.A ?? missing(locus),
        WILD_TYPE.A,
        (pair) => classOf("A", pair),
      );
    case "B":
      return dominanceOf(
        stepOf(norm, "pigments").alleles.B ?? missing(locus),
        WILD_TYPE.B,
        (pair) => classOf("B", pair),
      );
    case "C":
      return dominanceOf(
        stepOf(norm, "colourpoint").alleles.C ?? missing(locus),
        WILD_TYPE.C,
        (pair) => classOf("C", pair),
      );
    case "D":
      return dominanceOf(
        stepOf(norm, "pigments").alleles.D ?? missing(locus),
        WILD_TYPE.D,
        (pair) => classOf("D", pair),
      );
    case "I":
      return dominanceOf(
        stepOf(norm, "silver").alleles.I ?? missing(locus),
        WILD_TYPE.I,
        (pair) => classOf("I", pair),
      );
    case "T":
      return dominanceOf(
        stepOf(norm, "pattern").alleles.T ?? missing(locus),
        WILD_TYPE.T,
        (pair) => classOf("T", pair),
      );
    case "Ti":
      return dominanceOf(
        stepOf(norm, "pattern").alleles.Ti ?? missing(locus),
        WILD_TYPE.Ti,
        (pair) => classOf("Ti", pair),
      );
    case "Sp":
      return dominanceOf(
        stepOf(norm, "pattern").alleles.Sp ?? missing(locus),
        WILD_TYPE.Sp,
        (pair) => classOf("Sp", pair),
      );
    case "KIT":
      return dominanceOf(
        stepOf(norm, "whiteSpotting").alleles.KIT ?? missing(locus),
        WILD_TYPE.KIT,
        (pair) => classOf("KIT", pair),
      );
    case "L":
      return dominanceOf(
        stepOf(norm, "hairLength").alleles.L ?? missing(locus),
        WILD_TYPE.L,
        (pair) => classOf("L", pair),
      );
  }
}

/** A defect: a step that read a locus without its pair. */
function missing(locus: LocusId): never {
  throw new Error(`cat_coat defect: no step holds the pair of ${locus}.`);
}

/**
 * The pair x/y with the alleles its dominance hides. x is hidden when the
 * class of x/y equals the class of y/y; or when x is not the wild type
 * and x/y has the class of y with the wild type, so that w^g is hidden in
 * S/w^g, which has the class of S/w+ (decided on 1 December 2026,
 * `genotype-editor.md`, section 7). A homozygote hides nothing.
 */
function dominanceOf<X extends string>(
  pair: Alleles<X>,
  wildType: X,
  classOfPair: (pair: Alleles<X>) => string,
): PairInView {
  const [first, second] = pair;
  const ofPair = classOfPair(pair);
  const hides = (x: X, y: X): boolean =>
    classOfPair([y, y]) === ofPair ||
    (x !== wildType && classOfPair([y, wildType]) === ofPair);
  const hidden = new Set<string>();
  if (first !== second) {
    if (hides(first, second)) {
      hidden.add(first);
    }
    if (hides(second, first)) {
      hidden.add(second);
    }
  }
  return { carried: pair, hiddenByDominance: hidden };
}

/**
 * Whether a white coat hides every allele of `locus`: when W or c/c makes
 * the coat white, a locus whose steps are all hidden; and, under W alone,
 * C, unless TYR forces the eyes.
 */
function maskedByWhite(norm: ReactionNorm, locus: LocusId): boolean {
  const byKit = stepOf(norm, "kit").stops;
  const byAlbino = stepOf(norm, "albino").stops;
  if (!byKit && !byAlbino) {
    return false;
  }
  const stepsOfLocus = norm.steps.filter((step) => step.loci.includes(locus));
  if (stepsOfLocus.every((step) => step.hidden)) {
    return true;
  }
  switch (locus) {
    case "C":
      return !byAlbino && stepOf(norm, "eyes").eyes.kind !== "forced";
    case "KIT":
      // An albino coat shows no white spotting, and its eyes are forced by
      // TYR; under W the KIT pair is what makes the coat white.
      return !byKit;
    case "O":
    case "A":
    case "B":
    case "D":
    case "I":
    case "T":
    case "Ti":
    case "Sp":
    case "L":
      return false;
  }
}
