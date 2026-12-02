// @vitest-environment jsdom
/**
 * The markup of the index of the gene pages
 * (`docs/specs/apps/genes/diagram.md`, section 8, "Under jsdom"): the
 * opening, the diagram's section with the editor without info buttons,
 * the cat as an image named "This cat", the diagram whose boxes link to
 * the gene pages and grey as the cat changes, the lines under it, the
 * list of the eleven pages and the note at the foot; the announcement
 * after a press; and a failed download of the drawing. jsdom has no
 * observer of the lazy drawing, so the cat stays its place, an image
 * with its name and description, as a cat not yet drawn is. What a
 * browser does with the page is tested in e2e/genes.spec.ts.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import geneDiagram from "../../data/i18n/geneDiagram.json";
import genePages from "../../data/i18n/genePages.json";
import ui from "../../data/i18n/ui.json";
import { LOCUS_BLOCKS } from "../../ui/genotype/blocks.ts";
import { createAnnouncer } from "../../ui/shell/announcer.ts";
import { LANGUAGES, type Language } from "../../ui/language.ts";
import { GenesIndex } from "./GenesIndex.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

/** Whether the download of the drawing's code failed, as the test sets it. */
let downloadFailed = false;

vi.mock("./catLoader.ts", () => ({
  loadCat: (): Promise<void> => new Promise(() => undefined),
  drawingFailed: (): boolean => downloadFailed,
  onDrawingFailure: (): (() => void) => () => undefined,
  loadedCat: (): never => {
    throw new Error("no cat is drawn in jsdom");
  },
}));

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

let container: HTMLElement;
let root: Root;
let announcer = createAnnouncer();

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("IntersectionObserver", SilentObserver);
  vi.stubEnv("BASE_URL", "/cat_coat/");
  downloadFailed = false;
  announcer = createAnnouncer();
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
  vi.unstubAllEnvs();
});

function drawIndex(language: Language = "en"): void {
  act(() => {
    root.render(createElement(GenesIndex, { language, announcer }));
  });
}

/** The text of a node as a screen reader reads it, without what is aria-hidden. */
function readText(node: Node): string {
  if (node instanceof Element && node.getAttribute("aria-hidden") === "true") {
    return "";
  }
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? "";
  return [...node.childNodes].map(readText).join("");
}

/** The accessible name of an element named by aria-labelledby. */
function labelledBy(element: Element): string {
  return (element.getAttribute("aria-labelledby") ?? "")
    .split(/\s+/)
    .map((id) => {
      const target = document.getElementById(id);
      return target === null ? "" : readText(target);
    })
    .join(" ")
    .trim();
}

/** The toggle whose name starts with `control`, "KIT (white), first allele". */
function toggle(control: string): HTMLElement {
  const found = [
    ...container.querySelectorAll<HTMLElement>("button[aria-labelledby]"),
  ].find((button) => labelledBy(button).startsWith(`${control}:`));
  if (found === undefined) throw new Error(`no toggle ${control}`);
  return found;
}

/** Presses the toggle `control` until it shows `allele`, "KIT (white), first allele", "W". */
function pressUntil(control: string, allele: string): void {
  for (let presses = 0; presses < 8; presses += 1) {
    if (labelledBy(toggle(control)).startsWith(`${control}: ${allele},`)) {
      return;
    }
    act(() => {
      toggle(control).click();
    });
  }
  throw new Error(`${control} never showed ${allele}`);
}

/** The boxes of the diagram, by their links' names. */
function boxes(): HTMLAnchorElement[] {
  return [
    ...container.querySelectorAll<HTMLAnchorElement>("figure a[data-locus]"),
  ];
}

/** How many boxes end their name with `state`. */
function countState(state: string): number {
  return boxes().filter((box) =>
    (box.getAttribute("aria-label") ?? "").includes(`, ${state}`),
  ).length;
}

function text(
  key: keyof typeof geneDiagram,
  language: Language = "en",
): string {
  return geneDiagram[key][language];
}

/** Whether a line of the page starts as the entry `key` does, before its first placeholder. */
function showsLine(key: keyof typeof geneDiagram): boolean {
  const start = text(key).split("{")[0] ?? "";
  return [...container.querySelectorAll("p")].some((p) =>
    p.textContent.startsWith(start),
  );
}

describe("the index, first open", () => {
  test.each(LANGUAGES)(
    "in %s, the diagram's section, the list under its heading and the note at the foot come in order, with no heading level skipped",
    (language) => {
      drawIndex(language);
      const headings = [
        ...container.querySelectorAll("h1, h2, h3, h4, h5, h6"),
      ].map((heading) => [Number(heading.tagName[1]), readText(heading)]);
      const levels = headings.map(([level]) => Number(level));
      for (const [index, level] of levels.entries()) {
        if (index > 0) {
          expect(level).toBeLessThanOrEqual((levels[index - 1] ?? 0) + 1);
        }
      }
      const h2 = headings.filter(([level]) => level === 2).map(([, t]) => t);
      expect(h2).toEqual([
        text("geneDiagram.heading", language),
        text("geneDiagram.list.heading", language),
      ]);
      const h3InFigure = [
        ...container.querySelectorAll("figure h3, figure h4"),
      ].map((heading) => `${heading.tagName} ${readText(heading)}`);
      expect(h3InFigure).toEqual([
        `H3 ${text("geneDiagram.caption", language)}`,
        `H4 ${text("geneDiagram.lane.pattern", language)}`,
        `H4 ${text("geneDiagram.lane.pigment", language)}`,
        `H4 ${text("geneDiagram.outside.heading", language)}`,
      ]);
      const last = container.querySelector("main > :last-child");
      expect(last?.textContent).toContain(
        text("geneDiagram.inferred", language).split("{")[0] ?? "",
      );
    },
  );

  test("the opening links to the page of explanations and has no paragraph on the two meanings of gene", () => {
    drawIndex();
    const first = container.querySelector("main a");
    expect(first?.getAttribute("href")).toBe("/cat_coat/guide/?lang=en");
    expect(container.textContent).not.toContain(
      genePages["genePages.guide.gene"].en.slice(0, 40),
    );
  });

  test("the editor has its toggles and no info button, and is described by the line on how to change an allele", () => {
    drawIndex();
    expect(
      [...container.querySelectorAll("button")].filter((button) =>
        (button.getAttribute("aria-label") ?? "").startsWith("About"),
      ),
    ).toEqual([]);
    const editor = container.querySelector('[role="group"][aria-describedby]');
    const hint = document.getElementById(
      editor?.getAttribute("aria-describedby") ?? "",
    );
    expect(hint?.textContent).toContain(text("geneDiagram.hint.click"));
    expect(toggle("C (colour), first allele")).toBeDefined();
  });

  test("the cat is an image named This cat, described in words", () => {
    drawIndex();
    const cat = container.querySelector('[role="img"]');
    expect(cat?.getAttribute("aria-label")).toBe("This cat");
    const description = document.getElementById(
      cat?.getAttribute("aria-describedby") ?? "",
    );
    expect(description?.textContent).not.toBe("");
  });

  test.each(LANGUAGES)(
    "in %s, each box links to its gene page with the language, in the order of action, and none is greyed",
    (language) => {
      drawIndex(language);
      expect(boxes().map((box) => box.getAttribute("href"))).toEqual(
        ["KIT", "Ti", "T", "Sp", "A", "O", "C", "B", "D", "I", "L"].map(
          (locus) => `/cat_coat/gene/${locus}/?lang=${language}`,
        ),
      );
      expect(countState(text("geneDiagram.hidden", language))).toBe(0);
    },
  );

  test("a box's name holds its visible words in order: B (brown), TYRP1; Sp, gene unknown", () => {
    drawIndex();
    const named = (locus: string): string | null | undefined =>
      boxes()
        .find((box) => box.dataset["locus"] === locus)
        ?.getAttribute("aria-label");
    expect(named("B")).toBe("B (brown), TYRP1");
    expect(named("Sp")).toBe(`Sp (spotted), ${text("geneDiagram.noGene")}`);
  });

  test("L's line carries the marks of its statement on L's page; the foot note says TYR acts before TYRP1", () => {
    drawIndex();
    expect(container.textContent).toContain(
      "It acts in the hair follicle, not in the pigment cells. [by analogy, from the paper's abstract]",
    );
    expect(
      container.querySelector("main > :last-child")?.textContent,
    ).toContain("except that O acts after A, and TYR before TYRP1.");
  });

  test("KIT's stage has its mark, followed by the link to what the marks mean", () => {
    drawIndex();
    const link = [...container.querySelectorAll("figure a")].find(
      (a) => a.textContent === genePages["genePages.guide.toMarks"].en,
    );
    expect(link?.getAttribute("href")).toBe(
      "/cat_coat/guide/?lang=en#certainty",
    );
    expect(link?.parentElement?.textContent).toContain(
      "[proposed by the authors]",
    );
  });

  test.each(LANGUAGES)(
    "in %s, the list of the eleven pages keeps its four blocks under level-3 headings, with each locus's line",
    (language) => {
      drawIndex(language);
      const list = [...container.querySelectorAll("main > section")].at(-1);
      const blocks = [...(list?.querySelectorAll("section") ?? [])].map(
        (section) => ({
          heading: readText(section.querySelector("h3") ?? section),
          links: [...section.querySelectorAll("a")].map((link) =>
            link.getAttribute("href"),
          ),
        }),
      );
      expect(blocks).toEqual(
        LOCUS_BLOCKS.map(({ block, loci }) => ({
          heading: ui[`genotypeEditor.block.${block}`][language],
          links: loci.map(
            (locus) => `/cat_coat/gene/${locus}/?lang=${language}`,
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
    "in %s, the line of %s in the list says its gene and its place",
    (language, locus, line) => {
      drawIndex(language);
      const list = [...container.querySelectorAll("main > section")].at(-1);
      const item = [...(list?.querySelectorAll("li") ?? [])].find(
        (li) =>
          li.querySelector(":scope > a")?.getAttribute("href") ===
          `/cat_coat/gene/${locus}/?lang=${language}`,
      );
      expect(
        readText(item?.querySelector(":scope > span") ?? document.body),
      ).toBe(line);
    },
  );
});

describe("after a press", () => {
  test("W/w+: eight boxes say hidden in this cat, C's that it acts on the eyes, the line on C under white shows, and the announcement names the eight", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    expect(countState(text("geneDiagram.hidden"))).toBe(8);
    const c = boxes().find((box) => box.dataset["locus"] === "C");
    expect(c?.getAttribute("aria-label")).toBe(
      "C (colour), TYR, hidden in the coat; it acts on the eyes [shown in cats]",
    );
    expect(showsLine("geneDiagram.eyesUnderW")).toBe(true);
    expect(showsLine("geneDiagram.twoReasons")).toBe(false);
    expect(announcer.getState().text).toBe(
      "KIT (white), first allele: W, dominant white. Hidden in this cat: Ti (ticked), T (tabby), Sp (spotted), A (agouti), O (orange), B (brown), D (dilute) and I (silver).",
    );
  });

  test("a press that leaves the hidden loci as they were says the toggle and that the diagram does not change", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    pressUntil("KIT (white), second allele", "wg");
    expect(announcer.getState().text).toBe(
      "KIT (white), second allele: wg, gloves. The diagram does not change.",
    );
    pressUntil("A (agouti), first allele", "a");
    pressUntil("KIT (white), first allele", "S");
    expect(announcer.getState().text).toBe(
      "KIT (white), first allele: S, white spotting. Every locus shows in this cat.",
    );
  });

  test("W/w+ c^b/c^b shows the line on C under white; c/c does not; W/w+ c/c shows the two reasons alone", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    pressUntil("C (colour), first allele", "cb");
    pressUntil("C (colour), second allele", "cb");
    expect(showsLine("geneDiagram.eyesUnderW")).toBe(true);
    pressUntil("C (colour), first allele", "c");
    pressUntil("C (colour), second allele", "c");
    expect(showsLine("geneDiagram.eyesUnderW")).toBe(false);
    expect(showsLine("geneDiagram.twoReasons")).toBe(true);
    pressUntil("KIT (white), first allele", "w+");
    expect(showsLine("geneDiagram.eyesUnderW")).toBe(false);
    expect(showsLine("geneDiagram.twoReasons")).toBe(false);
  });

  test("W/w+ c^s/c: C shows, and the line on C under white names c^s/c with c^s/c^s, blue", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    pressUntil("C (colour), first allele", "cs");
    pressUntil("C (colour), second allele", "c");
    const c = boxes().find((box) => box.dataset["locus"] === "C");
    expect(c?.getAttribute("aria-label")).toBe("C (colour), TYR");
    const line = [...container.querySelectorAll("p")].find((p) =>
      p.textContent.startsWith("This cat is white because of"),
    );
    expect(line?.textContent).toContain("cs/cs and cs/c make them blue");
    expect(line?.textContent).toContain("for cb/cb or cb/c under white");
  });

  test("O/Y: B's box says hidden in this cat [inferred]", () => {
    drawIndex();
    pressUntil("O (orange), allele on the X", "O");
    const b = boxes().find((box) => box.dataset["locus"] === "B");
    expect(b?.getAttribute("aria-label")).toBe(
      "B (brown), TYRP1, hidden in this cat [inferred]",
    );
    expect(b?.textContent).toContain("[inferred]");
  });

  test("XX O/o a/a: two boxes hidden in the orange patches, three in the non-orange ones, the line on the patches; with W, no line", () => {
    drawIndex();
    act(() => {
      toggle("Sex chromosomes").click();
    });
    pressUntil("O (orange), first X", "O");
    pressUntil("A (agouti), first allele", "a");
    pressUntil("A (agouti), second allele", "a");
    expect(countState(text("geneDiagram.hiddenIn.orange"))).toBe(2);
    expect(countState(text("geneDiagram.hiddenIn.nonOrange"))).toBe(3);
    expect(showsLine("geneDiagram.tortie")).toBe(true);
    expect(announcer.getState().text).toBe(
      "A (agouti), second allele: a, non-agouti. Hidden in the orange patches: A (agouti) and B (brown) [inferred]. Hidden in the non-orange patches: Ti (ticked), T (tabby) and Sp (spotted).",
    );
    pressUntil("KIT (white), first allele", "W");
    expect(showsLine("geneDiagram.tortie")).toBe(false);
  });

  test("a failed download of the drawing leaves the cat's place, named, with the line; the diagram still greys", () => {
    downloadFailed = true;
    drawIndex();
    expect(
      container.querySelector('[role="img"]')?.getAttribute("aria-label"),
    ).toBe("This cat");
    expect(showsLine("geneDiagram.catFailed")).toBe(true);
    pressUntil("A (agouti), first allele", "a");
    pressUntil("A (agouti), second allele", "a");
    expect(countState(text("geneDiagram.hidden"))).toBe(3);
  });
});
