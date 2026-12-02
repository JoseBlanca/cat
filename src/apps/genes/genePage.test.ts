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
import genes from "../../data/i18n/genes.json";
import genetics from "../../data/i18n/genetics.json";
import ui from "../../data/i18n/ui.json";
import { ALLELES, LOCI, type LocusId } from "../../core/loci.ts";
import { LOCUS_BLOCKS } from "../../ui/genotype/blocks.ts";
import { LANGUAGES, type Language } from "../../ui/language.ts";
import { locusPage } from "./content.ts";
import { GenePage } from "./GenePage.tsx";
import { GenesIndex } from "./GenesIndex.tsx";
import { GuidePage } from "./GuidePage.tsx";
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
    ["es", "C", "Gen TYR, cromosoma D1."],
    ["es", "I", "Gen desconocido; situado en el cromosoma D2."],
    ["es", "Sp", "Gen desconocido, y sin situar en ningún cromosoma."],
    ["en", "C", "Gene TYR, chromosome D1."],
    ["en", "I", "Gene unknown; mapped to chromosome D2."],
  ] as const)(
    "in %s, the line of %s says its gene and its place, and not what is known",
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

describe("the page of explanations, and the links to it (page.md, sections 12 and 13)", () => {
  /** The text of an entry with its marks of notation and its terms reduced to words. */
  const plain = (text: string): string =>
    text.replace(/<\/?\w+>/g, "").replace(/\{term:(\w+)(:plural)?\}/g, "");

  test.each(LANGUAGES)(
    "in %s, no locus page shows the explanations, nor what is known; each links to the page of explanations four times",
    (language) => {
      for (const locus of LOCI) {
        drawPage(locus, language);
        const text = readText(container);
        expect(text, locus).not.toContain(
          language === "es" ? "Qué se sabe" : "What is known",
        );
        expect(text, locus).not.toContain(
          plain(genes["genes.panel.intro"][language]).slice(0, 40),
        );
        for (const key of [
          "genePages.alleles.notation",
          "genePages.dominance.intro",
          "genePages.interactions.intro",
          "genePages.certainty.intro",
        ] as const) {
          expect(text, `${locus} ${key}`).not.toContain(
            plain(common(key, language)).slice(0, 40),
          );
        }
        const guide = [...container.querySelectorAll("a")]
          .map((link) => link.getAttribute("href") ?? "")
          .filter((href) => href.includes("/guide/"));
        expect(guide, locus).toEqual(
          [
            `/guide/?lang=${language}`,
            `/guide/?lang=${language}#certainty`,
            `/guide/?lang=${language}#notation`,
            `/guide/?lang=${language}#dominance`,
            `/guide/?lang=${language}#epistasis`,
          ].map((path) => `${import.meta.env.BASE_URL}${path.slice(1)}`),
        );
      }
    },
  );

  test.each(LANGUAGES)(
    "in %s, the page of explanations has its five sections in order, each with its id",
    (language) => {
      act(() => {
        root.render(createElement(GuidePage, { language }));
      });
      const sections = [...container.querySelectorAll("h2[id]")].map(
        (heading) => [heading.id, readText(heading)],
      );
      expect(sections).toEqual([
        ...(
          ["gene", "notation", "certainty", "dominance", "epistasis"] as const
        ).map((id) => [id, common(`genePages.guide.${id}`, language)]),
        ["sources", common("genePages.sources.heading", language)],
      ]);
      expect(container.querySelectorAll("figure")).toHaveLength(0);
    },
  );
});

describe("what the code review changed (page.md, section 13)", () => {
  test("the list of the sections links to every section's heading", () => {
    drawPage("O", "en");
    const nav = container.querySelector('nav[aria-label="On this page"]');
    const targets = [...(nav?.querySelectorAll("a") ?? [])].map((link) =>
      link.getAttribute("href"),
    );
    const ids = [...container.querySelectorAll("h2[id]")].map(
      (h) => `#${h.id}`,
    );
    expect(targets).toEqual(ids);
    expect(targets).toHaveLength(7);
  });

  test("each row of an interaction says what its cats differ at", () => {
    drawPage("O", "en");
    const block = container
      .querySelector("#interaction-orangeAgouti")
      ?.closest("div");
    const lines = [...(block?.querySelectorAll("p") ?? [])]
      .map(readText)
      .filter((line) => line.startsWith("These differ"));
    expect(lines).toEqual(["These differ at O.", "These differ at A."]);
    drawPage("O", "es");
    expect(readText(container)).toContain("Estos gatos difieren en O y en I.");
  });

  test("the strand is said in words; I's location has its mark; O's line on white has two", () => {
    drawPage("C", "en");
    expect(readText(container)).toContain(
      "It is read from the minus (−) strand.",
    );
    drawPage("I", "es");
    expect(readText(container)).toContain("[demostrado en gatos]");
    drawPage("O", "en");
    expect(readText(container)).toMatch(
      /the KIT \(white\) and C \(colour\) pages show it\. \[shown in cats, inferred\]/,
    );
    drawPage("A", "en");
    expect(readText(container)).toMatch(/pages show it\. \[shown in cats\]/);
    drawPage("KIT", "en");
    expect(readText(container)).not.toContain("Like all colour and pattern");
  });

  test("O's deletion names the assembly its coordinates are on", () => {
    drawPage("O", "en");
    expect(readText(container)).toContain("on the previous assembly, felCat9");
  });

  test("the way back opens the builder in the page's language", () => {
    drawPage("C", "es");
    const back = [...container.querySelectorAll("main a")].at(-1);
    expect(readText(back ?? document.body)).toBe(
      "Abre el constructor de pelajes",
    );
    expect(back?.getAttribute("href")).toBe(
      `${import.meta.env.BASE_URL}builder/?lang=es`,
    );
  });

  test("the sources are references alone, in the order of first citation, with no working notes", () => {
    drawPage("C", "en");
    const sources = [
      ...(document
        .getElementById("sources")
        ?.closest("section")
        ?.querySelectorAll("li") ?? []),
    ].map(readText);
    expect(sources.length).toBeGreaterThan(3);
    for (const source of sources) {
      expect(source).not.toMatch(
        /E-utilities|section 10|abstract read|Cited through/,
      );
    }
    // C's location cites R75 first, then UniProt's function comments.
    expect(sources[0]).toMatch(/^NCBI Gene and RefSeq records/);
  });

  test.each(LOCI)(
    "every reference of the %s page is a reader's citation, with no working note of the research",
    (locus) => {
      drawPage(locus, "en");
      const sources = [
        ...(document
          .getElementById("sources")
          ?.closest("section")
          ?.querySelectorAll("li") ?? []),
      ].map(readText);
      for (const source of sources) {
        expect(source).not.toMatch(
          /E-utilities|section \d|abstract|Cited through|not read|\((?:cat|mouse|general)/,
        );
        expect(source).toMatch(/[./]$/);
      }
    },
  );

  test("the official gene name and the citations are marked as English on the Spanish page", () => {
    drawPage("C", "es");
    const name = container.querySelector('p span[lang="en"]');
    expect(name?.textContent).toBe("tyrosinase");
    const sources = document
      .getElementById("sources")
      ?.closest("section")
      ?.querySelector("ul");
    expect(sources?.getAttribute("lang")).toBe("en");
  });

  test("the location's positions are written as the language writes numbers", () => {
    drawPage("C", "es");
    expect(readText(container)).toContain(
      "de la posición 43.917.548 a la 44.023.716",
    );
    drawPage("C", "en");
    expect(readText(container)).toContain(
      "from position 43,917,548 to 44,023,716",
    );
  });

  test("a cat that chance drew says what chance decided", () => {
    drawPage("KIT", "en");
    const text = readText(container);
    expect(text).toContain(
      common("genePages.drawings.chance.eyes", "en").split("{W}")[0] ?? "",
    );
    expect(text).toContain("The amount of white is illustrative");
    drawPage("O", "en");
    expect(readText(container)).toContain(
      common("genePages.drawings.chance.patches", "en"),
    );
  });
});
