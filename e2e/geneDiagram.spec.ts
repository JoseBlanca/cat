/**
 * The flows of the index's diagram (`docs/specs/apps/genes/diagram.md`,
 * section 8, "In Playwright"), on the built site, in both languages, with
 * axe: the index loads with no error and no violation at 1280 and at 320
 * px, where nothing scrolls sideways; at 1280 px every toggle fits in
 * its box, and at 320 px each is a finger's size; the Tab key goes
 * through the sex chromosomes' toggle, then each box's link and toggles
 * in the order of action, then the two links at the end (the amendment
 * of 2 December 2026); a press of a toggle greys the boxes of its
 * row of section 5 and the status region says them; with forced colours,
 * a greyed box keeps its words and its dashed border; and the text of a
 * greyed box, whole and half, keeps 4.5:1 against the darkest stripe of
 * its hatching in both themes.
 */
// Node, which runs the flows, imports JSON only with its type named.
import geneDiagram from "../src/data/i18n/geneDiagram.json" with { type: "json" };
import type { Locator, Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import { locusLabel, setComplement, setPair, setX, status } from "./builder.ts";

test.use({ locale: "en-US" });

/** The loci in the order of action, the order of the boxes. */
const ORDER = ["KIT", "A", "O", "C", "B", "D", "Ti", "T", "Sp", "I", "L"];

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

/** The boxes of the diagram, one per locus, in the order of action. */
function boxes(page: Page): Locator {
  return page.locator("main figure [data-locus]");
}

/**
 * How many boxes have `state` in what their link says to the Tab key: its
 * words, then its description, the gene and the state.
 */
async function countState(page: Page, state: string): Promise<number> {
  const heard = await boxes(page).evaluateAll((all) =>
    all.map((box) => {
      const link = box.querySelector("a");
      const described = (link?.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent ?? "");
      return [link?.textContent ?? "", ...described].join(", ");
    }),
  );
  return heard.filter((words) => words.includes(`, ${state}`)).length;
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

  test(`in ${language} at 1280 px, as a tortoiseshell XXY, every toggle fits in its box and no box's words are cut`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openIndex(page, language);
    await setComplement(page, language, "XXY");
    await setX(page, language, ["O", "o"]);
    await setPair(page, language, "Ti", "TiA", "Tiwt");
    const misfits = await boxes(page).evaluateAll((all) =>
      all.flatMap((box) => {
        const outer = box.getBoundingClientRect();
        const locus = box.getAttribute("data-locus") ?? "";
        const out = [...box.querySelectorAll("button, a, [data-part]")]
          .filter((part) => {
            const rect = part.getBoundingClientRect();
            return (
              rect.left < outer.left - 0.5 ||
              rect.right > outer.right + 0.5 ||
              part.scrollWidth > part.clientWidth + 1
            );
          })
          .map((part) => `${locus}: ${part.textContent}`);
        return box.scrollWidth > box.clientWidth + 1
          ? [...out, `${locus}: the box scrolls`]
          : out;
      }),
    );
    expect(misfits).toEqual([]);
  });

  test(`in ${language} at 320 px, every toggle of the diagram is a finger's size, 44 px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openIndex(page, language);
    const sizes = await page.locator("main button").evaluateAll((buttons) =>
      buttons.map((button) => {
        const rect = button.getBoundingClientRect();
        return Math.min(rect.width, rect.height);
      }),
    );
    expect(sizes.length).toBe(1 + 21);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(44);
  });

  test(`in ${language}, the Tab key goes through the sex chromosomes, then each box's link and toggles in the order of action, then the links to the marks and to the page of explanations`, async ({
    page,
    browserName,
  }) => {
    // WebKit on macOS leaves links out of the Tab key's order unless the
    // system says otherwise; Option-Tab, as in Safari, goes through them.
    const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
    await openIndex(page, language);
    await page.getByRole("heading", { level: 1 }).focus();
    const stops: string[] = [];
    for (let press = 0; press < 35; press += 1) {
      await page.keyboard.press(tab);
      stops.push(
        await page.evaluate(() => {
          const active = document.activeElement;
          if (active === null) return "";
          const box = active.closest("[data-locus]");
          const locus = box?.getAttribute("data-locus");
          if (active instanceof HTMLAnchorElement) {
            return locus !== undefined && locus !== null
              ? `link ${locus}`
              : `link ${active.getAttribute("href") ?? ""}`;
          }
          return active.tagName === "BUTTON"
            ? `toggle ${locus ?? "sex"}`
            : active.tagName;
        }),
      );
    }
    // The sex chromosomes; then each box, its link and its toggles, O's
    // one for the X of a male; then the two links at the end.
    expect(stops).toEqual([
      "toggle sex",
      ...ORDER.flatMap((locus) => [
        `link ${locus}`,
        ...Array<string>(locus === "O" ? 1 : 2).fill(`toggle ${locus}`),
      ]),
      `link /cat_coat/guide/?lang=${language}#certainty`,
      `link /cat_coat/guide/?lang=${language}`,
    ]);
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
      .locator("main figure [aria-hidden='true']:empty")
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
      const colours = await box.evaluate((element) => {
        const hatch = getComputedStyle(document.documentElement)
          .getPropertyValue("--color-hatch")
          .trim();
        // The words on the hatching: the link, the gene and the state, not
        // the toggles, which have a background of their own.
        const texts = [
          ...element.querySelectorAll(
            ":scope > a, :scope > [data-part], :scope > [data-part] *",
          ),
        ].map((part) => getComputedStyle(part).color);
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
