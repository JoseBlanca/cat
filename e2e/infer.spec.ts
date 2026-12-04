/**
 * The flows of the genotype finder (`docs/specs/apps/infer/screen.md`,
 * section 6), on the built site: the page under its base in both
 * languages; the keyboard alone through the design's white male, from
 * the first question to the last screen; the announcement of one answer;
 * changing an answer; the calico female's last screen; and axe on each
 * state these reach.
 */
import type AxeBuilder from "@axe-core/playwright";
import type { Locator, Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import { locusLabel, text } from "./builder.ts";
import {
  answerButton,
  answeredQuestion,
  answerName,
  answerPath,
  CALICO,
  openInfer,
  questionHeading,
  said,
  WHITE_MALE,
} from "./infer.ts";

test.use({ locale: "en-US" });

/** The heading of the last screen. */
function lastHeading(page: Page, language: Language): Locator {
  return page.getByRole("heading", {
    level: 2,
    name: said("infer.last.heading", language),
  });
}

/** Loci by their labels, joined as the language joins a list, "B, D and L". */
function list(loci: readonly string[], language: Language): string {
  return new Intl.ListFormat(language === "es" ? "es" : "en-GB", {
    type: "conjunction",
  }).format(loci.map((locus) => locusLabel(locus, language)));
}

/** The calico's description on the last screen, written out (screen spec, section 4). */
const CALICO_CAT: Readonly<Record<Language, string>> = {
  es: "Una gata que encaja con tus respuestas: carey negra y naranja, atigrada rayada solo en las manchas de color naranja, con algo de blanco. Tu gata puede ser distinta en lo que no se preguntó.",
  en: "A cat that fits your answers: tortoiseshell, black and orange, mackerel tabby in the orange patches only, with some white. Yours may differ in what was not asked.",
};

/** The lines of what the site does not model. */
const OUTSIDE = [
  "infer.last.outside.spotting",
  "infer.last.outside.silver",
  "infer.last.outside.rosettes",
  "infer.last.outside.tipping",
  "infer.last.outside.chimera",
  "infer.last.outside.whiteShape",
  "infer.last.outside.eyes",
  "infer.last.outside.warmth",
] as const;

/** Expects no violation of WCAG 2.2 A and AA on the page as it is. */
async function noViolations(makeAxeBuilder: () => AxeBuilder): Promise<void> {
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
}

for (const language of ["en", "es"] as const) {
  test.describe(`in ${language}`, () => {
    test("the page opens under /cat/infer/ with its title, question 1 and every unit not asked yet", async ({
      page,
      makeAxeBuilder,
    }) => {
      const response = await page.goto(`infer/?lang=${language}`);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(said("infer.pageTitle", language));
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: said("infer.title", language),
        }),
      ).toBeVisible();
      await expect(questionHeading(page, "white", language)).toBeVisible();
      await expect(
        answerButton(page, "white", "white", language),
      ).not.toHaveAttribute("aria-disabled", "true");
      await expect(page.getByRole("status")).toHaveText(
        said("infer.announce.ready", language),
      );
      await expect(
        page.getByText(
          `${said("infer.row.stateLabel", language)} ${said("infer.state.notYetAsked", language)}`,
          { exact: true },
        ),
      ).toHaveCount(12);
      await noViolations(makeAxeBuilder);
    });

    test("the keyboard alone takes the white male of the design from question 1 to the last screen", async ({
      page,
      makeAxeBuilder,
    }) => {
      await openInfer(page, language);
      await page.locator("h1").focus();
      for (const [question, answer] of WHITE_MALE) {
        const heading = questionHeading(page, question, language);
        await expect(heading).toBeVisible();
        const target = answerButton(page, question, answer, language);
        // Tab from where the keyboard is until the answer has the focus.
        for (let presses = 0; presses < 20; presses += 1) {
          if (await target.evaluate((el) => el === document.activeElement)) {
            break;
          }
          await page.keyboard.press("Tab");
        }
        await expect(target).toBeFocused();
        await page.keyboard.press("Enter");
        if (question !== "hair") {
          // The keyboard's place moves to the next question's heading.
          await expect(page.locator(":focus")).toHaveRole("heading");
        }
        await noViolations(makeAxeBuilder);
      }
      await expect(lastHeading(page, language)).toBeFocused();
      await expect(page.getByRole("status")).toContainText(
        said("infer.announce.last", language),
      );
      // W hides eight loci, which the last screen names under one cause.
      await expect(
        page.getByText(said("infer.last.couldNot", language), { exact: true }),
      ).toBeVisible();
      await noViolations(makeAxeBuilder);
    });

    test("a row's badge and state are read with words that tell them apart", async ({
      page,
    }) => {
      await openInfer(page, language);
      const row = page
        .getByRole("region", { name: said("infer.units.heading", language) })
        .getByRole("listitem")
        .filter({ hasText: locusLabel("B", language) });
      const content = (await row.textContent()) ?? "";
      expect(content).toContain(
        `${said("infer.row.knownLabel", language)} ${text("badge.geneAndVariant", language)}`,
      );
      expect(content).toContain(
        `${said("infer.row.stateLabel", language)} ${said("infer.state.notYetAsked", language)}`,
      );
    });

    test("when the drawings cannot be downloaded, the page says so above the question, and the answers still work", async ({
      page,
    }) => {
      await page.route(/\/assets\/Cat-[^/]+\.js$/, (route) => route.abort());
      await openInfer(page, language);
      await expect(
        page
          .getByRole("alert")
          .filter({ hasText: said("infer.drawing.failed", language) }),
      ).toBeVisible();
      await answerButton(page, "white", "notWhite", language).click();
      await expect(questionHeading(page, "sex", language)).toBeFocused();
    });

    test("one answer is announced: the units whose state changed, with their state", async ({
      page,
    }) => {
      await openInfer(page, language);
      await answerButton(page, "white", "white", language).click();
      // In the white explanation, W hides seven loci and KIT is W/–; the
      // albino explanation, which the eyes may still drop, and O, which
      // the sex may still tell, are not yet asked, and not said.
      const hidden = ["B", "D", "I", "A", "T", "Ti", "Sp"].map(
        (locus) =>
          `${locusLabel(locus, language)}, ${said("infer.state.hidden", language)}`,
      );
      const kit = `${locusLabel("KIT", language)}, ${said("infer.state.oneAllele", language)}: W/–`;
      await expect(page.getByRole("status")).toHaveText(
        said("infer.announce.changed", language, {
          list: said("infer.announce.inExplanation", language, {
            explanation: said("infer.explanation.white", language),
            list: [...hidden, kit].join("; "),
          }),
        }),
      );
    });

    test("an answer is changed from “Your answers”, and the later answers still offered are kept", async ({
      page,
      makeAxeBuilder,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, CALICO.slice(0, 7));
      const colourItem = page.getByRole("button", {
        name: `${answeredQuestion("colour", language)}: `,
      });
      // The question's name starts with a capital: "The colour: Black and orange".
      await expect(colourItem).toHaveText(
        new RegExp(`^${answeredQuestion("colour", language)}: `),
      );
      await colourItem.click();
      await expect(questionHeading(page, "colour", language)).toBeFocused();
      // The present answer is marked, and the way back without a change offered.
      await expect(
        page.getByText(said("infer.answers.current", language), {
          exact: true,
        }),
      ).toBeVisible();
      await noViolations(makeAxeBuilder);
      await answerButton(page, "colour", "blue", language).click();
      // The pattern was answered after the colour, and is still asked: kept.
      await expect(questionHeading(page, "roots", language)).toBeFocused();
      await expect(
        page.getByRole("button", {
          name: `${answeredQuestion("pattern", language)}: ${answerName("pattern", "mackerel", language)}. `,
        }),
      ).toBeVisible();
      // Back to the colour again, then back without a change.
      await page
        .getByRole("button", {
          name: `${answeredQuestion("colour", language)}: `,
        })
        .click();
      await page
        .getByRole("button", { name: said("infer.answers.keep", language) })
        .click();
      await expect(questionHeading(page, "roots", language)).toBeFocused();
    });

    test("the last screen gives each locus its own marks, and names the locus of a mark on a line of several", async ({
      page,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, [
        ["white", "white"],
        ["eyes", "bothBlue"],
        ["sex", "male"],
        ["hair", "short"],
      ]);
      const last = page.getByRole("region", {
        name: said("infer.last.heading", language),
      });
      const items = last.getByRole("listitem");
      // What the coat told: KIT W/– with its own mark.
      await expect(
        items
          .filter({ hasText: `${locusLabel("KIT", language)}: W/–` })
          .first(),
      ).toContainText(said("infer.mark.suggested", language));
      // Looks that overlap: C with the mark that the eyes come from a review.
      await expect(
        items.filter({ hasText: `${locusLabel("C", language)}: C/–` }),
      ).toContainText(said("infer.mark.fromReview", language));
      // Hidden by dominance: KIT's mark, with its locus.
      await expect(last).toContainText(
        said("infer.last.markOf", language, {
          unit: locusLabel("KIT", language),
          mark: said("infer.mark.suggested", language),
        }),
      );
      // The albino's cause line names O for O's mark, not as its own.
      await expect(
        items.filter({
          hasText:
            said("infer.last.cause.albino", language, { loci: "" })
              .split(":")[0]
              ?.trim() ?? "",
        }),
      ).toContainText(
        said("infer.last.markOf", language, {
          unit: locusLabel("O", language),
          mark: said("infer.mark.inferred", language),
        }),
      );
    });

    test("the calico female ends on a cat described as a female, with what the coat could not tell", async ({
      page,
      makeAxeBuilder,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, CALICO);
      await expect(lastHeading(page, language)).toBeFocused();
      const last = page.getByRole("region", {
        name: said("infer.last.heading", language),
      });
      // The whole description, in Spanish in the feminine.
      await expect(
        last.getByText(CALICO_CAT[language], { exact: true }),
      ).toBeVisible();
      await expect(
        last.getByText(said("infer.last.overlap", language), { exact: true }),
      ).toBeVisible();
      // Hidden by dominance: B, C, D, T and L, each with one allele known.
      await expect(
        last.getByText(said("infer.last.dominance", language), { exact: true }),
      ).toBeVisible();
      // The word joiner after a term of the glossary is left out.
      expect(
        ((await last.textContent()) ?? "").replaceAll("\u2060", ""),
      ).toContain(
        said("infer.last.dominance.text", language, {
          loci: list(["B", "C", "D", "T", "L"], language),
        }),
      );
      // What the site does not model: its eight lines.
      await expect(
        last.getByText(said("infer.last.outside.intro", language)),
      ).toBeVisible();
      for (const key of OUTSIDE) {
        await expect(
          last.getByRole("listitem").filter({ hasText: said(key, language) }),
        ).toHaveCount(1);
      }
      await noViolations(makeAxeBuilder);
      await page
        .getByRole("button", { name: said("infer.last.again", language) })
        .click();
      await expect(questionHeading(page, "white", language)).toBeFocused();
      await expect(page.getByRole("status")).toHaveText(
        said("infer.announce.again", language),
      );
    });

    test("the white male's last screen names W at KIT as the cause that hides eight loci", async ({
      page,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, WHITE_MALE);
      await expect(
        page
          .getByRole("region", { name: said("infer.last.heading", language) })
          .getByRole("listitem")
          .filter({
            hasText: said("infer.last.cause.kit", language, {
              loci: list(["O", "B", "D", "I", "A", "T", "Ti", "Sp"], language),
            }),
          }),
      ).toHaveCount(1);
    });

    test("on a tortoiseshell, the colour's hint says to look at the patches that are not orange", async ({
      page,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, CALICO.slice(0, 4));
      await expect(questionHeading(page, "colour", language)).toBeVisible();
      await expect(
        page.getByText(said("infer.q.colour.hint.patches", language)),
      ).toBeVisible();
      await expect(
        page.getByText(said("infer.q.colour.hint", language)),
      ).toHaveCount(0);
    });

    test("“I can't tell” to every question ends on what the student could not tell", async ({
      page,
    }) => {
      await openInfer(page, language);
      const last = lastHeading(page, language);
      for (let asked = 0; asked < 11; asked += 1) {
        if (await last.isVisible()) break;
        await page
          .getByRole("region")
          .filter({ has: page.getByRole("heading", { level: 2 }) })
          .first()
          .getByRole("button", {
            name: said("infer.cannotTell", language),
            exact: true,
          })
          .click();
      }
      await expect(last).toBeFocused();
      const screen = page.getByRole("region", {
        name: said("infer.last.heading", language),
      });
      await expect(
        screen
          .getByText(said("infer.last.couldNotTell", language), { exact: true })
          .first(),
      ).toBeVisible();
      await expect(screen).toContainText(
        said("infer.last.couldNotTell.text", language, { loci: "" }).trim(),
      );
    });

    test("a tortoiseshell male is XXY, with the note on chimeras", async ({
      page,
      makeAxeBuilder,
    }) => {
      await openInfer(page, language);
      await answerPath(page, language, [
        ["white", "notWhite"],
        ["sex", "male"],
        ["orange", "patches"],
      ]);
      await expect(page.getByText("XXY", { exact: true })).toBeVisible();
      await expect(
        page.getByText(said("infer.note.tortieMale", language).slice(0, 30)),
      ).toBeVisible();
      await noViolations(makeAxeBuilder);
    });

    test("“I can't tell” to question 1 shows three explanations and asks only the sex and the hair", async ({
      page,
      makeAxeBuilder,
    }) => {
      await openInfer(page, language);
      await answerButton(page, "white", "cannotTell", language).click();
      await expect(
        page.getByText(said("infer.explanations.anyCoat", language)),
      ).toBeVisible();
      await expect(questionHeading(page, "sex", language)).toBeFocused();
      await answerButton(page, "sex", "female", language).click();
      await expect(questionHeading(page, "hair", language)).toBeFocused();
      await noViolations(makeAxeBuilder);
    });
  });
}
