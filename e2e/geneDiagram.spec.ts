/**
 * The flows of the index's diagram (`docs/specs/apps/genes/diagram.md`,
 * section 8, "In Playwright"), on the built site, in both languages, with
 * axe: the index loads with no error and no violation at 1280 and at 320
 * px, where nothing scrolls sideways; the Tab key goes through the links
 * in the order of section 7; a press of a toggle greys the boxes of its
 * row of section 5 and the status region says them; with forced colours,
 * a greyed box keeps its words and its dashed border; and the text of a
 * greyed box, whole and half, keeps 4.5:1 against the darkest stripe of
 * its hatching in both themes.
 */
// Node, which runs the flows, imports JSON only with its type named.
import geneDiagram from "../src/data/i18n/geneDiagram.json" with { type: "json" };
import genePages from "../src/data/i18n/genePages.json" with { type: "json" };
import type { Locator, Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import { locusLabel, setComplement, setPair, setX, status } from "./builder.ts";

test.use({ locale: "en-US" });

/** The loci in the order of action, the order of the boxes. */
const ORDER = ["KIT", "Ti", "T", "Sp", "A", "O", "C", "B", "D", "I", "L"];

/** A word of the diagram, plain. */
function word(key: keyof typeof geneDiagram, language: Language): string {
  return geneDiagram[key][language];
}

/** The errors the page throws or writes to its console. */
function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (error) => {
    errors.push(String(error));
  });
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return errors;
}

/** Opens the index and waits for its cat to be drawn. */
async function openIndex(page: Page, language: Language): Promise<void> {
  await page.goto(`genes/?lang=${language}`);
  await page.getByRole("heading", { level: 1 }).waitFor();
  await page.evaluate(() => {
    document.querySelector("main [role='img']")?.scrollIntoView();
  });
  await page.locator("main svg[role='img']").waitFor();
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
}

/** The boxes of the diagram, the links in its figure that name a locus. */
function boxes(page: Page): Locator {
  return page.locator("main figure a[data-locus]");
}

/** How many boxes have `state` in their name. */
async function countState(page: Page, state: string): Promise<number> {
  const names = await boxes(page).evaluateAll((links) =>
    links.map((link) => link.getAttribute("aria-label") ?? ""),
  );
  return names.filter((name) => name.includes(`, ${state}`)).length;
}

for (const language of ["en", "es"] as const) {
  for (const width of [1280, 320]) {
    test(`in ${language} at ${String(width)} px, the index loads with no error and no violation, the cat drawn, nothing scrolled sideways`, async ({
      page,
      makeAxeBuilder,
    }) => {
      const errors = collectErrors(page);
      await page.setViewportSize({ width, height: 800 });
      await openIndex(page, language);
      await expect(boxes(page)).toHaveCount(ORDER.length);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`in ${language}, the Tab key goes from the guide's link through the toggles, the marks' link, the loci in the order of action, then the list`, async ({
    page,
    browserName,
  }) => {
    // WebKit on macOS leaves links out of the Tab key's order unless the
    // system says otherwise; Option-Tab, as in Safari, goes through them.
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await openIndex(page, language);
    await page
      .getByRole("link", { name: genePages["genePages.guide.link"][language] })
      .focus();
    const stops: string[] = [];
    for (let press = 0; press < 50; press += 1) {
      await page.keyboard.press(tab);
      stops.push(
        await page.evaluate(() => {
          const active = document.activeElement;
          if (active === null) return "";
          if (active instanceof HTMLAnchorElement) {
            return active.dataset["locus"] !== undefined
              ? `box ${active.dataset["locus"]}`
              : `link ${active.getAttribute("href") ?? ""}`;
          }
          return active.tagName === "BUTTON" ? "toggle" : active.tagName;
        }),
      );
    }
    // The sex chromosomes, O's one X, and two alleles at each of the ten
    // autosomal loci.
    expect(stops.slice(0, 22)).toEqual(Array<string>(22).fill("toggle"));
    expect(stops[22]).toBe(`link /cat_coat/guide/?lang=${language}#certainty`);
    expect(stops.slice(23, 34)).toEqual(ORDER.map((locus) => `box ${locus}`));
    expect(stops[34]).toBe(`link /cat_coat/gene/O/?lang=${language}`);
  });

  test(`in ${language}, W/w+ greys eight boxes and the status region says them; XX O/o a/a greys two in the orange patches and three in the others`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openIndex(page, language);
    await setPair(page, language, "KIT", "W", "wwt");
    expect(await countState(page, word("geneDiagram.hidden", language))).toBe(
      8,
    );
    await expect(status(page)).toContainText(
      word("geneDiagram.status.hidden", language).split("{")[0] ?? "",
    );
    await expect(status(page)).toContainText(locusLabel("D", language));
    await setPair(page, language, "KIT", "wwt", "wwt");
    await setComplement(page, language, "XX");
    await setX(page, language, ["O", "o"]);
    await setPair(page, language, "A", "a", "a");
    expect(
      await countState(page, word("geneDiagram.hiddenIn.orange", language)),
    ).toBe(2);
    expect(
      await countState(page, word("geneDiagram.hiddenIn.nonOrange", language)),
    ).toBe(3);
    await expect(status(page)).toContainText(
      word("geneDiagram.status.hiddenIn.nonOrange", language).split("{")[0] ??
        "",
    );
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  test(`in ${language}, with forced colours a greyed box keeps its words and its dashed border`, async ({
    page,
    browserName,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await openIndex(page, language);
    await setPair(page, language, "A", "a", "a");
    const t = boxes(page).nth(ORDER.indexOf("T"));
    await expect(t).toContainText(word("geneDiagram.hidden", language));
    const border = await t.evaluate((box) => {
      const before = getComputedStyle(box, "::before");
      return [before.borderTopStyle, before.borderTopWidth];
    });
    expect(border).toEqual(["dashed", "2px"]);
    // The arrows and the lanes' lines keep their colour, the system's
    // text, rather than losing it with the backgrounds. Forced colours
    // are Windows's; WebKit emulates the media query and has no
    // forced-color-adjust, so it is checked in Chromium.
    if (browserName === "webkit") return;
    const arrows = await page
      .locator("main figure [aria-hidden='true']")
      .evaluateAll((lines) =>
        lines.map((line) => {
          const style = getComputedStyle(line);
          const head = getComputedStyle(line, "::after");
          return [
            style.forcedColorAdjust,
            style.backgroundColor,
            head.borderInlineStartColor,
          ];
        }),
      );
    expect(arrows.length).toBe(2);
    for (const [adjust, line, head] of arrows) {
      expect(adjust).toBe("none");
      expect(line).not.toBe("rgba(0, 0, 0, 0)");
      expect(head).not.toBe("rgba(0, 0, 0, 0)");
    }
  });
}

/** The relative luminance of a CSS colour "rgb(r, g, b)" or "#rrggbb". */
function luminance(colour: string): number {
  const channels = colour.startsWith("#")
    ? [1, 3, 5].map((at) => Number.parseInt(colour.slice(at, at + 2), 16))
    : (colour.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map(Number);
  const [r = 0, g = 0, b = 0] = channels.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort(
    (x, y) => y - x,
  );
  return (light + 0.05) / (dark + 0.05);
}

for (const theme of ["light", "dark"] as const) {
  test(`in the ${theme} theme, the text of a greyed box, whole and half, keeps 4.5:1 against the darkest stripe`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await openIndex(page, "en");
    await setComplement(page, "en", "XX");
    await setX(page, "en", ["O", "o"]);
    await setPair(page, "en", "Ti", "TiA", "Tiwt");
    // T is hidden in the whole cat; B in the orange patches, half its box.
    for (const locus of ["T", "B"]) {
      const box = boxes(page).nth(ORDER.indexOf(locus));
      const colours = await box.evaluate((link) => {
        const hatch = getComputedStyle(document.documentElement)
          .getPropertyValue("--color-hatch")
          .trim();
        const texts = [...link.querySelectorAll("span")].map(
          (span) => getComputedStyle(span).color,
        );
        return { hatch, texts };
      });
      for (const colour of colours.texts) {
        expect(
          contrast(colour, colours.hatch),
          `${locus}: ${colour} on ${colours.hatch}`,
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}
