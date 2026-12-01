/**
 * What the flows of the builder share: opening the page with the
 * browser's random source fixed, so that the seeds are known; choosing an
 * allele or the sex chromosomes in the editor's menus by the names a user
 * sees, taken from the texts; and reading the cat.
 */
import { expect, type Locator, type Page } from "@playwright/test";
// Node, which runs the flows, imports JSON only with its type named.
import builder from "../src/data/i18n/builder.json" with { type: "json" };
import genePages from "../src/data/i18n/genePages.json" with { type: "json" };
import genes from "../src/data/i18n/genes.json" with { type: "json" };
import genetics from "../src/data/i18n/genetics.json" with { type: "json" };
import glossary from "../src/data/i18n/glossary.json" with { type: "json" };
import ui from "../src/data/i18n/ui.json" with { type: "json" };
import loci from "../src/data/loci.json" with { type: "json" };
import type { Language } from "../src/ui/language.ts";

/** An entry of a file of texts. */
interface Entry {
  readonly es: string;
  readonly en: string;
}

/** A term of the glossary, the part the flows read. */
interface Term {
  readonly word: Entry;
  readonly plural?: Entry;
  readonly wikipedia: Entry;
}

/** The terms of the glossary, by id. */
export const GLOSSARY: Readonly<Record<string, Term>> = glossary;

/**
 * A message as plain text: its tags dropped, its placeholders filled, and
 * its terms as their words, as their buttons show them.
 */
export function plain(
  entry: Entry,
  language: Language,
  values: Readonly<Record<string, string>> = {},
): string {
  return entry[language]
    .replace(/<\/?\w+>/g, "")
    .replace(/\{term:(\w+)(:plural)?\}/g, (_, id: string, plural?: string) => {
      const term = GLOSSARY[id];
      const words = plural === undefined ? term?.word : term?.plural;
      return words?.[language] ?? `{term:${id}}`;
    })
    .replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? `{${name}}`);
}

/** The entry of a key of a file, built from ids. */
function entryOf(file: Readonly<Record<string, Entry>>, key: string): Entry {
  const found = file[key];
  if (found === undefined) throw new Error(`no text ${key}`);
  return found;
}

/** The texts of the builder, the editor, the genetics and the genes, by key. */
export const TEXTS: Readonly<Record<string, Entry>> = {
  ...builder,
  ...ui,
  ...genetics,
  ...genes,
  ...genePages,
};

/** The text of a key, plain, in `language`. */
export function text(
  key: string,
  language: Language,
  values: Readonly<Record<string, string>> = {},
): string {
  return plain(entryOf(TEXTS, key), language, values);
}

/** An allele as its symbol's letters run together, "cs", "w+". */
export function symbol(locus: string, allele: string): string {
  const data: unknown = (loci as Record<string, unknown>)[locus];
  const alleles = (
    data as {
      alleles: { id: string; symbol: { base: string; sup: string | null } }[];
    }
  ).alleles;
  const found = alleles.find((candidate) => candidate.id === allele);
  if (found === undefined) throw new Error(`no allele ${allele} at ${locus}`);
  return found.symbol.base + (found.symbol.sup ?? "");
}

/** The accessible name of an allele's option in an open list: its symbol and its short name. */
export function alleleName(
  locus: string,
  allele: string,
  language: Language,
): string {
  return `${symbol(locus, allele)} ${text(`allele.${locus}.${allele}.name`, language)}`;
}

/** The value of a closed menu, as a screen reader reads it: "a, non-agouti". */
export function alleleValue(
  locus: string,
  allele: string,
  language: Language,
): string {
  return text("genotypeEditor.value", language, {
    symbol: symbol(locus, allele),
    name: text(`allele.${locus}.${allele}.name`, language),
  });
}

/** The visible label of a locus's row, "Locus A (agouti)". */
export function locusLabel(locus: string, language: Language): string {
  return text(`locus.${locus}.label`, language);
}

/**
 * Fixes the browser's random source for the page: each call of
 * `crypto.getRandomValues` with one 32-bit integer, the builder's new
 * seed, takes the next of `seeds`, and the last one again when they run
 * out. Every other call reaches the browser's own source.
 */
export async function fixSeeds(
  page: Page,
  seeds: readonly number[],
): Promise<void> {
  await page.addInitScript(
    (queue: number[]) => {
      const original = crypto.getRandomValues.bind(crypto);
      let next = 0;
      const fixed = <T extends ArrayBufferView<ArrayBuffer>>(array: T): T => {
        if (array instanceof Uint32Array && array.length === 1) {
          array.set([queue[Math.min(next, queue.length - 1)] ?? 0]);
          next += 1;
          return array;
        }
        return original(array);
      };
      crypto.getRandomValues = fixed;
    },
    [...seeds],
  );
}

/** Opens the builder in `language` with the seeds given, and waits for the cat. */
export async function openBuilder(
  page: Page,
  language: Language,
  seeds: readonly number[] = [1],
): Promise<void> {
  await fixSeeds(page, seeds);
  await page.goto(`builder/?lang=${language}`);
  await page
    .getByRole("img", { name: text("builder.cat.name", language) })
    .waitFor();
}

/** The escape of a text for a regular expression. */
function escaped(words: string): string {
  return words.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The menu of the editor whose accessible name is `label`: its button,
 * named by the label and then the value it shows.
 */
export function menu(page: Page, label: string): Locator {
  return page.getByRole("button", {
    name: new RegExp(`^${escaped(label)} `),
  });
}

/** The name of a menu showing `value`: its label, then its value. */
export function menuName(label: string, value: string): string {
  return `${label} ${value}`;
}

/** Chooses an option of a menu by its accessible name, with the pointer. */
export async function choose(menu: Locator, option: string): Promise<void> {
  const page = menu.page();
  await menu.click();
  const listbox = page.getByRole("listbox");
  await listbox.getByRole("option", { name: option, exact: true }).click();
  await expect(listbox).toHaveCount(0);
}

/** The pair of alleles at an autosomal locus, chosen in order. */
export async function setPair(
  page: Page,
  language: Language,
  locus: string,
  first: string,
  second: string,
): Promise<void> {
  const label = locusLabel(locus, language);
  await chooseIfNot(
    menu(page, text("genotypeEditor.allele1", language, { locus: label })),
    alleleName(locus, first, language),
    alleleValue(locus, first, language),
  );
  await chooseIfNot(
    menu(page, text("genotypeEditor.allele2", language, { locus: label })),
    alleleName(locus, second, language),
    alleleValue(locus, second, language),
  );
}

/** The sex chromosomes chosen. */
export async function setComplement(
  page: Page,
  language: Language,
  complement: "XX" | "XY" | "XXY",
): Promise<void> {
  const words = text(`complement.${complement}`, language);
  await chooseIfNot(
    menu(page, text("genotypeEditor.complement", language)),
    words,
    words,
  );
}

/** The alleles at O, one per X, in order; the complement must already have that many X. */
export async function setX(
  page: Page,
  language: Language,
  alleles: readonly string[],
): Promise<void> {
  const locus = locusLabel("O", language);
  const keys =
    alleles.length === 1
      ? ["genotypeEditor.xOnly"]
      : ["genotypeEditor.x1", "genotypeEditor.x2"];
  for (const [index, key] of keys.entries()) {
    const allele = alleles[index] ?? "";
    await chooseIfNot(
      menu(page, text(key, language, { locus })),
      alleleName("O", allele, language),
      alleleValue("O", allele, language),
    );
  }
}

/**
 * Chooses an option of a menu unless the menu shows it already, so that a
 * flow setting a whole genotype makes no action that changes nothing.
 */
async function chooseIfNot(
  target: Locator,
  option: string,
  value: string,
): Promise<void> {
  const name = (await target.getAttribute("aria-labelledby")) ?? "";
  const shown = await target.page().evaluate((ids) => {
    const [, valueId] = ids.split(" ");
    return document.getElementById(valueId ?? "")?.textContent ?? "";
  }, name);
  if (shown !== value) {
    await choose(target, option);
  }
}

/** The cat, the picture with its short name. */
export function catImage(page: Page, language: Language): Locator {
  return page.getByRole("img", { name: text("builder.cat.name", language) });
}

/** The description of the cat, as its <desc> holds it. */
export async function description(
  page: Page,
  language: Language,
): Promise<string> {
  return catImage(page, language).evaluate((svg) => {
    const id = svg.getAttribute("aria-describedby") ?? "";
    return document.getElementById(id)?.textContent ?? "";
  });
}

/** The page's one status region, in the shell. */
export function status(page: Page): Locator {
  return page.getByRole("status");
}

/**
 * Starts recording the announcements of the page: the status region draws
 * each one as a new element, so every element added to it is one
 * announcement. Returns a function that reads the words said since.
 */
export async function recordAnnouncements(
  page: Page,
): Promise<() => Promise<string[]>> {
  const handle = await status(page).evaluateHandle((region) => {
    const said: string[] = [];
    new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          said.push(node.textContent ?? "");
        }
      }
    }).observe(region, { childList: true });
    return said;
  });
  return () => handle.evaluate((said) => [...said]);
}

/** The white of a cat as drawn, in percent of the coat. */
export interface WhiteShares {
  /** The near-white pixels, grey 224 and over. */
  readonly white: number;
  /** The half-white pixels, grey 32 to 223: a translucent white over the coat. */
  readonly partial: number;
}

/**
 * The shares of white of the cat as drawn on the page: the cat's svg, at
 * the size the window of the flow gives it, is screenshot with the coat in
 * black, its white in white and everything else hidden, on a magenta
 * ground, and the pixels counted in a canvas of a blank page. A pixel
 * counts as white only when near-white, so that a grey veil of white over
 * the coat counts as partial, not as white. It changes the cat on the
 * page, so it is the last thing a flow does with it.
 */
export async function measureWhite(
  page: Page,
  language: Language,
): Promise<WhiteShares> {
  const cat = catImage(page, language);
  await cat.evaluate((svg) => {
    const suffix = svg.id.slice("cat".length);
    const hide = [
      "shadow",
      "details",
      "outline-short",
      "outline-long",
      "inner-lines",
      "shading",
      "layer-pattern",
      "layer-tortie",
      "layer-smoke",
      "layer-point",
    ];
    for (const id of hide) {
      document.getElementById(id + suffix)?.setAttribute("display", "none");
    }
    const style = (svg as SVGSVGElement).style;
    style.setProperty("--ground", "#000000");
    style.setProperty("--white", "#ffffff");
    style.setProperty("background", "#ff00ff");
  });
  const png = await cat.screenshot({ animations: "disabled" });
  const blank = await page.context().newPage();
  try {
    return await blank.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext("2d");
      if (context === null) throw new Error("no canvas");
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let coat = 0;
      let white = 0;
      let partial = 0;
      for (let index = 0; index < data.length; index += 4) {
        const r = data[index] ?? 0;
        const g = data[index + 1] ?? 0;
        const b = data[index + 2] ?? 0;
        // The magenta ground, and the edge pixels mixed with it, are not coat.
        if (r - g > 96 && b - g > 96) continue;
        coat += 1;
        if (g >= 224) white += 1;
        // A grey, not a pixel of the outline mixed with the magenta.
        else if (g >= 32 && r - g <= 24 && b - g <= 24) partial += 1;
      }
      return {
        white: (100 * white) / coat,
        partial: (100 * partial) / coat,
      };
    }, png.toString("base64"));
  } finally {
    await blank.close();
  }
}

/**
 * Sets the white's filter of the cat on the page to a threshold and a
 * noise seed directly, with the redraw WebKit needs, for the calibration.
 */
export async function setWhiteFilter(
  page: Page,
  language: Language,
  intercept: string,
  noiseSeed: number,
): Promise<void> {
  await catImage(page, language).evaluate(
    (svg, [value, seed]) => {
      const suffix = svg.id.slice("cat".length);
      document
        .getElementById(`white-threshold-func${suffix}`)
        ?.setAttribute("intercept", value);
      document
        .getElementById(`white-noise${suffix}`)
        ?.setAttribute("seed", String(seed));
      const layer = document.getElementById(`layer-white${suffix}`);
      const mask = layer?.getAttribute("mask") ?? "";
      layer?.removeAttribute("mask");
      layer?.getBoundingClientRect();
      layer?.setAttribute("mask", mask);
    },
    [intercept, noiseSeed] as const,
  );
}

export { builder };
