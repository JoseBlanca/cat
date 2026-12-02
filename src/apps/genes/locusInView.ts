/**
 * Where a locus shows in one cat, for the diagram of the index
 * (`docs/specs/apps/genes/diagram.md`, section 3, "What the diagram
 * reads"): gathered from `allelesInView` of the core, by no rule of its
 * own (`docs/architecture.md`, invariant 10). A locus is hidden in this
 * cat when no allele it carries shows; hidden in one kind of patch of a
 * tortoiseshell when every allele that shows is hidden there; else it
 * shows. A locus whose alleles are all hidden in the coat, but one of
 * which acts on the eyes, C under W, is not hidden: it acts on the eyes,
 * as the gene panel says (`docs/specs/ui/genotype-editor.md`, section 7,
 * "C under W acts on the eyes").
 */
import type { LocusId } from "../../core/loci.ts";
import {
  allelesInView,
  type AreaKind,
  type HidingMark,
  type ReactionNorm,
} from "../../core/reactionNorm.ts";
import { diagramOrder } from "./diagram.ts";

/** Where a locus shows in one cat. */
export type LocusInView =
  | { readonly kind: "shows" }
  /** Hidden in the coat, and acting on the eyes; shown in cats. */
  | { readonly kind: "actsOnEyes" }
  | { readonly kind: "hidden"; readonly marks: readonly HidingMark[] }
  | {
      readonly kind: "hiddenIn";
      readonly area: AreaKind;
      readonly marks: readonly HidingMark[];
    };

/** The marks in the order the core lists them. */
const MARK_ORDER: readonly HidingMark[] = [
  "inferred",
  "classical",
  "unverified",
  "stated",
  "assumed",
];

/** The marks of `lists` together, each once, in their order. */
function marksOf(lists: readonly (readonly HidingMark[])[]): HidingMark[] {
  const all = lists.flat();
  return MARK_ORDER.filter((mark) => all.includes(mark));
}

/** The state of one locus in the cat of `norm`. */
export function locusInView(norm: ReactionNorm, locus: LocusId): LocusInView {
  const alleles = allelesInView(norm, locus);
  const showing = alleles.filter(({ shows }) => shows);
  if (showing.length === 0) {
    if (alleles.some(({ actsOnEyes }) => actsOnEyes)) {
      return { kind: "actsOnEyes" };
    }
    return {
      kind: "hidden",
      marks: marksOf(alleles.map(({ hiddenMarks }) => hiddenMarks)),
    };
  }
  const [first] = showing;
  const area = first?.hiddenIn ?? null;
  if (area !== null && showing.every(({ hiddenIn }) => hiddenIn === area)) {
    return {
      kind: "hiddenIn",
      area,
      marks: marksOf(showing.map(({ hiddenMarks }) => hiddenMarks)),
    };
  }
  return { kind: "shows" };
}

/** A locus that is hidden, with the marks of its hiding. */
export interface HiddenLocus {
  readonly locus: LocusId;
  readonly marks: readonly HidingMark[];
}

/** The loci a cat hides, in the order of the diagram, for its announcement. */
export interface HiddenLoci {
  /** Those hidden in the whole cat. */
  readonly hidden: readonly HiddenLocus[];
  /** Those hidden in the orange patches alone. */
  readonly orange: readonly HiddenLocus[];
  /** Those hidden in the non-orange patches alone. */
  readonly nonOrange: readonly HiddenLocus[];
}

/** The loci the cat of `norm` hides, grouped as the announcement says them. */
export function hiddenLoci(norm: ReactionNorm): HiddenLoci {
  const hidden: HiddenLocus[] = [];
  const orange: HiddenLocus[] = [];
  const nonOrange: HiddenLocus[] = [];
  for (const locus of diagramOrder()) {
    const state = locusInView(norm, locus);
    switch (state.kind) {
      case "shows":
      case "actsOnEyes":
        break;
      case "hidden":
        hidden.push({ locus, marks: state.marks });
        break;
      case "hiddenIn":
        (state.area === "orange" ? orange : nonOrange).push({
          locus,
          marks: state.marks,
        });
        break;
    }
  }
  return { hidden, orange, nonOrange };
}
