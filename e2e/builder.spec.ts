/**
 * The flows of the coat builder (`docs/specs/apps/builder/screen.md`,
 * `docs/specs/ui/genotype-editor.md`, `docs/specs/render/plan-cat.md`,
 * section 7), on the built site, with the browser's random source fixed
 * so that the seeds are known. The names of the controls come from the
 * texts, as a user sees them.
 */
import type { Locator, Page } from "@playwright/test";
import palette from "../src/data/palette.json" with { type: "json" };
import phenotypeData from "../src/data/phenotype.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  alleleValue,
  catImage,
  cycleTo,
  description,
  locusLabel,
  gradeTraits,
  measureWhite,
  measureWhiteOf,
  newOthersButton,
  openBuilder,
  otherCats,
  otherName,
  otherNames,
  othersGroup,
  pixelDifference,
  recordAnnouncements,
  setComplement,
  setPair,
  setWhiteFilter,
  setX,
  status,
  text,
  toggle,
  toggleName,
  traits,
  warmthOf,
  warmthTraits,
} from "./builder.ts";
import { NAMED_CATS, setCat } from "./cats.ts";

test.use({ locale: "en-US" });

/**
 * The seeds of an S/S cat of grade 3 and of grade 8 (computed from the
 * core's streams); seed 2 gave grade 4 until the tails of the white were
 * widened on 3 December 2026 (phenotype.md, section 8).
 */
const GRADE_3_SEED = 2;
const GRADE_8_SEED = 4;

/** The checker's findings on the page as it is. */
async function axeViolations(
  makeAxeBuilder: () => { analyze: () => Promise<{ violations: unknown[] }> },
): Promise<unknown[]> {
  return (await makeAxeBuilder().analyze()).violations;
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the first open is the wild type, a male with gold eyes, and four small cats of other warmths`, async ({
    page,
    makeAxeBuilder,
  }) => {
    // Seed 2840193 draws warmth 4 (computed with src/core/phenotype.ts on
    // 2 December 2026); seeds 1, 2, 7 and 15 draw 2, 5, 3 and 4.
    await openBuilder(page, language, [2840193, 1, 2, 7, 15]);
    await expect(page).toHaveTitle(text("builder.title", language));
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: text("builder.heading", language),
      }),
    ).toBeVisible();
    for (const key of ["builder.cat.heading", "builder.genotype.heading"]) {
      await expect(
        page.getByRole("heading", { level: 2, name: text(key, language) }),
      ).toBeVisible();
    }
    // No seed is printed.
    await expect(page.getByText("2840193")).toHaveCount(0);
    // The seed draws the warmth of the wild type's banded ground, so the
    // row shows, with its line and "Why?" (screen.md, section 9, "The
    // warmth of the coat").
    expect(await otherNames(page, language)).toEqual(
      [2, 5, 3, 4].map((level, index) =>
        otherName(language, index + 1, warmthTraits(language, level)),
      ),
    );
    await expect(newOthersButton(page, language)).toBeVisible();
    await expect(
      page.getByText(text("builder.others.about", language)),
    ).toBeVisible();
    // The notes, the fixed gold and the warmth, are inside the closed
    // "Why?", after its text.
    const notes = [
      text("builder.eyes.fixed", language),
      text("builder.note.warmth", language, { level: "4" }),
    ];
    // The first paragraph names what the seed sets in this cat: the
    // warmth alone for the wild type (screen.md, section 9).
    expect(await whyParagraphs(page)).toEqual([
      text("builder.others.whyText.warmth", language),
      ...notes,
    ]);
    for (const note of notes) {
      await expect(page.getByText(note, { exact: true })).toBeHidden();
    }
    await expect(page.getByRole("radiogroup")).toHaveCount(0);
    await expect(page.getByRole("listbox")).toHaveCount(0);
    const complement = text("genotypeEditor.complement", language);
    await expect(toggle(page, complement)).toHaveAccessibleName(
      toggleName(complement, text("complement.XY", language)),
    );
    await expect(
      page.getByRole("link", { name: text("builder.home", language) }),
    ).toBeVisible();
    await expect(status(page)).toHaveText("");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });
}

/** The paragraphs inside "Why?", in their order. */
function whyParagraphs(page: Page): Promise<string[]> {
  return page
    .locator("details")
    .locator("p")
    .evaluateAll((elements) => elements.map((element) => element.textContent));
}

/** Nothing of the row on the page: no group, no button, no line, no "Why?". */
async function expectNoRow(page: Page, language: Language): Promise<void> {
  await expect(othersGroup(page, language)).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /^(Other cat|Otro gato) / }),
  ).toHaveCount(0);
  await expect(newOthersButton(page, language)).toHaveCount(0);
  await expect(
    page.getByText(text("builder.others.about", language)),
  ).toHaveCount(0);
  await expect(
    page.getByText(text("builder.others.why", language), { exact: true }),
  ).toHaveCount(0);
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, a/a XY, c/c and W with cs/cs leave nothing to chance and show no row`, async ({
    page,
  }) => {
    await openBuilder(page, language, [1, 2, 3, 4, 5]);
    await setPair(page, language, "A", "a", "a");
    await expectNoRow(page, language);
    await setPair(page, language, "A", "A", "A");
    await setPair(page, language, "C", "c", "c");
    await expectNoRow(page, language);
    await setPair(page, language, "C", "C", "C");
    await setPair(page, language, "KIT", "W", "wwt");
    await setPair(page, language, "C", "cs", "cs");
    await expectNoRow(page, language);
  });

  test(`in ${language}, the row appears from a/a XY with the press of A that gives an A allele, each small cat named by its warmth, and the announcement says so`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [1, 2, 3, 4, 5]);
    await setPair(page, language, "A", "a", "a");
    await expectNoRow(page, language);
    const said = await recordAnnouncements(page);
    const agouti = alleleToggle(page, language, "A", 1);
    await agouti.click();
    await expectShown(agouti, language, "A", 1, "A");
    // Seeds 2 to 5 draw warmths 5, 1, 2 and 2.
    await expect(otherCats(page, language)).toHaveCount(4);
    expect(await otherNames(page, language)).toEqual(
      [5, 1, 2, 2].map((level, index) =>
        otherName(language, index + 1, warmthTraits(language, level)),
      ),
    );
    await expect.poll(said).toHaveLength(1);
    expect(await said()).toEqual([
      `${pressSaid(language, "A", 1, "A", "changed")} ${text("builder.announce.othersShown", language)}`,
    ]);
    await expect(otherCats(page, language).first()).toHaveAccessibleDescription(
      text("builder.others.swap", language),
    );
    await expect(othersGroup(page, language)).toHaveAccessibleDescription(
      text("builder.others.about", language),
    );
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });
}

test("the wild type, an a/a colourpoint and an a/a tortoiseshell are described as the spec words them", async ({
  page,
}) => {
  // Seed 1 draws warmth 2; an a/a coat without orange has no warmth.
  await openBuilder(page, "en");
  expect(await description(page, "en")).toBe(
    "Coat: a brown ground of banded hairs, with black stripes. Warmth of the colour: 2 of 5, from cool to warm. Hair: short. Eyes: gold.",
  );
  await setPair(page, "en", "A", "a", "a");
  await setPair(page, "en", "C", "cs", "cs");
  expect(await description(page, "en")).toBe(
    "Coat: body much paler than the points. Points (ears, face, legs and tail): solid dark brown, with no stripes. Hair: short. Eyes: blue.",
  );
  await setPair(page, "en", "C", "C", "C");
  await setComplement(page, "en", "XX");
  await setX(page, "en", ["O", "o"]);
  expect(await description(page, "en")).toBe(
    "Coat: patches of two kinds: orange, with darker orange stripes; and solid black, with no stripes. Warmth of the colour: 2 of 5, from cool to warm. Hair: short. Eyes: gold.",
  );
});

test.describe("the named cats", () => {
  for (const cat of NAMED_CATS) {
    test(`${cat.name} is drawn, described, and raises no error`, async ({
      page,
    }, testInfo) => {
      await openBuilder(page, "en", [1]);
      await setCat(page, "en", cat);
      expect(await description(page, "en")).toMatch(/^Coat: .+ Eyes: .+\.$/);
      await expect(page.getByRole("alert")).toHaveText("");
      await testInfo.attach(`${cat.name}-${testInfo.project.name}.png`, {
        body: await catImage(page, "en").screenshot(),
        contentType: "image/png",
      });
    });
  }
});

test("with a calico's row of four other cats shown, the main cat's blobs and white filter are the plan's literals of seed 1, cut by its own masks", async ({
  page,
}) => {
  await openBuilder(page, "en", [1, 2, 3, 4, 5]);
  const calico = NAMED_CATS.find((cat) => cat.name === "calico");
  if (calico === undefined) throw new Error("no calico among the named cats");
  await setCat(page, "en", calico);
  const read = await catImage(page, "en").evaluate((svg) => {
    const suffix = svg.id.slice("cat".length);
    const part = (id: string): Element | null =>
      document.getElementById(id + suffix);
    const ids = [...document.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    return {
      duplicates: ids.length - new Set(ids).size,
      tortieMask: part("layer-tortie")?.getAttribute("mask"),
      whiteMask: part("layer-white")?.getAttribute("mask"),
      suffix,
      intercept: part("white-threshold-func")?.getAttribute("intercept"),
      seed: part("white-noise")?.getAttribute("seed"),
      blobs: [...(part("tortie-blobs")?.children ?? [])].map((blob) =>
        blob.getAttribute("d"),
      ),
    };
  });
  await expect(otherCats(page, "en")).toHaveCount(4);
  // No id twice among the five cats, and each mask the main cat's own.
  expect(read.duplicates).toBe(0);
  expect(read.whiteMask).toBe(`url(#mask-white${read.suffix})`);
  // The literals of src/render/planCat.test.ts, "seed 1: its seeded parts".
  expect(read.seed).toBe("9390");
  expect(read.intercept).toBe(
    (0.25 * (palette.whiteThreshold.tPercent[2] ?? 0)).toFixed(2),
  );
  expect(read.blobs).toHaveLength(palette.tortiePatches.large.count);
  expect(read.blobs[0]).toMatch(/^M[\d.,-]+ Q/);
});

test("the editor keeps the order of a pair: b then B is b/B", async ({
  page,
}) => {
  await openBuilder(page, "en");
  await setPair(page, "en", "B", "b", "B");
  const locus = locusLabel("B", "en");
  for (const [key, allele] of [
    ["genotypeEditor.allele1", "b"],
    ["genotypeEditor.allele2", "B"],
  ] as const) {
    const label = text(key, "en", { locus });
    await expect(toggle(page, label)).toHaveAccessibleName(
      toggleName(label, alleleValue("B", allele, "en")),
    );
  }
});

test("O follows the complement: O/o XX to XY to XX is O/o again, with one toggle while XY", async ({
  page,
}) => {
  await openBuilder(page, "en");
  const locus = locusLabel("O", "en");
  const x1 = text("genotypeEditor.x1", "en", { locus });
  const x2 = text("genotypeEditor.x2", "en", { locus });
  const xOnly = text("genotypeEditor.xOnly", "en", { locus });
  const y = page.getByText(text("genotypeEditor.y", "en"));
  await expect(y).toHaveCount(1);
  await setComplement(page, "en", "XX");
  await expect(y).toHaveCount(0);
  await setX(page, "en", ["O", "o"]);
  await expect(toggle(page, x2)).toBeVisible();
  await setComplement(page, "en", "XY");
  await expect(toggle(page, x1)).toHaveCount(0);
  await expect(toggle(page, xOnly)).toBeVisible();
  await expect(y).toHaveCount(1);
  await setComplement(page, "en", "XX");
  await expect(toggle(page, x1)).toHaveAccessibleName(
    toggleName(x1, alleleValue("O", "O", "en")),
  );
  await expect(toggle(page, x2)).toHaveAccessibleName(
    toggleName(x2, alleleValue("O", "o", "en")),
  );
  await setComplement(page, "en", "XXY");
  await expect(toggle(page, x2)).toBeVisible();
  await expect(y).toHaveCount(1);
});

test("no note of an assumed dominance shows in the editor, for any pair of KIT", async ({
  page,
}) => {
  await openBuilder(page, "en");
  const editor = page.getByRole("group", {
    name: text("genotypeEditor.name", "en"),
  });
  const pairNote = editor.getByText(
    text("genotypeEditor.pairAssumed", "en", {
      dominant: "S",
      recessive: "wg",
    }),
  );
  const locusNote = editor.getByText(
    text("genotypeEditor.dominanceAssumed", "en"),
  );
  for (const [first, second] of [
    ["S", "wg"],
    ["wg", "S"],
    ["S", "S"],
  ] as const) {
    await setPair(page, "en", "KIT", first, second);
    await expect(pairNote).toHaveCount(0);
    await expect(locusNote).toHaveCount(0);
  }
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, at first open, the Tab key reaches the home link, the four small cats, Four other cats and Why?, then every toggle of the editor in its order, each row's info button after its toggles`, async ({
    page,
    browserName,
  }) => {
    // WebKit on macOS leaves links out of the Tab order unless the system
    // setting says otherwise; Playwright's WebKit follows that setting.
    test.skip(
      browserName === "webkit",
      "links are not tabbable in WebKit by default",
    );
    await openBuilder(page, language);
    await page.locator("body").focus();
    const order: string[] = [];
    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press("Tab");
      order.push(
        await page.evaluate(() => {
          const active = document.activeElement;
          if (active === null) return "";
          // A toggle: its name before the value it shows, its words.
          const labelledBy = active.getAttribute("aria-labelledby");
          if (labelledBy !== null) {
            return (
              document.getElementById(labelledBy)?.textContent.split(": ")[0] ??
              ""
            );
          }
          // An info button: its name, read and not shown.
          return active.getAttribute("aria-label") ?? active.textContent;
        }),
      );
    }
    const locus = (id: string): Record<string, string> => ({
      locus: locusLabel(id, language),
    });
    expect(order).toEqual([
      text("builder.home", language),
      // Seed 1 for every cat: each small cat of warmth 2.
      ...[1, 2, 3, 4].map((place) =>
        otherName(language, place, warmthTraits(language, 2)),
      ),
      text("builder.others.new", language),
      text("builder.others.why", language),
      text("genotypeEditor.complement", language),
      text("genotypeEditor.xOnly", language, locus("O")),
      text("genes.info", language, locus("O")),
      ...["B", "C", "D", "I", "A", "T", "Ti", "Sp", "KIT", "L"].flatMap(
        (id) => [
          text("genotypeEditor.allele1", language, locus(id)),
          text("genotypeEditor.allele2", language, locus(id)),
          text("genes.info", language, locus(id)),
        ],
      ),
    ]);
  });
}

/** The toggle of an allele of a locus: the first or the second. */
function alleleToggle(
  page: Page,
  language: Language,
  locus: string,
  which: 1 | 2,
): Locator {
  return toggle(
    page,
    text(`genotypeEditor.allele${String(which)}`, language, {
      locus: locusLabel(locus, language),
    }),
  );
}

/** Whether a toggle shows an allele, by its accessible name. */
async function expectShown(
  target: Locator,
  language: Language,
  locus: string,
  which: 1 | 2,
  allele: string,
): Promise<void> {
  const label = text(`genotypeEditor.allele${String(which)}`, language, {
    locus: locusLabel(locus, language),
  });
  await expect(target).toHaveAccessibleName(
    toggleName(label, alleleValue(locus, allele, language)),
  );
}

/**
 * The one announcement after a press of an allele's toggle: its new name,
 * then whether the cat changed, "B (brown), first allele: b, chocolate.
 * The cat looks the same.".
 */
function pressSaid(
  language: Language,
  locus: string,
  which: 1 | 2,
  allele: string,
  cat: "changed" | "same",
): string {
  return text("builder.announce.pressed", language, {
    toggle: toggleName(
      text(`genotypeEditor.allele${String(which)}`, language, {
        locus: locusLabel(locus, language),
      }),
      alleleValue(locus, allele, language),
    ),
    cat: text(`builder.announce.${cat}`, language),
  });
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the arrows, Enter and Space on a toggle each move it through the alleles in order, wrapping, without scrolling: one cat, one announcement each`, async ({
    page,
  }) => {
    await openBuilder(page, language, [1]);
    const said = await recordAnnouncements(page);
    // KIT's alleles in order of dominance: W, S, w+, wg; the cat starts at
    // w+/w+, and wg/w+ looks like it, since gloves are recessive.
    const first = alleleToggle(page, language, "KIT", 1);
    const before = await description(page, language);
    await first.focus();
    const scrolled = await page.evaluate(() => window.scrollY);
    // The wild type's warmth keeps the row of four other cats through
    // every step, so no announcement adds that it appeared (screen.md,
    // section 9, "The warmth of the coat").
    const steps = [
      ["ArrowLeft", "S", "changed"],
      ["ArrowRight", "wwt", "changed"],
      ["Enter", "wg", "same"],
      [" ", "W", "changed"],
      ["ArrowUp", "wg", "changed"],
      ["ArrowDown", "W", "changed"],
    ] as const;
    const heard: string[] = [];
    for (const [key, allele, announced] of steps) {
      await page.keyboard.press(key);
      await expectShown(first, language, "KIT", 1, allele);
      await expect(first).toBeFocused();
      heard.push(pressSaid(language, "KIT", 1, allele, announced));
      await expect.poll(said, { message: key }).toEqual(heard);
      // With w+ or wg beside w+ the cat has no white, as at the start.
      if (allele === "wwt" || allele === "wg") {
        expect(await description(page, language)).toBe(before);
      } else {
        expect(await description(page, language)).not.toBe(before);
      }
    }
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  });
}

test("a click on a toggle moves it to the next allele, and from the last to the first: C, cb, cs, c, C", async ({
  page,
}) => {
  await openBuilder(page, "en", [1]);
  const said = await recordAnnouncements(page);
  const first = alleleToggle(page, "en", "C", 1);
  for (const [index, allele] of ["cb", "cs", "c", "C"].entries()) {
    await first.click();
    await expectShown(first, "en", "C", 1, allele);
    await expect.poll(async () => (await said()).length).toBe(index + 1);
  }
  await expectShown(alleleToggle(page, "en", "C", 2), "en", "C", 2, "C");
});

test("choosing S/wg with the keyboard announces the toggle and the cat alone, and no toggle has a description", async ({
  page,
}) => {
  await openBuilder(page, "en", [1]);
  await setPair(page, "en", "KIT", "S", "wwt");
  const said = await recordAnnouncements(page);
  const second = alleleToggle(page, "en", "KIT", 2);
  await second.focus();
  await page.keyboard.press("ArrowRight");
  await expectShown(second, "en", "KIT", 2, "wg");
  const same = pressSaid("en", "KIT", 2, "wg", "same");
  await expect(status(page)).toHaveText(same);
  expect(await said()).toEqual([same]);
  for (const locus of ["Sp", "KIT"]) {
    for (const which of [1, 2] as const) {
      await expect(
        alleleToggle(page, "en", locus, which),
      ).toHaveAccessibleDescription("");
    }
  }
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, each press of a toggle is announced once: its new value first, then changed, or the same`, async ({
    page,
  }) => {
    await openBuilder(page, language, [1]);
    const said = await recordAnnouncements(page);
    await setPair(page, language, "B", "b", "B");
    const first = pressSaid(language, "B", 1, "b", "same");
    await expect(status(page)).toHaveText(first);
    expect(await said()).toEqual([first]);
    // The sex chromosomes: one press from the first cat gives a female.
    await toggle(page, text("genotypeEditor.complement", language)).click();
    const female = text("builder.announce.pressed", language, {
      toggle: toggleName(
        text("genotypeEditor.complement", language),
        text("complement.XX", language),
      ),
      cat: text("builder.announce.same", language),
    });
    await expect.poll(said).toEqual([first, female]);
  });
}

test("each change of an allele is announced once: changed, or the same", async ({
  page,
}) => {
  await openBuilder(page, "en", [1]);
  const said = await recordAnnouncements(page);
  const same = (locus: string, which: 1 | 2, allele: string): string =>
    pressSaid("en", locus, which, allele, "same");

  await setPair(page, "en", "A", "a", "A");
  await expect(status(page)).toHaveText(same("A", 1, "a"));
  // The second allele was A already, so the flow made one action.
  expect(await said()).toEqual([same("A", 1, "a")]);

  await cycleTo(
    toggle(
      page,
      text("genotypeEditor.allele2", "en", { locus: locusLabel("A", "en") }),
    ),
    alleleValue("A", "a", "en"),
  );
  const changed = pressSaid("en", "A", 2, "a", "changed");
  await expect(status(page)).toHaveText(changed);
  expect(await said()).toEqual([same("A", 1, "a"), changed]);

  await cycleTo(
    toggle(
      page,
      text("genotypeEditor.allele1", "en", { locus: locusLabel("T", "en") }),
    ),
    alleleValue("T", "tb", "en"),
  );
  await expect(status(page)).toHaveText(same("T", 1, "tb"));
  expect(await said()).toEqual([
    same("A", 1, "a"),
    changed,
    same("T", 1, "tb"),
  ]);
});

/** The note of the main cat's grade, for an S/S cat. */
function gradeNote(page: Page, language: Language, grade: number): Locator {
  return page.getByText(
    text("builder.note.grade", language, {
      grade: String(grade),
      Sw: "S/w+",
      SS: "S/S",
    }),
  );
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, with the row the notes are inside the closed "Why?", after its text; with no row they show under the cat`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [1, 2, 3, 4, 5]);
    // An S/S calico: the gold eyes, its grade, the larger patches and
    // the warmth of seed 1.
    await setPair(page, language, "KIT", "S", "S");
    await setComplement(page, language, "XX");
    await setX(page, language, ["O", "o"]);
    const notes = [
      text("builder.eyes.fixed", language),
      text("builder.note.grade", language, {
        grade: "7",
        Sw: "S/w+",
        SS: "S/S",
      }),
      text("builder.note.patchSize", language),
      text("builder.note.warmth", language, { level: "2" }),
    ];
    const why = page.locator("details");
    // The grade, the patches and the warmth, in the order of the plan.
    expect(await whyParagraphs(page)).toEqual([
      [
        text("builder.others.whyText.grade", language),
        text("builder.others.whyText.patches", language),
        text("builder.others.whyText.warmth", language),
      ].join(" "),
      ...notes,
    ]);
    for (const note of notes) {
      await expect(page.getByText(note, { exact: true })).toBeHidden();
    }
    await page
      .getByText(text("builder.others.why", language), { exact: true })
      .click();
    for (const note of notes) {
      await expect(page.getByText(note, { exact: true })).toBeVisible();
    }
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    // a/a cs/cs with w+/w+ and o/o leaves nothing to chance, not even a
    // warmth: no "Why?", and its note of forced eyes under the cat.
    await setPair(page, language, "KIT", "wwt", "wwt");
    await setX(page, language, ["o", "o"]);
    await setPair(page, language, "A", "a", "a");
    await setPair(page, language, "C", "cs", "cs");
    await expect(why).toHaveCount(0);
    await expect(
      page.getByText(
        text("builder.eyes.forced", language, {
          colour: text("eyes.blue", language),
          genotype: "cs/cs",
        }),
      ),
    ).toBeVisible();
  });
}

for (const theme of ["light", "dark"] as const) {
  test(`in the ${theme} theme, a small cat's focus ring keeps 3:1 against the row's ground`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme });
    await openBuilder(page, "en", [1, 2, 3, 4, 5]);
    await setPair(page, "en", "KIT", "S", "S");
    await newOthersButton(page, "en").focus();
    await page.keyboard.press("Shift+Tab");
    const last = otherCats(page, "en").last();
    await expect(last).toBeFocused();
    const [ring, ground] = await last.evaluate((button) => {
      const row = button.closest('[role="group"]')?.parentElement;
      return [
        getComputedStyle(button).outlineColor,
        row === null || row === undefined
          ? ""
          : getComputedStyle(row).backgroundColor,
      ];
    });
    expect(contrastOf(ring, ground)).toBeGreaterThanOrEqual(3);
  });
}

/** The contrast of two colours as rgb(…) strings, by the formula of WCAG. */
function contrastOf(first: string, second: string): number {
  const luminance = (colour: string): number => {
    const channels = (colour.match(/\d+(\.\d+)?/g) ?? [])
      .slice(0, 3)
      .map((value) => {
        const c = Number(value) / 255;
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
    const [r = 0, g = 0, b = 0] = channels;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [light, dark] = [luminance(first), luminance(second)].toSorted(
    (a, b) => b - a,
  );
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

test("at 320 × 568, with Why? open, a press that keeps the row and adds a note leaves the pressed toggle where it was", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await openBuilder(page, "en", [1, 2, 3, 4, 5]);
  await setPair(page, "en", "KIT", "S", "S");
  await setComplement(page, "en", "XX");
  await setX(page, "en", ["o", "o"]);
  await page
    .getByText(text("builder.others.why", "en"), { exact: true })
    .click();
  // O/o adds the note of the larger patches inside "Why?", above the editor.
  const first = toggle(
    page,
    text("genotypeEditor.x1", "en", { locus: locusLabel("O", "en") }),
  );
  await first.scrollIntoViewIfNeeded();
  const top = async (): Promise<number> =>
    (await first.boundingBox())?.y ?? Number.NaN;
  const before = await top();
  await first.click();
  await expect(
    page.getByText(text("builder.note.patchSize", "en")),
  ).toBeVisible();
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
});

/**
 * The names of four small S/S cats of the wild type's ground, by their
 * grade and their seed, whose warmth is named after the grade.
 */
function vanNames(
  language: Language,
  cats: readonly (readonly [grade: number, seed: number])[],
): string[] {
  return cats.map(([grade, seed], index) =>
    otherName(language, index + 1, vanTraits(language, grade, seed)),
  );
}

/** The traits of a small S/S cat: "white of grade 7 of 10; warmth 2 of 5". */
function vanTraits(language: Language, grade: number, seed: number): string {
  return traits(
    gradeTraits(language, grade),
    warmthTraits(language, warmthOf(seed)),
  );
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, an S/S cat with seeds 1 to 5: a press swaps the second small cat with the main cat, a second press swaps them back, and Four other cats draws four new ones`, async ({
    page,
    makeAxeBuilder,
  }) => {
    // Under S/S, seeds 1 to 5 give grades 7, 3, 6, 8, 9, and seeds 10,
    // 11, 12 and 2 give 2, 7, 9, 3 (screen.md, section 9, with the
    // weights of 3 December 2026).
    await openBuilder(page, language, [1, 2, 3, 4, 5, 10, 11, 12, 2]);
    await setPair(page, language, "KIT", "S", "S");
    await expect(gradeNote(page, language, 7)).toBeAttached();
    expect(await otherNames(page, language)).toEqual(
      vanNames(language, [
        [3, 2],
        [6, 3],
        [8, 4],
        [9, 5],
      ]),
    );
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    const said = await recordAnnouncements(page);
    const second = otherCats(page, language).nth(1);
    await second.click();
    await expect(gradeNote(page, language, 6)).toBeAttached();
    expect(await otherNames(page, language)).toEqual(
      vanNames(language, [
        [3, 2],
        [7, 1],
        [8, 4],
        [9, 5],
      ]),
    );
    const swappedSaid = text("builder.announce.swapped", language, {
      n: "2",
      cat: text("builder.announce.changed", language),
    });
    await expect.poll(said).toEqual([swappedSaid]);
    await expect(second).toBeFocused();
    await second.click();
    await expect(gradeNote(page, language, 7)).toBeAttached();
    expect(await otherNames(page, language)).toEqual(
      vanNames(language, [
        [3, 2],
        [6, 3],
        [8, 4],
        [9, 5],
      ]),
    );
    await expect.poll(said).toEqual([swappedSaid, swappedSaid]);

    const others = newOthersButton(page, language);
    await expect(others).toHaveAccessibleDescription(
      text("builder.others.newAbout", language),
    );
    await others.click();
    await expect
      .poll(() => otherNames(page, language))
      .toEqual(
        vanNames(language, [
          [2, 10],
          [7, 11],
          [9, 12],
          [3, 2],
        ]),
      );
    await expect(gradeNote(page, language, 7)).toBeAttached();
    await expect(others).toBeFocused();
    await expect
      .poll(said)
      .toEqual([
        swappedSaid,
        swappedSaid,
        text("builder.announce.newOthers", language),
      ]);
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });
}

test("a swap of two cats that look the same says that the cat looks the same", async ({
  page,
}) => {
  // The main cat and the first small cat have the same seed, so the
  // same drawing.
  await openBuilder(page, "en", [2, 2, 3, 4, 5]);
  await setPair(page, "en", "KIT", "S", "S");
  const said = await recordAnnouncements(page);
  await otherCats(page, "en").first().click();
  await expect.poll(said).toEqual([
    text("builder.announce.swapped", "en", {
      n: "1",
      cat: text("builder.announce.same", "en"),
    }),
  ]);
});

test("a change of the genotype keeps the five seeds: B to b leaves the five grades of an S/S cat as they were", async ({
  page,
}) => {
  await openBuilder(page, "en", [1, 2, 3, 4, 5]);
  await setPair(page, "en", "KIT", "S", "S");
  await setPair(page, "en", "B", "b", "B");
  await expect(gradeNote(page, "en", 7)).toBeAttached();
  expect(await otherNames(page, "en")).toEqual(
    vanNames("en", [
      [3, 2],
      [6, 3],
      [8, 4],
      [9, 5],
    ]),
  );
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, a W/W cat with seeds 1, 4, 13, 2, 16: the main cat has blue eyes, and the small cats' names say odd, gold, blue and gold eyes`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [1, 4, 13, 2, 16]);
    await setPair(page, language, "KIT", "W", "W");
    const colour = (key: string): string => text(`eyes.${key}`, language);
    expect(await description(page, language)).toContain(
      text("builder.describe.eyes.same", language, { colour: colour("blue") }),
    );
    const same = (key: string): string =>
      text("builder.others.trait.eyes", language, { colour: colour(key) });
    const odd = text("builder.others.trait.eyesOdd", language, {
      colour: colour("gold"),
    });
    expect(await otherNames(page, language)).toEqual(
      [odd, same("gold"), same("blue"), same("gold")].map((traits, index) =>
        otherName(language, index + 1, traits),
      ),
    );
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });

  test(`in ${language}, the Tab key reaches the four small cats, Four other cats and Why? in that order, then the editor; Enter and Space each swap`, async ({
    page,
  }) => {
    await openBuilder(page, language, [1, 2, 3, 4, 5]);
    await setPair(page, language, "KIT", "S", "S");
    await page
      .getByRole("link", { name: text("builder.home", language) })
      .focus();
    const order: string[] = [];
    for (let step = 0; step < 7; step += 1) {
      await page.keyboard.press("Tab");
      order.push(
        await page.evaluate(() => {
          const active = document.activeElement;
          if (active === null) return "";
          const labelledBy = active.getAttribute("aria-labelledby");
          if (labelledBy !== null) {
            return (
              document.getElementById(labelledBy)?.textContent.split(": ")[0] ??
              ""
            );
          }
          return active.getAttribute("aria-label") ?? active.textContent;
        }),
      );
    }
    expect(order).toEqual([
      ...vanNames(language, [
        [3, 2],
        [6, 3],
        [8, 4],
        [9, 5],
      ]),
      text("builder.others.new", language),
      text("builder.others.why", language),
      text("genotypeEditor.complement", language),
    ]);

    // The two sentences that describe the buttons are read with them,
    // and not as loose text of the page.
    await expect(otherCats(page, language).first()).toHaveAccessibleDescription(
      text("builder.others.swap", language),
    );
    const tree = await page.locator("main").ariaSnapshot();
    expect(tree).not.toContain(text("builder.others.swap", language));
    expect(tree).not.toContain(text("builder.others.newAbout", language));

    const first = otherCats(page, language).first();
    await first.focus();
    await page.keyboard.press("Enter");
    await expect(gradeNote(page, language, 3)).toBeAttached();
    await expect(first).toBeFocused();
    await page.keyboard.press(" ");
    await expect(gradeNote(page, language, 7)).toBeAttached();
    await expect(first).toBeFocused();
  });

  test(`in ${language}, the row is one line of four at 1200 and 320 px and two lines of two at 832 px, each small cat 64 to 96 px wide and at least 51 px high, and nothing scrolls sideways`, async ({
    page,
  }) => {
    await openBuilder(page, language, [1, 2, 3, 4, 5]);
    await setPair(page, language, "KIT", "S", "S");
    for (const [width, lines] of [
      [1200, 1],
      [832, 2],
      [768, 1],
      [320, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      const boxes = await otherCats(page, language).evaluateAll((buttons) =>
        buttons.map((button) => {
          const box = button.getBoundingClientRect();
          return {
            top: Math.round(box.top),
            width: box.width,
            height: box.height,
          };
        }),
      );
      expect(boxes, String(width)).toHaveLength(4);
      expect(new Set(boxes.map((box) => box.top)).size, String(width)).toBe(
        lines,
      );
      for (const box of boxes) {
        expect(box.width, String(width)).toBeGreaterThanOrEqual(64);
        expect(box.width, String(width)).toBeLessThanOrEqual(96);
        expect(box.height, String(width)).toBeGreaterThanOrEqual(51);
      }
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, String(width)).toBeLessThanOrEqual(0);
    }
  });
}

test("in Spanish, the eyes and the points put 'de color' before a colour and not before a noun", async ({
  page,
}) => {
  await openBuilder(page, "es");
  expect(await description(page, "es")).toBe(
    "Pelaje: fondo marrón de pelos con bandas, con rayas de color negro. Calidez del color: 2 de 5, de fría a cálida. Pelo: corto. Ojos: de color dorado.",
  );
  await setPair(page, "es", "C", "cs", "cs");
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): fondo marrón de pelos con bandas, con rayas de color marrón oscuro. Calidez del color: 2 de 5, de fría a cálida. Pelo: corto. Ojos: de color azul.",
  );
  await setPair(page, "es", "A", "a", "a");
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): de color marrón oscuro liso, sin rayas. Pelo: corto. Ojos: de color azul.",
  );
  await setComplement(page, "es", "XX");
  await setX(page, "es", ["O", "o"]);
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): manchas de dos clases: naranja, con rayas de un naranja más oscuro; y marrón oscuro liso, sin rayas. Calidez del color: 2 de 5, de fría a cálida. Pelo: corto. Ojos: de color azul.",
  );
});

test("forced eyes have their sentence in place of the note of the fixed gold", async ({
  page,
}) => {
  await openBuilder(page, "en");
  // On an a/a ground, which draws no warmth, there is no row, so the
  // notes are under the cat and not inside "Why?".
  await setPair(page, "en", "A", "a", "a");
  const fixed = page.getByText(text("builder.eyes.fixed", "en"));
  await setPair(page, "en", "C", "cs", "cs");
  await expect(
    page.getByText(
      text("builder.eyes.forced", "en", { colour: "blue", genotype: "cs/cs" }),
    ),
  ).toBeVisible();
  await expect(fixed).toHaveCount(0);
  await setPair(page, "en", "KIT", "W", "wwt");
  await setPair(page, "en", "C", "C", "C");
  // Under W the eyes are drawn, and their note says so; no fixed gold.
  await expect(fixed).toHaveCount(0);
  await setPair(page, "en", "KIT", "wwt", "wwt");
  await expect(fixed).toBeVisible();
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, a white cat by W, a calico and a pointed cat pass axe, with their notes`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [1]);
    await setPair(page, language, "KIT", "W", "wwt");
    await expect(
      page.getByText(
        text("builder.note.eyesUnderW", language, {
          W: "W",
          WW: "W/W",
          Ww: "W/w+",
        }),
      ),
    ).toBeAttached();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    await setPair(page, language, "KIT", "S", "wwt");
    await setComplement(page, language, "XX");
    await setX(page, language, ["O", "o"]);
    await expect(
      page.getByText(text("builder.note.patchSize", language)),
    ).toBeAttached();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    await setPair(page, language, "C", "cs", "cs");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    // KIT at S/wg, and a toggle with the focus of the keyboard.
    await setPair(page, language, "KIT", "S", "wg");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    await alleleToggle(page, language, "C", 1).focus();
    await page.keyboard.press("ArrowRight");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });

  test(`in ${language}, at 320 px nothing scrolls sideways, and the toggles, the info buttons, Four other cats and Why? are 44 px, a finger's size`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openBuilder(page, language);
    await setPair(page, language, "KIT", "S", "wg");
    await setPair(page, language, "C", "cb", "cs");
    await setPair(page, language, "Ti", "TiA", "TiA");
    const sizes = await page
      .getByRole("group", { name: text("genotypeEditor.name", language) })
      .getByRole("button")
      .evaluateAll((buttons) =>
        buttons
          .filter((button) => button.hasAttribute("aria-labelledby"))
          .map((button) => {
            const box = button.getBoundingClientRect();
            return [box.width, box.height];
          }),
      );
    // The sex chromosomes, the one X of a male, and two per other locus.
    expect(sizes).toHaveLength(1 + 1 + 20);
    for (const [width, height] of sizes) {
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(44);
    }
    // Each row's info button, the narrow one, is a finger's size too.
    const info = await page
      .getByRole("button", {
        name: text("genes.info", language, {
          locus: locusLabel("A", language),
        }),
        exact: true,
      })
      .boundingBox();
    expect(info?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(info?.height ?? 0).toBeGreaterThanOrEqual(44);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const cat = await catImage(page, language).boundingBox();
    expect(cat?.width ?? 0).toBeGreaterThan(250);
    const button = await newOthersButton(page, language).boundingBox();
    expect(button?.height ?? 0).toBeGreaterThanOrEqual(44);
    const why = await page
      .getByText(text("builder.others.why", language), { exact: true })
      .boundingBox();
    expect(why?.height ?? 0).toBeGreaterThanOrEqual(44);

    // XXY, the longest words of the toggle of the sex chromosomes, wrap
    // inside it rather than push the page sideways.
    await setComplement(page, language, "XXY");
    const wide = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(wide, "XXY").toBeLessThanOrEqual(0);
    const complement = await toggle(
      page,
      text("genotypeEditor.complement", language),
    ).boundingBox();
    expect(
      (complement?.x ?? 0) + (complement?.width ?? 1000),
    ).toBeLessThanOrEqual(320);
  });

  test(`in ${language}, the editor's group is described, for screen readers alone, by how to change an allele and what the buttons do`, async ({
    page,
  }) => {
    const words = text("genes.editorHint.button", language);
    const description = `${text("genes.editorHint.click", language)} ${text("genes.editorHint.where", language, { info: words })}`;
    const editor = page.getByRole("group", {
      name: text("genotypeEditor.name", language),
      exact: true,
    });
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 900 });
      await openBuilder(page, language);
      await expect(editor).toHaveAccessibleDescription(description);
      // No visible line above the editor (the owner, 2 December 2026).
      await expect(
        page.getByText(text("genes.editorHint.click", language)),
      ).toBeHidden();
    }
  });

  test(`in ${language}, the reading order holds each toggle's name once, as the name of its button`, async ({
    page,
  }) => {
    await openBuilder(page, language);
    const row = page.getByRole("group", {
      name: locusLabel("A", language),
      exact: true,
    });
    const snapshot = await row.ariaSnapshot();
    const name = toggleName(
      text("genotypeEditor.allele1", language, {
        locus: locusLabel("A", language),
      }),
      alleleValue("A", "A", language),
    );
    // Once, as a button, and not again as text beside it.
    expect(snapshot.split(name).length - 1).toBe(1);
    expect(snapshot).toContain(`button "${name}"`);
  });

  test(`in ${language}, wide, the toggles are 24 px at least`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    const first = await alleleToggle(page, language, "A", 1).boundingBox();
    expect(first?.height ?? 0).toBeGreaterThanOrEqual(24);
    expect(first?.width ?? 0).toBeGreaterThanOrEqual(24);
  });

  test(`in ${language}, the error bar on the builder passes axe`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language);
    await page.evaluate(() => {
      setTimeout(() => {
        throw new Error("cat_coat defect: thrown by the test.");
      });
    });
    await expect(page.getByRole("alert")).not.toHaveText("");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
  });
}

/** Opens an S/S cat with the seeds given. */
async function openVan(
  page: Page,
  language: Language,
  seeds: number[],
): Promise<void> {
  await openBuilder(page, language, seeds);
  await setPair(page, language, "KIT", "S", "S");
}

test("a swap on the same page redraws the main cat's white as a page opened at its new seed draws it", async ({
  page,
  context,
}) => {
  // The main cat is of grade 3; the first small cat, of grade 8, takes
  // its place.
  await openVan(page, "en", [GRADE_3_SEED, GRADE_8_SEED, 3, 5, 6]);
  await expect(gradeNote(page, "en", 3)).toBeAttached();
  await otherCats(page, "en").first().click();
  await expect(gradeNote(page, "en", 8)).toBeAttached();
  const direct = await context.newPage();
  await openVan(direct, "en", [GRADE_8_SEED]);

  // The cats as drawn, untouched: WebKit 26.6 without the re-setting of
  // the mask (plan-cat.md, section 6) leaves 8.7% of the pixels of the
  // old white, measured on 2 December 2026; the share of white below
  // changes the cat's styles first, which makes WebKit draw it again.
  const swappedPicture = await catImage(page, "en").screenshot();
  const openedPicture = await catImage(direct, "en").screenshot();
  expect(
    await pixelDifference(page, swappedPicture, openedPicture),
  ).toBeLessThan(0.5);

  const swapped = (await measureWhite(page, "en")).white;
  const opened = (await measureWhite(direct, "en")).white;
  expect(Math.abs(swapped - opened)).toBeLessThanOrEqual(1);
  // Grade 3's share is 28% and grade 8's 67%.
  expect(swapped).toBeGreaterThan(55);
});

test("Four other cats redraws a small cat's white as a page opened with its seed in that place draws it", async ({
  page,
  context,
}) => {
  // The first small cat is of grade 3 (seed 2), and after Four other
  // cats of grade 8 (seed 4).
  await openVan(page, "en", [
    1,
    GRADE_3_SEED,
    3,
    5,
    6,
    GRADE_8_SEED,
    9,
    10,
    11,
  ]);
  await newOthersButton(page, "en").click();
  await expect
    .poll(async () => (await otherNames(page, "en"))[0])
    .toBe(otherName("en", 1, vanTraits("en", 8, GRADE_8_SEED)));
  const direct = await context.newPage();
  await openVan(direct, "en", [1, GRADE_8_SEED, 9, 10, 11]);
  const redrawnCat = otherCats(page, "en").first();
  const openedCat = otherCats(direct, "en").first();

  expect(
    await pixelDifference(
      page,
      await redrawnCat.screenshot(),
      await openedCat.screenshot(),
    ),
  ).toBeLessThan(0.5);

  const redrawn = (await measureWhiteOf(redrawnCat)).white;
  const opened = (await measureWhiteOf(openedCat)).white;
  expect(Math.abs(redrawn - opened)).toBeLessThanOrEqual(1);
  expect(redrawn).toBeGreaterThan(55);
});

test("each grade of white draws its share of near-white within 2 points, and almost no half-white", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openVan(page, "en", [1]);
  const shares: number[] = [];
  for (const [index, t] of palette.whiteThreshold.tPercent.entries()) {
    await setWhiteFilter(page, "en", (0.25 * t).toFixed(2), 1);
    const { white, partial } = await measureWhite(page, "en");
    const grade = `grade ${String(index + 1)}`;
    shares.push(Math.round(white * 10) / 10);
    expect(
      Math.abs(white - (phenotypeData.whiteGrade.share[index] ?? 0)),
      `${grade}: drawn ${white.toFixed(1)}%`,
    ).toBeLessThanOrEqual(2);
    // A white drawn as a translucent veil over the coat, where the map is
    // flat near the threshold, would show here.
    expect(partial, `${grade}: half-white ${partial.toFixed(2)}%`).toBeLessThan(
      2,
    );
  }
  test
    .info()
    .annotations.push({ type: "shares", description: shares.join(", ") });
});

/** The share of near-white of each grade, on a page whose cat is set, with noise seed 1. */
async function sharesOfGrades(page: Page): Promise<number[]> {
  const shares: number[] = [];
  for (const t of palette.whiteThreshold.tPercent) {
    await setWhiteFilter(page, "en", (0.25 * t).toFixed(2), 1);
    shares.push((await measureWhite(page, "en")).white);
  }
  return shares;
}

// The grades are calibrated on the short-haired coat. On the long-haired
// one the plume of the tail, which a van keeps coloured, doubles the
// tail's area, so the share drawn is mostly lower: it must still rise
// with the grade, and stay within 6 points below the short-haired share,
// the smallest gap between two grades (plan-cat.md, section 3, decided on
// 1 December 2026). It may also lie up to 2 points above it: the belly
// fringe and the chest ruff whiten with the belly and the chest, and at
// grade 3 the long coat drew 1.3 to 1.5 points more (plan-cat.md,
// section 3, decided on 2 December 2026).
test("on the long-haired coat, the white rises with the grade and stays within 2 points above and 6 below the short-haired share", async ({
  page,
  context,
}) => {
  test.setTimeout(180_000);
  await openVan(page, "en", [1]);
  const short = await sharesOfGrades(page);
  const longPage = await context.newPage();
  await openVan(longPage, "en", [1]);
  await setPair(longPage, "en", "L", "l", "l");
  const long = await sharesOfGrades(longPage);
  test.info().annotations.push({
    type: "shares, short / long",
    description: short
      .map(
        (share, index) =>
          `${share.toFixed(1)}/${(long[index] ?? NaN).toFixed(1)}`,
      )
      .join(", "),
  });
  for (const [index, share] of long.entries()) {
    const grade = `grade ${String(index + 1)}`;
    const below = (short[index] ?? NaN) - share;
    expect(
      below,
      `${grade}: ${below.toFixed(1)} points below`,
    ).toBeGreaterThanOrEqual(-2);
    expect(
      below,
      `${grade}: ${below.toFixed(1)} points below`,
    ).toBeLessThanOrEqual(6);
    if (index > 0) {
      expect(share, `${grade} over the grade before`).toBeGreaterThan(
        long[index - 1] ?? NaN,
      );
    }
  }
});

/**
 * Whether nothing of the page is drawn over the control with the focus:
 * at its centre and near its four corners, those of the points that are
 * in the window, the topmost element is the control or inside it. With
 * `whole`, the control must also be wholly in the window; without it, its
 * centre must be.
 */
async function focusUncovered(page: Page, whole: boolean): Promise<string> {
  return page.evaluate((whole) => {
    const active = document.activeElement;
    if (active === null || active === document.body) return "no focus";
    const target = active.closest("label") ?? active;
    const box = target.getBoundingClientRect();
    const name = target.textContent;
    // The browser scrolls by whole pixels, and a control whose edge falls
    // on a fraction of one may be brought into view with that fraction
    // left outside: at 375 × 667, on 2 December 2026, the L locus's toggle
    // ended 0.19 px below the window in Chromium and WebKit. Less than a
    // pixel is not a control out of view.
    const slack = 1;
    const inWindow = (x: number, y: number): boolean =>
      x >= -slack &&
      y >= -slack &&
      x <= window.innerWidth + slack &&
      y <= window.innerHeight + slack;
    const centre = [
      (box.left + box.right) / 2,
      (box.top + box.bottom) / 2,
    ] as const;
    if (
      whole
        ? !inWindow(box.left, box.top) || !inWindow(box.right, box.bottom)
        : !inWindow(...centre)
    ) {
      return `${name}: outside the window, ${JSON.stringify(box)}`;
    }
    // Far enough inside a corner rounded by --radius-md, 6 px, that the
    // point is on the control and not on what is under its rounded corner,
    // whatever the fraction of a pixel its edge falls on.
    const inset = 3;
    const points = [
      centre,
      [box.left + inset, box.top + inset],
      [box.right - inset, box.top + inset],
      [box.left + inset, box.bottom - inset],
      [box.right - inset, box.bottom - inset],
    ] as const;
    for (const [x, y] of points) {
      if (!inWindow(x, y)) continue;
      const top = document.elementFromPoint(x, y);
      if (top === null || !(target === top || target.contains(top))) {
        return `${name}: covered at ${String(x)},${String(y)}`;
      }
    }
    return "ok";
  }, whole);
}

/**
 * Expects nothing to cover the control with the focus, as focusUncovered
 * says, once the browser has scrolled to it. The scroll may land after
 * the call that moved the focus has returned: WebKit on Linux scrolls to
 * an element given the focus by focus() some tens of milliseconds later.
 * So the check is repeated until it holds, up to the expect's timeout.
 */
async function expectFocusUncovered(
  page: Page,
  whole: boolean,
  message?: string,
): Promise<void> {
  await expect
    .poll(
      () => focusUncovered(page, whole),
      message === undefined ? {} : { message },
    )
    .toBe("ok");
}

/** The toggle of the sex chromosomes, the first control of the editor. */
function complementToggle(page: Page, language: Language): Locator {
  return toggle(page, text("genotypeEditor.complement", language));
}

/** A calico with S: S/w+, XX, O/o, with its row and its notes inside "Why?". */
async function setCalico(page: Page, language: Language): Promise<void> {
  await setPair(page, language, "KIT", "S", "wwt");
  await setComplement(page, language, "XX");
  await setX(page, language, ["O", "o"]);
  await expect(
    page.getByText(text("builder.note.patchSize", language)),
  ).toBeAttached();
}

test("in es, at 900 × 600, the cat's picture stays in view beside the editor and covers no control that takes the focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 600 });
  await openBuilder(page, "es", [1]);
  await setCalico(page, "es");
  const fourOthers = newOthersButton(page, "es");

  // From the top, Tab from Four other cats reaches the sex chromosomes,
  // past its "Why?", in full view.
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await fourOthers.focus();
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Tab");
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Tab");
  await expect(complementToggle(page, "es")).toBeFocused();
  await expectFocusUncovered(page, true);

  // Scrolled to the end of the page, where the L locus is, the cat's
  // picture is still in the window. The end, and not just enough to show L,
  // since without the hint above the editor (removed on 2 December 2026)
  // L shows after too short a scroll to test that the picture stays.
  const lLocus = toggle(
    page,
    text("genotypeEditor.allele2", "es", { locus: locusLabel("L", "es") }),
  );
  await page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(lLocus).toBeInViewport();
  // The whole page scrolls about 110 px at this size since the hint above
  // the editor went and the notes moved inside "Why?" (2 December 2026);
  // the picture's top is below that, so it is checked whole in the window.
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(90);
  const box = await catImage(page, "es").boundingBox();
  expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.y ?? 0) + (box?.height ?? 1000)).toBeLessThanOrEqual(600);

  // With the page scrolled so that Four other cats is under the picture,
  // the focus reaching it by Shift+Tab from the editor's first control,
  // past the "Why?" of its line, brings it out from under the picture.
  // "Why?" is opened first: the notes inside it make the column long
  // enough to scroll that far.
  await page
    .getByText(text("builder.others.why", "es"), { exact: true })
    .click();
  await complementToggle(page, "es").focus();
  await fourOthers.evaluate((element) => {
    window.scrollBy(0, element.getBoundingClientRect().top - 120);
  });
  const picture = await catImage(page, "es").boundingBox();
  const under = await fourOthers.boundingBox();
  expect(under?.y ?? 0).toBeLessThan(
    (picture?.y ?? 0) + (picture?.height ?? 0),
  );
  await page.keyboard.press("Shift+Tab");
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Shift+Tab");
  await expect(fourOthers).toBeFocused();
  await expectFocusUncovered(page, true);
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, at 320 px only the cat's picture is kept in view, and nothing covers a control with the focus`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await openBuilder(page, language, [1]);
    await setCalico(page, language);
    const kept = await page.evaluate(() =>
      // What is kept in view and seen: words for a screen reader alone,
      // one pixel wide, are neither.
      [...document.querySelectorAll("main *")]
        .filter((element) => element.getBoundingClientRect().width > 1)
        .filter((element) =>
          ["sticky", "fixed"].includes(getComputedStyle(element).position),
        )
        .map((element) => element.querySelector('[role="img"]') !== null),
    );
    expect(kept).toEqual([true]);
    await otherCats(page, language).first().focus();
    for (let step = 0; step < 12; step += 1) {
      await expectFocusUncovered(page, false, `Tab ${String(step)}`);
      await page.keyboard.press("Tab");
    }
    await toggle(
      page,
      text("genotypeEditor.allele2", language, {
        locus: locusLabel("L", language),
      }),
    ).scrollIntoViewIfNeeded();
    // Shift+Tab from the editor's first toggle reaches the "Why?", Four
    // other cats and the last small cat.
    await complementToggle(page, language).focus();
    for (let step = 0; step < 3; step += 1) {
      await expectFocusUncovered(page, false, `Shift+Tab ${String(step)}`);
      await page.keyboard.press("Shift+Tab");
    }
  });
}

for (const [width, height] of [
  [375, 667],
  [768, 1024],
] as const) {
  test(`at ${String(width)} × ${String(height)}, one column, choosing W at KIT keeps the cat's picture in the window, over no control with the focus`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await openBuilder(page, "en", [1]);
    const kit = toggle(
      page,
      text("genotypeEditor.allele1", "en", {
        locus: locusLabel("KIT", "en"),
      }),
    );
    await cycleTo(kit, alleleValue("KIT", "W", "en"));
    await expect(kit).toBeFocused();
    const picture = catImage(page, "en");
    await expect(picture).toBeInViewport({ ratio: 1 });
    const box = await picture.boundingBox();
    // About 30% of the window's height, the picture's own.
    expect(box?.height ?? 0).toBeLessThanOrEqual(height * 0.31);
    await expectFocusUncovered(page, true);
    // The editor is scrolled under the picture, which stays in view, as
    // the Tab key goes on to the last row.
    for (let step = 0; step < 4; step += 1) {
      await page.keyboard.press("Tab");
      await expectFocusUncovered(page, true, `Tab ${String(step)}`);
    }
    await expect(picture).toBeInViewport({ ratio: 1 });
  });
}

for (const [width, height] of [
  [375, 667],
  [768, 1024],
] as const) {
  test(`at ${String(width)} × ${String(height)}, the Tab key reaching the first row of a block brings the block's heading out from under the cat's picture, and the editor takes the whole width`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await openBuilder(page, "en", [1]);
    const picture = catImage(page, "en");
    for (const [block, previous, first] of [
      ["Pattern", "I", "A"],
      ["White", "Sp", "KIT"],
      ["Hair", "KIT", "L"],
    ] as const) {
      const heading = page.getByRole("heading", {
        level: 3,
        name: block,
        exact: true,
      });
      // The block's heading scrolled under the picture, the focus on the
      // previous row's info button without a scroll, then Tab to the
      // block's first toggle, which the browser brings into view.
      await heading.evaluate((element) => {
        const stage = document.querySelector('main [role="img"]');
        const below = stage?.getBoundingClientRect().top ?? 0;
        window.scrollBy(0, element.getBoundingClientRect().top - below - 4);
      });
      await page
        .getByRole("button", {
          name: text("genes.info", "en", { locus: locusLabel(previous, "en") }),
          exact: true,
        })
        .evaluate((element) => {
          (element as HTMLElement).focus({ preventScroll: true });
        });
      await page.keyboard.press("Tab");
      await expect(alleleToggle(page, "en", first, 1)).toBeFocused();
      await expect
        .poll(
          async () => {
            const box = await picture.boundingBox();
            const top = (await heading.boundingBox())?.y ?? -1;
            return top - ((box?.y ?? 0) + (box?.height ?? 0));
          },
          { message: block },
        )
        .toBeGreaterThanOrEqual(0);
    }
    // The editor as wide as the page's column (screen.md, section 6).
    const editor = await page
      .getByRole("group", {
        name: text("genotypeEditor.name", "en"),
        exact: true,
      })
      .boundingBox();
    const main = await page.locator("main").evaluate((element) => {
      const style = getComputedStyle(element);
      return (
        element.clientWidth -
        parseFloat(style.paddingLeft) -
        parseFloat(style.paddingRight)
      );
    });
    expect(Math.abs((editor?.width ?? 0) - main)).toBeLessThanOrEqual(1);
  });
}

test("the O row's one toggle of an XY cat lines up with the first-allele toggles, wide and narrow", async ({
  page,
}) => {
  for (const width of [1280, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await openBuilder(page, "en");
    const oToggle = await toggle(
      page,
      text("genotypeEditor.xOnly", "en", { locus: locusLabel("O", "en") }),
    ).boundingBox();
    for (const locus of ["B", "A", "L"]) {
      const first = await toggle(
        page,
        text("genotypeEditor.allele1", "en", {
          locus: locusLabel(locus, "en"),
        }),
      ).boundingBox();
      expect(
        Math.abs((oToggle?.x ?? 0) - (first?.x ?? 1000)),
        `${String(width)} px, ${locus}`,
      ).toBeLessThanOrEqual(1);
    }
  }
});

test.describe("on a touch screen, at any width", () => {
  test.use({ hasTouch: true });

  test("at 1280 px, the toggles, the info buttons, Why? and Four other cats are 44 px", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "Playwright's WebKit does not report a coarse pointer for a touch screen",
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, "en");
    await setPair(page, "en", "KIT", "S", "S");
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
    ).toBe(true);
    for (const target of [
      alleleToggle(page, "en", "A", 1),
      page.getByRole("button", {
        name: text("genes.info", "en", { locus: locusLabel("A", "en") }),
        exact: true,
      }),
      page.getByText(text("builder.others.why", "en"), { exact: true }),
      newOthersButton(page, "en"),
    ]) {
      const box = await target.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
  });
});
