// Node, which runs the flows, imports JSON only with its type named.
import shell from "../src/data/i18n/shell.json" with { type: "json" };
import { expect, test } from "./axe.ts";

// The page is opened by a path relative to the base, "./", so that it is
// /cat_coat/ and not the root of the host (testing.md, "Against the built
// site"). The browser's language is pinned to English, so that a test
// does not depend on the machine it runs on.
test.use({ locale: "en-US" });

test("the home page opens under /cat_coat/ with its name in English", async ({
  page,
  makeAxeBuilder,
}) => {
  const response = await page.goto("./");
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe("/cat_coat/");
  await expect(page).toHaveTitle(shell["site.name"].en);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].en }),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("with ?lang=es the home page is in Spanish", async ({
  page,
  makeAxeBuilder,
}) => {
  await page.goto("./?lang=es");
  await expect(page).toHaveTitle(shell["site.name"].es);
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(
    page.getByRole("heading", { level: 1, name: shell["site.name"].es }),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});
