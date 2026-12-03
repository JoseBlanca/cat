// @vitest-environment jsdom
/**
 * The markup of the index of the gene pages
 * (`docs/specs/apps/genes/diagram.md`, section 8, "Under jsdom"): the
 * heading and the line on how to change an allele, the sex chromosomes'
 * toggle beside the cat, the cat as an image named "This cat", the
 * diagram whose boxes each hold the link to a gene page, the gene, the
 * locus's toggles and its state, and grey as the cat changes, the lines
 * under it, the note at the foot and the two links after it (the
 * amendment of 2 December 2026); the announcement after a press; and a
 * failed download of the drawing. jsdom has no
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
import { createAnnouncer } from "../../ui/shell/announcer.ts";
import { LANGUAGES, type Language } from "../../ui/language.ts";
import { GenesIndex } from "./GenesIndex.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

/** Whether the download of the drawing's code failed, as the test sets it. */
let downloadFailed = false;

vi.mock("../../ui/cat/catLoader.ts", () => ({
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

/** The boxes of the diagram, in the order of the page. */
function boxes(): HTMLElement[] {
  return [...container.querySelectorAll<HTMLElement>("figure [data-locus]")];
}

/** The box of `locus`. */
function boxOf(locus: string): HTMLElement {
  const found = boxes().find((box) => box.dataset["locus"] === locus);
  if (found === undefined) throw new Error(`no box ${locus}`);
  return found;
}

/** The link of a box, to its gene page. */
function linkOf(box: HTMLElement): HTMLAnchorElement {
  const link = box.querySelector("a");
  if (link === null) throw new Error("a box with no link");
  return link;
}

/**
 * What a user of the Tab key hears on a box's link: its name, its words,
 * then its description, the gene and the state: "B (brown), TYRP1,
 * hidden in this cat [inferred]".
 */
function heard(box: HTMLElement): string {
  const link = linkOf(box);
  const described = (link.getAttribute("aria-describedby") ?? "")
    .split(/\s+/)
    .filter((id) => id !== "")
    .map((id) => readText(document.getElementById(id) ?? document.body));
  return [readText(link), ...described].join(", ");
}

/** How many boxes say `state`. */
function countState(state: string): number {
  return boxes().filter((box) => heard(box).includes(`, ${state}`)).length;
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
    "in %s, the headings run 1, 2, 3, the diagram's caption the one level 2, and the page ends with the foot note, the link to the marks and the link to the page of explanations",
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
      expect(headings).toEqual([
        [1, genePages["genePages.index.heading"][language]],
        [2, text("geneDiagram.caption", language)],
        [3, text("geneDiagram.lane.pigment", language)],
        [4, text("geneDiagram.stage.switch.label", language)],
        [4, text("geneDiagram.stage.make.label", language)],
        [4, text("geneDiagram.stage.dark.label", language)],
        [4, text("geneDiagram.stage.transport.label", language)],
        [3, text("geneDiagram.lane.pattern", language)],
        [4, text("geneDiagram.stage.pattern.label", language)],
        [4, text("geneDiagram.stage.banding.label", language)],
        [3, text("geneDiagram.outside.heading", language)],
      ]);
      const ends = [...container.querySelectorAll("main > *")].slice(-3);
      expect(ends[0]?.textContent).toContain(
        text("geneDiagram.inferred", language).split("{")[0] ?? "",
      );
      expect(
        ends
          .slice(1)
          .map((end) => [
            end.textContent,
            end.querySelector("a")?.getAttribute("href"),
          ]),
      ).toEqual([
        [
          text("geneDiagram.toMarks", language),
          `/cat_coat/guide/?lang=${language}#certainty`,
        ],
        [
          genePages["genePages.guide.link"][language],
          `/cat_coat/guide/?lang=${language}`,
        ],
      ]);
    },
  );

  test.each(LANGUAGES)(
    "in %s, the page opens with its heading and the line on how to change an allele; no paragraph on what a page holds, no list of the pages, no info button",
    (language) => {
      drawIndex(language);
      const main = container.querySelector("main");
      const [heading, hint] = [...(main?.children ?? [])];
      expect(heading?.tagName).toBe("H1");
      expect(hint?.textContent).toContain(
        text("geneDiagram.hint.click", language),
      );
      expect(main?.textContent).not.toContain(
        language === "es" ? "Una página por locus" : "One page per locus",
      );
      expect(main?.querySelectorAll("a")).toHaveLength(11 + 2);
      expect(
        [...container.querySelectorAll("button")].filter((button) =>
          (button.getAttribute("aria-label") ?? "").startsWith("About"),
        ),
      ).toEqual([]);
    },
  );

  test.each(LANGUAGES)(
    "in %s, the sex chromosomes' toggle has the builder's label and name, and sits beside the cat, before the diagram",
    (language) => {
      drawIndex(language);
      const words = ui["genotypeEditor.complement"][language];
      const button = toggle(words);
      expect(labelledBy(button)).toBe(
        `${words}: ${ui["complement.XY"][language]}`,
      );
      const group = button.closest('[role="group"]');
      expect(group === null ? "" : labelledBy(group)).toBe(
        ui["genotypeEditor.block.complement"][language],
      );
      const figure = container.querySelector("figure");
      expect(
        figure !== null &&
          (button.compareDocumentPosition(figure) &
            Node.DOCUMENT_POSITION_FOLLOWING) !==
            0,
      ).toBe(true);
    },
  );

  test("each box holds, in order, its link, its gene, its toggles and its state; O's for a male, one toggle and the Y", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    const b = boxOf("B");
    const parts = [...b.querySelectorAll("a, [data-part], button")].map(
      (part) =>
        part.tagName === "A"
          ? "link"
          : part.tagName === "BUTTON"
            ? "toggle"
            : (part as HTMLElement).dataset["part"],
    );
    expect(parts).toEqual(["link", "gene", "toggle", "toggle", "state"]);
    expect(
      [...b.querySelectorAll("button")].map((button) => labelledBy(button)),
    ).toEqual([
      "B (brown), first allele: B, black",
      "B (brown), second allele: B, black",
    ]);
    const o = boxOf("O");
    expect(
      [...o.querySelectorAll("button")].map((button) => labelledBy(button)),
    ).toEqual(["O (orange), allele on the X: o, non-orange"]);
    expect(readText(o)).toContain("Y: carries no allele of O");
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
      expect(boxes().map((box) => linkOf(box).getAttribute("href"))).toEqual(
        ["KIT", "O", "C", "B", "D", "Ti", "T", "Sp", "A", "I", "L"].map(
          (locus) => `/cat_coat/gene/${locus}/?lang=${language}`,
        ),
      );
      expect(countState(text("geneDiagram.hidden", language))).toBe(0);
    },
  );

  test("a box's link is named by its label and described by the gene: B (brown), TYRP1; Sp, gene unknown", () => {
    drawIndex();
    expect(readText(linkOf(boxOf("B")))).toBe("B (brown)");
    expect(linkOf(boxOf("B")).hasAttribute("aria-label")).toBe(false);
    expect(heard(boxOf("B"))).toBe("B (brown), TYRP1");
    expect(heard(boxOf("Sp"))).toBe(
      `Sp (spotted), ${text("geneDiagram.noGene")}`,
    );
  });

  test("L's line carries the marks of its statement on L's page; the foot note says the groups are by what the loci act on, in the order they act, and that TYR acts before TYRP1", () => {
    drawIndex();
    expect(container.textContent).toContain(
      "It acts in the hair follicle, not in the pigment cells. [by analogy, from the paper's abstract]",
    );
    expect(container.textContent).toContain(
      "Within each branch, the boxes group the loci by what they act on, in the order they act. That order is worked out from how some loci hide others. [inferred] The order of Ti, T and Sp among themselves is not known; TYR acts before TYRP1.",
    );
  });

  test("each group of a lane holds its loci under its label, in the order of action: O; C; B; D; Ti, T and Sp; A", () => {
    drawIndex();
    const groups = [...container.querySelectorAll("figure h4")].map(
      (heading) => [
        readText(heading),
        [
          ...(heading.parentElement?.querySelectorAll("[data-locus]") ?? []),
        ].map((box) => (box as HTMLElement).dataset["locus"]),
      ],
    );
    expect(groups).toEqual([
      ["O: chooses red or dark pigment", ["O"]],
      ["C: makes the pigment; acts on both pigments", ["C"]],
      ["B: acts only on the dark pigment", ["B"]],
      ["D: carries the pigment into the hair; acts on both pigments", ["D"]],
      ["Ti, T and Sp: lay down the pattern", ["Ti", "T", "Sp"]],
      ["A: decides whether the pattern shows", ["A"]],
    ]);
    expect(container.textContent).toContain(
      "since the restriction acts on both pigments [inferred]",
    );
    expect(container.textContent).toContain(
      "That is why O hides it in the red areas [inferred].",
    );
    expect(container.textContent).toContain(
      "With d/d, the pigment reaches the hair in clumps: black turns blue, and red cream.",
    );
  });

  test("the steps have no numbers; KIT's has its mark and O's the mark of B's hiding; the diagram's only links are the boxes'", () => {
    drawIndex();
    const steps = [
      ...container.querySelectorAll("figure li > p, figure div > p"),
    ].map((p) => p.textContent);
    expect(steps.filter((step) => /^\d\./.test(step))).toEqual([]);
    expect(container.querySelector("figure")?.textContent).toContain(
      "Pigment cells reach the skin [proposed by the authors]",
    );
    expect(container.querySelector("figure")?.textContent).toContain(
      "is hidden in the red areas [inferred], and there the pattern shows even in an a/a cat.",
    );
    expect(container.querySelectorAll("figure a")).toHaveLength(11);
  });
});

describe("after a press", () => {
  test("W/w+: eight boxes say hidden in this cat, C's that it acts on the eyes, the line on C under white shows, and the announcement names the eight", () => {
    drawIndex();
    pressUntil("KIT (white), first allele", "W");
    expect(countState(text("geneDiagram.hidden"))).toBe(8);
    expect(heard(boxOf("C"))).toBe(
      "C (colour), TYR, hidden in the coat; it acts on the eyes [shown in cats]",
    );
    expect(showsLine("geneDiagram.eyesUnderW")).toBe(true);
    expect(showsLine("geneDiagram.twoReasons")).toBe(false);
    expect(announcer.getState().text).toBe(
      "KIT (white), first allele: W, dominant white. Hidden in this cat: O (orange), B (brown), D (dilute), Ti (ticked), T (tabby), Sp (spotted), A (agouti) and I (silver).",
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
    expect(heard(boxOf("C"))).toBe("C (colour), TYR");
    const line = [...container.querySelectorAll("p")].find((p) =>
      p.textContent.startsWith("This cat is white because of"),
    );
    expect(line?.textContent).toContain("cs/cs and cs/c make them blue");
    expect(line?.textContent).toContain("for cb/cb or cb/c under white");
  });

  test("O/Y: B's box says hidden in this cat [inferred]", () => {
    drawIndex();
    pressUntil("O (orange), allele on the X", "O");
    expect(heard(boxOf("B"))).toBe(
      "B (brown), TYRP1, hidden in this cat [inferred]",
    );
    expect(boxOf("B").textContent).toContain("[inferred]");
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
      "A (agouti), second allele: a, non-agouti. Hidden in the orange patches: B (brown) [inferred] and A (agouti). Hidden in the non-orange patches: Ti (ticked), T (tabby) and Sp (spotted).",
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
