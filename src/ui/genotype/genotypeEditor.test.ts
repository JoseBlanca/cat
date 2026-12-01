// @vitest-environment jsdom
/**
 * The genotype editor's markup (`docs/specs/ui/genotype-editor.md`,
 * section 5): two editors on one page, as the cross will have them for the
 * mother and the father, have no id in common and no two menus with the
 * same accessible name; a menu's value reads with the allele's name; the
 * notes of an assumed dominance are attached to their row's menus. The
 * options of the lists repeat by design and are not compared. What the
 * keyboard and the pointer do is tested in the browsers, in the flows of
 * e2e/.
 */
import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import ui from "../../data/i18n/ui.json";
import { type Genotype, wildType } from "../../core/genotype.ts";
import { createAnnouncer } from "../shell/announcer.ts";
import { AnnouncerContext } from "../shell/announcerContext.ts";
import { plainMessage } from "../text/formatMessage.tsx";
import { GenotypeEditor } from "./GenotypeEditor.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

let container: HTMLElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
});

/** Draws `elements` inside a page's announcer. */
function draw(...elements: ReactElement[]): void {
  act(() => {
    root.render(
      createElement(
        AnnouncerContext,
        { value: createAnnouncer() },
        createElement("div", null, ...elements),
      ),
    );
  });
}

/** Draws the mother's and the father's editors, in `language`. */
function drawParents(language: "es" | "en"): void {
  draw(
    createElement(GenotypeEditor, {
      value: wildType("XX"),
      spare: null,
      onChange: () => undefined,
      complements: ["XX"],
      instance: {
        name: plainMessage("Mother's genotype"),
        prefix: plainMessage("Mother"),
      },
      language,
    }),
    createElement(GenotypeEditor, {
      value: wildType("XY"),
      spare: null,
      onChange: () => undefined,
      complements: ["XY"],
      instance: {
        name: plainMessage("Father's genotype"),
        prefix: plainMessage("Father"),
      },
      language,
    }),
  );
}

/** Draws the builder's editor alone, for a genotype, in English. */
function drawOne(value: Genotype): void {
  draw(
    createElement(GenotypeEditor, {
      value,
      spare: null,
      onChange: () => undefined,
      complements: ["XX", "XY", "XXY"],
      language: "en",
    }),
  );
}

/** The text of a node as a screen reader reads it: without what is aria-hidden. */
function readText(node: Node): string {
  if (node instanceof Element && node.getAttribute("aria-hidden") === "true") {
    return "";
  }
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? "";
  }
  return [...node.childNodes].map(readText).join("");
}

/** The text of the elements an attribute names by id, joined as a screen reader joins them. */
function named(element: Element, attribute: string): string {
  return (element.getAttribute(attribute) ?? "")
    .split(/\s+/)
    .filter((id) => id !== "")
    .map((id) => {
      const target = document.getElementById(id);
      return target === null ? "" : readText(target);
    })
    .join(" ")
    .trim();
}

/** The accessible name of an element, from aria-labelledby or aria-label. */
function accessibleName(element: Element): string {
  return element.hasAttribute("aria-labelledby")
    ? named(element, "aria-labelledby")
    : (element.getAttribute("aria-label") ?? "");
}

/** The menus drawn: the buttons that open a list. */
function menus(): Element[] {
  return [...container.querySelectorAll('button[aria-haspopup="listbox"]')];
}

/** The menus whose accessible name starts with `label`. */
function menusOf(label: string): Element[] {
  return menus().filter((menu) => accessibleName(menu).startsWith(label));
}

describe("two genotype editors on one page", () => {
  test.each(["en", "es"] as const)("in %s, they share no id", (language) => {
    drawParents(language);
    const ids = [...container.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    expect(ids.length).toBeGreaterThan(40);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(["en", "es"] as const)(
    "in %s, no two menus have the same accessible name, and each names its parent",
    (language) => {
      drawParents(language);
      // The mother: two X at O and two alleles at each of ten loci; the
      // father: one X; no menu of the complement in either.
      expect(menus()).toHaveLength(22 + 21);
      const names = menus().map(accessibleName);
      expect(new Set(names).size).toBe(names.length);
      const prefix = (parent: string): string =>
        ui["genotypeEditor.prefixed"][language]
          .replace("{prefix}", parent)
          .replace("{name}", "");
      expect(
        names.filter((name) => name.startsWith(prefix("Mother"))),
      ).toHaveLength(22);
      expect(
        names.filter((name) => name.startsWith(prefix("Father"))),
      ).toHaveLength(21);
    },
  );

  test("each editor is a group named by its instance", () => {
    drawParents("en");
    const editors = [...container.querySelectorAll('[role="group"]')].filter(
      (group) => group.getAttribute("aria-label") !== null,
    );
    expect(editors.map(accessibleName)).toEqual([
      "Mother's genotype",
      "Father's genotype",
    ]);
  });

  test("a fixed complement is shown as text, with no menu", () => {
    drawParents("en");
    expect(container.textContent).toContain("XX, female");
    expect(container.textContent).toContain("XY, male");
    expect(menusOf("Mother: Sex chromosomes")).toHaveLength(0);
  });
});

describe("the builder's editor", () => {
  test("each row is a group named by its locus, and each menu's name starts with its row's", () => {
    drawOne(wildType("XY"));
    const rows = [...container.querySelectorAll('[role="group"]')]
      .map(accessibleName)
      .filter((name) => name.startsWith("Locus"));
    expect(rows).toEqual([
      "Locus O (orange)",
      "Locus A (agouti)",
      "Locus B (brown)",
      "Locus C (colour)",
      "Locus D (dilute)",
      "Locus I (silver; gene unknown)",
      "Locus T (tabby)",
      "Locus Ti (ticked)",
      "Locus Sp (spotted; gene unknown, possibly several)",
      "Locus KIT (white)",
      "Locus L (long hair)",
    ]);
    expect(menusOf("Sex chromosomes")).toHaveLength(1);
    expect(menusOf("Locus O (orange), allele on the X")).toHaveLength(1);
    expect(menusOf("Locus A (agouti), first allele")).toHaveLength(1);
    expect(menusOf("Locus A (agouti), second allele")).toHaveLength(1);
    expect(menus()).toHaveLength(1 + 1 + 20);
  });

  test("a menu's value reads with the allele's name: a, non-agouti", () => {
    const genotype = wildType("XY");
    drawOne({
      ...genotype,
      autosomes: { ...genotype.autosomes, A: ["A", "a"], C: ["cs", "C"] },
    });
    const [second] = menusOf("Locus A (agouti), second allele");
    expect(second && accessibleName(second)).toBe(
      "Locus A (agouti), second allele a, non-agouti",
    );
    const [first] = menusOf("Locus C (colour), first allele");
    expect(first && accessibleName(first)).toBe(
      "Locus C (colour), first allele cs, colourpoint (Siamese)",
    );
    const [complement] = menusOf("Sex chromosomes");
    expect(complement && accessibleName(complement)).toBe(
      "Sex chromosomes XY, male",
    );
  });

  test("the Y of a male reads as a Y that carries no allele of O", () => {
    drawOne(wildType("XY"));
    expect(readText(container)).toContain("Y: carries no allele of O");
    expect(readText(container)).not.toContain("/");
  });

  test("the Sp note is attached to both menus of Sp, always", () => {
    drawOne(wildType("XY"));
    const note =
      "The order of dominance of this locus is assumed; it has not been demonstrated.";
    const sp = menusOf("Locus Sp");
    expect(sp).toHaveLength(2);
    for (const menu of sp) {
      expect(named(menu, "aria-describedby")).toBe(note);
    }
    for (const menu of menusOf("Locus KIT")) {
      expect(menu.hasAttribute("aria-describedby")).toBe(false);
    }
  });

  test.each([
    ["S", "wg"],
    ["wg", "S"],
  ] as const)(
    "the KIT note is attached to both menus of KIT for %s/%s",
    (first, second) => {
      const genotype = wildType("XY");
      drawOne({
        ...genotype,
        autosomes: { ...genotype.autosomes, KIT: [first, second] },
      });
      const kit = menusOf("Locus KIT");
      expect(kit).toHaveLength(2);
      for (const menu of kit) {
        expect(named(menu, "aria-describedby")).toBe(
          "S is assumed to be dominant over wg; it has not been demonstrated.",
        );
      }
    },
  );

  test("there is no KIT note for S/S", () => {
    const genotype = wildType("XY");
    drawOne({
      ...genotype,
      autosomes: { ...genotype.autosomes, KIT: ["S", "S"] },
    });
    for (const menu of menusOf("Locus KIT")) {
      expect(menu.hasAttribute("aria-describedby")).toBe(false);
    }
    expect(container.textContent).not.toContain("assumed to be dominant");
  });
});
