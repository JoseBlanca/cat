/**
 * What the user chose in the builder, held once by the page
 * (`docs/architecture.md`, invariant 3), and the changes each action
 * makes to it (`docs/specs/apps/builder/screen.md`, section 9, "The
 * seeds"): the genotype with its complement, the spare X, and five seeds,
 * the environment of the main cat and of the four small cats under it.
 * Pure, so that the changes are tested in node.
 */
import type { Genotype, XChromosome } from "../../core/genotype.ts";
import type { Seed } from "../../core/rng.ts";

/** The seeds of the four small cats, in the order of the row. */
export type OtherSeeds = readonly [Seed, Seed, Seed, Seed];

/** The place of a small cat in the row, from 0, the first the keyboard reaches. */
export type OtherPlace = 0 | 1 | 2 | 3;

/** The places of the row, in its order. */
export const OTHER_PLACES = [0, 1, 2, 3] as const satisfies OtherPlace[];

/** What the user chose. */
export interface Choice {
  /** The genotype, with its sex-chromosome complement. */
  readonly genotype: Genotype;
  /** The second X kept while the cat is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /** The seed of the main cat: its environment. */
  readonly seed: Seed;
  /** The seeds of the four small cats, kept while the row is absent. */
  readonly others: OtherSeeds;
}

/**
 * The seeds of a row from a list of four, as `randomSeeds(4)` gives
 * them; a list of another length is a defect.
 */
export function otherSeeds(seeds: readonly Seed[]): OtherSeeds {
  const [first, second, third, fourth, ...rest] = seeds;
  if (
    first === undefined ||
    second === undefined ||
    third === undefined ||
    fourth === undefined ||
    rest.length > 0
  ) {
    throw new Error(
      `cat_coat defect: a row takes 4 seeds, not ${String(seeds.length)}.`,
    );
  }
  return [first, second, third, fourth];
}

/**
 * The first choice: `genotype` and its spare X, the main cat's seed the
 * first of `seeds` and the row's the four after it, as `randomSeeds(5)`
 * gives them; a list of another length is a defect.
 */
export function firstChoice(
  genotype: Genotype,
  spare: XChromosome | null,
  seeds: readonly Seed[],
): Choice {
  const [seed, ...others] = seeds;
  if (seed === undefined) {
    throw new Error("cat_coat defect: the first choice takes 5 seeds, not 0.");
  }
  return { genotype, spare, seed, others: otherSeeds(others) };
}

/**
 * A press of the small cat at `place`: its seed and the main cat's are
 * exchanged, and nothing else changes, so a second press gives the
 * choice back.
 */
export function swapped(choice: Choice, place: OtherPlace): Choice {
  return {
    ...choice,
    seed: choice.others[place],
    others: otherSeeds(choice.others.with(place, choice.seed)),
  };
}

/** "Four other cats": the row's seeds replaced; the main cat's kept. */
export function withOthers(choice: Choice, seeds: readonly Seed[]): Choice {
  return { ...choice, others: otherSeeds(seeds) };
}

/** A change of the genotype, or of its spare X: all five seeds kept. */
export function withGenotype(
  choice: Choice,
  genotype: Genotype,
  spare: XChromosome | null,
): Choice {
  return { ...choice, genotype, spare };
}
