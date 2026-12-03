/**
 * A cat of the finder, a picture's or the last screen's: its phenotype
 * made from its genotype and seed, and drawn lazily, when it comes near
 * the window (`LazyCat`). Made inside the component, so that a cat that
 * throws does so under the error boundary that holds its place.
 */
import type { ReactElement } from "react";
import type { Genotype } from "../../core/genotype.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { LazyCat } from "../../ui/cat/LazyCat.tsx";
import type { InferWords } from "./inferWords.tsx";

/** What a cat is drawn with. */
export interface SeededCatProps {
  readonly genotype: Genotype;
  readonly seed: Seed;
  /** The drawing's name. */
  readonly name: string;
  readonly words: InferWords;
}

/** A cat of a genotype and a seed, drawn when it comes near the window. */
export function SeededCat({
  genotype,
  seed,
  name,
  words,
}: SeededCatProps): ReactElement {
  const cat = phenotype(reactionNorm(genotype), { seed });
  return (
    <LazyCat
      plan={() => planCat(cat, catPalette())}
      name={name}
      description={describeCat(cat, words.language)}
    />
  );
}
