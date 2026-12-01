/**
 * The blocks of the genotype editor (`docs/specs/ui/genotype-editor.md`,
 * section 1): its rows grouped as the student meets them, the sex
 * chromosomes, the colour of the pigment, the pattern, the white and the
 * hair. O leads the pigment block, after the sex chromosomes it depends
 * on; A sits with the pattern, since it decides whether the pattern
 * shows.
 */
import type { AutosomalLocus, LocusId } from "../../core/loci.ts";

/** A block of the editor, named by its heading `genotypeEditor.block.<id>`. */
export type BlockId = "complement" | "pigment" | "pattern" | "white" | "hair";

/** The blocks of loci, in the order of the editor; the complement's block comes before them. */
export const LOCUS_BLOCKS: readonly {
  readonly block: Exclude<BlockId, "complement">;
  readonly loci: readonly LocusId[];
}[] = [
  { block: "pigment", loci: ["O", "B", "C", "D", "I"] },
  { block: "pattern", loci: ["A", "T", "Ti", "Sp"] },
  { block: "white", loci: ["KIT"] },
  { block: "hair", loci: ["L"] },
];

/** The autosomal loci of a block, in its order: every locus of it but O. */
export function autosomalLoci(loci: readonly LocusId[]): AutosomalLocus[] {
  return loci.filter((locus): locus is AutosomalLocus => locus !== "O");
}
