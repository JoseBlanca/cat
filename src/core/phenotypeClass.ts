/**
 * The phenotype class: what of a reaction norm can be seen in a cat, with
 * every part the chain hides left out, so that two cats of one class look
 * the same but for what chance draws, the grade of white, the eyes of a
 * white cat, the warmth of the coat, the patches of a tortoiseshell
 * (`docs/specs/core/cross.md`, section 1, "The phenotype class";
 * `docs/designs/cross-simulator.md`, D11).
 *
 * It reads the reaction norm alone, which holds no seed, so a class is the
 * same for every environment (`docs/architecture.md`, invariant 1). The
 * cross groups its kittens by it; the problems for class will ask it of a
 * single genotype.
 */

import {
  areas,
  type Eumelanin,
  type Orange,
  type Pattern,
  type ReactionNorm,
  type Restriction,
  type Silver,
} from "./reactionNorm.ts";

/**
 * The white spotting a class holds: none; gloves, w<sup>g</sup>/w<sup>g</sup>;
 * one copy of S, S/w⁺ and S/w<sup>g</sup>, `spottingLow`; two, S/S,
 * `spottingHigh`. The two of S are two classes, though their amounts of
 * white overlap (module spec, decision 7; research, sections 4.5 and 11.2).
 */
export type WhiteOfClass = "none" | "gloves" | "spottingLow" | "spottingHigh";

/**
 * A phenotype class:
 * - `white`: a coat white by W, without c/c, whatever its eyes (module
 *   spec, decision 5; research, section 2.1, row 1);
 * - `albino`: a coat white by c/c, with W or without (decision 5;
 *   research, section 11.3, C);
 * - `coloured`: a coat with pigment, each part as the table of the module
 *   spec's section 1 has it, a hidden part `null`.
 * A white or albino class shows nothing of the coat but the hair.
 */
export type PhenotypeClass =
  | {
      readonly kind: "white";
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    }
  | {
      readonly kind: "albino";
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    }
  | {
      readonly kind: "coloured";
      /** No orange, orange all over, or a tortoiseshell. */
      readonly orange: Orange["kind"];
      /** The type of eumelanin; null when the coat is orange all over, which hides B. */
      readonly eumelanin: Eumelanin | null;
      /** Whether the coat is dilute, d/d, which acts on both pigments. */
      readonly dilute: boolean;
      /**
       * Whether A is agouti; null when the coat is orange all over, which
       * hides A, with silver too (decision 6; research, executive summary,
       * item 16).
       */
      readonly agouti: boolean | null;
      /** The pattern; null when no area of the coat shows it. */
      readonly pattern: Pattern | null;
      /**
       * Where the pattern shows: the whole coat, or the orange patches
       * alone of an a/a tortoiseshell; null with `pattern`.
       */
      readonly patternIn: "coat" | "orangePatches" | null;
      /**
       * Silver, smoke or none; on a coat orange all over with I,
       * `silverOrSmoke`, and never `silver` or `smoke`, since a red silver
       * tabby and a red smoke look alike and are one class (decision 6;
       * research, executive summary, item 16).
       */
      readonly silver: Silver | "silverOrSmoke";
      /** Full colour, sepia, mink or point (research, table 2.2). */
      readonly tyr: Restriction;
      /** The white spotting. */
      readonly white: WhiteOfClass;
      /** Whether the hair is long, l/l. */
      readonly longHair: boolean;
    };

/**
 * What of the reaction norm `norm` can be seen, every hidden part null
 * (module spec, section 1, the table of parts). Never throws for a norm
 * made by `reactionNorm`.
 */
export function phenotypeClass(norm: ReactionNorm): PhenotypeClass {
  const { coat } = norm;
  if (coat.kind === "white") {
    // c/c with or without W is albino, W alone white (decision 5).
    return {
      kind: coat.hidden.tyr === "albino" ? "albino" : "white",
      longHair: coat.longHair,
    };
  }
  const orangeAll = coat.orange.kind === "full";
  const visible = areas(coat).map((area) => area.patternVisible);
  const shows = visible.some(Boolean);
  return {
    kind: "coloured",
    orange: coat.orange.kind,
    // An orange coat hides B, and A with silver too (research, section
    // 11.3, O; decision 6).
    eumelanin: orangeAll ? null : coat.eumelanin,
    dilute: coat.dilute,
    agouti: orangeAll ? null : coat.agouti,
    pattern: shows ? coat.pattern : null,
    patternIn: shows
      ? visible.every(Boolean)
        ? "coat"
        : "orangePatches"
      : null,
    silver: orangeAll && coat.silver !== "none" ? "silverOrSmoke" : coat.silver,
    tyr: coat.tyr,
    white: coat.whiteSpotting,
    longHair: coat.longHair,
  };
}

/**
 * A stable text key of a class, equal exactly when the classes are equal:
 * "white|short", "coloured|none|black|dense|agouti|mackerel|coat|none|full|none|short".
 */
export function phenotypeClassKey(c: PhenotypeClass): string {
  const hair = c.longHair ? "long" : "short";
  switch (c.kind) {
    case "white":
    case "albino":
      return `${c.kind}|${hair}`;
    case "coloured":
      return [
        c.kind,
        c.orange,
        c.eumelanin ?? "-",
        c.dilute ? "dilute" : "dense",
        c.agouti === null ? "-" : c.agouti ? "agouti" : "nonAgouti",
        c.pattern ?? "-",
        c.patternIn ?? "-",
        c.silver,
        c.tyr,
        c.white,
        hair,
      ].join("|");
  }
}
