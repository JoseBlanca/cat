/**
 * What `src/data/loci.json` says of each locus, read once for the
 * screens: the symbols of the alleles, the status of each locus and how
 * well its dominance is known. A refusal of the file is a defect of the
 * build, which the data test of the core finds first.
 */
import lociJson from "../data/loci.json";
import { type LociData, readLociData } from "../core/lociData.ts";

/** The data of every locus, read from `loci.json`. */
export const LOCI_DATA: LociData = readOnce();

function readOnce(): LociData {
  const read = readLociData(lociJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: loci.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}
