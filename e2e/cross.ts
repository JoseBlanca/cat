/**
 * What the flows and the screens of the cross simulator share: opening
 * the page with a fixed seed, setting a parent's alleles through its
 * editor, choosing the loci in focus, and the texts of `cross.json`.
 */
import { expect, type Locator, type Page } from "@playwright/test";
import cross from "../src/data/i18n/cross.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";
import {
  alleleValue,
  cycleTo,
  fixSeeds,
  locusLabel,
  plain,
  text,
  toggle,
} from "./builder.ts";

/** A text of the cross simulator, plain. */
export function said(
  key: keyof typeof cross,
  language: Language,
  values: Readonly<Record<string, string>> = {},
): string {
  return plain(cross[key], language, values);
}

/** Opens the cross simulator in `language`, its sample's seed fixed. */
export async function openCross(
  page: Page,
  language: Language,
  seed = 12345,
): Promise<void> {
  await fixSeeds(page, [seed]);
  await page.goto(`cross/?lang=${language}`);
  await page.getByRole("table").waitFor();
}

export type Role = "mother" | "father";

/** The prefix of a parent's toggles, "Mother". */
function prefix(role: Role, language: Language): string {
  return said(
    role === "mother" ? "cross.mother.prefix" : "cross.father.prefix",
    language,
  );
}

/** A parent's pair at an autosomal locus, its first allele then its second. */
export async function setParentPair(
  page: Page,
  language: Language,
  role: Role,
  locus: string,
  first: string,
  second: string,
): Promise<void> {
  const label = locusLabel(locus, language);
  const head = `${prefix(role, language)}: `;
  await cycleTo(
    toggle(
      page,
      head + text("genotypeEditor.allele1", language, { locus: label }),
    ),
    alleleValue(locus, first, language),
  );
  await cycleTo(
    toggle(
      page,
      head + text("genotypeEditor.allele2", language, { locus: label }),
    ),
    alleleValue(locus, second, language),
  );
}

/** A parent's alleles at O: two for the mother, one for the father. */
export async function setParentX(
  page: Page,
  language: Language,
  role: Role,
  alleles: readonly string[],
): Promise<void> {
  const locus = locusLabel("O", language);
  const keys =
    role === "father"
      ? ["genotypeEditor.xOnly"]
      : ["genotypeEditor.x1", "genotypeEditor.x2"];
  for (const [index, key] of keys.entries()) {
    await cycleTo(
      toggle(
        page,
        `${prefix(role, language)}: ${text(key, language, { locus })}`,
      ),
      alleleValue("O", alleles[index] ?? "", language),
    );
  }
}

/** The checkbox of an item of the focus. */
export function focusBox(
  page: Page,
  item: string,
  language: Language,
): Locator {
  const name =
    item === "sex"
      ? said("cross.focus.sex", language)
      : locusLabel(item, language);
  return page.getByRole("checkbox", { name, exact: true });
}

/** Sets the loci in focus to exactly `items`. */
export async function setFocus(
  page: Page,
  language: Language,
  items: readonly string[],
): Promise<void> {
  const all = [
    "sex",
    "O",
    "B",
    "C",
    "D",
    "I",
    "A",
    "T",
    "Ti",
    "Sp",
    "KIT",
    "L",
  ];
  for (const item of all) {
    const box = focusBox(page, item, language);
    if (await box.isDisabled()) continue;
    const want = items.includes(item);
    if ((await box.isChecked()) !== want) {
      // The input is hidden under its drawn box: the label is what a user presses.
      await box.locator("xpath=ancestor::label[1]").click();
    }
  }
}

/** Chooses a radio button by its label. */
export async function choose(
  page: Page,
  key: keyof typeof cross,
  language: Language,
): Promise<void> {
  const radio = page.getByRole("radio", { name: said(key, language) });
  // The label is what a user presses: the input is hidden under it.
  await radio.locator("xpath=ancestor::label[1]").click();
  await expect(radio).toBeChecked();
}

/** The rows of the table, each as its cells' text but the drawing's, spaces collapsed. */
export async function rows(page: Page): Promise<string[][]> {
  return page
    .getByRole("table")
    .locator("tbody tr")
    .evaluateAll((trs) =>
      trs.map((tr) =>
        [...tr.querySelectorAll("th, td")]
          .slice(1)
          // A no-break space, which Spanish puts before %, is read as a space.
          .map((cell) => cell.textContent.replace(/\s+/g, " ").trim()),
      ),
    );
}

/** Sets the sample's size by typing it in the field, then leaving it. */
export async function setSize(
  page: Page,
  language: Language,
  size: string,
): Promise<void> {
  const field = page.getByRole("textbox", {
    name: said("cross.sample.size", language),
  });
  await field.fill(size);
  await field.press("Enter");
}

/** The parents of the linked test cross: S L | w+ l × w+/w+ l/l, by KIT and L, by genotype. */
export async function testCross(page: Page, language: Language): Promise<void> {
  await setParentPair(page, language, "mother", "KIT", "S", "wwt");
  await setParentPair(page, language, "mother", "L", "L", "l");
  await setParentPair(page, language, "father", "L", "l", "l");
  await setFocus(page, language, ["KIT", "L"]);
  await choose(page, "cross.grouping.genotype", language);
}
