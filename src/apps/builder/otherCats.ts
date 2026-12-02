/**
 * What a screen reader hears of a small cat of the row
 * (`docs/specs/apps/builder/screen.md`, section 9, "Its words"): its
 * place, and what the seed decided in it, which is all that differs from
 * the main cat. The parts follow what the plan of that cat lists as
 * decided by the seed, `seeded`, not the genotype read again, so an O/o
 * cat under W has no part for patches.
 */
import builder from "../../data/i18n/builder.json";
import type { Phenotype, PhenotypeEyes } from "../../core/phenotype.ts";
import type { CatPlan } from "../../render/planCat.ts";
import { eyeColourName } from "../../ui/cat/describeCat.ts";
import type { Language } from "../../ui/language.ts";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";

/**
 * What the seed decided in a cat, its parts joined by "; " in the order
 * grade, eyes, patches, warmth: "white of grade 7 of 10; the patches
 * elsewhere; warmth 4 of 5".
 * Empty when the plan lists nothing seeded. The edge of the white, which
 * the seed also moves, is not named: the grade is what a student
 * compares.
 */
export function otherCatTraits(
  cat: Phenotype,
  plan: CatPlan,
  language: Language,
): string {
  const parts: string[] = [];
  for (const seeded of plan.seeded) {
    switch (seeded) {
      case "whiteGrade":
        parts.push(gradePart(cat, language));
        break;
      case "eyes":
        parts.push(eyesPart(cat.eyes, language));
        break;
      case "tortiePatches":
        parts.push(
          formatMessage(builder["builder.others.trait.patches"], language).text,
        );
        break;
      case "warmth":
        parts.push(warmthPart(cat, language));
        break;
      case "whiteEdge":
        break;
    }
  }
  return parts.join("; ");
}

/**
 * The name of the small cat at `place` (0 to 3), "Other cat 2: white of
 * grade 7 of 10", numbered from 1.
 */
export function otherCatName(
  place: number,
  cat: Phenotype,
  plan: CatPlan,
  language: Language,
): Message {
  return formatMessage(builder["builder.others.cat"], language, {
    n: new Intl.NumberFormat(language).format(place + 1),
    traits: otherCatTraits(cat, plan, language),
  });
}

/** "white of grade 7 of 10"; the plan lists the grade only for a graded white. */
function gradePart(cat: Phenotype, language: Language): string {
  if (cat.white.kind !== "graded") {
    throw new Error(
      `cat_coat defect: the plan lists a grade for a white of kind ${cat.white.kind}.`,
    );
  }
  return formatMessage(builder["builder.others.trait.grade"], language, {
    grade: new Intl.NumberFormat(language).format(cat.white.grade),
  }).text;
}

/** "warmth 4 of 5"; the plan lists the warmth only when the phenotype drew it. */
function warmthPart(cat: Phenotype, language: Language): string {
  if (cat.warmth.kind !== "drawn") {
    throw new Error(
      "cat_coat defect: the plan lists a warmth the phenotype did not draw.",
    );
  }
  return formatMessage(builder["builder.others.trait.warmth"], language, {
    level: new Intl.NumberFormat(language).format(cat.warmth.level),
  }).text;
}

/** "gold eyes", or "one blue eye, one gold"; the plan lists the eyes only under W. */
function eyesPart(eyes: PhenotypeEyes, language: Language): string {
  if (eyes.kind !== "drawnUnderW") {
    throw new Error(
      `cat_coat defect: the plan lists the eyes for eyes of kind ${eyes.kind}.`,
    );
  }
  if (eyes.left === eyes.right) {
    return formatMessage(builder["builder.others.trait.eyes"], language, {
      colour: eyeColourName(eyes.left, language),
    }).text;
  }
  return formatMessage(builder["builder.others.trait.eyesOdd"], language, {
    colour: eyeColourName(
      eyes.left === "blue" ? eyes.right : eyes.left,
      language,
    ),
  }).text;
}
