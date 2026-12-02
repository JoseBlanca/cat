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
    page
      .getByRole("main")
      .getByText(said("cross.sample.size.kept", "en", { size: "200" })),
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

test("a one-class table never shows a sample of more classes: B/B D/d × B/b D/d, D unchecked", async ({
  page,
}) => {
  await openCross(page, "en");
  await setParentPair(page, "en", "mother", "B", "B", "B");
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "2000");
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
  await focusBox(page, "D", "en").locator("xpath=ancestor::label[1]").click();
  const first = (await rows(page))[0] ?? [];
  // Either the sample is being counted, and has no column, or it is the right one.
  expect(first.length === 2 || first[2] === "2,000").toBe(true);
  await expect.poll(async () => (await rows(page))[0]?.[2]).toBe("2,000");
});

test("while a sample is counted, no old counts and no test stand against the new proportions; it is announced when it lands", async ({
  page,
}) => {
  // The browser's own random source, so that New sample gives a new seed.
  await page.goto("cross/?lang=en");
  await page.getByRole("table").waitFor();
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "10000");
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
  await page.getByText(said("cross.chi.show", "en")).click();
  const announced = await recordAnnouncements(page);
  await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === "New sample",
    );
    button?.click();
  });
  await expect(page.locator("table[aria-busy='true']")).toHaveCount(1);
  await expect(
    page.getByRole("columnheader", { name: said("cross.col.observed", "en") }),
  ).toHaveCount(0);
  await expect(page.getByText(/^Against the expected proportions/)).toHaveCount(
    0,
  );
  expect(await announced()).toEqual([]);
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample", "en", { n: "10,000" }));
  await expect(
    page.getByRole("columnheader", { name: said("cross.col.observed", "en") }),
  ).toHaveCount(1);
});

test("an announcement starts with what the user did: the toggle's new name, then the classes", async ({
  page,
}) => {
  await openCross(page, "en");
  const announced = await recordAnnouncements(page);
  await setParentPair(page, "en", "mother", "D", "d", "d");
  await expect
    .poll(announced)
    .toContainEqual(
      expect.stringMatching(
        /^Mother: D \(dilute\), first allele: d, dilute\. 4 classes of kittens\.$/,
      ),
    );
});

test("after a swap of the phase, the announcement says the new phase", async ({
  page,
}) => {
  await openCross(page, "en");
  await testCross(page, "en");
  const announced = await recordAnnouncements(page);
  await page
    .getByRole("button", { name: said("cross.phase.swap.mother", "en") })
    .click();
  await expect
    .poll(announced)
    .toContainEqual(
      expect.stringMatching(
        /^S and l on one chromosome; w\+ and L on the other\. 4 classes of kittens\.$/,
      ),
    );
});

test("an allele changed while a breed downloads is kept for that parent", async ({
  page,
}) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const data = /\/assets\/(presets|breedNotes)-[^/]*\.json$/;
  await page.route(data, async (route) => {
    await held;
    await route.continue();
  });
  await openCross(page, "en");
  await page
    .getByRole("combobox", {
      name: `${said("cross.father.breed", "en")} Breed`,
    })
    .selectOption({ label: "Siamese" });
  await setParentPair(page, "en", "father", "D", "d", "d");
  release();
  await page.waitForResponse(data);
  await expect(
    page.getByRole("button", {
      name: /^Father: D \(dilute\), first allele: d,/,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: /^Father: A \(agouti\), first allele: a,/,
    }),
  ).toBeVisible();
});

test("a size out of range is set to the nearest and the page says so; Spanish writes 10.000", async ({
  page,
}) => {
  await openCross(page, "es");
  await choose(page, "cross.view.sample", "es");
  await expect(
    page.getByText(said("cross.sample.size.range", "es", { max: "10.000" })),
  ).toBeVisible();
  await setSize(page, "es", "0");
  await expect(
    page
      .getByRole("main")
      .getByText(
        said("cross.sample.size.set", "es", { max: "10.000", size: "1" }),
      ),
  ).toBeVisible();
});

test("a link after the choices leads to the kittens", async ({ page }) => {
  await openCross(page, "es");
  const link = page.getByRole("link", {
    name: said("cross.results.link", "es"),
  });
  const target = await link.getAttribute("href");
  expect(target).toMatch(/^#/);
  await expect(page.locator(target ?? "#none")).toHaveText(
    said("cross.results.heading", "es"),
  );
});

test("at 320 px the class stays at the start of the table's box when it scrolls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openCross(page, "en");
  await choose(page, "cross.view.sample", "en");
  const box = page.getByRole("region", {
    name: said("cross.table.region", "en"),
  });
  await box.evaluate((element) => {
    element.scrollBy({ left: 400 });
  });
  const left = async (selector: string): Promise<number> =>
    page
      .locator(selector)
      .first()
      .evaluate((element) => element.getBoundingClientRect().left);
  const boxLeft = await box.evaluate(
    (element) => element.getBoundingClientRect().left,
  );
  expect(Math.abs((await left("tbody th")) - boxLeft)).toBeLessThan(2);
});
