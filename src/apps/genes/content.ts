/**
 * The content every gene page reads, checked the first time a page asks
 * for it, while it is drawn, under its error boundary, so that a refused
 * file shows the error bar and not a blank page:
 * the interactions, `src/data/genePages/interactions.json`, and the two
 * statements every page shows, `common.json`; and the reading of a
 * locus's own file, which its entry imports. A file refused is a defect
 * of the build, which the data test (`src/data/genePages/genePages.test.ts`)
 * finds first.
 */
import commonJson from "../../data/genePages/common.json";
import interactionsJson from "../../data/genePages/interactions.json";
import type { LocusId } from "../../core/loci.ts";
import type { Result } from "../../core/result.ts";
import {
  type GenePagesCommon,
  type GenePagesDataError,
  type Interaction,
  type LocusPage,
  readCommon,
  readInteractions,
  readLocusPage,
} from "./data.ts";

/** The value of a file read; a defect, naming the file, when it was refused. */
function accepted<T>(read: Result<T, GenePagesDataError>, file: string): T {
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: ${file} was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}

let interactionsRead: readonly Interaction[] | null = null;
let commonRead: GenePagesCommon | null = null;

/**
 * Every interaction, each shown on the pages of its loci; read the first
 * time a page asks, while it is drawn, under its error boundary.
 */
export function genePagesInteractions(): readonly Interaction[] {
  interactionsRead ??= accepted(
    readInteractions(interactionsJson),
    "interactions.json",
  );
  return interactionsRead;
}

/** The statements every page shows; read the first time a page asks. */
export function genePagesCommon(): GenePagesCommon {
  commonRead ??= accepted(readCommon(commonJson), "common.json");
  return commonRead;
}

/** The page of `locus`, read from its file `json`; a defect when refused. */
export function locusPage<L extends LocusId>(
  locus: L,
  json: unknown,
): LocusPage<L> {
  return accepted(readLocusPage(locus, json), `${locus}.json`);
}
