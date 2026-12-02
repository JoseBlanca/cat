/**
 * The notes under the cat, each shown only when it applies
 * (`docs/specs/apps/builder/screen.md`, sections 1, 3 and 4): why a white
 * cat is white; what sets the eyes, the C locus or nothing the builder
 * models; and what is illustrative, the grade of white, the eyes drawn
 * under W, the larger patches of a tortoiseshell with white, and the
 * warmth of the coat.
 * They are read from the phenotype alone (`docs/architecture.md`,
 * invariant 10); the alleles they name are fixed notation, drawn by
 * `AlleleSymbol`.
 */
import builder from "../../data/i18n/builder.json";
import type { Phenotype } from "../../core/phenotype.ts";
import { stepOf } from "../../core/reactionNorm.ts";
import type { Language } from "../../ui/language.ts";
import { eyeColourName } from "../../ui/cat/describeCat.ts";
import { alleleMessage, genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
} from "../../ui/text/formatMessage.tsx";

/** A note: its key, which also keys it in a list, and its words. */
export interface CatNote {
  /** The key of its text, unique among the notes of a cat. */
  readonly key: string;
  /** Its words, with the alleles in their notation. */
  readonly message: Message;
}

/** The alleles the notes name: W, c/c, S/w+, S/S, W/W and W/w+. */
function noteAlleles(): Readonly<Record<string, Message>> {
  return {
    W: alleleMessage("KIT", "W"),
    cc: genotypeMessage("C", ["c", "c"]),
    Sw: genotypeMessage("KIT", ["S", "wwt"]),
    SS: genotypeMessage("KIT", ["S", "S"]),
    WW: genotypeMessage("KIT", ["W", "W"]),
    Ww: genotypeMessage("KIT", ["W", "wwt"]),
  };
}

/** The note of a white coat, by its causes, in its XXY form for an XXY male. */
function whiteNote(cat: Phenotype): { key: string; entry: Entry } | null {
  const { coat, complement } = cat.norm;
  if (coat.kind !== "white") {
    return null;
  }
  const xxy = complement === "XXY";
  if (coat.causes.length === 2) {
    return xxy
      ? {
          key: "builder.note.whiteBoth.xxy",
          entry: builder["builder.note.whiteBoth.xxy"],
        }
      : {
          key: "builder.note.whiteBoth",
          entry: builder["builder.note.whiteBoth"],
        };
  }
  const [cause] = coat.causes;
  switch (cause) {
    case "kit":
      return xxy
        ? {
            key: "builder.note.whiteKit.xxy",
            entry: builder["builder.note.whiteKit.xxy"],
          }
        : {
            key: "builder.note.whiteKit",
            entry: builder["builder.note.whiteKit"],
          };
    case "albino":
      return xxy
        ? {
            key: "builder.note.whiteAlbino.xxy",
            entry: builder["builder.note.whiteAlbino.xxy"],
          }
        : {
            key: "builder.note.whiteAlbino",
            entry: builder["builder.note.whiteAlbino"],
          };
  }
}

/** The notes that apply to a cat, in the order of the screen spec. */
export function catNotes(cat: Phenotype, language: Language): CatNote[] {
  const values = noteAlleles();
  const notes: CatNote[] = [];
  const white = whiteNote(cat);
  if (white !== null) {
    notes.push({
      key: white.key,
      message: formatMessage(white.entry, language, values),
    });
  }
  switch (cat.eyes.kind) {
    case "fixed":
      notes.push({
        key: "builder.eyes.fixed",
        message: formatMessage(builder["builder.eyes.fixed"], language),
      });
      break;
    case "forced":
      notes.push({
        key: "builder.eyes.forced",
        message: formatMessage(builder["builder.eyes.forced"], language, {
          colour: eyeColourName(cat.eyes.colour, language),
          genotype: genotypeMessage(
            "C",
            stepOf(cat.norm, "eyes").alleles.C ?? [],
          ),
        }),
      });
      break;
    case "drawnUnderW":
      break;
  }
  if (cat.white.kind === "graded") {
    notes.push({
      key: "builder.note.grade",
      message: formatMessage(builder["builder.note.grade"], language, {
        ...values,
        grade: new Intl.NumberFormat(language).format(cat.white.grade),
      }),
    });
  }
  if (cat.eyes.kind === "drawnUnderW") {
    notes.push({
      key: "builder.note.eyesUnderW",
      message: formatMessage(
        builder["builder.note.eyesUnderW"],
        language,
        values,
      ),
    });
  }
  const { coat } = cat.norm;
  if (
    coat.kind === "coloured" &&
    coat.orange.kind === "tortie" &&
    coat.orange.patchSize === "large"
  ) {
    notes.push({
      key: "builder.note.patchSize",
      message: formatMessage(builder["builder.note.patchSize"], language),
    });
  }
  if (cat.warmth.kind === "drawn") {
    notes.push({
      key: "builder.note.warmth",
      message: formatMessage(builder["builder.note.warmth"], language, {
        level: new Intl.NumberFormat(language).format(cat.warmth.level),
      }),
    });
  }
  return notes;
}
