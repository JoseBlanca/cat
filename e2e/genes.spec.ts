/**
 * The flows of the gene pages as they stand before their content
 * (`docs/specs/apps/genes/page.md`, sections 1, 3, 4 and 8), on the built
 * site, in both languages, with axe: the index and the page of a locus
 * open at their addresses with the locus's capitals; the home page links
 * to the index; the builder's summary heading opens the locus's page in a
 * new tab, in the builder's language, and leaves the builder's cat as it
 * was.
 */
// Node, which runs the flows, imports JSON only with its type named.
import home from "../src/data/i18n/home.json" with { type: "json" };
import { LOCI } from "../src/core/loci.ts";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  description,
  locusLabel,
  openBuilder,
  setPair,
  text,
} from "./builder.ts";

test.use({ locale: "en-US" });

/** The heading of a locus's page and of its summary, "Locus C (colour)". */
function locusHeading(locus: string, language: Language): string {
  return text("genes.panel.locus", language, {
    locus: locusLabel(locus, language),
  });
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the index lists the eleven loci, each a link to its page with the language`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const response = await page.goto(`genes/?lang=${language}`);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: home["home.genes.link"][language],
      }),
    ).toBeVisible();
    const links = page.getByRole("main").getByRole("link");
    await expect(links).toHaveCount(LOCI.length);
    for (const [index, locus] of LOCI.entries()) {
      const link = links.nth(index);
      await expect(link).toHaveText(locusHeading(locus, language));
      await expect(link).toHaveAttribute(
        "href",
        `/cat_coat/gene/${locus}/?lang=${language}`,
      );
    }
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });

  for (const locus of ["C", "KIT", "O", "Ti"]) {
    test(`in ${language}, the page of ${locus} opens at its address with the locus as its heading`, async ({
      page,
      makeAxeBuilder,
    }) => {
      const response = await page.goto(`gene/${locus}/?lang=${language}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(
        page.getByRole("heading", {
          level: 1,
          name: locusHeading(locus, language),
        }),
      ).toBeVisible();
      await expect(
        page.getByRole("navigation").getByRole("link", {
          name: home["home.genes.link"][language],
        }),
      ).toHaveAttribute("href", `/cat_coat/genes/?lang=${language}`);
      expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    });
  }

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
    const link = panel
      .getByRole("heading", { level: 3 })
      .getByRole("link", { name: locusHeading("C", language) });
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
