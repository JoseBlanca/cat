/**
 * The drawing of one class of kittens (`docs/designs/cross-simulator.md`,
 * D7): its commonest kitten, drawn with the one environment every class
 * shares, when its row comes within one screen of the window, one per
 * frame, its place kept at its size and named by its description before
 * (`LazyCat`). A table of 256 rows scrolled to the end would hold 256
 * drawings, so a drawing that moves more than one screen away is removed
 * and its place kept, to be drawn again when it comes back.
 */
import { type ReactElement, useEffect, useRef, useState } from "react";
import type { Genotype } from "../../core/genotype.ts";
import { type Phenotype, phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { LazyCat } from "../../ui/cat/LazyCat.tsx";
import { classOf } from "../../ui/classOf.ts";
import styles from "./CrossApp.module.css";
import type { CrossWords } from "./crossWords.tsx";

/**
 * The environment of every drawing: seed 7, the gene pages' seed, which
 * draws the middle warmth of the coat (`docs/specs/apps/genes/page.md`,
 * section 1), so that two drawings differ only by their genotypes.
 */
const CLASS_SEED: Seed = 7;

/** The places of the drawings, watched for leaving the window's neighbourhood. */
const farListeners = new Map<Element, () => void>();
let farObserver: IntersectionObserver | null = null;

/** Calls `onFar` each time `place` moves more than one screen from the window. */
function whenFar(place: Element, onFar: () => void): () => void {
  farObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) farListeners.get(entry.target)?.();
      }
    },
    { rootMargin: "100% 0px 100% 0px" },
  );
  farListeners.set(place, onFar);
  farObserver.observe(place);
  return () => {
    farListeners.delete(place);
    farObserver?.unobserve(place);
  };
}

/**
 * The kittens already made, by genotype and language: a change of the
 * sample or of a parent draws the table again with the same classes, and
 * a table of 256 rows would make each kitten and its description again,
 * about 1 ms a row in Chromium slowed six times. Bounded, since a session
 * can see many crosses.
 */
const made = new Map<string, { cat: Phenotype; description: string }>();
const MADE_MAX = 1024;

function kittenOf(
  genotype: Genotype,
  language: CrossWords["language"],
): { cat: Phenotype; description: string } {
  const key = `${language}${JSON.stringify(genotype)}`;
  const found = made.get(key);
  if (found !== undefined) return found;
  const cat = phenotype(reactionNorm(genotype), { seed: CLASS_SEED });
  const kitten = { cat, description: describeCat(cat, language) };
  if (made.size >= MADE_MAX) made.clear();
  made.set(key, kitten);
  return kitten;
}

/** What a class's drawing is drawn with. */
export interface ClassCatProps {
  readonly genotype: Genotype;
  readonly words: CrossWords;
}

/** The drawing of a class, drawn near the window and removed far from it. */
export function ClassCat({ genotype, words }: ClassCatProps): ReactElement {
  // Each time the place goes far, a new lazy cat, a place again.
  const [generation, setGeneration] = useState(0);
  const place = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = place.current;
    if (element === null) return undefined;
    return whenFar(element, () => {
      setGeneration((n) => n + 1);
    });
  }, []);
  const { cat, description } = kittenOf(genotype, words.language);
  return (
    <div ref={place} className={classOf(styles, "drawing")}>
      <LazyCat
        key={generation}
        plan={() => planCat(cat, catPalette())}
        name={words.say("cross.drawing.name", { description }).text}
        description={description}
      />
    </div>
  );
}
