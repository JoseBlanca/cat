/**
 * The flows of the gene panel (`docs/specs/ui/genotype-editor.md`,
 * section 7; `docs/specs/apps/builder/screen.md`, the state "on a
 * locus"), on the built site: what the panel follows and what it does
 * not, the info buttons, the Wikipedia links, its scroll of its own, and
 * the summaries under the rows on a narrow screen. The names come from
 * the texts, as a user sees them.
 */
import type { Locator, Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  GLOSSARY,
  locusLabel,
  menu,
  openBuilder,
  recordAnnouncements,
  setComplement,
  setPair,
  TEXTS,
  text,
} from "./builder.ts";

test.use({ locale: "en-US" });

/** The gene panel: the region named by its heading. */
function panel(page: Page, language: Language): Locator {
  return page.getByRole("region", {
    name: text("genes.panel.heading", language),
  });
}

/** The heading of a locus in the panel, "Locus A (agouti)". */
function locusHeading(page: Page, language: Language, locus: string): Locator {
  return panel(page, language).getByRole("heading", {
    level: 3,
    name: text("genes.panel.locus", language, {
      locus: locusLabel(locus, language),
    }),
  });
}

/** The info button of a locus's row, "About locus A (agouti)". */
function infoButton(page: Page, language: Language, locus: string): Locator {
  return page.getByRole("button", {
    name: text("genes.info", language, { locus: locusLabel(locus, language) }),
    exact: true,
  });
}

/** The row of a locus: the group named by its label. */
function row(page: Page, language: Language, locus: string): Locator {
  return page.getByRole("group", {
    name: locusLabel(locus, language),
    exact: true,
  });
}

/** The intro of the panel, before the user is on any locus. */
function intro(page: Page, language: Language): Locator {
  // Its words up to its first term, which is glossed where it appears.
  const before =
    (TEXTS["genes.panel.howTo"]?.[language] ?? "").split("{term:")[0] ?? "";
  expect(before.length).toBeGreaterThan(10);
  return panel(page, language).getByText(before);
}

/** How far the page scrolls sideways; 0 or less when it does not. */
function sideways(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

async function axeViolations(
  makeAxeBuilder: () => { analyze: () => Promise<{ violations: unknown[] }> },
): Promise<unknown[]> {
  return (await makeAxeBuilder().analyze()).violations;
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the panel starts with its introduction, follows a change of an allele and of the complement, and passes axe`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await expect(intro(page, language)).toBeVisible();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    await setPair(page, language, "C", "cs", "cs");
    await expect(locusHeading(page, language, "C")).toBeVisible();
    await expect(intro(page, language)).toHaveCount(0);
    await expect(
      panel(page, language).getByText(
        text("genes.panel.thisCat", language, { genotype: "cs/cs" }),
      ),
    ).toBeVisible();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    await setComplement(page, language, "XX");
    await expect(locusHeading(page, language, "O")).toBeVisible();

    // Sp: the status line and the mark of an assumed dominance.
    await setPair(page, language, "Sp", "Sp", "sp");
    await expect(
      panel(page, language).getByText(text("genes.status.unknown", language)),
    ).toBeVisible();
    await expect(
      panel(page, language).getByText(
        text("genotypeEditor.dominanceAssumed", language),
      ),
    ).toBeVisible();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });

  test(`in ${language}, a row's info button shows its locus and puts the focus on the panel's heading`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await infoButton(page, language, "KIT").focus();
    await page.keyboard.press("Enter");
    await expect(locusHeading(page, language, "KIT")).toBeFocused();
    await expect(
      panel(page, language).getByText(
        text("genotypeEditor.pairAssumed", language, {
          dominant: "S",
          recessive: "wg",
        }),
      ),
    ).toBeVisible();
    // Another, with Space.
    await infoButton(page, language, "A").focus();
    await page.keyboard.press(" ");
    await expect(locusHeading(page, language, "A")).toBeFocused();
  });

  test(`in ${language}, the Wikipedia links are reached by the Tab key, open a new tab and say so`, async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "links are not tabbable in WebKit by default",
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await infoButton(page, language, "B").click();
    await expect(locusHeading(page, language, "B")).toBeFocused();
    const ending =
      language === "en" ? "opens in a new tab" : "se abre en una pestaña nueva";
    const links = panel(page, language).getByRole("link");
    expect(await links.count()).toBeGreaterThan(3);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(await link.textContent()).toMatch(new RegExp(`, ${ending}$`));
    }
    // The first link after the heading is the first term of the text, the
    // enzyme of B's molecular line, reached by Tab.
    await page.keyboard.press("Tab");
    const enzyme = GLOSSARY["enzyme"];
    await expect(page.locator(":focus")).toHaveAttribute(
      "href",
      `https://${language}.wikipedia.org/wiki/${encodeURIComponent(
        (enzyme?.wikipedia[language] ?? "").replaceAll(" ", "_"),
      )}`,
    );
  });
}

test("the Tab key moving past the rows does not change the panel, and the status region says nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBuilder(page, "en");
  const said = await recordAnnouncements(page);
  await menu(page, text("genotypeEditor.complement", "en")).focus();
  for (let step = 0; step < 20; step += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(intro(page, "en")).toBeVisible();
  expect(await said()).toEqual([]);
  // After a change, the focus moving on keeps the locus of the change.
  await setPair(page, "en", "D", "d", "d");
  await menu(
    page,
    text("genotypeEditor.allele1", "en", { locus: locusLabel("L", "en") }),
  ).focus();
  await expect(locusHeading(page, "en", "D")).toBeVisible();
});

test("with a mouse, the panel follows the row entered and keeps it when the pointer leaves the rows or enters the panel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBuilder(page, "en");
  await row(page, "en", "T").hover();
  await expect(locusHeading(page, "en", "T")).toBeVisible();
  await row(page, "en", "L").hover();
  await expect(locusHeading(page, "en", "L")).toBeVisible();
  // Out of the rows, onto the page's heading, then into the panel.
  await page.getByRole("heading", { level: 1 }).hover();
  await expect(locusHeading(page, "en", "L")).toBeVisible();
  await panel(page, "en").hover();
  await expect(locusHeading(page, "en", "L")).toBeVisible();
  // A block's heading is not a row.
  await page
    .getByRole("heading", { name: text("genotypeEditor.block.pattern", "en") })
    .hover();
  await expect(locusHeading(page, "en", "L")).toBeVisible();
});

test("a panel taller than the window scrolls on its own, takes the focus, passes axe's scrollable-region-focusable, and stays in view while the page scrolls", async ({
  page,
  makeAxeBuilder,
  browserName,
}) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await openBuilder(page, "es");
  await infoButton(page, "es", "C").click();
  const region = panel(page, "es");
  await expect(region).toHaveAttribute("tabindex", "0");
  const sizes = await region.evaluate((element) => ({
    scroll: element.scrollHeight,
    client: element.clientHeight,
  }));
  expect(sizes.scroll).toBeGreaterThan(sizes.client);
  expect(
    (
      await makeAxeBuilder()
        .withRules(["scrollable-region-focusable"])
        .analyze()
    ).violations,
  ).toEqual([]);
  expect(await axeViolations(makeAxeBuilder)).toEqual([]);

  // The arrow keys scroll it. Playwright's WebKit did not scroll the
  // focused panel with them on 1 December 2026, nor a plain scrolling div
  // tried the same way, so the keys are checked in Chromium; the focus is
  // checked in both.
  await region.focus();
  await expect(region).toBeFocused();
  if (browserName !== "webkit") {
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await expect
      .poll(() => region.evaluate((element) => element.scrollTop))
      .toBeGreaterThan(0);
  }

  // The page scrolled to the last row: the panel is still in the window.
  await row(page, "es", "L").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    window.scrollBy(0, 200);
  });
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
  const box = await region.boundingBox();
  expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.y ?? 0) + (box?.height ?? 1000)).toBeLessThanOrEqual(600);
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, at 320 px there is no panel, an info button opens the summary under its row, and nothing scrolls sideways`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openBuilder(page, language);
    await expect(panel(page, language)).toHaveCount(0);
    const button = infoButton(page, language, "KIT");
    await expect(button).toHaveAttribute("aria-expanded", "false");
    const box = await button.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(24);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(24);
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    const summary = row(page, language, "KIT").getByRole("heading", {
      level: 4,
      name: text("genes.panel.locus", language, {
        locus: locusLabel("KIT", language),
      }),
    });
    await expect(summary).toBeVisible();
    // A second one open at once.
    await infoButton(page, language, "C").click();
    await expect(
      row(page, language, "C").getByRole("heading", { level: 4 }),
    ).toBeVisible();
    await expect(summary).toBeVisible();
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    // Wide, the summary under the row is not drawn, and the panel is.
    await page.setViewportSize({ width: 1280, height: 900 });
    await expect(summary).toBeHidden();
    await expect(panel(page, language)).toBeVisible();
    // Narrow again, it is open still.
    await page.setViewportSize({ width: 320, height: 700 });
    await expect(summary).toBeVisible();
    await infoButton(page, language, "KIT").click();
    await expect(summary).toHaveCount(0);
  });
}
