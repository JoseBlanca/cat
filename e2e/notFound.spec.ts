/**
 * The site's 404 (`docs/specs/apps/genes/page.md`, sections 5 and 8),
 * through the static server that answers a missing file as GitHub Pages
 * does (`sites.ts`): a gene page named with the wrong case, or under the
 * index's address, arrives at the locus's page with its query; any other
 * missing address shows the 404 page, in the site's language, with its
 * links to the home page and the index.
 */
// Node, which runs the flows, imports JSON only with its type named.
import geneDiagram from "../src/data/i18n/geneDiagram.json" with { type: "json" };
import notFound from "../src/data/i18n/notFound.json" with { type: "json" };
import { expect, test } from "./axe.ts";
import { locusLabel, text } from "./builder.ts";
import { PAGES_SITE } from "./sites.ts";

test.use({ locale: "en-US" });

/** The address of `path` on the site that answers as GitHub Pages does. */
function onPages(path: string): string {
  return new URL(path, PAGES_SITE).href;
}

/** The heading of a locus's page, "Locus KIT (white)". */
function locusHeading(locus: string, language: "es" | "en"): string {
  return text("genes.panel.locus", language, {
    locus: locusLabel(locus, language),
  });
}

test("gene/kit, in lower case and with no last slash, arrives at the KIT page", async ({
  page,
}) => {
  await page.goto(onPages("gene/kit"));
  await expect(page).toHaveURL(/\/cat_coat\/gene\/KIT\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: locusHeading("KIT", "en") }),
  ).toBeVisible();
});

test("gene/kit/?lang=es arrives at the KIT page in Spanish", async ({
  page,
}) => {
  await page.goto(onPages("gene/kit/?lang=es"));
  await expect(page).toHaveURL(/\/cat_coat\/gene\/KIT\/\?lang=es$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(
    page.getByRole("heading", { level: 1, name: locusHeading("KIT", "es") }),
  ).toBeVisible();
});

test("genes/C/, the index's address with an id, arrives at the C page", async ({
  page,
}) => {
  await page.goto(onPages("genes/C/"));
  await expect(page).toHaveURL(/\/cat_coat\/gene\/C\/$/);
  await expect(
    page.getByRole("heading", { level: 1, name: locusHeading("C", "en") }),
  ).toBeVisible();
});

test("Gene//c/index.html, the folder in capitals, a doubled slash and the file's name, arrives at the C page", async ({
  page,
}) => {
  await page.goto(onPages("Gene//c/index.html?lang=es"));
  await expect(page).toHaveURL(/\/cat_coat\/gene\/C\/\?lang=es$/);
  await expect(
    page.getByRole("heading", { level: 1, name: locusHeading("C", "es") }),
  ).toBeVisible();
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, gene/X/ shows the 404 page with its links`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const response = await page.goto(onPages(`gene/X/?lang=${language}`));
    expect(response?.status()).toBe(404);
    await expect(page).toHaveURL(/\/cat_coat\/gene\/X\//);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page).toHaveTitle(notFound["notFound.title"][language]);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: notFound["notFound.heading"][language],
      }),
    ).toBeVisible();
    await expect(
      page.getByText(notFound["notFound.text"][language]),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: notFound["notFound.home"][language] }),
    ).toHaveAttribute("href", `/cat_coat/?lang=${language}`);
    await expect(
      page.getByRole("link", { name: notFound["notFound.builder"][language] }),
    ).toHaveAttribute("href", `/cat_coat/builder/?lang=${language}`);
    const index = page.getByRole("link", {
      name: notFound["notFound.index"][language],
    });
    await expect(index).toHaveAttribute(
      "href",
      `/cat_coat/genes/?lang=${language}`,
    );
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    await index.click();
    await expect(page).toHaveURL(/\/cat_coat\/genes\/\?lang=/);
    // The index's list of the eleven pages, under its heading.
    await expect(
      page
        .getByRole("region", {
          name: geneDiagram["geneDiagram.list.heading"][language],
        })
        .getByRole("link"),
    ).toHaveCount(11);
  });
}
