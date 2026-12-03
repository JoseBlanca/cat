/**
 * The description of a phenotype class in words, "black mackerel tabby,
 * with some white", and the notes of the marks of an assumption, shared
 * by the pages that describe a cat by its class: the cross simulator, and
 * the genotype finder for its last cat
 * (`docs/specs/apps/infer/screen.md`, section 4, "The description of a
 * cat, moved to a shared file"). The words are `pheno.*` of
 * `phenotypeClass.json`; every rule of genetics is the core's, and this
 * file only writes.
 *
 * Only the pages that describe a class import this file, so that its
 * words are not in the script of a page that shows none.
 */
import phenotypeClass from "../data/i18n/phenotypeClass.json";
import type { Mark } from "../core/cross.ts";
import type { PhenotypeClass } from "../core/phenotypeClass.ts";
import type { Entry, Message, MessageValues } from "./text/formatMessage.tsx";

/** A key of `phenotypeClass.json`. */
export type PhenoKey = keyof typeof phenotypeClass;

/** The entries of `phenotypeClass.json`, for a page that formats them with its own. */
export const PHENO_ENTRIES: Readonly<Record<PhenoKey, Entry>> = phenotypeClass;

/**
 * The words the description is written with: the message of a key, its
 * placeholders filled. A page gives its own, which may know more keys.
 */
export interface PhenoWords {
  readonly say: (key: PhenoKey, values?: MessageValues) => Message;
}

/** The keys of the colours: by eumelanin, dense then dilute. */
const EUMELANIN_KEYS = {
  black: ["pheno.colour.black", "pheno.colour.blue"],
  chocolate: ["pheno.colour.chocolate", "pheno.colour.lilac"],
  cinnamon: ["pheno.colour.cinnamon", "pheno.colour.fawn"],
} as const satisfies Record<string, readonly [PhenoKey, PhenoKey]>;

/** The keys of the patterns. */
const PATTERN_KEYS = {
  mackerel: "pheno.pattern.mackerel",
  blotched: "pheno.pattern.blotched",
  spotted: "pheno.pattern.spotted",
  ticked: "pheno.pattern.ticked",
  tickedResidual: "pheno.pattern.tickedResidual",
} as const satisfies Record<string, PhenoKey>;

/** The keys of a restriction other than full colour. */
const TYR_KEYS = {
  sepia: "pheno.tyr.sepia",
  mink: "pheno.tyr.mink",
  point: "pheno.tyr.point",
} as const satisfies Record<string, PhenoKey>;

/** The keys of silver other than none; silver or smoke on a coat orange all over (decision 6). */
const SILVER_KEYS = {
  silver: "pheno.silver",
  smoke: "pheno.smoke",
  silverOrSmoke: "pheno.silverOrSmoke",
} as const satisfies Record<string, PhenoKey>;

/** The keys of white spotting other than none. */
const WHITE_KEYS = {
  spottingLow: "pheno.white.spottingLow",
  spottingHigh: "pheno.white.spottingHigh",
  gloves: "pheno.white.gloves",
} as const satisfies Record<string, PhenoKey>;

/**
 * A phenotype class in words: its colour and pattern first, then each
 * other part after a comma, a part at its usual value not written, so a
 * solid, short-haired, full-coloured cat with no white is its colour
 * alone (`docs/specs/apps/cross/screen.md`, section 4, "The phenotype
 * classes"). A female, or a row of daughters, takes the feminine form of
 * each part that has one in Spanish.
 */
export function phenotypeWords(
  c: PhenotypeClass,
  words: PhenoWords,
  female = false,
): Message {
  // A female takes the feminine form of each part that has one:
  // "negra atigrada rayada" (cross screen spec, section 4).
  const say = (key: PhenoKey, values?: MessageValues): Message =>
    words.say(female ? feminine(key) : key, values);
  const hair = c.longHair ? [say("pheno.longHair")] : [];
  if (c.kind !== "coloured") {
    return joinParts(
      [say(c.kind === "white" ? "pheno.white" : "pheno.albino"), ...hair],
      words,
    );
  }
  const pheoKey = c.dilute ? "pheno.colour.cream" : "pheno.colour.red";
  const pheo = say(pheoKey);
  const eu =
    c.eumelanin === null
      ? null
      : say(eumelaninKey(c.eumelanin, c.dilute, c.tyr));
  const pattern = c.pattern === null ? null : say(PATTERN_KEYS[c.pattern]);
  let colour: Message;
  if (c.orange === "tortie") {
    const tortie = say("pheno.tortie", { e: eu ?? pheo, p: pheo });
    colour =
      pattern === null
        ? tortie
        : c.patternIn === "orangePatches"
          ? // After "de color" the colour is a noun, masculine: "de color rojo".
            say("pheno.tortieOrangeOnly", {
              tortie,
              pattern,
              p: words.say(pheoKey),
            })
          : say("pheno.tortiePatterned", { tortie, pattern });
  } else {
    const base = c.orange === "full" || eu === null ? pheo : eu;
    colour =
      pattern === null
        ? base
        : say("pheno.patterned", { colour: base, pattern });
  }
  const silver = c.silver === "none" ? [] : [say(SILVER_KEYS[c.silver])];
  const tyr = c.tyr === "full" ? [] : [say(TYR_KEYS[c.tyr])];
  const white = c.white === "none" ? [] : [say(WHITE_KEYS[c.white])];
  return joinParts([colour, ...silver, ...tyr, ...white, ...hair], words);
}

/**
 * The key of the dark colour: by eumelanin, dense or dilute; a dense
 * black under a restriction of TYR named as the breeds name it, seal under
 * point, sable under sepia, natural under mink (research, executive
 * summary, item 17; table 2.2).
 */
function eumelaninKey(
  eumelanin: keyof typeof EUMELANIN_KEYS,
  dilute: boolean,
  tyr: keyof typeof RESTRICTED_BLACK_KEYS | "full",
): PhenoKey {
  if (eumelanin === "black" && !dilute && tyr !== "full") {
    return RESTRICTED_BLACK_KEYS[tyr];
  }
  return EUMELANIN_KEYS[eumelanin][dilute ? 1 : 0];
}

/** The names of a dense black under each restriction of TYR. */
const RESTRICTED_BLACK_KEYS = {
  point: "pheno.colour.seal",
  sepia: "pheno.colour.sable",
  mink: "pheno.colour.natural",
} as const satisfies Record<string, PhenoKey>;

/** The feminine form of a key, its `.female` entry, or the key itself when its Spanish has one form. */
function feminine(key: PhenoKey): PhenoKey {
  const female = `${key}.female`;
  return isPhenoKey(female) ? female : key;
}

function isPhenoKey(key: string): key is PhenoKey {
  return Object.hasOwn(phenotypeClass, key);
}

/** Parts joined as the language joins them: "a, b". */
function joinParts(parts: readonly Message[], words: PhenoWords): Message {
  const [first, ...rest] = parts;
  if (first === undefined) throw new Error("cat_coat defect: no parts");
  return rest.reduce((a, b) => words.say("pheno.join", { a, b }), first);
}

/** The note of each mark of an assumption (`docs/specs/core/cross.md`, section 1). */
export const MARK_KEYS: Readonly<Record<Mark, PhenoKey>> = {
  dominanceAssumed: "pheno.mark.dominanceAssumed",
  pairAssumed: "pheno.mark.pairAssumed",
  dosageUnshown: "pheno.mark.dosageUnshown",
  whiteOverlaps: "pheno.mark.whiteOverlaps",
};
