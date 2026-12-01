/**
 * The flows of the coat builder (`docs/specs/apps/builder/screen.md`,
 * `docs/specs/ui/genotype-editor.md`, `docs/specs/render/plan-cat.md`,
 * section 7), on the built site, with the browser's random source fixed
 * so that the seeds are known. The names of the controls come from the
 * texts, as a user sees them.
 */
import type { Page } from "@playwright/test";
import palette from "../src/data/palette.json" with { type: "json" };
import phenotypeData from "../src/data/phenotype.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  alleleName,
  catImage,
  choose,
  description,
  group,
  measureWhite,
  openBuilder,
  setComplement,
  setPair,
  setWhiteFilter,
  setX,
  status,
  text,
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
    await expect(
      page.getByText(text("builder.seed", language, { seed: "2840193" })),
    ).toBeVisible();
    await expect(
      page.getByText(text("builder.nothingDrawn", language)),
    ).toBeVisible();
    await expect(
      group(page, text("builder.eyes.label", language)).getByRole("radio", {
        name: text("eyes.gold", language),
        exact: true,
      }),
    ).toBeChecked();
    await expect(
      group(page, text("genotypeEditor.complement", language)).getByRole(
        "radio",
        {
          name: text("complement.XY", language),
          exact: true,
        },
      ),
    ).toBeChecked();
    await expect(
      page.getByRole("link", { name: text("builder.home", language) }),
    ).toBeVisible();
    await expect(status(page)).toHaveText("");
    expect(await axeViolations(makeAxeBuilder)).toEqual([]);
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
  await expect(
    group(page, text("genotypeEditor.allele1", "en", { locus: "B" })).getByRole(
      "radio",
      {
        name: alleleName("B", "b", "en"),
      },
    ),
  ).toBeChecked();
  await expect(
    group(page, text("genotypeEditor.allele2", "en", { locus: "B" })).getByRole(
      "radio",
      {
        name: alleleName("B", "B", "en"),
      },
    ),
  ).toBeChecked();
});

test("O follows the complement: O/o XX to XY to XX is O/o again, with one control while XY", async ({
  page,
}) => {
  await openBuilder(page, "en");
  await setComplement(page, "en", "XX");
  await setX(page, "en", ["O", "o"]);
  await expect(group(page, text("genotypeEditor.x2", "en"))).toBeVisible();
  await setComplement(page, "en", "XY");
  await expect(group(page, text("genotypeEditor.x1", "en"))).toHaveCount(0);
  await expect(group(page, text("genotypeEditor.xOnly", "en"))).toBeVisible();
  await expect(page.getByText(text("genotypeEditor.y", "en"))).toBeVisible();
  await setComplement(page, "en", "XX");
  await expect(
    group(page, text("genotypeEditor.x1", "en")).getByRole("radio", {
      name: alleleName("O", "O", "en"),
    }),
  ).toBeChecked();
  await expect(
    group(page, text("genotypeEditor.x2", "en")).getByRole("radio", {
      name: alleleName("O", "o", "en"),
    }),
  ).toBeChecked();
});

test("the line of S over wg shows for that pair only, in either order", async ({
  page,
}) => {
  await openBuilder(page, "en");
  const line = page.getByText(
    text("genotypeEditor.pairAssumed", "en", {
      dominant: "S",
      recessive: "wg",
    }),
  );
  await expect(line).toHaveCount(0);
  await setPair(page, "en", "KIT", "S", "wg");
  await expect(line).toBeVisible();
  await setPair(page, "en", "KIT", "wg", "S");
  await expect(line).toBeVisible();
  await setPair(page, "en", "KIT", "S", "S");
  await expect(line).toHaveCount(0);
  await expect(
    page.getByText(text("genotypeEditor.dominanceAssumed", "en")),
  ).toBeVisible();
});

test("the Tab key reaches the home link, the re-roll, the eye colour, then the editor in its order", async ({
  page,
  browserName,
}) => {
  // WebKit on macOS leaves links out of the Tab order unless the system
  // setting says otherwise; Playwright's WebKit follows that setting.
  test.skip(
    browserName === "webkit",
    "links are not tabbable in WebKit by default",
  );
  await openBuilder(page, "en");
  await page.locator("body").focus();
  const order: string[] = [];
  for (let step = 0; step < 6; step += 1) {
    await page.keyboard.press("Tab");
    order.push(
      await page.evaluate(() => {
        const active = document.activeElement;
        if (active === null) return "";
        const radiogroup = active.closest("[role=radiogroup]");
        const labelledBy = radiogroup?.getAttribute("aria-labelledby");
        if (labelledBy !== null && labelledBy !== undefined) {
          return (
            document.getElementById(labelledBy.split(" ")[0] ?? "")
              ?.textContent ?? ""
          );
        }
        return active.textContent;
      }),
    );
  }
  expect(order).toEqual([
    text("builder.home", "en"),
    text("builder.reroll", "en"),
    text("builder.eyes.label", "en"),
    text("genotypeEditor.complement", "en"),
    text("genotypeEditor.xOnly", "en"),
    text("genotypeEditor.allele1", "en", { locus: "A" }),
  ]);
});

test("each action is announced once: changed, the same, and the seed after a re-roll", async ({
  page,
}) => {
  await openBuilder(page, "en", [1, 5]);
  await setPair(page, "en", "A", "a", "A");
  await expect(status(page)).toHaveText(text("builder.announce.same", "en"));
  await choose(
    group(page, text("genotypeEditor.allele2", "en", { locus: "A" })),
    alleleName("A", "a", "en"),
  );
  await expect(status(page)).toHaveText(text("builder.announce.changed", "en"));
  await choose(
    group(page, text("genotypeEditor.allele1", "en", { locus: "T" })),
    alleleName("T", "tb", "en"),
  );
  await expect(status(page)).toHaveText(text("builder.announce.same", "en"));
  await page
    .getByRole("button", { name: text("builder.reroll", "en") })
    .click();
  await expect(status(page)).toHaveText(
    `${text("builder.announce.seed", "en", { seed: "5" })} ${text("builder.announce.same", "en")}`,
  );
  await expect(
    page.getByText(text("builder.seed", "en", { seed: "5" })),
  ).toBeVisible();
});

test("forced eyes replace the choice with a sentence, and the choice is kept for later", async ({
  page,
}) => {
  await openBuilder(page, "en");
  const eyes = group(page, text("builder.eyes.label", "en"));
  await choose(eyes, text("eyes.green", "en"));
  await setPair(page, "en", "C", "cs", "cs");
  await expect(eyes).toHaveCount(0);
  await expect(
    page.getByText(
      text("builder.eyes.forced", "en", { colour: "blue", genotype: "cs/cs" }),
    ),
  ).toBeVisible();
  await setPair(page, "en", "C", "C", "C");
  await expect(
    eyes.getByRole("radio", { name: text("eyes.green", "en") }),
  ).toBeChecked();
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
  });

  test(`in ${language}, at 320 px nothing scrolls sideways, and the targets are 24 px at least`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await openBuilder(page, language);
    const option = await page
      .locator("label")
      .filter({ hasText: text("eyes.gold", language) })
      .first()
      .boundingBox();
    expect(option?.height ?? 0).toBeGreaterThanOrEqual(24);
    expect(option?.width ?? 0).toBeGreaterThanOrEqual(24);
    await setPair(page, language, "KIT", "S", "wg");
    await setPair(page, language, "C", "cb", "cs");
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
  const rerolled = await measureWhite(page, "en");

  const direct = await context.newPage();
  await openVan(direct, "en", [GRADE_8_SEED]);
  const opened = await measureWhite(direct, "en");

  expect(Math.abs(rerolled - opened)).toBeLessThanOrEqual(1);
  // Grade 4's share is 37% and grade 8's 67%: a stale mask would show it.
  expect(rerolled).toBeGreaterThan(55);
});

test("each grade of white draws its share within 2 points", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openVan(page, "en", [1]);
  const shares: number[] = [];
  for (const [index, t] of palette.whiteThreshold.tPercent.entries()) {
    await setWhiteFilter(page, "en", (0.25 * t).toFixed(2), 1);
    const share = await measureWhite(page, "en");
    shares.push(Math.round(share * 10) / 10);
    expect(
      Math.abs(share - (phenotypeData.whiteGrade.share[index] ?? 0)),
      `grade ${String(index + 1)}: drawn ${share.toFixed(1)}%`,
    ).toBeLessThanOrEqual(2);
  }
  test
    .info()
    .annotations.push({ type: "shares", description: shares.join(", ") });
});
