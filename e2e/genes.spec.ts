/**
 * The flows of the gene pages (`docs/specs/apps/genes/page.md`, sections
 * 1 to 4 and 8), on the built site, in both languages, with axe: the
 * index lists the loci in its blocks, each a link to its page; the pages
 * of C, I, Sp, KIT and O load with no error, their headings in order;
 * scrolling the C page draws its seventeen cats, each an image with a
 * name; a term opens its popover; a link to NCBI opens a new tab and
 * says so to a screen reader alone; at 320 px nothing on the KIT page
 * scrolls sideways; the home page links to the index; the builder's
 * summary heading opens the locus's page in a new tab, in the builder's
 * language, and leaves the builder's cat as it was.
 */
// Node, which runs the flows, imports JSON only with its type named.
import geneDiagram from "../src/data/i18n/geneDiagram.json" with { type: "json" };
import genePages from "../src/data/i18n/genePages.json" with { type: "json" };
import home from "../src/data/i18n/home.json" with { type: "json" };
import ui from "../src/data/i18n/ui.json" with { type: "json" };
import type { Page } from "@playwright/test";
import { LOCI } from "../src/core/loci.ts";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  description,
  GLOSSARY,
  locusLabel,
  openBuilder,
  setPair,
  text,
} from "./builder.ts";
import { drawAll } from "./genePages.ts";

test.use({ locale: "en-US" });

/** The loci in the index's order, the blocks of the builder's editor. */
const INDEX_ORDER = ["O", "B", "C", "D", "I", "A", "T", "Ti", "Sp", "KIT", "L"];

/** The errors the page throws or writes to its console, as they come. */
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

/** The heading of a locus's page and of its summary, "Locus C (colour)". */
function locusHeading(locus: string, language: Language): string {
  return text("genes.panel.locus", language, {
    locus: locusLabel(locus, language),
  });
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the index lists the eleven pages in four blocks, each a link to its page with the language`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const errors = collectErrors(page);
    const response = await page.goto(`genes/?lang=${language}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: genePages["genePages.index.heading"][language],
      }),
    ).toBeVisible();
    await expect(page).toHaveTitle(
      genePages["genePages.index.title"][language],
    );
    // The list of the pages, under its heading, after the diagram
    // (diagram.md, section 1).
    const list = page.getByRole("region", {
      name: geneDiagram["geneDiagram.list.heading"][language],
    });
    await expect(list.getByRole("heading", { level: 3 })).toHaveText(
      (["pigment", "pattern", "white", "hair"] as const).map(
        (block) => ui[`genotypeEditor.block.${block}`][language],
      ),
    );
    const links = list.getByRole("link");
    await expect(links).toHaveCount(LOCI.length);
    // No status on the index (the owner, 2 December 2026).
    await expect(page.getByRole("main")).not.toContainText(
      language === "es" ? "Qué se sabe" : "What is known",
    );
    for (const [index, locus] of INDEX_ORDER.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveText(locusHeading(locus, language));
      await expect(link).toHaveAttribute(
        "href",
        `/cat_coat/gene/${locus}/?lang=${language}`,
      );
    }
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`in ${language}, the page of explanations loads with no error, its five sections in order`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const errors = collectErrors(page);
    const response = await page.goto(`guide/?lang=${language}`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(
      genePages["genePages.guide.title"][language],
    );
    await expect(page.getByRole("heading", { level: 2 })).toHaveText([
      ...(
        ["gene", "notation", "certainty", "dominance", "epistasis"] as const
      ).map((id) => genePages[`genePages.guide.${id}`][language]),
      genePages["genePages.sources.heading"][language],
    ]);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`in ${language}, a link of a locus page to the page of explanations lands on its heading, in view`, async ({
    page,
  }) => {
    await page.goto(`gene/C/?lang=${language}`);
    await page
      .getByRole("link", {
        name: genePages["genePages.guide.notation"][language],
        exact: true,
      })
      .click();
    await expect(page).toHaveURL(/\/guide\/\?lang=\w+#notation$/);
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: genePages["genePages.guide.notation"][language],
      }),
    ).toBeInViewport();
  });

  test(`in ${language}, an address with a section's anchor lands on that section once the page is drawn`, async ({
    page,
  }) => {
    await page.goto(`gene/O/?lang=${language}#cats`);
    await expect(
      page.getByRole("heading", {
        level: 2,
        name: genePages["genePages.drawings.heading"][language],
      }),
    ).toBeInViewport();
  });

  test(`in ${language}, before the page prints, every cat still waiting is drawn`, async ({
    page,
  }) => {
    await page.goto(`gene/O/?lang=${language}`);
    // The code of the drawing comes once the page has loaded.
    await page.waitForLoadState("load");
    await expect(page.locator("main figure div[role='img']")).not.toHaveCount(
      0,
    );
    await expect
      .poll(async () => {
        await page.evaluate(() => {
          window.dispatchEvent(new Event("beforeprint"));
        });
        return page.locator("main figure div[role='img']").count();
      })
      .toBe(0);
  });

  for (const locus of ["C", "I", "Sp", "KIT", "O"]) {
    test(`in ${language}, the page of ${locus} loads with no error, its headings in order`, async ({
      page,
      makeAxeBuilder,
    }) => {
      const errors = collectErrors(page);
      const response = await page.goto(`gene/${locus}/?lang=${language}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: locusHeading(locus, language),
        }),
      ).toBeVisible();
      await expect(page).toHaveTitle(
        text("genePages.page.title", language, {
          locus: locusLabel(locus, language),
        }),
      );
      // No line on what is known (the owner, 2 December 2026).
      await expect(page.getByRole("main")).not.toContainText(
        language === "es" ? "Qué se sabe" : "What is known",
      );
      await expect(
        page
          .getByRole("navigation", {
            name: genePages["genePages.nav.label"][language],
          })
          .getByRole("link", {
            name: genePages["genePages.nav.index"][language],
          }),
      ).toHaveAttribute("href", `/cat_coat/genes/?lang=${language}`);
      // No level skipped: each heading at most one deeper than the last.
      const levels = await page
        .locator("main")
        .locator("h1, h2, h3, h4")
        .evaluateAll((headings) =>
          headings.map((heading) => Number(heading.tagName.slice(1))),
        );
      expect(levels[0]).toBe(1);
      for (const [index, level] of levels.entries()) {
        expect(level).toBeLessThanOrEqual((levels[index - 1] ?? 0) + 1);
      }
      expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
      await drawAll(page);
      expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  test(`in ${language}, scrolling the C page draws its seventeen cats, each an image with a name`, async ({
    page,
  }) => {
    await page.goto(`gene/C/?lang=${language}`);
    const drawing = text("genePages.drawings.image", language, {
      n: "NUMBER",
      total: "TOTAL",
    })
      .replace("NUMBER", "\\d+")
      .replace("TOTAL", "\\d+");
    const cats = page.locator("main figure").getByRole("img", {
      name: new RegExp(`^${drawing}$`),
    });
    await expect(cats).toHaveCount(17);
    await drawAll(page);
    await expect(page.locator("main figure svg[role='img']")).toHaveCount(17);
    await expect(page.locator("main figure div[role='img']")).toHaveCount(0);
    await expect(cats).toHaveCount(17);
  });

  test(`in ${language}, a term of the C page opens its popover`, async ({
    page,
  }) => {
    await page.goto(`gene/C/?lang=${language}`);
    const word = GLOSSARY["referenceGenome"]?.word[language] ?? "";
    await page
      .getByRole("main")
      .getByRole("button", { name: word, exact: true })
      .first()
      .click();
    await expect(page.getByRole("dialog", { name: word })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });

  test(`in ${language}, the link to NCBI Gene opens a new tab and says so to a screen reader alone`, async ({
    page,
  }) => {
    await page.goto(`gene/C/?lang=${language}`);
    const newTab = ui["glossary.newTab"][language];
    const name = `${text("genePages.links.gene", language, { gene: "TYR" })} ${newTab}`;
    const link = page.getByRole("link", { name, exact: true });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute(
      "href",
      "https://www.ncbi.nlm.nih.gov/gene/751100",
    );
    await expect(link.locator("svg[aria-hidden='true']")).toHaveCount(1);
    // The words of the new tab are there for a screen reader, clipped to
    // one pixel on the screen.
    const words = await link.getByText(newTab).boundingBox();
    expect(words?.width).toBeLessThanOrEqual(1);
    expect(words?.height).toBeLessThanOrEqual(1);
  });

  test(`in ${language}, at 320 px nothing on the KIT page scrolls sideways`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`gene/KIT/?lang=${language}`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    await drawAll(page);
    const widths = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  });

  test(`in ${language}, the home page links to the index`, async ({ page }) => {
    await page.goto(`./?lang=${language}`);
    await page
      .getByRole("link", { name: home["home.genes.link"][language] })
      .click();
    await expect(page).toHaveURL(/\/cat_coat\/genes\/\?lang=/);
    expect(new URL(page.url()).searchParams.get("lang")).toBe(language);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
  });

  test(`in ${language}, the builder's summary heading opens the gene page in a new tab, and the builder's cat stays`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await setPair(page, language, "C", "cs", "cs");
    const before = await description(page, language);
    const builderAddress = page.url();
    await page
      .getByRole("button", {
        name: text("genes.info", language, {
          locus: locusLabel("C", language),
        }),
        exact: true,
      })
      .click();
    const panel = page.getByRole("region", {
      name: text("genes.panel.heading", language),
    });
    // Named by the locus alone; the new tab is its description.
    const link = panel
      .getByRole("heading", { level: 3 })
      .getByRole("link", { name: locusHeading("C", language), exact: true });
    await expect(link).toHaveAccessibleDescription(
      ui["glossary.newTab"][language],
    );
    await expect(link).toHaveAttribute("target", "_blank");
    const [opened] = await Promise.all([
      context.waitForEvent("page"),
      link.click(),
    ]);
    await opened.waitForLoadState();
    expect(new URL(opened.url()).pathname).toBe("/cat_coat/gene/C/");
    expect(new URL(opened.url()).searchParams.get("lang")).toBe(language);
    await expect(
      opened.getByRole("heading", {
        level: 1,
        name: locusHeading("C", language),
      }),
    ).toBeVisible();
    expect(page.url()).toBe(builderAddress);
    expect(await description(page, language)).toBe(before);
  });
}
