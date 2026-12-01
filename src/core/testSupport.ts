/**
 * What the tests of the core share: the fast-check generators of
 * genotypes. Imported by the tests alone, which the lint enforces.
 */

import fc from "fast-check";
import type { Genotype, SexChromosomes, XChromosome } from "./genotype.ts";
import { ALLELES, type AlleleOf, type LocusId } from "./loci.ts";

/** Any pair of alleles of a locus, in any order. */
function pairOf<L extends LocusId>(
  locus: L,
): fc.Arbitrary<readonly [AlleleOf[L], AlleleOf[L]]> {
  const allele = fc.constantFrom(...ALLELES[locus]);
  return fc.tuple(allele, allele);
}

const xChromosome: fc.Arbitrary<XChromosome> = fc
  .constantFrom(...ALLELES.O)
  .map((O) => ({ O }));

/** Any sex chromosomes of the three karyotypes. */
export const sexChromosomesArbitrary: fc.Arbitrary<SexChromosomes> = fc.oneof(
  fc
    .tuple(xChromosome, xChromosome)
    .map((x) => ({ karyotype: "XX" as const, x })),
  xChromosome.map((x) => ({ karyotype: "XY" as const, x: [x] as const })),
  fc
    .tuple(xChromosome, xChromosome)
    .map((x) => ({ karyotype: "XXY" as const, x })),
);

/** Any genotype of the v1 loci, its pairs in any order. */
export const genotypeArbitrary: fc.Arbitrary<Genotype> = fc.record({
  autosomes: fc.record({
    A: pairOf("A"),
    B: pairOf("B"),
    C: pairOf("C"),
    D: pairOf("D"),
    I: pairOf("I"),
    T: pairOf("T"),
    Ti: pairOf("Ti"),
    Sp: pairOf("Sp"),
    KIT: pairOf("KIT"),
    L: pairOf("L"),
  }),
  sexChromosomes: sexChromosomesArbitrary,
});
