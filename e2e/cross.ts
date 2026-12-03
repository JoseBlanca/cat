/**
 * What the flows and the screens of the cross simulator share: opening
 * the page with a fixed seed, setting a parent's alleles through its
 * editor, choosing a view, reading the table and the file it downloads,
 * and the texts of `cross.json`.
 */
import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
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

/** Sets a parent's pair at each locus given, as `[locus, first, second]`. */
export async function setParent(
  page: Page,
  language: Language,
  role: Role,
  pairs: readonly (readonly [string, string, string])[],
): Promise<void> {
  for (const [locus, first, second] of pairs) {
    await setParentPair(page, language, role, locus, first, second);
  }
}

/** Sets both parents' pair at each locus given. */
export async function setBoth(
  page: Page,
  language: Language,
  pairs: readonly (readonly [string, string, string])[],
): Promise<void> {
  await setParent(page, language, "mother", pairs);
  await setParent(page, language, "father", pairs);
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

/**
 * The parents of the linked test cross, S L | w+ l × w+/w+ l/l, the
 * first open's B and D made homozygous so that KIT and L are the loci in
 * the table.
 */
export async function testCross(page: Page, language: Language): Promise<void> {
  await setBoth(page, language, [
    ["B", "B", "B"],
    ["D", "D", "D"],
  ]);
  await setParent(page, language, "mother", [
    ["KIT", "S", "wwt"],
    ["L", "L", "l"],
  ]);
  await setParentPair(page, language, "father", "L", "l", "l");
}

/** A file the page saved: its name, and its bytes as text, the byte-order mark kept. */
export interface Saved {
  readonly name: string;
  readonly text: string;
  readonly bytes: Buffer;
}

/** Presses "Download the table (CSV)" and reads the file the browser saves. */
export async function download(page: Page, language: Language): Promise<Saved> {
  const [saved] = await Promise.all([
    page.waitForEvent("download"),
    page
      .getByRole("button", { name: said("cross.download", language) })
      .click(),
  ]);
  const path = await saved.path();
  const bytes = readFileSync(path);
  return {
    name: saved.suggestedFilename(),
    text: bytes.toString("utf8"),
    bytes,
  };
}

/** The fields of a CSV text, RFC 4180: quoted fields, doubled quotes, CR LF lines. */
export function parseCsv(text: string, separator: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text.charAt(i);
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === separator) {
      row.push(cell);
      cell = "";
    } else if (char === "\r" && text[i + 1] === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i += 1;
    } else {
      cell += char;
    }
  }
  return rows;
}
