/**
 * What the tests of the core share: the fast-check generators of
 * genotypes. Imported by the tests alone, which the lint enforces.
 */

import fc from "fast-check";
import type {
  Autosomes,
  Genotype,
  SexChromosomes,
  XChromosome,
} from "./genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type Alleles,
  type AutosomalLocus,
  type LocusId,
} from "./loci.ts";

/** Any pair of alleles of a locus, in any order. */
function pairOf<L extends LocusId>(
  locus: L,
): fc.Arbitrary<Alleles<AlleleOf[L]>> {
  const allele = fc.constantFrom(...ALLELES[locus]);
  return fc.tuple(allele, allele);
}

const xChromosome: fc.Arbitrary<XChromosome> = fc
  .constantFrom(...ALLELES.O)
  .map((O) => ({ O }));

/** Any sex chromosomes of the three complements. */
export const sexChromosomesArbitrary: fc.Arbitrary<SexChromosomes> = fc.oneof(
  fc
    .tuple(xChromosome, xChromosome)
    .map((x) => ({ complement: "XX" as const, x })),
  xChromosome.map((x) => ({ complement: "XY" as const, x: [x] as const })),
  fc
    .tuple(xChromosome, xChromosome)
    .map((x) => ({ complement: "XXY" as const, x })),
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

/** A pair of one autosomal locus, tied to it: a pair of B holds alleles of B. */
export type LocusPair = {
  [K in AutosomalLocus]: {
    readonly locus: K;
    readonly pair: Alleles<AlleleOf[K]>;
  };
}[AutosomalLocus];

/** Every ordered pair of the alleles `alleles`. */
function allPairs<X>(alleles: readonly X[]): Alleles<X>[] {
  return alleles.flatMap((first) =>
    alleles.map((second): Alleles<X> => [first, second]),
  );
}

/** Every ordered pair of every autosomal locus. */
export const ALL_PAIRS: readonly LocusPair[] = [
  ...allPairs(ALLELES.A).map((pair) => ({ locus: "A" as const, pair })),
  ...allPairs(ALLELES.B).map((pair) => ({ locus: "B" as const, pair })),
  ...allPairs(ALLELES.C).map((pair) => ({ locus: "C" as const, pair })),
  ...allPairs(ALLELES.D).map((pair) => ({ locus: "D" as const, pair })),
  ...allPairs(ALLELES.I).map((pair) => ({ locus: "I" as const, pair })),
  ...allPairs(ALLELES.T).map((pair) => ({ locus: "T" as const, pair })),
  ...allPairs(ALLELES.Ti).map((pair) => ({ locus: "Ti" as const, pair })),
  ...allPairs(ALLELES.Sp).map((pair) => ({ locus: "Sp" as const, pair })),
  ...allPairs(ALLELES.KIT).map((pair) => ({ locus: "KIT" as const, pair })),
  ...allPairs(ALLELES.L).map((pair) => ({ locus: "L" as const, pair })),
];

/** The pair of `g` at `locus`. */
export function pairAt(g: Genotype, locus: AutosomalLocus): LocusPair {
  const a = g.autosomes;
  switch (locus) {
    case "A":
      return { locus, pair: a.A };
    case "B":
      return { locus, pair: a.B };
    case "C":
      return { locus, pair: a.C };
    case "D":
      return { locus, pair: a.D };
    case "I":
      return { locus, pair: a.I };
    case "T":
      return { locus, pair: a.T };
    case "Ti":
      return { locus, pair: a.Ti };
    case "Sp":
      return { locus, pair: a.Sp };
    case "KIT":
      return { locus, pair: a.KIT };
    case "L":
      return { locus, pair: a.L };
  }
}

/** `g` with the pair `p` at its locus. */
export function withPair(g: Genotype, p: LocusPair): Genotype {
  const a = g.autosomes;
  const autosomes = ((): Autosomes => {
    switch (p.locus) {
      case "A":
        return { ...a, A: p.pair };
      case "B":
        return { ...a, B: p.pair };
      case "C":
        return { ...a, C: p.pair };
      case "D":
        return { ...a, D: p.pair };
      case "I":
        return { ...a, I: p.pair };
      case "T":
        return { ...a, T: p.pair };
      case "Ti":
        return { ...a, Ti: p.pair };
      case "Sp":
        return { ...a, Sp: p.pair };
      case "KIT":
        return { ...a, KIT: p.pair };
      case "L":
        return { ...a, L: p.pair };
    }
  })();
  return { ...g, autosomes };
}
