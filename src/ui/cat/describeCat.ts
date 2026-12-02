/**
 * The description of the cat for a screen reader, what is drawn in plain
 * words, field by field (`docs/specs/apps/builder/screen.md`, section 4,
 * "The cat as an image"): the coat, the points under a restriction, the
 * white of a coloured coat, the hair and the eyes. It is made from the
 * phenotype alone, never from the genotype (`docs/architecture.md`,
 * invariant 10), and holds what a seeing user gets from the drawing.
 */
import catDescription from "../../data/i18n/catDescription.json";
import type { EyeColour, Phenotype } from "../../core/phenotype.ts";
import {
  type Area,
  areas,
  type ColouredCoat,
  type Pattern,
} from "../../core/reactionNorm.ts";
import { eumelaninColour, phaeomelaninColour } from "../../render/palette.ts";
import type { Language } from "../language.ts";
import { formatMessage, type Message } from "../text/formatMessage.tsx";

/**
 * A key of `catDescription.json`. The keys built here from an id, the TYR class,
 * the colour, the pattern, are typed from the union of the ids, so that a
 * key missing for one of them fails the type check (i18n.md).
 */
type DescriptionKey = keyof typeof catDescription;

/** The words of a key built from an id, in `language`. */
function words(key: DescriptionKey, language: Language): Message {
  return formatMessage(catDescription[key], language);
}

/** The name of an eye colour, "gold", "pale blue". */
export function eyeColourName(colour: EyeColour, language: Language): Message {
  return words(`eyes.${colour}`, language);
}

/** The description of a phenotype, its fields joined with spaces. */
export function describeCat(cat: Phenotype, language: Language): string {
  const { coat } = cat.norm;
  const say = (
    entry: { es: string; en: string },
    values?: Readonly<Record<string, Message | string>>,
  ): string => formatMessage(entry, language, values).text;
  const fields: string[] = [];
  if (coat.kind === "white") {
    fields.push(
      say(catDescription["builder.describe.coat"], {
        v: say(catDescription["builder.describe.coat.white"]),
      }),
    );
  } else {
    const restricted = coat.tyr !== "full";
    const colour = coatColours(coat, language);
    fields.push(
      say(catDescription["builder.describe.coat"], {
        v: restricted
          ? words(`builder.describe.coat.${coat.tyr}`, language)
          : colour,
      }),
    );
    if (restricted) {
      // In Spanish, "de color" goes before a colour, "marrón oscuro liso",
      // and not before a phrase that starts with its own noun, "fondo
      // marrón de pelos con bandas" or "manchas de dos clases".
      const pointAreas = areas(coat);
      const startsWithNoun =
        pointAreas.length > 1 ||
        pointAreas.some((area) => area.patternVisible && !area.orange);
      fields.push(
        say(
          startsWithNoun
            ? catDescription["builder.describe.points.noun"]
            : catDescription["builder.describe.points"],
          { v: colour },
        ),
      );
    }
    if (cat.warmth.kind === "drawn") {
      fields.push(
        say(catDescription["builder.describe.warmth"], {
          level: wholeNumber(cat.warmth.level, language),
        }),
      );
    }
    switch (cat.white.kind) {
      case "none":
        break;
      case "gloves":
        fields.push(say(catDescription["builder.describe.white.gloves"]));
        break;
      case "graded":
        // Grade 1 is the paws and a locket on the chest; from grade 2 the
        // white runs from the paws up the legs to the belly and the chest
        // (plan-cat.md, section 3, "The map of the white").
        fields.push(
          say(
            catDescription[
              cat.white.grade === 1
                ? "builder.describe.white.gradeOne"
                : "builder.describe.white.graded"
            ],
            {
              grade: wholeNumber(cat.white.grade, language),
            },
          ),
        );
        break;
    }
  }
  fields.push(
    say(
      coat.longHair
        ? catDescription["builder.describe.hair.long"]
        : catDescription["builder.describe.hair.short"],
    ),
  );
  fields.push(eyesField(cat, language));
  return fields.join(" ");
}

/** A whole number as the page's language writes it. */
function wholeNumber(value: number, language: Language): string {
  return new Intl.NumberFormat(language).format(value);
}

/** The eyes: one colour for both, or one blue and one of the other colour. */
function eyesField(cat: Phenotype, language: Language): string {
  const { eyes } = cat;
  const same = (colour: EyeColour): string =>
    formatMessage(catDescription["builder.describe.eyes.same"], language, {
      colour: eyeColourName(colour, language),
    }).text;
  switch (eyes.kind) {
    case "forced":
    case "fixed":
      return same(eyes.colour);
    case "drawnUnderW":
      if (eyes.left === eyes.right) {
        return same(eyes.left);
      }
      return formatMessage(
        catDescription["builder.describe.eyes.odd"],
        language,
        {
          colour: eyeColourName(
            eyes.left === "blue" ? eyes.right : eyes.left,
            language,
          ),
        },
      ).text;
  }
}

/**
 * The colour of a coloured coat: one area's phrase, or, for a
 * tortoiseshell, the two, the orange one first.
 */
function coatColours(coat: ColouredCoat, language: Language): Message {
  const coatAreas = areas(coat);
  const [first, second] = coatAreas;
  if (second === undefined) {
    return areaPhrase(first, coat, language);
  }
  return formatMessage(catDescription["builder.describe.tortie"], language, {
    orange: areaPhrase(first, coat, language),
    other: areaPhrase(second, coat, language),
  });
}

/** The phrase of one area, with ", over a white undercoat" for a smoke. */
function areaPhrase(
  area: Area,
  coat: ColouredCoat,
  language: Language,
): Message {
  const phrase = area.orange
    ? orangePhrase(coat, language)
    : nonOrangePhrase(area, coat, language);
  return coat.silver === "smoke"
    ? formatMessage(catDescription["builder.describe.smoke"], language, {
        area: phrase,
      })
    : phrase;
}

/** An orange area: orange or cream, near white for a cameo, its pattern darker. */
function orangePhrase(coat: ColouredCoat, language: Language): Message {
  const p = words(
    `builder.describe.phaeomelanin.${phaeomelaninColour(coat.dilute)}`,
    language,
  );
  const cameo = coat.silver === "silver";
  if (coat.pattern === "ticked") {
    return cameo
      ? words("builder.describe.area.cameoTicked", language)
      : formatMessage(
          catDescription["builder.describe.area.orangeTicked"],
          language,
          {
            p,
          },
        );
  }
  const pattern = patternName(coat.pattern, language);
  return formatMessage(
    cameo
      ? catDescription["builder.describe.area.cameo"]
      : catDescription["builder.describe.area.orange"],
    language,
    { p, pattern },
  );
}

/** A non-orange area: solid under a/a, else a banded ground with or without its pattern. */
function nonOrangePhrase(
  area: Area,
  coat: ColouredCoat,
  language: Language,
): Message {
  const colour = eumelaninColour(coat.eumelanin, coat.dilute);
  // Black under a restriction is drawn seal, and named dark brown.
  const drawn = colour === "black" && coat.tyr !== "full" ? "seal" : colour;
  const e = words(`builder.describe.eumelanin.${drawn}`, language);
  if (!area.patternVisible) {
    return formatMessage(
      catDescription["builder.describe.area.solid"],
      language,
      {
        e,
      },
    );
  }
  const ground = words(
    `builder.describe.ground.${coat.silver === "silver" ? "silver" : colour}`,
    language,
  );
  if (coat.pattern === "ticked") {
    return formatMessage(
      catDescription["builder.describe.area.ticked"],
      language,
      {
        ground,
      },
    );
  }
  return formatMessage(
    catDescription["builder.describe.area.banded"],
    language,
    {
      ground,
      e,
      pattern: patternName(coat.pattern, language),
    },
  );
}

/** The words of a pattern that shows: stripes, classic blotches, spots, bars. */
function patternName(
  pattern: Exclude<Pattern, "ticked">,
  language: Language,
): Message {
  return words(`builder.describe.pattern.${pattern}`, language);
}
