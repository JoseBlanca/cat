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
  measureWhite,
  openBuilder,
  recordAnnouncements,
  setComplement,
  setPair,
  setWhiteFilter,
  setX,
  status,
  text,
  toggle,
  toggleName,
} from "./builder.ts";
import { NAMED_CATS, setCat } from "./cats.ts";

test.use({ locale: "en-US" });

/** The seeds of an S/S cat of grade 4 and of grade 8 (computed from the core's streams). */
const GRADE_4_SEED = 2;
const GRADE_8_SEED = 4;

/** The checker's findings on the page as it is. */
async function axeViolations(
  makeAxeBuilder: () => { analyze: () => Promise<{ violations: unknown[] }> },
): Promise<unknown[]> {
  return (await makeAxeBuilder().analyze()).violations;
}

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the first open is the wild type, a male with gold eyes and nothing left to chance`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [2840193]);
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
    await expect(
      page.getByText(text("builder.eyes.fixed", language)),
    ).toBeVisible();
    // The button's line describes it, so it is read with it; the wild type
    // leaves nothing to chance, so the button is inactive and its reason
    // is read first.
    const about = text("builder.reroll.about", language);
    await expect(page.getByText(about)).toBeVisible();
    const reroll = page.getByRole("button", {
      name: text("builder.reroll", language),
    });
    await expect(reroll).toHaveAttribute("aria-disabled", "true");
    await expect(reroll).toHaveAccessibleDescription(
      `${text("builder.reroll.nothing", language)} ${about}`,
    );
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

    // The rest of the button's line is behind "Why?", closed at first,
    // and opened by the keyboard; the cat does not change.
    const why = text("builder.reroll.whyText", language, { W: "W" });
    await expect(page.getByText(why)).toBeHidden();
    const summary = page.getByText(text("builder.reroll.why", language), {
      exact: true,
    });
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText(why)).toBeVisible();
    await expect(status(page)).toHaveText("");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    await summary.click();
    await expect(page.getByText(why)).toBeHidden();
  });
}

test("the wild type, an a/a colourpoint and an a/a tortoiseshell are described as the spec words them", async ({
  page,
}) => {
  await openBuilder(page, "en");
  expect(await description(page, "en")).toBe(
    "Coat: a brown ground of banded hairs, with black stripes. Hair: short. Eyes: gold.",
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
    "Coat: patches of two kinds: orange, with darker orange stripes; and solid black, with no stripes. Hair: short. Eyes: gold.",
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

test("a calico's blobs and white filter on the page are the plan's literals of seed 1", async ({
  page,
}) => {
  await openBuilder(page, "en", [1]);
  const calico = NAMED_CATS.find((cat) => cat.name === "calico");
  if (calico === undefined) throw new Error("no calico among the named cats");
  await setCat(page, "en", calico);
  const read = await catImage(page, "en").evaluate((svg) => {
    const suffix = svg.id.slice("cat".length);
    const part = (id: string): Element | null =>
      document.getElementById(id + suffix);
    return {
      intercept: part("white-threshold-func")?.getAttribute("intercept"),
      seed: part("white-noise")?.getAttribute("seed"),
      blobs: [...(part("tortie-blobs")?.children ?? [])].map((blob) =>
        blob.getAttribute("d"),
      ),
    };
  });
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
  test(`in ${language}, the Tab key reaches the home link, the re-roll, its "Why?", then every toggle of the editor in its order, each row's info button after its toggles`, async ({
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
    for (let step = 0; step < 36; step += 1) {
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
      text("builder.reroll", language),
      text("builder.reroll.why", language),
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

test("a press of the re-roll announces that the cat changed, or that it looks the same when it drew the same cat again, and prints no seed", async ({
  page,
}) => {
  // Seed 1 opens the page; then an S/S cat of grade 4, of grade 8, and
  // of grade 8 again.
  await openBuilder(page, "en", [1, GRADE_4_SEED, GRADE_8_SEED, GRADE_8_SEED]);
  await setPair(page, "en", "KIT", "S", "S");
  const said = await recordAnnouncements(page);
  const same = text("builder.announce.same", "en");
  const changed = text("builder.announce.changed", "en");
  const reroll = page.getByRole("button", {
    name: text("builder.reroll", "en"),
  });
  await expect(reroll).not.toHaveAttribute("aria-disabled", "true");
  await expect(reroll).toHaveAccessibleDescription(
    text("builder.reroll.about", "en"),
  );
  await reroll.click();
  await expect.poll(said).toEqual([changed]);
  await reroll.click();
  await expect.poll(said).toEqual([changed, changed]);
  await reroll.click();
  await expect.poll(said).toEqual([changed, changed, same]);
  for (const seed of [GRADE_4_SEED, GRADE_8_SEED]) {
    await expect(page.getByText(String(seed), { exact: true })).toHaveCount(0);
  }
});

for (const language of ["en", "es"] as const) {
  test(`in ${language}, the re-roll of a cat that leaves nothing to chance is inactive by its colour, focusable, says why to a screen reader, and does nothing`, async ({
    page,
    makeAxeBuilder,
  }) => {
    await openBuilder(page, language, [1, 2, 3]);
    const reroll = page.getByRole("button", {
      name: text("builder.reroll", language),
    });
    const colours = (): Promise<string[]> =>
      reroll.evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.backgroundColor, style.color];
      });
    await expect(reroll).toHaveAttribute("aria-disabled", "true");
    const inactive = await colours();
    const reason = text("builder.reroll.nothing", language);
    const about = text("builder.reroll.about", language);
    await expect(reroll).toHaveAccessibleDescription(`${reason} ${about}`);
    const said = await recordAnnouncements(page);
    const before = await description(page, language);
    await reroll.focus();
    await expect(reroll).toBeFocused();
    await page.keyboard.press("Enter");
    await page.keyboard.press(" ");
    // Playwright waits for an aria-disabled button to be enabled; a real
    // pointer does not.
    await reroll.click({ force: true });
    expect(await said()).toEqual([]);
    expect(await description(page, language)).toBe(before);
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);

    // With white spotting, chance draws the grade: the button is active,
    // in other colours, and its reason is gone.
    await setPair(page, language, "KIT", "S", "wwt");
    await expect(reroll).not.toHaveAttribute("aria-disabled", "true");
    expect(await colours()).not.toEqual(inactive);
    await expect(reroll).toHaveAccessibleDescription(about);
  });
}

test("in Spanish, the eyes and the points put 'de color' before a colour and not before a noun", async ({
  page,
}) => {
  await openBuilder(page, "es");
  expect(await description(page, "es")).toBe(
    "Pelaje: fondo marrón de pelos con bandas, con rayas de color negro. Pelo: corto. Ojos: de color dorado.",
  );
  await setPair(page, "es", "C", "cs", "cs");
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): fondo marrón de pelos con bandas, con rayas de color marrón oscuro. Pelo: corto. Ojos: de color azul.",
  );
  await setPair(page, "es", "A", "a", "a");
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): de color marrón oscuro liso, sin rayas. Pelo: corto. Ojos: de color azul.",
  );
  await setComplement(page, "es", "XX");
  await setX(page, "es", ["O", "o"]);
  expect(await description(page, "es")).toBe(
    "Pelaje: cuerpo mucho más pálido que las puntas. Puntas (orejas, cara, patas y cola): manchas de dos clases: naranja, con rayas de un naranja más oscuro; y marrón oscuro liso, sin rayas. Pelo: corto. Ojos: de color azul.",
  );
});

test("forced eyes have their sentence in place of the note of the fixed gold", async ({
  page,
}) => {
  await openBuilder(page, "en");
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
    ).toBeVisible();
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
    await setPair(page, language, "KIT", "S", "wwt");
    await setComplement(page, language, "XX");
    await setX(page, language, ["O", "o"]);
    await expect(
      page.getByText(text("builder.note.patchSize", language)),
    ).toBeVisible();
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

  test(`in ${language}, at 320 px nothing scrolls sideways, and the toggles and info buttons are 44 px, a finger's size`, async ({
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
    const button = await page
      .getByRole("button", { name: text("builder.reroll", language) })
      .boundingBox();
    expect(button?.height ?? 0).toBeGreaterThanOrEqual(24);
    const why = await page
      .getByText(text("builder.reroll.why", language), { exact: true })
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

  test(`in ${language}, the hint above the editor describes its group, and says how to change an allele by the pointer and the width`, async ({
    page,
  }) => {
    const words = text("genes.editorHint.button", language);
    const editor = page.getByRole("group", {
      name: text("genotypeEditor.name", language),
      exact: true,
    });
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, language);
    await expect(editor).toHaveAccessibleDescription(
      `${text("genes.editorHint.click", language)} ${text("genes.editorHint.wide", language, { info: words })}`,
    );
    await page.setViewportSize({ width: 375, height: 900 });
    await expect(editor).toHaveAccessibleDescription(
      `${text("genes.editorHint.tap", language)} ${text("genes.editorHint.narrow", language, { info: words })}`,
    );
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

test("a re-roll on the same page redraws the white as a page opened at the new seed draws it", async ({
  page,
  context,
}) => {
  await openVan(page, "en", [GRADE_4_SEED, GRADE_8_SEED]);
  await expect(
    page.getByText(
      text("builder.note.grade", "en", { grade: "4", Sw: "S/w+", SS: "S/S" }),
    ),
  ).toBeVisible();
  await page
    .getByRole("button", { name: text("builder.reroll", "en") })
    .click();
  await expect(
    page.getByText(
      text("builder.note.grade", "en", { grade: "8", Sw: "S/w+", SS: "S/S" }),
    ),
  ).toBeVisible();
  const rerolled = (await measureWhite(page, "en")).white;

  const direct = await context.newPage();
  await openVan(direct, "en", [GRADE_8_SEED]);
  const opened = (await measureWhite(direct, "en")).white;

  expect(Math.abs(rerolled - opened)).toBeLessThanOrEqual(1);
  // Grade 4's share is 37% and grade 8's 67%: a stale mask would show it.
  expect(rerolled).toBeGreaterThan(55);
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
// tail's area, so the share drawn is lower: it must still rise with the
// grade, and stay within 6 points below the short-haired share, the
// smallest gap between two grades (plan-cat.md, section 3, decided on
// 1 December 2026).
test("on the long-haired coat, the white rises with the grade and stays within 6 points below the short-haired share", async ({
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
    // At grade 1 the white is the paws and a chest spot, the same on both
    // coats, and the long one measured 0.1 points above the short in
    // Chromium on 1 December 2026: half a point is the noise of the edge.
    expect(
      below,
      `${grade}: ${below.toFixed(1)} points below`,
    ).toBeGreaterThanOrEqual(-0.5);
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
    const inWindow = (x: number, y: number): boolean =>
      x >= 0 && y >= 0 && x <= window.innerWidth && y <= window.innerHeight;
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

/** A calico with S: S/w+, XX, O/o, whose notes make the cat's column long. */
async function setCalico(page: Page, language: Language): Promise<void> {
  await setPair(page, language, "KIT", "S", "wwt");
  await setComplement(page, language, "XX");
  await setX(page, language, ["O", "o"]);
  await expect(
    page.getByText(text("builder.note.patchSize", language)),
  ).toBeVisible();
}

test("in es, at 900 × 600, the cat's picture stays in view beside the editor and covers no control that takes the focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 900, height: 600 });
  await openBuilder(page, "es", [1]);
  await setCalico(page, "es");
  const reroll = page.getByRole("button", {
    name: text("builder.reroll", "es"),
  });

  // From the top, Tab from the re-roll reaches the sex chromosomes, in
  // full view.
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await reroll.focus();
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Tab");
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Tab");
  await expect(complementToggle(page, "es")).toBeFocused();
  await expectFocusUncovered(page, true);

  // Scrolled to the L locus, the cat's picture is still in the window.
  const lLocus = toggle(
    page,
    text("genotypeEditor.allele2", "es", { locus: locusLabel("L", "es") }),
  );
  await lLocus.scrollIntoViewIfNeeded();
  await expect(lLocus).toBeInViewport();
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(150);
  const box = await catImage(page, "es").boundingBox();
  expect(box?.y ?? -1).toBeGreaterThanOrEqual(0);
  expect((box?.y ?? 0) + (box?.height ?? 1000)).toBeLessThanOrEqual(600);

  // With the page scrolled so that the re-roll is under the picture, the
  // focus reaching it by Shift+Tab from the editor's first control, past
  // the "Why?" of its line, brings it out from under the picture.
  await complementToggle(page, "es").focus();
  await reroll.evaluate((element) => {
    window.scrollBy(0, element.getBoundingClientRect().top - 120);
  });
  const picture = await catImage(page, "es").boundingBox();
  const under = await reroll.boundingBox();
  expect(under?.y ?? 0).toBeLessThan(
    (picture?.y ?? 0) + (picture?.height ?? 0),
  );
  await page.keyboard.press("Shift+Tab");
  await expectFocusUncovered(page, true);
  await page.keyboard.press("Shift+Tab");
  await expect(reroll).toBeFocused();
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
    await page
      .getByRole("button", { name: text("builder.reroll", language) })
      .focus();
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
    // Shift+Tab from the editor's first toggle reaches the "Why?" and the
    // re-roll; the home link before them is not in WebKit's order (see the
    // Tab flow above).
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

  test("at 1280 px, the toggles, the info buttons and Why? are 44 px, and the hint says tap", async ({
    page,
    browserName,
  }) => {
    test.skip(
      browserName === "webkit",
      "Playwright's WebKit does not report a coarse pointer for a touch screen",
    );
    await page.setViewportSize({ width: 1280, height: 900 });
    await openBuilder(page, "en");
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
    ).toBe(true);
    for (const target of [
      alleleToggle(page, "en", "A", 1),
      page.getByRole("button", {
        name: text("genes.info", "en", { locus: locusLabel("A", "en") }),
        exact: true,
      }),
      page.getByText(text("builder.reroll.why", "en"), { exact: true }),
    ]) {
      const box = await target.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    await expect(
      page.getByText(text("genes.editorHint.tap", "en"), { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(text("genes.editorHint.click", "en"), { exact: true }),
    ).toBeHidden();
  });
});
