/**
 * The flows of the gene panel (`docs/specs/ui/genotype-editor.md`,
 * section 7; `docs/specs/apps/builder/screen.md`, the state "on a
 * locus"), on the built site: what the panel follows and what it does
 * not, the info buttons, the marks of the alleles this cat carries, the
 * glossary's popovers and their Wikipedia links, its scroll of its own,
 * and the summaries under the rows on a narrow screen. The names come from
 * the texts, as a user sees them.
 */
import type { Locator, Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  GLOSSARY,
  locusLabel,
  toggle,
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
  // Its words up to its first term, which is a button of its own.
  const before =
    (TEXTS["genes.panel.howTo"]?.[language] ?? "").split("{term:")[0] ?? "";
  expect(before.length).toBeGreaterThan(10);
  return panel(page, language).getByText(before);
}

/** A term's button, named by its word. */
function termButton(page: Page, language: Language, word: string): Locator {
  return panel(page, language)
    .getByRole("button", { name: word, exact: true })
    .first();
}

/**
 * The alleles the summary marks as this cat's, by their symbol, as
 * "a:shows" or "a:hidden".
 */
async function marks(page: Page, language: Language): Promise<string[]> {
  const carried = text("genes.panel.carried", language);
  const hidden = text("genes.panel.carriedHidden", language);
  const eyes = `${text("genes.panel.carriedEyes", language)} ${text("genes.panel.mark.suggested", language)}`;
  const inferred = `${hidden} ${text("genes.panel.mark.inferred", language)}`;
  const actsOnEyes = `${text("genes.panel.carriedActsOnEyes", language)} ${text("genes.panel.mark.shown", language)}`;
  return panel(page, language)
    .getByRole("listitem")
    .evaluateAll(
      (items, [shows, hides, changesEyes, hidesInferred, acts]) =>
        items.flatMap((item) => {
          const head = item.querySelector("p");
          const spans = [...(head?.querySelectorAll(":scope > span") ?? [])];
          const symbol = spans[0]?.textContent ?? "";
          const mark = spans[1]?.textContent ?? "";
          if (mark === shows) return [`${symbol}:shows`];
          if (mark === hides) return [`${symbol}:hidden`];
          if (mark === changesEyes) return [`${symbol}:hidden:eyes:suggested`];
          if (mark === hidesInferred) return [`${symbol}:hidden:inferred`];
          if (mark === acts) return [`${symbol}:hidden:actsOnEyes:shown`];
          return [];
        }),
      [carried, hidden, eyes, inferred, actsOnEyes] as const,
    );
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

    // Sp: a summary, with no status line and no mark of an assumed
    // dominance, which wait for the gene pages.
    await setPair(page, language, "Sp", "Sp", "sp");
    await expect(locusHeading(page, language, "Sp")).toBeVisible();
    await expect(
      panel(page, language).getByText(text("genes.status.unknown", language)),
    ).toHaveCount(0);
    await expect(
      panel(page, language).getByText(
        text("genotypeEditor.dominanceAssumed", language),
      ),
    ).toHaveCount(0);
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
    ).toHaveCount(0);
    await expect(
      panel(page, language).getByText(text("genes.panel.carried", language), {
        exact: true,
      }),
    ).toHaveCount(1);
    // Another, with Space.
    await infoButton(page, language, "A").focus();
    await page.keyboard.press(" ");
    await expect(locusHeading(page, language, "A")).toBeFocused();
  });

  test(`in ${language}, the alleles this cat carries are marked, and those that do not show are marked hidden`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await setPair(page, language, "A", "A", "a");
    expect(await marks(page, language)).toEqual(["A:shows", "a:hidden"]);
    await setPair(page, language, "C", "cs", "c");
    expect(await marks(page, language)).toEqual(["cs:shows", "c:hidden"]);
    await setPair(page, language, "C", "C", "C");
    await setPair(page, language, "B", "B", "b");
    await setPair(page, language, "KIT", "W", "wwt");
    expect(await marks(page, language)).toEqual([
      "W:shows",
      "w+:hidden:eyes:suggested",
    ]);
    await row(page, language, "B").hover();
    await expect(locusHeading(page, language, "B")).toBeVisible();
    expect(await marks(page, language)).toEqual(["B:hidden", "b:hidden"]);
    await setPair(page, language, "C", "C", "cs");
    expect(await marks(page, language)).toEqual([
      "C:hidden:actsOnEyes:shown",
      "cs:hidden",
    ]);
  });

  test(`in ${language}, a term is a button that opens its popover by a click, Enter or Space; Escape, a click outside or a second press close it and the focus returns to the term`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await infoButton(page, language, "B").click();
    const word = GLOSSARY["enzyme"]?.word[language] ?? "";
    const term = termButton(page, language, word);
    await expect(term).toHaveAttribute("aria-expanded", "false");

    // A click opens it: a dialog named by the term, with the focus in it.
    await term.click();
    const dialog = page.getByRole("dialog", { name: word });
    await expect(dialog).toBeVisible();
    await expect(term).toHaveAttribute("aria-expanded", "true");
    await expect
      .poll(() =>
        dialog.evaluate((element) => element.contains(document.activeElement)),
      )
      .toBe(true);
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    // Its link opens a new tab and says so to screen readers alone.
    const link = dialog.getByRole("link");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(link).toHaveAttribute(
      "href",
      `https://${language}.wikipedia.org/wiki/${encodeURIComponent(
        (GLOSSARY["enzyme"]?.wikipedia[language] ?? "").replaceAll(" ", "_"),
      )}`,
    );
    const newTab = text("glossary.newTab", language);
    await expect(link).toHaveAccessibleName(
      `${text("glossary.link", language, { word })} ${newTab}`,
    );
    // Its visible words are "Wikipedia"; the words of the new tab are
    // clipped to one pixel, for screen readers alone.
    expect(
      await link.evaluate((element) =>
        [...element.childNodes]
          .filter((node) => node.nodeType === Node.TEXT_NODE)
          .map((node) => node.textContent)
          .join(""),
      ),
    ).toBe(text("glossary.wikipedia", language));
    const hiddenWords = link.getByText(newTab);
    expect((await hiddenWords.boundingBox())?.width ?? 0).toBeLessThanOrEqual(
      1,
    );
    await expect(link.locator("svg")).toHaveAttribute("aria-hidden", "true");

    // Escape closes it, and the focus is on the term again.
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(term).toBeFocused();

    // Enter and Space open it from the keyboard.
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(term).toBeFocused();
    await page.keyboard.press(" ");
    await expect(dialog).toBeVisible();

    // A click outside closes it.
    await page.mouse.click(5, 5);
    await expect(dialog).toHaveCount(0);
    await expect(term).toBeFocused();

    // A second press of the term closes it.
    await term.click();
    await expect(dialog).toBeVisible();
    await term.click({ force: true });
    await expect(dialog).toHaveCount(0);
    await expect(term).toBeFocused();
  });

  test(`in ${language}, with a popover open, a change of the panel's locus closes it and puts the focus on the new heading`, async ({
    page,
  }) => {
    // React Aria's layer over the page closes the popover before a real
    // pointer reaches a row, so the row is sent the event directly
    // (genotype-editor.md, section 7).
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await infoButton(page, language, "B").click();
    const word = GLOSSARY["enzyme"]?.word[language] ?? "";
    await termButton(page, language, word).click();
    await expect(page.getByRole("dialog", { name: word })).toBeVisible();
    await row(page, language, "T").dispatchEvent("pointermove", {
      pointerType: "mouse",
    });
    await expect(locusHeading(page, language, "T")).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(locusHeading(page, language, "T")).toBeFocused();
  });
}

test("the term of a popover reaches its link by the Tab key", async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === "webkit",
    "links are not tabbable in WebKit by default",
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBuilder(page, "en");
  await infoButton(page, "en", "B").click();
  // After the heading, Tab reaches its link to the gene page, then the
  // first term, the enzyme of B's line.
  await page.keyboard.press("Tab");
  await expect(locusHeading(page, "en", "B").getByRole("link")).toBeFocused();
  await page.keyboard.press("Tab");
  const term = termButton(page, "en", GLOSSARY["enzyme"]?.word.en ?? "");
  await expect(term).toBeFocused();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("link")).toBeFocused();
});

test("the Tab key moving past the rows does not change the panel, and the status region says nothing", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBuilder(page, "en");
  const said = await recordAnnouncements(page);
  await toggle(page, text("genotypeEditor.complement", "en")).focus();
  for (let step = 0; step < 20; step += 1) {
    await page.keyboard.press("Tab");
  }
  await expect(intro(page, "en")).toBeVisible();
  expect(await said()).toEqual([]);
  // After a change, the focus moving on keeps the locus of the change.
  await setPair(page, "en", "D", "d", "d");
  await toggle(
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

test("a mouse crossing the rows diagonally on its way to the panel keeps the locus of the last change", async ({
  page,
}) => {
  await page.clock.install();
  await page.setViewportSize({ width: 1280, height: 900 });
  await openBuilder(page, "en");
  await setPair(page, "en", "A", "a", "A");
  await expect(locusHeading(page, "en", "A")).toBeVisible();
  const from = await row(page, "en", "A").boundingBox();
  const to = await row(page, "en", "L").boundingBox();
  const target = await panel(page, "en").boundingBox();
  if (from === null || to === null || target === null) {
    throw new Error("no box");
  }
  // From the row of A, down across T, Ti, Sp and KIT, into the panel at
  // the height of L, without resting in any row.
  await page.mouse.move(from.x + 10, from.y + from.height / 2);
  await page.clock.runFor(1000);
  await page.mouse.move(target.x + 20, to.y + to.height / 2, { steps: 25 });
  await page.clock.runFor(1000);
  await expect(locusHeading(page, "en", "A")).toBeVisible();
  // Resting in a row still shows it.
  await row(page, "en", "KIT").hover();
  await page.clock.runFor(300);
  await expect(locusHeading(page, "en", "KIT")).toBeVisible();
});

test("a panel taller than the window scrolls on its own, takes the focus, passes axe's scrollable-region-focusable, and stays in view while the page scrolls", async ({
  page,
  makeAxeBuilder,
  browserName,
}) => {
  await page.setViewportSize({ width: 832, height: 544 });
  await openBuilder(page, "es");
  await infoButton(page, "es", "KIT").click();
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
  expect((box?.y ?? 0) + (box?.height ?? 1000)).toBeLessThanOrEqual(544);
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

  test(`in ${language}, at 320 px an open popover fits the window, and closing its summary closes it and puts the focus on the row's info button`, async ({
    page,
    makeAxeBuilder,
    browserName,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openBuilder(page, language);
    const button = infoButton(page, language, "C");
    await button.click();
    const under = row(page, language, "C");
    // The summary's heading, a link to the gene page, then its terms come
    // after the row's info button in the order of the Tab key, the enzyme
    // of C's line first. WebKit's Tab key passes over links on macOS, as
    // Safari does by default, but not on Linux, where GitHub runs it
    // (seen on 2 December 2026), so there the link is checked when reached.
    await button.focus();
    const headingLink = under
      .getByRole("heading", { level: 4 })
      .getByRole("link");
    await page.keyboard.press("Tab");
    if (browserName !== "webkit" || process.platform === "linux") {
      await expect(headingLink).toBeFocused();
      await page.keyboard.press("Tab");
    }
    await expect(
      under.getByRole("button", {
        name: GLOSSARY["enzyme"]?.word[language] ?? "",
        exact: true,
      }),
    ).toBeFocused();
    const word = GLOSSARY["tyrosinase"]?.word[language] ?? "";
    await under.getByRole("button", { name: word, exact: true }).click();
    const dialog = page.getByRole("dialog", { name: word });
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box?.x ?? -1).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 1000)).toBeLessThanOrEqual(320);
    expect(await sideways(page)).toBeLessThanOrEqual(0);
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    // React Aria's layer stops a real pointer, so the info button is sent
    // the click directly (genotype-editor.md, section 7).
    await button.dispatchEvent("click");
    await expect(under.getByRole("heading", { level: 4 })).toHaveCount(0);
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(button).toBeFocused();
  });
}
