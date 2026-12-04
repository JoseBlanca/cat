/**
 * The screens, as pictures (testing.md, "Seeing the screens"): not a test
 * of anything, but a script that takes the builder through the states of
 * its screen spec (section 3) and writes a PNG of each into screens/, in
 * Spanish and English, light and dark, for the session and the owner to
 * look at; and the other pages of the site, the gene pages among them.
 * Run by `npm run screens`.
 */
import type { Locator, Page } from "@playwright/test";
import breeds from "../src/data/i18n/breeds.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import { expect, test } from "./axe.ts";
import {
  GLOSSARY,
  locusLabel,
  otherCats,
  toggle,
  openBuilder,
  plain,
  setPair,
  text,
} from "./builder.ts";
import { NAMED_CATS, type NamedCat, setCat, STATE_CATS } from "./cats.ts";
import {
  choose as crossChoose,
  openCross,
  said as crossSaid,
  setBoth,
  setParentX,
  setSize,
  testCross,
} from "./cross.ts";
import { drawAll } from "./genePages.ts";
import {
  answeredQuestion,
  answerPath,
  CALICO,
  openInfer,
  questionHeading,
  said as finderSaid,
  type Step as FinderStep,
  TO_PATTERN,
  WHITE_MALE,
} from "./infer.ts";
import { PAGES_SITE } from "./sites.ts";

/** The cats of the states, by name. */
const CATS = new Map(
  [...NAMED_CATS, ...STATE_CATS].map((cat) => [cat.name, cat]),
);

function cat(name: string): NamedCat {
  const found = CATS.get(name);
  if (found === undefined) throw new Error(`no cat ${name}`);
  return found;
}

/** A state of the screen: its name, and what brings the page to it. */
interface State {
  readonly name: string;
  /** The width of the window, 1280 unless narrow. */
  readonly width?: number;
  /** The whole page rather than the window. */
  readonly fullPage?: boolean;
  /** The page as the state left it: not scrolled back, the pointer where it is. */
  readonly asLeft?: boolean;
  /** The seeds of the main cat and the four small ones, 1 to 5 unless given. */
  readonly seeds?: readonly number[];
  readonly reach: (page: Page, language: Language) => Promise<void>;
}

const viaCat =
  (name: string) =>
  (page: Page, language: Language): Promise<void> =>
    setCat(page, language, cat(name));

const STATES: readonly State[] = [
  { name: "first-open", reach: () => Promise.resolve(), fullPage: true },
  { name: "masked-W", reach: viaCat("white-W") },
  { name: "masked-W-cscs", reach: viaCat("white-W-cscs") },
  { name: "masked-W-cbcs", reach: viaCat("white-W-cbcs") },
  { name: "masked-W-cbcb", reach: viaCat("white-W-cbcb") },
  { name: "masked-albino", reach: viaCat("albino") },
  { name: "masked-white-xxy", reach: viaCat("white-xxy") },
  { name: "masked-aa", reach: viaCat("black-aa") },
  { name: "masked-ticked", reach: viaCat("ticked") },
  { name: "tortoiseshell", reach: viaCat("tortoiseshell") },
  { name: "tortoiseshell-xxy", reach: viaCat("xxy-tortie") },
  { name: "calico", reach: viaCat("calico") },
  { name: "calico-long-tabby", reach: viaCat("calico-long-tabby") },
  { name: "spotted-with-white-van", reach: viaCat("van") },
  {
    name: "spotted-with-white-low",
    reach: (page, language) => setPair(page, language, "KIT", "S", "wwt"),
  },
  { name: "gloves", reach: viaCat("gloves") },
  { name: "pointed-seal", reach: viaCat("seal-point") },
  { name: "pointed-blue-mink", reach: viaCat("blue-mink") },
  { name: "pointed-sepia", reach: viaCat("sepia") },
  { name: "silver-tabby", reach: viaCat("silver-tabby") },
  { name: "smoke-black", reach: viaCat("black-smoke") },
  { name: "smoke-tortie", reach: viaCat("smoke-tortie") },
  { name: "long-hair", reach: viaCat("long-blotched") },
  { name: "long-hair-van", reach: viaCat("long-van") },
  { name: "spotted", reach: viaCat("spotted") },
  { name: "ticked-residual", reach: viaCat("ticked-residual") },
  { name: "red", reach: viaCat("red") },
  { name: "lilac", reach: viaCat("lilac") },
  {
    name: "narrow-320",
    width: 320,
    fullPage: true,
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "S", "wg");
      await setPair(page, language, "C", "cb", "cs");
    },
  },
  {
    name: "uncertain",
    reach: (page, language) => setPair(page, language, "KIT", "S", "wg"),
  },
  // The row of four other cats (screen.md, section 9): under S/S, with
  // seeds 1 to 5, the main cat of grade 7 and the small ones of 3, 6, 8
  // and 9; the line's "Why?" open; under W/w+, the eyes; after a press
  // of the second small cat; a small cat with the keyboard's focus; and
  // at the three widths of the spec.
  {
    name: "others-SS",
    reach: (page, language) => setPair(page, language, "KIT", "S", "S"),
  },
  {
    name: "others-why-open",
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "S", "S");
      await page.getByText(text("builder.others.why", language)).click();
    },
  },
  // The tails of the white widened on 3 December 2026 (phenotype.md,
  // section 8): an S/S row whose cats have grades 1, 2, 2, 1 and 1, and an
  // S/w+ row of grades 10, 9, 8, 10 and 10; grades 3, 4, 3, 3 and 3, and 7
  // in every cat, with the weights before.
  {
    name: "others-SS-low-tail",
    seeds: [86, 10, 50, 90, 147],
    reach: (page, language) => setPair(page, language, "KIT", "S", "S"),
  },
  {
    name: "others-Swt-van-tail",
    seeds: [255, 159, 78, 294, 345],
    reach: (page, language) => setPair(page, language, "KIT", "S", "wwt"),
  },
  {
    name: "others-W-eyes",
    reach: (page, language) => setPair(page, language, "KIT", "W", "wwt"),
  },
  {
    name: "others-after-swap",
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "S", "S");
      await otherCats(page, language).nth(1).click();
    },
  },
  {
    name: "others-focus",
    asLeft: true,
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "S", "S");
      await page.mouse.move(0, 0);
      await page.evaluate(() => {
        window.scrollTo(0, 0);
      });
      await otherCats(page, language).first().focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
    },
  },
  {
    name: "others-calico-832",
    width: 832,
    reach: viaCat("calico"),
  },
  {
    name: "others-calico-320",
    width: 320,
    fullPage: true,
    reach: viaCat("calico"),
  },
  // The toggles (genotype-editor.md, amendment D): C, a locus of four
  // alleles, mid-cycle at cs/C, its first toggle with the focus of the
  // keyboard, wide and on one column.
  {
    name: "toggle-focus",
    asLeft: true,
    reach: (page, language) => focusMidCycle(page, language),
  },
  {
    name: "narrow-320-toggle-focus",
    width: 320,
    asLeft: true,
    reach: (page, language) => focusMidCycle(page, language),
  },
  // The gene panel (genotype-editor.md, section 7): on a locus after a
  // change, the marks of the alleles shown and hidden, its focus after an
  // info button, a term's popover, and the summaries under the rows.
  {
    name: "on-locus-A-Aa",
    reach: (page, language) => setPair(page, language, "A", "A", "a"),
  },
  {
    name: "on-locus-B-under-W",
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "W", "wwt");
      await setPair(page, language, "B", "B", "b");
    },
  },
  {
    name: "on-locus-KIT-Swg",
    reach: (page, language) => setPair(page, language, "KIT", "S", "wg"),
  },
  {
    name: "on-locus-C",
    reach: (page, language) => setPair(page, language, "C", "cs", "c"),
  },
  {
    name: "on-locus-Sp",
    reach: (page, language) => setPair(page, language, "Sp", "Sp", "sp"),
  },
  {
    // The summary's heading, a link to the gene page, with the focus.
    name: "on-locus-C-heading-link-focus",
    asLeft: true,
    reach: async (page, language) => {
      await setPair(page, language, "C", "cs", "c");
      await page.mouse.move(0, 0);
      await infoButton(page, language, "C").focus();
      await page.keyboard.press("Enter");
      await page.keyboard.press("Tab");
    },
  },
  {
    name: "on-locus-KIT-by-info",
    asLeft: true,
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "W", "S");
      await page.mouse.move(0, 0);
      await infoButton(page, language, "KIT").focus();
      await page.keyboard.press("Enter");
    },
  },
  {
    name: "popover-open",
    asLeft: true,
    reach: async (page, language) => {
      await page.mouse.move(0, 0);
      await infoButton(page, language, "B").focus();
      await page.keyboard.press("Enter");
      // The first term of B's panel, enzyme, opened from the keyboard: the
      // Tab after the info button reached another control, so no dialog
      // opened (known since work package 1 of the finder's plan).
      const term = page
        .getByRole("region", { name: text("genes.panel.heading", language) })
        .getByRole("button", {
          name: GLOSSARY["enzyme"]?.word[language] ?? "",
          exact: true,
        })
        .first();
      await term.focus();
      await page.keyboard.press("Enter");
      await page.getByRole("dialog").waitFor();
    },
  },
  {
    name: "popover-link-focus",
    asLeft: true,
    reach: async (page, language) => {
      await page.mouse.move(0, 0);
      await infoButton(page, language, "C").click();
      await page
        .getByRole("button", {
          name: GLOSSARY["tyrosinase"]?.word[language] ?? "",
          exact: true,
        })
        .first()
        .click();
      await page.getByRole("dialog").getByRole("link").focus();
    },
  },
  {
    name: "narrow-320-summary-open",
    width: 320,
    asLeft: true,
    reach: async (page, language) => {
      await setPair(page, language, "KIT", "S", "wg");
      const button = infoButton(page, language, "KIT");
      await button.click();
      await page.mouse.move(0, 0);
      await button.evaluate((element) => {
        element.blur();
        element.scrollIntoView({ block: "start" });
      });
    },
  },
  {
    name: "narrow-320-popover-open",
    width: 320,
    asLeft: true,
    reach: async (page, language) => {
      const button = infoButton(page, language, "C");
      await button.click();
      await page.mouse.move(0, 0);
      await button.evaluate((element) => {
        element.scrollIntoView({ block: "start" });
      });
      await page
        .getByRole("group", { name: locusLabel("C", language), exact: true })
        .getByRole("button", {
          name: GLOSSARY["points"]?.word[language] ?? "",
          exact: true,
        })
        .first()
        .click();
      await page.getByRole("dialog").waitFor();
    },
  },
  {
    name: "error",
    reach: async (page) => {
      await page.evaluate(() => {
        setTimeout(() => {
          throw new Error("cat_coat defect: thrown by the screens script.");
        });
      });
      await page.getByRole("alert").getByRole("link").waitFor();
    },
  },
  // The breed menu (docs/specs/ui/breed-menu.md, section 7): the whole
  // page at 1200 px and at 320 px, for a pointed, a white and an S entry,
  // and after "No breed". Breed and Colour are chosen by their values,
  // the ids of presets.json.
  ...breedStates(1200),
  ...breedStates(320),
];

/** The states of the breed menu at a width. */
function breedStates(width: number): State[] {
  const choose =
    (breed: string, entry?: string) =>
    async (page: Page, language: Language): Promise<void> => {
      await breedMenu(page, language, "breeds.breedLabel").selectOption(breed);
      if (entry !== undefined) {
        await breedMenu(page, language, "breeds.colourLabel").selectOption(
          entry,
        );
      }
    };
  const states: [string, State["reach"]][] = [
    ["first-open", () => Promise.resolve()],
    ["siamese-seal", choose("siamese")],
    ["siamese-chocolate", choose("siamese", "siamese.chocolatePoint")],
    ["ragdoll-bicolour", choose("ragdoll", "ragdoll.sealBicolour")],
    ["turkish-van", choose("turkishVan")],
    ["norwegian-forest", choose("norwegianForestCat")],
    [
      "no-breed",
      async (page, language) => {
        await setPair(page, language, "B", "b", "b");
        await choose("siamese")(page, language);
        await choose("")(page, language);
      },
    ],
  ];
  return states.map(([name, reach]) => ({
    name: `breed-${String(width)}-${name}`,
    width,
    fullPage: true,
    reach,
  }));
}

/** Breed or Colour, by its label. */
function breedMenu(
  page: Page,
  language: Language,
  label: "breeds.breedLabel" | "breeds.colourLabel",
): Locator {
  return page.getByRole("combobox", {
    name: plain(breeds[label], language),
    exact: true,
  });
}

/**
 * C at cb/C, then its first toggle moved on to cs by the right arrow, so
 * that it has the focus of the keyboard and shows its ring; the mouse
 * out of the way.
 */
async function focusMidCycle(page: Page, language: Language): Promise<void> {
  await setPair(page, language, "C", "cb", "C");
  const first = toggle(
    page,
    text("genotypeEditor.allele1", language, {
      locus: locusLabel("C", language),
    }),
  );
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await page.mouse.move(0, 0);
}

test.use({ locale: "en-US" });

for (const state of STATES) {
  for (const language of ["es", "en"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`builder-${state.name}-${language}-${theme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize({ width: state.width ?? 1280, height: 900 });
        // Seed 1 for the main cat: an S/w+ cat of grade 3, an S/S cat of
        // grade 7; seeds 2 to 5 for the row.
        await openBuilder(page, language, state.seeds ?? [1, 2, 3, 4, 5]);
        await state.reach(page, language);
        // The picture starts at the top of the page, with no hover left
        // by the last control the script chose.
        if (state.asLeft !== true) {
          await page.mouse.move(0, 0);
          await page.evaluate(() => {
            // No focus ring left on the last toggle the script pressed.
            if (document.activeElement instanceof HTMLElement) {
              document.activeElement.blur();
            }
            window.scrollTo(0, 0);
          });
        }
        await page.screenshot({
          path: `screens/builder-${state.name}-${language}-${theme}.png`,
          fullPage: state.fullPage ?? false,
        });
      });
    }
  }
}

/**
 * The home page in the states of its spec (`docs/specs/apps/home/cards.md`,
 * section 2), at 1280, 600 and 320 px: as it opens, with the first card's link
 * given the focus by the keyboard, and with the pictures failing to load.
 */
const HOME_STATES: readonly {
  readonly name: string;
  readonly reach: (page: Page) => Promise<void>;
}[] = [
  { name: "first-open", reach: () => Promise.resolve() },
  {
    name: "focus",
    reach: async (page) => {
      await page.getByRole("link").first().focus();
    },
  },
  {
    name: "pictures-failed",
    reach: async (page) => {
      await page.route("**/*.webp", (route) => route.abort());
      await page.reload();
      await page.getByRole("heading", { level: 1 }).waitFor();
    },
  },
];

for (const state of HOME_STATES) {
  for (const width of [1280, 600, 320]) {
    for (const language of ["es", "en"] as const) {
      for (const theme of ["light", "dark"] as const) {
        const name = `home-${state.name}-${String(width)}-${language}-${theme}`;
        test(name, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`./?lang=${language}`);
          await page.getByRole("heading", { level: 1 }).waitFor();
          await state.reach(page);
          // Every picture of a cat that is to come has come.
          await page.waitForLoadState("load");
          await page.screenshot({
            path: `screens/${name}.png`,
            fullPage: true,
          });
        });
      }
    }
  }
}

/**
 * The site's 404, opened on the server that answers as GitHub Pages does.
 */
const PAGES: readonly { readonly name: string; readonly address: string }[] = [
  { name: "not-found", address: new URL("gene/X/", PAGES_SITE).href },
];

for (const { name, address } of PAGES) {
  for (const language of ["es", "en"] as const) {
    for (const theme of ["light", "dark"] as const) {
      test(`${name}-${language}-${theme}`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme });
        await page.setViewportSize({ width: 1280, height: 900 });
        await page.goto(
          `${address}${address.includes("?") ? "&" : "?"}lang=${language}`,
        );
        await page.getByRole("heading", { level: 1 }).waitFor();
        await page.screenshot({
          path: `screens/${name}-${language}-${theme}.png`,
        });
      });
    }
  }
}

/**
 * The gene pages (`docs/specs/apps/genes/page.md`, sections 8 and 12):
 * the index, the page of explanations and the pages of C, I, KIT and O,
 * whole, with every cat drawn, wide and at 320 px; and the top of the O
 * page, its list of the sections in view.
 */
const GENE_PAGES: readonly {
  readonly name: string;
  readonly address: string;
}[] = [
  { name: "guide", address: "guide/" },
  { name: "gene-C", address: "gene/C/" },
  { name: "gene-I", address: "gene/I/" },
  { name: "gene-KIT", address: "gene/KIT/" },
  { name: "gene-O", address: "gene/O/" },
];

for (const { name, address } of GENE_PAGES) {
  for (const width of [1280, 320]) {
    for (const language of ["es", "en"] as const) {
      for (const theme of ["light", "dark"] as const) {
        test(`${name}-${String(width)}-${language}-${theme}`, async ({
          page,
        }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`${address}?lang=${language}`);
          await page.getByRole("heading", { level: 1 }).waitFor();
          await drawAll(page);
          await page.evaluate(() => {
            window.scrollTo(0, 0);
          });
          await page.screenshot({
            path: `screens/${name}-${String(width)}-${language}-${theme}.png`,
            fullPage: true,
          });
        });
      }
    }
  }
}

/**
 * The index of the gene pages with its diagram
 * (`docs/specs/apps/genes/diagram.md`, section 8): the first open, a/a,
 * a red male, a tortoiseshell, a tortoiseshell a/a, a cat white by W and c/c, a
 * red point, and a
 * pointed cat; whole, the cat drawn, wide and at 320 px.
 */
const INDEX_CATS: readonly NamedCat[] = [
  { name: "wild-type", complement: "XY", x: ["o"], pairs: {} },
  { name: "aa", complement: "XY", x: ["o"], pairs: { A: ["a", "a"] } },
  { name: "red-male", complement: "XY", x: ["O"], pairs: {} },
  { name: "tortie", complement: "XX", x: ["O", "o"], pairs: {} },
  {
    name: "tortie-aa",
    complement: "XX",
    x: ["O", "o"],
    pairs: { A: ["a", "a"] },
  },
  {
    name: "white-W-cc",
    complement: "XY",
    x: ["o"],
    pairs: { KIT: ["W", "wwt"], C: ["c", "c"] },
  },
  { name: "pointed", complement: "XY", x: ["o"], pairs: { C: ["cs", "cs"] } },
  { name: "red-point", complement: "XY", x: ["O"], pairs: { C: ["cs", "cs"] } },
];

for (const indexCat of INDEX_CATS) {
  for (const width of [1280, 320]) {
    for (const language of ["es", "en"] as const) {
      for (const theme of ["light", "dark"] as const) {
        test(`genes-index-${indexCat.name}-${String(width)}-${language}-${theme}`, async ({
          page,
        }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`genes/?lang=${language}`);
          await page.getByRole("heading", { level: 1 }).waitFor();
          await setCat(page, language, indexCat);
          await page.evaluate(() => {
            document.querySelector("main [role='img']")?.scrollIntoView();
          });
          await page.locator("main svg[role='img']").waitFor();
          await page.evaluate(() => {
            window.scrollTo(0, 0);
          });
          await page.screenshot({
            path: `screens/genes-index-${indexCat.name}-${String(width)}-${language}-${theme}.png`,
            fullPage: true,
          });
        });
      }
    }
  }
}

// The index's diagram in the forced colours of Windows, emulated by
// Chromium: the hatching gone, the dashed borders, the words, the arrows
// and the lanes' lines kept.
for (const theme of ["light", "dark"] as const) {
  test(`genes-index-tortie-aa-forced-colors-1280-en-${theme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: theme, forcedColors: "active" });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("genes/?lang=en");
    await page.getByRole("heading", { level: 1 }).waitFor();
    const tortie = INDEX_CATS.find(({ name }) => name === "tortie-aa");
    if (tortie === undefined) throw new Error("no tortie-aa");
    await setCat(page, "en", tortie);
    await page.locator("main figure").screenshot({
      path: `screens/genes-index-tortie-aa-forced-colors-1280-en-${theme}.png`,
    });
  });
}

/** The info button of a locus's row, by its name. */
function infoButton(page: Page, language: Language, locus: string): Locator {
  return page.getByRole("button", {
    name: text("genes.info", language, { locus: locusLabel(locus, language) }),
    exact: true,
  });
}

/**
 * The builder's gene panel for the hidings of `allelesInView` decided on
 * 2 December 2026 (`genotype-editor.md`, section 7): a red male with b/b
 * (B hidden), with a/a (A hidden), a Ti^A/Ti+ t^b/t^b cat (T hidden) and
 * a W/w+ c/c cat, white for two reasons (KIT and C both shown); beside
 * the editor at 1280 px, under the row at 320 px.
 */
const PANEL_CASES: readonly {
  readonly cat: NamedCat;
  readonly loci: readonly string[];
}[] = [
  {
    cat: {
      name: "red-bb",
      complement: "XY",
      x: ["O"],
      pairs: { B: ["b", "b"] },
    },
    loci: ["B"],
  },
  {
    cat: {
      name: "red-aa",
      complement: "XY",
      x: ["O"],
      pairs: { A: ["a", "a"] },
    },
    loci: ["A"],
  },
  {
    cat: {
      name: "tiA-tbtb",
      complement: "XY",
      x: ["o"],
      pairs: { Ti: ["TiA", "Tiwt"], T: ["tb", "tb"] },
    },
    loci: ["T"],
  },
  {
    cat: {
      name: "W-cc",
      complement: "XY",
      x: ["o"],
      pairs: { KIT: ["W", "wwt"], C: ["c", "c"] },
    },
    loci: ["KIT", "C"],
  },
];

for (const { cat: panelCat, loci } of PANEL_CASES) {
  for (const locus of loci) {
    for (const width of [1280, 320]) {
      for (const language of ["es", "en"] as const) {
        for (const theme of ["light", "dark"] as const) {
          const name = `builder-panel-${panelCat.name}-${locus}-${String(width)}-${language}-${theme}`;
          test(name, async ({ page }) => {
            await page.emulateMedia({ colorScheme: theme });
            await page.setViewportSize({ width, height: 900 });
            await openBuilder(page, language, [1]);
            await setCat(page, language, panelCat);
            const button = infoButton(page, language, locus);
            await button.click();
            await page.mouse.move(0, 0);
            const summary =
              width === 1280
                ? page.getByRole("region", {
                    name: text("genes.panel.heading", language),
                  })
                : page.locator(
                    `#${(await button.getAttribute("aria-controls")) ?? ""}`,
                  );
            await summary.scrollIntoViewIfNeeded();
            await summary.screenshot({ path: `screens/${name}.png` });
          });
        }
      }
    }
  }
}

for (const language of ["es", "en"] as const) {
  for (const theme of ["light", "dark"] as const) {
    test(`gene-O-top-${language}-${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`gene/O/?lang=${language}`);
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.screenshot({
        path: `screens/gene-O-top-${language}-${theme}.png`,
      });
    });
  }
}

/**
 * The cross simulator (`docs/specs/apps/cross/screen.md`, section 2): the
 * first open, by phenotype, with its fixed loci listed; by genotype; a
 * sample of 200; a cross of 27 classes by genotype, offered as a file;
 * one past the cap; the linked test cross by phenotype and by genotype; a
 * black mother and a red father, the classes split by sex; T hidden by
 * Ti, with its notes; W/w+ B/b × W/w+ B/b, 12/16, 3/16, 1/16; the code of
 * the drawings refused by the network; and the first open at 320 px, the
 * table scrolled into the window.
 */
const CROSS_STATES: readonly {
  readonly name: string;
  readonly width?: number;
  /** What is done before the page opens. */
  readonly before?: (page: Page) => Promise<void>;
  readonly reach: (page: Page, language: Language) => Promise<void>;
}[] = [
  { name: "first-open", reach: () => Promise.resolve() },
  {
    name: "by-genotype",
    reach: (page, language) =>
      crossChoose(page, "cross.view.genotype", language),
  },
  {
    name: "sample-200",
    reach: async (page, language) => {
      await crossChoose(page, "cross.view.sample", language);
      await setSize(page, language, "200");
    },
  },
  {
    name: "many-download",
    reach: async (page, language) => {
      await setBoth(page, language, [["L", "L", "l"]]);
      await crossChoose(page, "cross.view.genotype", language);
    },
  },
  {
    name: "too-many",
    reach: async (page, language) => {
      await setBoth(page, language, [
        ["A", "A", "a"],
        ["I", "I", "i"],
        ["T", "TM", "tb"],
        ["Ti", "TiA", "Tiwt"],
        ["Sp", "Sp", "sp"],
        ["L", "L", "l"],
      ]);
      await crossChoose(page, "cross.view.genotype", language);
    },
  },
  { name: "linked-test-cross", reach: testCross },
  {
    name: "linked-by-genotype",
    reach: async (page, language) => {
      await testCross(page, language);
      await crossChoose(page, "cross.view.genotype", language);
    },
  },
  {
    name: "red-father-by-sex",
    reach: async (page, language) => {
      await setBoth(page, language, [
        ["B", "B", "B"],
        ["D", "D", "D"],
      ]);
      await setParentX(page, language, "father", ["O"]);
    },
  },
  {
    name: "ticked-hides-T",
    reach: (page, language) =>
      setBoth(page, language, [
        ["A", "A", "A"],
        ["B", "B", "B"],
        ["D", "D", "D"],
        ["Ti", "TiA", "Tiwt"],
        ["T", "TM", "tb"],
      ]),
  },
  {
    name: "white-12-16",
    reach: (page, language) =>
      setBoth(page, language, [
        ["D", "D", "D"],
        ["KIT", "W", "wwt"],
      ]),
  },
  {
    name: "drawing-failed",
    before: async (page) => {
      await page.route(/\/assets\/Cat-[^/]+\.js$/, (route) => route.abort());
    },
    reach: async (page, language) => {
      await expect(
        page.getByText(crossSaid("cross.drawing.failed", language)),
      ).toBeVisible();
    },
  },
  { name: "first-open", width: 320, reach: () => Promise.resolve() },
];

for (const state of CROSS_STATES) {
  for (const language of ["es", "en"] as const) {
    for (const theme of ["light", "dark"] as const) {
      const width = state.width ?? 1280;
      test(`cross-${state.name}-${String(width)}-${language}-${theme}`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme: theme });
        // Tall enough that every drawing of a full-page picture lies
        // within the screen around the window where drawings are kept.
        await page.setViewportSize({
          width,
          height: width === 1280 ? 1400 : 900,
        });
        await state.before?.(page);
        await openCross(page, language, 12345);
        await state.reach(page, language);
        await page.mouse.move(0, 0);
        const table = page.getByRole("table");
        if ((await table.count()) > 0 && state.before === undefined) {
          await table.scrollIntoViewIfNeeded();
          // Every drawing of the table made, no place left waiting.
          await expect(table.locator("div[role='img']")).toHaveCount(0);
          await expect(table.locator("tbody tr svg[role='img']")).toHaveCount(
            await table.locator("tbody tr").count(),
          );
        }
        if (width === 1280) {
          await page.evaluate(() => {
            window.scrollTo(0, 0);
          });
        }
        await page.screenshot({
          path: `screens/cross-${state.name}-${String(width)}-${language}-${theme}.png`,
          fullPage: width === 1280,
        });
      });
    }
  }
}

/**
 * The states of the genotype finder (`docs/specs/apps/infer/screen.md`,
 * section 2), each reached by a path of answers in the order of the
 * questions, at 1280 and 320 CSS pixels, the whole page.
 */
interface FinderState {
  readonly name: string;
  readonly path: readonly FinderStep[];
  /** What is done after the path: a press of "Your answers", or none. */
  readonly then?: (page: Page, language: Language) => Promise<void>;
  /** Frames held back, so that the page stays as it is while its tables are made. */
  readonly holdFrames?: boolean;
}

const BLACK_TO_COLOUR: readonly FinderStep[] = [
  ["white", "notWhite"],
  ["sex", "male"],
  ["orange", "none"],
  ["points", "full"],
];

const FINDER_STATES: readonly FinderState[] = [
  { name: "preparing", path: [], holdFrames: true },
  { name: "first-open", path: [] },
  { name: "white", path: [["white", "white"]] },
  {
    name: "white-or-albino",
    path: [
      ["white", "white"],
      ["eyes", "bothBlue"],
    ],
  },
  { name: "white-cannot-tell", path: [["white", "cannotTell"]] },
  // The question of the orange, its hint with the breeders' words.
  { name: "orange", path: BLACK_TO_COLOUR.slice(0, 2) },
  { name: "colour-grid", path: BLACK_TO_COLOUR },
  {
    name: "masked-black",
    path: [...BLACK_TO_COLOUR, ["colour", "black"], ["tabby", "oneColour"]],
  },
  {
    name: "masked-red",
    path: [
      ["white", "notWhite"],
      ["sex", "male"],
      ["orange", "full"],
      ["points", "full"],
      ["colour", "red"],
    ],
  },
  { name: "uncertain-half-white", path: CALICO.slice(0, 9) },
  {
    name: "red-silver",
    path: [
      ["white", "notWhite"],
      ["sex", "male"],
      ["orange", "full"],
      ["points", "full"],
      ["colour", "red"],
      ["pattern", "mackerel"],
      ["roots", "white"],
    ],
  },
  {
    name: "tortie-male",
    path: [
      ["white", "notWhite"],
      ["sex", "male"],
      ["orange", "patches"],
    ],
  },
  {
    name: "points",
    path: [
      ["white", "notWhite"],
      ["sex", "male"],
      ["orange", "none"],
      ["points", "point"],
    ],
  },
  { name: "pattern", path: TO_PATTERN },
  {
    name: "shaded",
    path: [...BLACK_TO_COLOUR, ["colour", "black"], ["tabby", "shaded"]],
  },
  {
    name: "cannot-tell-orange",
    path: [
      ["white", "notWhite"],
      ["sex", "female"],
      ["orange", "cannotTell"],
    ],
  },
  { name: "last-white-male", path: WHITE_MALE },
  { name: "last-calico", path: CALICO },
  {
    name: "changing-colour",
    path: CALICO.slice(0, 7),
    then: async (page, language) => {
      await page
        .getByRole("button", {
          name: new RegExp(`^${answeredQuestion("colour", language)}: `),
        })
        .click();
      await questionHeading(page, "colour", language).waitFor();
    },
  },
];

/** Scrolls through the page so that every lazy cat is drawn, then back to the top. */
async function drawFinderCats(page: Page): Promise<void> {
  const height = await page.evaluate(() => document.body.scrollHeight);
  const step = page.viewportSize()?.height ?? 600;
  for (let top = 0; top <= height; top += step) {
    await page.evaluate((y) => {
      window.scrollTo(0, y);
    }, top);
    await page.waitForFunction(
      () =>
        document.querySelectorAll("main div[role='img']").length === 0 ||
        document.querySelectorAll("main svg[role='img']").length > 0,
    );
  }
  await expect(page.locator("main div[role='img']")).toHaveCount(0);
  // The rows, drawn after the question, settled.
  await expect(page.locator("main section[aria-busy='true']")).toHaveCount(0);
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
}

for (const state of FINDER_STATES) {
  for (const width of [1280, 320]) {
    for (const language of ["es", "en"] as const) {
      for (const theme of ["light", "dark"] as const) {
        const name = `infer-${state.name}-${String(width)}-${language}-${theme}`;
        test(name, async ({ page }) => {
          await page.emulateMedia({ colorScheme: theme });
          await page.setViewportSize({ width, height: 900 });
          if (state.holdFrames === true) {
            // No frame of the browser runs: the tables are never made,
            // and the answers stay as they are while preparing.
            await page.addInitScript(() => {
              window.requestAnimationFrame = () => 0;
            });
            await page.goto(`infer/?lang=${language}`);
            await page
              .getByText(finderSaid("infer.preparing", language))
              .waitFor();
          } else {
            await openInfer(page, language);
            await answerPath(page, language, state.path);
            await state.then?.(page, language);
            await page.mouse.move(0, 0);
            await drawFinderCats(page);
          }
          await page.screenshot({
            path: `screens/${name}.png`,
            fullPage: true,
          });
        });
      }
    }
  }
}
