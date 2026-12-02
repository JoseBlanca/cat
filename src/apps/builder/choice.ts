/**
 * What the builder's page holds, once, and the changes the user makes to
 * it (`docs/architecture.md`, invariant 3; `docs/specs/ui/breed-menu.md`,
 * section 4): the genotype with its complement, the spare X, the seed,
 * the entry of the breed menu that set the genotype, and the cat that a
 * choice in the menu replaced. Each function is one action of the user.
 */
import type { Genotype, XChromosome } from "../../core/genotype.ts";
import type { Preset } from "../../core/presets.ts";
import type { Seed } from "../../core/rng.ts";

/** The cat a choice in the breed menu replaced, which "Back to the cat before" restores. */
export interface CatBefore {
  /** Its genotype, with its complement. */
  readonly genotype: Genotype;
  /** Its spare X; null when it had none. */
  readonly spare: XChromosome | null;
}

/** What the user chose. */
export interface Choice {
  /** The genotype, with its sex-chromosome complement. */
  readonly genotype: Genotype;
  /** The second X kept while the cat is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /** The seed: the environment. */
  readonly seed: Seed;
  /**
   * The full id of the entry of the breed menu whose genotype this is,
   * `"siamese.sealPoint"`; null for "No breed".
   */
  readonly entry: string | null;
  /** The cat the menu replaced, while the way back is offered; null otherwise. */
  readonly before: CatBefore | null;
}

/** An entry of the menu chosen: its genotype, no spare X, the same seed. */
export function chooseEntry(choice: Choice, preset: Preset): Choice {
  return {
    genotype: preset.genotype,
    spare: null,
    seed: choice.seed,
    entry: preset.id,
    // The first choice from a genotype the menu had not set keeps that
    // genotype; further choices keep the same one.
    before: choice.before ?? {
      genotype: choice.genotype,
      spare: choice.spare,
    },
  };
}

/** "No breed" chosen: only the menu changes. */
export function chooseNone(choice: Choice): Choice {
  return { ...choice, entry: null };
}

/**
 * A change of the editor, an allele or the sex chromosomes: the genotype
 * is no longer an entry's, and the way back ends.
 */
export function edit(
  choice: Choice,
  genotype: Genotype,
  spare: XChromosome | null,
): Choice {
  return { genotype, spare, seed: choice.seed, entry: null, before: null };
}

/** Another cat of the same genotype: a new seed, nothing else. */
export function reroll(choice: Choice, seed: Seed): Choice {
  return { ...choice, seed };
}

/**
 * "Back to the cat before": its genotype and spare X, "No breed", the
 * same seed, and no way back. A defect when there is no cat before.
 */
export function goBack(choice: Choice): Choice {
  if (choice.before === null) {
    throw new Error("cat_coat defect: back to a cat before with none kept.");
  }
  return {
    genotype: choice.before.genotype,
    spare: choice.before.spare,
    seed: choice.seed,
    entry: null,
    before: null,
  };
}
