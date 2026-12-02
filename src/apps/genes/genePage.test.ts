// @vitest-environment jsdom
/**
 * The markup of the gene pages (`docs/specs/apps/genes/page.md`, section
 * 8, "Under jsdom" and "The accessible name"): every page of a locus is
 * drawn in both languages, with every text it formats; the C page shows
 * its sections in order under their headings, and its links to NCBI,
 * RefSeq and OMIA, each opening a new tab and saying so to a screen
 * reader; the I page has no link to NCBI and says that no molecular gene
 * is known; the allele table's rows follow the builder's order, then the
 * alleles it does not offer, marked; no cat's image is named by its
 * caption; and the index holds the loci in the four blocks. The browser's
 * observer of the lazy drawing is absent from jsdom, so every cat is
 * still its place, an image with its name and description, as a cat not
 * yet drawn is. What a browser does with the page, the cats drawn, the
 * popovers, the narrow screen, axe, is tested in e2e/genes.spec.ts.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import genePages from "../../data/i18n/genePages.json";
import genetics from "../../data/i18n/genetics.json";
import ui from "../../data/i18n/ui.json";
import { ALLELES, LOCI, type LocusId } from "../../core/loci.ts";
import { LOCUS_BLOCKS } from "../../ui/genotype/blocks.ts";
import { LANGUAGES, type Language } from "../../ui/language.ts";
import { locusPage } from "./content.ts";
import { GenePage } from "./GenePage.tsx";
import { GenesIndex } from "./GenesIndex.tsx";
import type { Texts } from "./pageTexts.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

/** The two files of every locus, as its entry imports them. */
const FILES = import.meta.glob<unknown>("../../data/genePages/*.json", {
  eager: true,
  import: "default",
});
const TEXT_FILES = import.meta.glob<Texts>("../../data/i18n/genePages/*.json", {
  eager: true,
  import: "default",
});

function fileOf<T>(files: Record<string, T>, path: string): T {
  const found = files[path];
  if (found === undefined) throw new Error(`no file ${path}`);
  return found;
}

let container: HTMLElement;
let root: Root;

/** jsdom's stand-in for the browser's observer, which reports nothing. */
class SilentObserver {
  observe(): void {
    // Nothing comes near the window in jsdom.
  }
  unobserve(): void {
    // Nothing was reported.
  }
  disconnect(): void {
    // Nothing was reported.
  }
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("IntersectionObserver", SilentObserver);
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.unstubAllGlobals();
});

/** Draws the page of `locus` in `language`. */
function drawPage(locus: LocusId, language: Language): void {
  const page = locusPage(
    locus,
    fileOf(FILES, `../../data/genePages/${locus}.json`),
  );
  const texts = fileOf(TEXT_FILES, `../../data/i18n/genePages/${locus}.json`);
  act(() => {
    root.render(createElement(GenePage, { locus, page, texts, language }));
  });
}

/** A text of the common file, as plain text with no markup. */
function common(key: keyof typeof genePages, language: Language): string {
  return genePages[key][language];
}

/** The text of an element as a screen reader reads it, without what is aria-hidden. */
function readText(node: Node): string {
  if (node instanceof Element && node.getAttribute("aria-hidden") === "true") {
    return "";
  }
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  return [...node.childNodes].map(readText).join("");
}

/** The links of the page to another site. */
function externalLinks(): HTMLAnchorElement[] {
  return [...container.querySelectorAll("a")].filter((link) =>
    link.href.startsWith("https://"),
  );
}

describe("the page of a locus", () => {
  test.each(
    LANGUAGES.flatMap((language) =>
      LOCI.map((locus) => [locus, language] as const),
    ),
  )(
    "the page of %s is drawn in %s, its cats named by their place, not by their captions",
    (locus, language) => {
      drawPage(locus, language);
      const figures = [...container.querySelectorAll("figure")];
      expect(figures.length).toBeGreaterThan(0);
      for (const figure of figures) {
        const image = figure.querySelector('[role="img"]');
        const caption = figure.querySelector("figcaption p");
        expect(image).not.toBeNull();
        expect(caption).not.toBeNull();
        const name = image?.getAttribute("aria-label") ?? "";
        expect(name).toMatch(/^(Drawing|Dibujo) \d+ (of|de) \d+$/);
        expect(name).not.toBe(readText(caption ?? document.body));
        const described = image?.getAttribute("aria-describedby") ?? "";
        expect(document.getElementById(described)?.textContent).not.toBe("");
      }
    },
  );

  test.each(LANGUAGES)(
    "in %s, the C page shows its sections in order under their headings",
    (language) => {
      drawPage("C", language);
      const headings = [...container.querySelectorAll("h1, h2")].map(
        (heading) => `${heading.tagName} ${readText(heading)}`,
      );
      expect(headings).toEqual([
        `H1 Locus ${genetics["locus.C.label"][language]}`,
        ...(
          [
            "genePages.location.heading",
            "genePages.molecular.heading",
            "genePages.mendelian.heading",
            "genePages.drawings.heading",
            "genePages.dominance.heading",
            "genePages.interactions.heading",
            "genePages.certainty.heading",
            "genePages.sources.heading",
          ] as const
        ).map((key) => `H2 ${common(key, language)}`),
      ]);
    },
  );

  test.each(LANGUAGES)(
    "in %s, the C page links to NCBI Gene, RefSeq and OMIA, each in a new tab that it names",
    (language) => {
      drawPage("C", language);
      const hrefs = externalLinks()
        .map((link) => link.href)
        .filter((href) => !href.includes("wikipedia.org"));
      expect(hrefs).toEqual([
        "https://www.ncbi.nlm.nih.gov/nuccore/NC_058377.1",
        "https://www.ncbi.nlm.nih.gov/gene/751100",
        "https://www.ncbi.nlm.nih.gov/nuccore/XM_045038634.1",
        "https://www.ncbi.nlm.nih.gov/protein/XP_044894569.1",
        "https://omia.org/OMIA000202/9685/",
      ]);
      const newTab = ui["glossary.newTab"][language];
      for (const link of externalLinks()) {
        expect(link.target).toBe("_blank");
        expect(link.rel).toBe("noopener noreferrer");
        expect(link.getAttribute("aria-label")).toMatch(
          new RegExp(`${newTab.replace(/[()]/g, "\\$&")}$`),
        );
        expect(link.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
      }
    },
  );

  test.each(LANGUAGES)(
    "in %s, the I page has no link to NCBI and says no molecular gene is known",
    (language) => {
      drawPage("I", language);
      const hrefs = externalLinks().map((link) => link.href);
      expect(hrefs.filter((href) => href.includes("ncbi"))).toEqual([]);
      expect(hrefs.filter((href) => href.includes("omia.org"))).toEqual([
        "https://omia.org/OMIA001438/9685/",
        "https://omia.org/OMIA001584/9685/",
      ]);
      expect(readText(container)).toContain(
        common("genePages.molecular.none", language),
      );
    },
  );

  test("the rows of the C table follow the builder's order, then the alleles it does not offer, marked", () => {
    drawPage("C", "en");
    const rows = [...container.querySelectorAll('th[scope="row"]')].map(
      readText,
    );
    const notInBuilder = common("genePages.alleles.notInBuilder", "en");
    const names = ALLELES.C.map((allele) =>
      genetics[`allele.C.${allele}.name`].en.replace(/<\/?\w+>/g, ""),
    );
    expect(rows.slice(0, 4).map((row) => row.includes(notInBuilder))).toEqual([
      false,
      false,
      false,
      false,
    ]);
    for (const [index, name] of names.entries()) {
      expect(rows[index]).toContain(name);
    }
    expect(rows.slice(4)).toEqual([
      expect.stringContaining(notInBuilder),
      expect.stringContaining(notInBuilder),
    ]);
    expect(rows[4]).toMatch(/^c2 /);
    expect(rows[5]).toMatch(/^cm /);
  });
});

describe("the index", () => {
  test.each(LANGUAGES)(
    "in %s, it holds the loci in the four blocks of the editor, each a link to its page",
    (language) => {
      act(() => {
        root.render(createElement(GenesIndex, { language }));
      });
      const blocks = [...container.querySelectorAll("section")].map(
        (section) => ({
          heading: readText(section.querySelector("h2") ?? section),
          links: [...section.querySelectorAll("a")].map((link) =>
            link.getAttribute("href"),
          ),
        }),
      );
      expect(blocks).toEqual(
        LOCUS_BLOCKS.map(({ block, loci }) => ({
          heading: ui[`genotypeEditor.block.${block}`][language],
          links: loci.map(
            (locus) =>
              `${import.meta.env.BASE_URL}gene/${locus}/?lang=${language}`,
          ),
        })),
      );
    },
  );

  test.each([
    [
      "es",
      "C",
      "Gen TYR, cromosoma D1. Qué se sabe: gen y variante conocidos.",
    ],
    ["es", "I", "Gen desconocido; situado en el cromosoma D2."],
    ["es", "Sp", "Gen desconocido, y sin situar en ningún cromosoma."],
    [
      "en",
      "C",
      "Gene TYR, chromosome D1. What is known: gene and variant known.",
    ],
    ["en", "I", "Gene unknown; mapped to chromosome D2."],
  ] as const)(
    "in %s, the line of %s says its gene, its place and what is known once, each sentence with a capital",
    (language, locus, line) => {
      act(() => {
        root.render(createElement(GenesIndex, { language }));
      });
      const item = [...container.querySelectorAll("li")].find(
        (li) =>
          li.querySelector("a")?.getAttribute("href") ===
          `${import.meta.env.BASE_URL}gene/${locus}/?lang=${language}`,
      );
      expect(readText(item?.querySelector("span") ?? document.body)).toBe(line);
    },
  );
});
