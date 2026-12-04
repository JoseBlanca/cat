/**
 * What the flows and the screens of the genotype finder share: opening
 * the page and waiting for its tables, answering a question by its words,
 * a path of answers, and the texts of `infer.json`.
 */
import { expect, type Locator, type Page } from "@playwright/test";
import infer from "../src/data/i18n/infer.json" with { type: "json" };
import pheno from "../src/data/i18n/phenotypeClass.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import { plain } from "./builder.ts";

/** A key of the finder's words. */
export type InferKey = keyof typeof infer;

/** A text of the finder, plain. */
export function said(
  key: InferKey,
  language: Language,
  values: Readonly<Record<string, string>> = {},
): string {
  return plain(infer[key], language, values);
}

/** The words of an answer, `infer.a.<question>.<answer>`, or "I can't tell". */
export function answerName(
  question: string,
  answer: string,
  language: Language,
): string {
  if (answer === "cannotTell") return said("infer.cannotTell", language);
  const key = `infer.a.${question}.${answer}`;
  if (!Object.hasOwn(infer, key)) throw new Error(`no answer ${key}`);
  // A key of the file, checked above.
  return said(key as InferKey, language);
}

/** The heading of a question. */
export function questionHeading(
  page: Page,
  question: string,
  language: Language,
): Locator {
  return page.getByRole("heading", {
    level: 2,
    name: said(`infer.q.${question}.heading` as InferKey, language),
  });
}

/** The colours whose orange, on a tortoiseshell, is light orange. */
const DILUTE = new Set(["blue", "lilac", "fawn"]);

/**
 * The button of an answer of the question shown; a colour also by its
 * words on a tortoiseshell, "Black and orange" (screen spec, section 4).
 */
export function answerButton(
  page: Page,
  question: string,
  answer: string,
  language: Language,
): Locator {
  const region = page.getByRole("region", {
    name: said(`infer.q.${question}.heading` as InferKey, language),
  });
  const name = answerName(question, answer, language);
  const button = region.getByRole("button", { name, exact: true });
  if (question !== "colour" || answer === "cannotTell") return button;
  const orange =
    pheno[DILUTE.has(answer) ? "pheno.colour.cream" : "pheno.colour.red"][
      language
    ];
  return button.or(
    region.getByRole("button", {
      name: said("infer.a.colour.patches", language, {
        colour: name,
        orange,
      }),
      exact: true,
    }),
  );
}

/** Opens the finder in `language` and waits until its answers can be pressed. */
export async function openInfer(page: Page, language: Language): Promise<void> {
  await page.goto(`infer/?lang=${language}`);
  await expect(questionHeading(page, "white", language)).toBeVisible();
  await expect(
    answerButton(page, "white", "white", language),
  ).not.toHaveAttribute("aria-disabled", "true");
}

/** One answer of a path: the question and its answer. */
export type Step = readonly [question: string, answer: string];

/** Answers each question of `path` in turn, waiting for each to be shown. */
export async function answerPath(
  page: Page,
  language: Language,
  path: readonly Step[],
): Promise<void> {
  for (const [question, answer] of path) {
    await expect(questionHeading(page, question, language)).toBeVisible();
    await answerButton(page, question, answer, language).click();
    // The answer is kept: "Your answers" names its question.
    await expect(
      page
        .getByRole("button", {
          name: new RegExp(
            `^${escaped(answeredQuestion(question, language))}: `,
          ),
        })
        .first(),
    ).toBeVisible();
  }
}

/** A text as a regular expression that matches it alone. */
function escaped(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** The design's white male, eyes not blue (section 5): four answers to the last screen. */
export const WHITE_MALE: readonly Step[] = [
  ["white", "white"],
  ["eyes", "neitherBlue"],
  ["sex", "male"],
  ["hair", "short"],
];

/** A brown mackerel tabby female up to the pattern question. */
export const TO_PATTERN: readonly Step[] = [
  ["white", "notWhite"],
  ["sex", "female"],
  ["orange", "none"],
  ["points", "full"],
  ["colour", "black"],
  ["tabby", "tabby"],
];

/** The design's calico female (section 5), to the last screen. */
export const CALICO: readonly Step[] = [
  ["white", "notWhite"],
  ["sex", "female"],
  ["orange", "patches"],
  ["points", "full"],
  ["colour", "black"],
  ["tabby", "oneColour"],
  ["pattern", "mackerel"],
  ["roots", "notWhite"],
  ["whiteSpotting", "half"],
  ["hair", "short"],
];

/**
 * The short name of a question as "Your answers" writes it, its first
 * letter a capital: "The colour", "El color".
 */
export function answeredQuestion(question: string, language: Language): string {
  const short = said(`infer.q.${question}.short` as InferKey, language);
  return short.charAt(0).toLocaleUpperCase(language) + short.slice(1);
}
