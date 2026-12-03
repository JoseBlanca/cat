/**
 * What `src/data/loci.json` says of each locus, read once for the
 * screens: the symbols of the alleles, the status of each locus and how
 * well its dominance is known. The core's reader, read the first time it
 * is asked for: while a page is drawn, under its error boundary, so that
 * a refused file shows the error bar and not a blank page.
 */
export { lociData } from "../core/lociData.ts";
