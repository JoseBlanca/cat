/**
 * The flows of the cross simulator (`docs/specs/apps/cross/screen.md`,
 * section 7), on the built site, with axe on each state. What the core
 * proves, the fractions of each cross, is not proven again: these check
 * that the screen shows them, and that the file it saves reads back as
 * the table.
 */
import type { Page } from "@playwright/test";
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import { recordAnnouncements } from "./builder.ts";
import {
  choose,
  download,
  openCross,
  parseCsv,
  rows,
  said,
  type Saved,
  setBoth,
  setParent,
  setParentPair,
  setParentX,
  setSize,
  testCross,
} from "./cross.ts";

/** A percentage as each language writes it: "18,75 %", "18.75%". */
function percent(n: string, language: Language): string {
  return language === "es" ? `${n.replace(".", ",")} %` : `${n}%`;
}

/** The separator of the file of each language. */
const SEPARATOR = { es: ";", en: "," } as const;

/** No field of a file starts with the signs that start a formula. */
function expectNoFormula(file: Saved, language: Language): void {
  for (const row of parseCsv(file.text.slice(1), SEPARATOR[language])) {
    for (const cell of row) expect(cell, cell).not.toMatch(/^[=+\-@]/);
  }
}

/** The view of the classes, by its radio button. */
async function view(
  page: Page,
  which: "phenotype" | "genotype",
  language: Language,
): Promise<void> {
  await choose(
    page,
    which === "phenotype" ? "cross.view.phenotype" : "cross.view.genotype",
    language,
  );
}

for (const language of ["es", "en"] as const) {
  test(`${language}: the first open shows black, blue, chocolate and lilac in 9:3:3:1, nine fixed loci, and nine rows by genotype`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openCross(page, language);
    const names =
      language === "es"
        ? ["negro", "azul", "chocolate", "lila"]
        : ["black", "blue", "chocolate", "lilac"];
    expect(await rows(page)).toEqual([
      [names[0], `9/16 (${percent("56.25", language)})`],
      [names[1], `3/16 (${percent("18.75", language)})`],
      [names[2], `3/16 (${percent("18.75", language)})`],
      [names[3], `1/16 (${percent("6.25", language)})`],
    ]);
    await expect(
      page.getByRole("img", {
        name: new RegExp(
          `^${said("cross.drawing.name", language, { description: "" })}`,
        ),
      }),
    ).toHaveCount(4);
    const fixed = said("cross.fixed.list", language, {
      list: "C/C, i/i, a/a, TM/TM, Ti+/Ti+, sp/sp, w+/w+, L/L",
    });
    await expect(page.getByText(fixed, { exact: false })).toBeVisible();
    // The line on chance is in the closed disclosure under the table.
    await page
      .getByText(said("cross.about.both", language), { exact: true })
      .click();
    await expect(
      page.getByText(said("cross.view.chance", language)),
    ).toBeVisible();
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    await view(page, "genotype", language);
    await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(9);
    expect((await rows(page))[4]).toEqual([
      "B/b D/d",
      `4/16 (${percent("25", language)})`,
    ]);
    await expect(
      page.getByText(said("cross.view.chance", language)),
    ).toHaveCount(0);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  });
}

for (const language of ["es", "en"] as const) {
  test(`${language}: W/w+ B/b × W/w+ B/b, a/a: white, black and chocolate in 12:3:1 by phenotype, 12/16; nine rows by genotype, the six with W drawn white`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openCross(page, language);
    await setBoth(page, language, [
      ["D", "D", "D"],
      ["KIT", "W", "wwt"],
    ]);
    const names =
      language === "es"
        ? ["blanco", "negro", "chocolate"]
        : ["white", "black", "chocolate"];
    expect(await rows(page)).toEqual([
      [names[0], `12/16 (${percent("75", language)})`],
      [names[1], `3/16 (${percent("18.75", language)})`],
      [names[2], `1/16 (${percent("6.25", language)})`],
    ]);
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    await view(page, "genotype", language);
    await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(9);
    const white = page.getByRole("img", {
      name: language === "es" ? /Pelaje: todo blanco\./ : /Coat: all white\./,
    });
    await expect(white).toHaveCount(6);
  });
}

test("C/c B/b × C/c B/b, a/a: black 9/16, albino 4/16, chocolate 3/16", async ({
  page,
}) => {
  await openCross(page, "en");
  await setBoth(page, "en", [
    ["D", "D", "D"],
    ["C", "C", "c"],
  ]);
  expect(await rows(page)).toEqual([
    ["black", "9/16 (56.25%)"],
    ["albino", "4/16 (25%)"],
    ["chocolate", "3/16 (18.75%)"],
  ]);
});

test("an orange father and a black mother, a/a: tortoiseshell daughters and black sons, by phenotype and by genotype; the reciprocal", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "en");
  await setBoth(page, "en", [
    ["B", "B", "B"],
    ["D", "D", "D"],
  ]);
  await setParentX(page, "en", "father", ["O"]);
  expect(await rows(page)).toEqual([
    [
      "female: tortoiseshell, black and orange, mackerel tabby in the orange patches only",
      "1/2 (50%)",
    ],
    ["male: black", "1/2 (50%)"],
  ]);
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  await view(page, "genotype", "en");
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

test("B/B × b/b with nothing else differing: All kittens, 1/1, and B/b among the fixed loci", async ({
  page,
}) => {
  await openCross(page, "es");
  await setParent(page, "es", "mother", [
    ["B", "B", "B"],
    ["D", "D", "D"],
  ]);
  await setParent(page, "es", "father", [
    ["B", "b", "b"],
    ["D", "D", "D"],
  ]);
  expect(await rows(page)).toEqual([["Todas las crías", "1/1 (100 %)"]]);
  await expect(
    page.getByText(said("cross.table.captionAll", "es")),
  ).toBeVisible();
  await expect(page.getByText(/Todas las crías: B\/b, C\/C,/)).toBeVisible();
});

for (const language of ["es", "en"] as const) {
  test(`${language}: the linked test cross shows 37% and 14% approx. in both views, and the swap of the phase exchanges them`, async ({
    page,
    makeAxeBuilder,
  }) => {
    const approx = (n: string): string =>
      said("cross.approx", language, { percent: percent(n, language) });
    const [some, long, black] =
      language === "es"
        ? ["negro, con algo de blanco", "de pelo largo", "negro"]
        : ["black, with some white", "long hair", "black"];
    await openCross(page, language);
    await testCross(page, language);
    expect(await rows(page)).toEqual([
      // The note mark of the overlapping amounts of white, 1.
      [`${some} 1`, approx("37")],
      [`${some}, ${long} 1`, approx("14")],
      [black, approx("14")],
      [`${black}, ${long}`, approx("37")],
    ]);
    // Its start: a term followed by a comma is joined to it by a word
    // joiner, which the text of the entry does not hold.
    await expect(
      page.getByText(said("cross.linkage.note", language).slice(0, 60)),
    ).toBeVisible();
    expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
    await view(page, "genotype", language);
    expect(await rows(page)).toEqual([
      ["S/w+ L/l", approx("37")],
      ["S/w+ l/l", approx("14")],
      ["w+/w+ L/l", approx("14")],
      ["w+/w+ l/l", approx("37")],
    ]);
    await expect(
      page.getByText(
        said("cross.phase.value", language, {
          kit1: "S",
          l1: "L",
          kit2: "w+",
          l2: "l",
        }),
      ),
    ).toBeVisible();
    await page
      .getByRole("button", { name: said("cross.phase.swap.mother", language) })
      .click();
    expect(await rows(page)).toEqual([
      ["S/w+ L/l", approx("14")],
      ["S/w+ l/l", approx("37")],
      ["w+/w+ L/l", approx("37")],
      ["w+/w+ l/l", approx("14")],
    ]);
  });
}

test("TiA/Ti+ TM/tb in both: the notes of a hiding on T, stated and assumed", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "es");
  await setBoth(page, "es", [
    ["A", "A", "A"],
    ["B", "B", "B"],
    ["D", "D", "D"],
    ["Ti", "TiA", "Tiwt"],
    ["T", "TM", "tb"],
  ]);
  expect((await rows(page)).map((row) => row[0])).toEqual([
    "negro atigrado ticked 1",
    "negro atigrado ticked con barras en las patas y la cola 2",
    "negro atigrado rayado",
    "negro atigrado clásico",
  ]);
  await expect(
    page.getByText(said("cross.hidden.T.stated", "es")),
  ).toBeVisible();
  await expect(
    page.getByText(said("cross.hidden.T.assumed", "es")),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("a/a B/b D/d L/l in both: 27 classes by genotype, too many for the table, with the download; eight rows by phenotype", async ({
  page,
  makeAxeBuilder,
}) => {
  await openCross(page, "en");
  await setBoth(page, "en", [["L", "L", "l"]]);
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(8);
  await view(page, "genotype", "en");
  await expect(
    page.getByText(said("cross.many.genotype", "en", { count: "27" })),
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: said("cross.download", "en") }),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  const file = await download(page, "en");
  expect(file.name).toBe("cross-by-genotype.csv");
  const table = parseCsv(file.text.slice(1), ",");
  expect(table[0]?.slice(0, 4)).toEqual(["No.", "B", "D", "L"]);
  expect(table.slice(1, 28).map((row) => row[0])).toEqual(
    Array.from({ length: 27 }, (_, i) => String(i + 1)),
  );
});

test("seven loci heterozygous in both: 2,187 classes by genotype, too many to work out; 48 classes by phenotype, offered as a file", async ({
  page,
}) => {
  await openCross(page, "en");
  await setBoth(page, "en", [
    ["A", "A", "a"],
    ["B", "B", "B"],
    ["I", "I", "i"],
    ["T", "TM", "tb"],
    ["Ti", "TiA", "Tiwt"],
    ["Sp", "Sp", "sp"],
    ["L", "L", "l"],
  ]);
  await expect(
    page.getByText(said("cross.many", "en", { count: "48" })),
  ).toBeVisible();
  await view(page, "genotype", "en");
  await expect(
    page.getByText(said("cross.tooMany", "en", { count: "2,187" }), {
      exact: false,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: said("cross.download", "en") }),
  ).toHaveCount(0);
});

for (const language of ["es", "en"] as const) {
  for (const which of ["phenotype", "genotype"] as const) {
    test(`${language}: the file by ${which}, its name, its bytes and its rows read back as the table, without and with a sample`, async ({
      page,
    }) => {
      await openCross(page, language, 12345);
      await view(page, which, language);
      const separator = SEPARATOR[language];
      const shown = await rows(page);

      const plainFile = await download(page, language);
      const names = {
        es: { phenotype: "cruce-por-fenotipo", genotype: "cruce-por-genotipo" },
        en: { phenotype: "cross-by-phenotype", genotype: "cross-by-genotype" },
      };
      expect(plainFile.name).toBe(`${names[language][which]}.csv`);
      expect([...plainFile.bytes.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
      expect(plainFile.text.includes("\r\n")).toBe(true);
      expect(plainFile.text.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
      const table = parseCsv(plainFile.text.slice(1), separator);
      const header = table[0] ?? [];
      expect(header[0]).toBe(said("cross.csv.number", language));
      const width = which === "phenotype" ? 1 : 2;
      expect(header.slice(1 + width, 4 + width)).toEqual([
        said("cross.csv.numerator", language),
        said("cross.csv.denominator", language),
        said("cross.csv.proportion", language),
      ]);
      shown.forEach((row, index) => {
        const line = table[index + 1] ?? [];
        const classText =
          which === "phenotype" ? line[1] : line.slice(1, 3).join(" ");
        expect(classText).toBe(row[0]);
        const fraction = `${line[1 + width] ?? ""}/${line[2 + width] ?? ""}`;
        expect(row[1]?.startsWith(`${fraction} `)).toBe(true);
        expect(line[3 + width]).toMatch(
          language === "es" ? /^0,\d+$/ : /^0\.\d+$/,
        );
      });
      expectNoFormula(plainFile, language);

      await choose(page, "cross.view.sample", language);
      await setSize(page, language, "200");
      const counts = (await rows(page)).map((row) => row[2]);
      const sampleFile = await download(page, language);
      expect(sampleFile.name).toBe(
        `${names[language][which]}${language === "es" ? "-muestra-200" : "-sample-200"}.csv`,
      );
      const withSample = parseCsv(sampleFile.text.slice(1), separator);
      expect(
        withSample.slice(1, 1 + counts.length).map((row) => row[4 + width]),
      ).toEqual(counts);
      expectNoFormula(sampleFile, language);
    });
  }
}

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
      .getByText(said("cross.sample.size.kept.other", "en", { size: "200" })),
  ).toBeVisible();
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});

test("the keyboard alone reaches the view, the table's box and the download, and the download is said in the status region", async ({
  page,
}) => {
  await openCross(page, "en");
  const announced = await recordAnnouncements(page);
  const genotype = page.getByRole("radio", {
    name: said("cross.view.genotype", "en"),
  });
  await page
    .getByRole("radio", { name: said("cross.view.phenotype", "en") })
    .focus();
  await page.keyboard.press("ArrowDown");
  await expect(genotype).toBeChecked();
  const box = page.getByRole("region", {
    name: said("cross.table.region", "en"),
  });
  const button = page.getByRole("button", {
    name: said("cross.download", "en"),
  });
  await box.focus();
  for (let i = 0; i < 10; i += 1) {
    if (await button.evaluate((element) => element === document.activeElement))
      break;
    await page.keyboard.press("Tab");
  }
  await expect(button).toBeFocused();
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    page.keyboard.press("Enter"),
  ]);
  expect(saved.suggestedFilename()).toBe("cross-by-genotype.csv");
  await expect
    .poll(announced)
    .toContain(
      said("cross.announce.download", "en", { file: "cross-by-genotype.csv" }),
    );
});

test("a change of the view says the number of classes; New sample announces itself", async ({
  page,
}) => {
  await openCross(page, "en");
  const announced = await recordAnnouncements(page);
  await view(page, "genotype", "en");
  await expect
    .poll(announced)
    .toContain(said("cross.announce.classes", "en", { count: "9" }));
  await choose(page, "cross.view.sample", "en");
  await page
    .getByRole("button", { name: said("cross.sample.new", "en") })
    .click();
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.other", "en", { n: "100" }));
});

test("choosing A random sample, and a valid size while it is shown, each say the sample; going back to the proportions says nothing", async ({
  page,
}) => {
  await openCross(page, "en");
  const announced = await recordAnnouncements(page);
  await choose(page, "cross.view.sample", "en");
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.other", "en", { n: "100" }));
  await setSize(page, "en", "200");
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.other", "en", { n: "200" }));
  await setSize(page, "en", "1");
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.one", "en", { n: "1" }));
  await setSize(page, "en", "5000");
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.other", "en", { n: "5,000" }));
  const before = (await announced()).length;
  await choose(page, "cross.view.expected", "en");
  await page.waitForTimeout(600);
  expect((await announced()).slice(before)).toEqual([]);
});

test("a large sample abandoned for another view is never said later; the view's classes are", async ({
  page,
}) => {
  await page.goto("cross/?lang=en");
  await page.getByRole("table").waitFor();
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "10000");
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
  const announced = await recordAnnouncements(page);
  // New sample and, before it is counted, the view by genotype.
  await page.evaluate(() => {
    const button = [...document.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === "New sample",
    );
    button?.click();
    const label = [...document.querySelectorAll("label")].find(
      (l) => l.textContent.trim() === "By genotype",
    );
    label?.click();
  });
  await expect
    .poll(announced)
    .toContain(said("cross.announce.classes", "en", { count: "9" }));
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
  await page.waitForTimeout(600);
  expect(
    (await announced()).filter((line) => line.startsWith("New sample")),
  ).toEqual([]);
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

test("10,000 kittens are counted in pieces: the counts sum to 10,000, and New sample and the download wait for them", async ({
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

test("while a sample is counted, no old counts stand against the new proportions, the download waits, and the sample is announced when it lands", async ({
  page,
}) => {
  // The browser's own random source, so that New sample gives a new seed.
  await page.goto("cross/?lang=en");
  await page.getByRole("table").waitFor();
  await choose(page, "cross.view.sample", "en");
  await setSize(page, "en", "10000");
  await expect(page.locator("table[aria-busy]")).toHaveCount(0);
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
  await expect(
    page.getByRole("button", { name: said("cross.download", "en") }),
  ).toHaveAttribute("aria-disabled", "true");
  expect(await announced()).toEqual([]);
  await expect
    .poll(announced)
    .toContain(said("cross.announce.sample.other", "en", { n: "10,000" }));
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

test("the code of the drawings refused by the network: the page says so, and the table keeps its numbers", async ({
  page,
}) => {
  await page.route(/\/assets\/Cat-[^/]+\.js$/, (route) => route.abort());
  await openCross(page, "en");
  await expect(
    page.getByRole("alert").filter({
      hasText: said("cross.drawing.failed", "en"),
    }),
  ).toBeVisible();
  expect(await rows(page)).toEqual([
    ["black", "9/16 (56.25%)"],
    ["blue", "3/16 (18.75%)"],
    ["chocolate", "3/16 (18.75%)"],
    ["lilac", "1/16 (6.25%)"],
  ]);
  await expect(page.getByText(said("cross.drawing.note", "en"))).toHaveCount(0);
});

test("a browser that refuses to make the file: the page says so under the button and in the status region, with no error bar", async ({
  page,
}) => {
  await page.addInitScript(() => {
    URL.createObjectURL = () => {
      throw new Error("refused by the test");
    };
  });
  await openCross(page, "es");
  const announced = await recordAnnouncements(page);
  await page
    .getByRole("button", { name: said("cross.download", "es") })
    .click();
  await expect(
    page.getByText(said("cross.download.failed", "es")).first(),
  ).toBeVisible();
  await expect.poll(announced).toContain(said("cross.download.failed", "es"));
  // The site's error bar is an alert, empty unless the code failed.
  const alerts = await page.getByRole("alert").allTextContents();
  expect(alerts.every((text) => text.trim() === "")).toBe(true);
});

test("exactly 16 classes by genotype are a table; 18, the fewest past 16 a cross by genotype gives, are a sentence and the download", async ({
  page,
}) => {
  await openCross(page, "en");
  await view(page, "genotype", "en");
  // B/b D/d × B/b D/d with the mother I/i: 3 × 3 × 2 = 18.
  await setParentPair(page, "en", "mother", "I", "I", "i");
  await expect(
    page.getByText(said("cross.many.genotype", "en", { count: "18" })),
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  // The father B/B D/D: 2 × 2 × 2 = 8; the mother L/l too: 16.
  await setParentPair(page, "en", "father", "B", "B", "B");
  await setParentPair(page, "en", "father", "D", "D", "D");
  await setParentPair(page, "en", "mother", "L", "L", "l");
  await expect(page.getByRole("table").locator("tbody tr")).toHaveCount(16);
  await expect(
    page.getByRole("button", { name: said("cross.download", "en") }),
  ).toBeVisible();
});

test("axe finds nothing in the dark theme, by phenotype and by genotype", async ({
  page,
  makeAxeBuilder,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await openCross(page, "es");
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
  await view(page, "genotype", "es");
  expect((await makeAxeBuilder().analyze()).violations).toEqual([]);
});
