/**
 * The flows of the cross simulator (`docs/specs/apps/cross/screen.md`,
 * section 6), on the built site, with axe on each state. What the core
 * proves, the fractions of each cross, is not proven again: these check
 * that the screen shows them.
 */
import { expect, test } from "./axe.ts";
import { recordAnnouncements } from "./builder.ts";
import {
  choose,
  focusBox,
  openCross,
  rows,
  said,
  setFocus,
  setParentPair,
  setParentX,
  setSize,
  testCross,
} from "./cross.ts";

for (const language of ["es", "en"] as const) {
  test(`${language}: the first open shows B/b D/d × B/b D/d as 9:3:3:1`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openCross(page, language);
    const percent = (n: string): string =>
      language === "es" ? `${n.replace(".", ",")} %` : `${n}%`;
    expect(await rows(page)).toEqual([
      ["B/– D/–", `9/16 (${percent("56.25")})`],
      ["B/– d/d", `3/16 (${percent("18.75")})`],
      ["b/b D/–", `3/16 (${percent("18.75")})`],
      ["b/b d/d", `1/16 (${percent("6.25")})`],
    ]);
    await expect(
      page.getByRole("img", {
        name: new RegExp(
          `^${said("cross.drawing.name", language, { description: "" })}`,
        ),
      }),
    ).toHaveCount(4);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });
}

test("a red father and a black mother, by O: tortoiseshell daughters and black sons; the reciprocal", async ({
  page,
}) => {
  await openCross(page, "en");
  await setParentX(page, "en", "father", ["O"]);
  await setFocus(page, "en", ["O"]);
  await expect(focusBox(page, "sex", "en")).toBeDisabled();
  await expect(focusBox(page, "sex", "en")).toBeChecked();
  expect(await rows(page)).toEqual([
    ["O/o", "1/2 (50%)"],
    ["o/Y", "1/2 (50%)"],
  ]);
  await setParentX(page, "en", "father", ["o"]);
  await setParentX(page, "en", "mother", ["O", "O"]);
  expect(await rows(page)).toEqual([
    ["O/o", "1/2 (50%)"],
    ["O/Y", "1/2 (50%)"],
  ]);
});

test("the linked test cross shows 37% and 14% approx., and the swap of the phase exchanges them", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "en");
  await testCross(page, "en");
  expect(await rows(page)).toEqual([
    ["S/w+ L/l", "≈ 37% (approx.)"],
    ["S/w+ l/l", "≈ 14% (approx.)"],
    ["w+/w+ L/l", "≈ 14% (approx.)"],
    ["w+/w+ l/l", "≈ 37% (approx.)"],
  ]);
  await expect(page.getByText(said("cross.linkage.note", "en"))).toBeVisible();
  await expect(
    page.getByText("S and L on one chromosome; w+ and l on the other."),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  await page
    .getByRole("button", { name: said("cross.phase.swap.mother", "en") })
    .click();
  expect(await rows(page)).toEqual([
    ["S/w+ L/l", "≈ 14% (approx.)"],
    ["S/w+ l/l", "≈ 37% (approx.)"],
    ["w+/w+ L/l", "≈ 37% (approx.)"],
    ["w+/w+ l/l", "≈ 14% (approx.)"],
  ]);
});

test("w+/wg L/l × w+/w+ l/l by dominance gives exact fractions and no note on linkage", async ({
  page,
}) => {
  await openCross(page, "en");
  await setParentPair(page, "en", "mother", "KIT", "wwt", "wg");
  await setParentPair(page, "en", "mother", "L", "L", "l");
  await setParentPair(page, "en", "father", "L", "l", "l");
  await setFocus(page, "en", ["KIT", "L"]);
  expect(await rows(page)).toEqual([
    ["w+/– L/l", "1/2 (50%)"],
    ["w+/– l/l", "1/2 (50%)"],
  ]);
  await expect(page.getByText(said("cross.linkage.note", "en"))).toHaveCount(0);
});

test("Sp in focus carries its note marks and their notes", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "es");
  await setParentPair(page, "es", "mother", "Sp", "Sp", "sp");
  await setFocus(page, "es", ["Sp"]);
  expect(await rows(page)).toEqual([
    ["Sp/sp12", "1/2 (50 %)"],
    ["sp/sp2", "1/2 (50 %)"],
  ]);
  await expect(
    page.getByText(said("cross.mark.dominanceAssumed", "es")),
  ).toBeVisible();
  await expect(
    page.getByText(said("cross.mark.independenceAssumed", "es")),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("six loci of three classes by genotype are too many: 729", async ({
  page,
}) => {
  await openCross(page, "en");
  const het = [
    ["A", "A", "a"],
    ["D", "D", "d"],
    ["I", "I", "i"],
    ["T", "TM", "tb"],
    ["Ti", "TiA", "Tiwt"],
    ["Sp", "Sp", "sp"],
  ] as const;
  for (const [locus, a, b] of het) {
    await setParentPair(page, "en", "mother", locus, a, b);
    await setParentPair(page, "en", "father", locus, a, b);
  }
  await setFocus(page, "en", ["A", "D", "I", "T", "Ti", "Sp"]);
  await choose(page, "cross.grouping.genotype", "en");
  await expect(
    page.getByText(said("cross.tooManyGenotype", "en", { count: "729" })),
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
});

test("a fixed seed and 200 kittens give the counts of the core in every engine; the size field emptied keeps them", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "en", 12345);
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "200");
  const counts = async (): Promise<string[]> =>
    (await rows(page)).map((row) => row[2] ?? "");
  // The counts of src/core/cross.test.ts, PINNED_DIHYBRID_200.
  expect(await counts()).toEqual(["120", "40", "31", "9"]);
  await setSize(page, "en", "");
  expect(await counts()).toEqual(["120", "40", "31", "9"]);
  await expect(
    page.getByText(said("cross.sample.size.range", "en")),
  ).toBeVisible();
  await page.getByText(said("cross.chi.show", "en")).click();
  await expect(
    page.getByText(/^Against the expected proportions: χ² = /),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("8 kittens on 3:1 warn of small expected counts", async ({ page }) => {
  await openCross(page, "en");
  await setFocus(page, "en", ["D"]);
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "8");
  await page.getByText(said("cross.chi.show", "en")).click();
  await expect(page.getByText(said("cross.chi.small", "en"))).toBeVisible();
});

test("New sample announces itself, and a change of the focus says the number of classes", async ({
  page,
}) => {
  await openCross(page, "en");
  const announced = await recordAnnouncements(page);
  await setFocus(page, "en", ["B"]);
  await expect
    .poll(announced)
    .toContain(said("cross.announce.classes", "en", { count: "2" }));
  await choose(page, "cross.view.sample", "en");
  await page
    .getByRole("button", { name: said("cross.sample.new", "en") })
    .click();
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample", "en", { n: "100" }));
});

test("at 320 px the page does not scroll sideways, and the table's box scrolls from the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openCross(page, "es");
  await choose(page, "cross.view.sample", "es");
  await expect(
    page.getByRole("radio", { name: said("cross.view.sample", "es") }),
  ).toBeChecked();
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
  const box = page.getByRole("region", {
    name: said("cross.table.region", "es"),
  });
  await box.focus();
  await expect(box).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect
    .poll(() => box.evaluate((element) => element.scrollLeft))
    .toBeGreaterThan(0);
});

test("10,000 kittens are counted in pieces: the counts sum to 10,000, and New sample waits for them", async ({
  page,
}) => {
  await openCross(page, "en");
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "10000");
  const button = page.getByRole("button", {
    name: said("cross.sample.new", "en"),
  });
  await expect(button).not.toHaveAttribute("aria-disabled", "true");
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
  const total = async (): Promise<number> =>
    (await rows(page))
      .map((row) => Number((row[2] ?? "").replace(/,/g, "")))
      .reduce((a, b) => a + b, 0);
  expect(await total()).toBe(10_000);
});

test("a table of 256 classes comes in pieces and ends whole, no longer busy", async ({
  page,
}) => {
  await openCross(page, "en");
  await setParentX(page, "en", "mother", ["O", "o"]);
  await setParentX(page, "en", "father", ["O"]);
  await setParentPair(page, "en", "mother", "C", "C", "cb");
  await setParentPair(page, "en", "father", "C", "cs", "c");
  await setParentPair(page, "en", "father", "B", "b", "bl");
  await setParentPair(page, "en", "mother", "KIT", "W", "S");
  await setParentPair(page, "en", "father", "KIT", "wwt", "wg");
  await setFocus(page, "en", ["O", "B", "C", "KIT"]);
  await choose(page, "cross.grouping.genotype", "en");
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(256);
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
});
