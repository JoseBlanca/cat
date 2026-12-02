/**
 * The first paragraph of "Why?" under the builder's row of other cats:
 * what chance and the genes the builder does not model set in this cat,
 * one sentence for each part its plan lists as decided by the seed, in
 * the order of the plan, so that a wild type, whose seed sets only the
 * warmth of its coat, reads of the warmth alone
 * (`docs/specs/apps/builder/screen.md`, section 9, "The warmth of the
 * coat").
 */
import builder from "../../data/i18n/builder.json";
import type { CatPlan, SeededPart } from "../../render/planCat.ts";
import type { Language } from "../../ui/language.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import {
  formatMessage,
  joinMessages,
  type Message,
} from "../../ui/text/formatMessage.tsx";

/** The sentence of each seeded part; the edge of the white has none of its own. */
const SENTENCES: Readonly<
  Record<SeededPart, (typeof builder)["builder.others.whyText.grade"] | null>
> = {
  whiteGrade: builder["builder.others.whyText.grade"],
  whiteEdge: null,
  eyes: builder["builder.others.whyText.eyes"],
  tortiePatches: builder["builder.others.whyText.patches"],
  warmth: builder["builder.others.whyText.warmth"],
};

/** What the seed sets in the cat of `plan`, a sentence for each part. */
export function whyText(plan: CatPlan, language: Language): Message {
  const values = { W: alleleMessage("KIT", "W") };
  return joinMessages(
    plan.seeded.flatMap((part) => {
      const entry = SENTENCES[part];
      return entry === null ? [] : [formatMessage(entry, language, values)];
    }),
    " ",
  );
}
