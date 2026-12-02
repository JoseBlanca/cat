// @vitest-environment jsdom
/**
 * The genotype editor's markup (`docs/specs/ui/genotype-editor.md`,
 * section 5): two editors on one page, as the cross will have them for the
 * mother and the father, have no id in common and no two toggles with the
 * same accessible name; a toggle's name reads with the allele's name; a
 * press, Enter, Space and the arrows move a toggle through the alleles in
 * order of dominance, both ways, the last going back to the first; the
 * blocks are groups named by their headings, holding their rows in order;
 * no row has a note of an assumed dominance, which waits for the gene
 * pages. What the keyboard and the pointer do in a real browser is tested
 * in the flows of e2e/.
 */
import { act, createElement, type ReactElement, useState } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import ui from "../../data/i18n/ui.json";
import {
  type Genotype,
  wildType,
  type XChromosome,
} from "../../core/genotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { createAnnouncer } from "../shell/announcer.ts";
import { AnnouncerContext } from "../shell/announcerContext.ts";
import { plainMessage } from "../text/formatMessage.tsx";
import { GeneSummary } from "./GeneSummary.tsx";
import { GenotypeEditor, type LocusEvent } from "./GenotypeEditor.tsx";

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

/** The toggles drawn: the buttons named by a hidden element, not by an aria-label. */
function toggles(): Element[] {
  return [...container.querySelectorAll("button[aria-labelledby]")];
}

/** The toggles whose accessible name starts with `label`. */
function togglesOf(label: string): Element[] {
  return toggles().filter((toggle) => accessibleName(toggle).startsWith(label));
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
    "in %s, no two toggles have the same accessible name, and each names its parent",
    (language) => {
      drawParents(language);
      // The mother: two X at O and two alleles at each of ten loci; the
      // father: one X; no toggle of the complement in either.
      expect(toggles()).toHaveLength(22 + 21);
      const names = toggles().map(accessibleName);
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

  test("a fixed complement is shown as text, with no toggle", () => {
    drawParents("en");
    expect(container.textContent).toContain("XX, female");
    expect(container.textContent).toContain("XY, male");
    expect(togglesOf("Mother: Sex chromosomes")).toHaveLength(0);
  });
});

describe("the builder's editor", () => {
  test("each block is a group named by its heading, holding its rows in order", () => {
    drawOne(wildType("XY"));
    const blocks = [...container.querySelectorAll('[role="group"]')].filter(
      (group) => group.querySelector(":scope > h3") !== null,
    );
    const rowsOf = (block: Element): string[] =>
      [...block.querySelectorAll('[role="group"]')].map(accessibleName);
    expect(
      blocks.map((block) => [accessibleName(block), rowsOf(block)]),
    ).toEqual([
      ["Sex chromosomes", []],
      [
        "Pigment colour",
        ["O (orange)", "B (brown)", "C (colour)", "D (dilute)", "I (silver)"],
      ],
      ["Pattern", ["A (agouti)", "T (tabby)", "Ti (ticked)", "Sp (spotted)"]],
      ["White", ["KIT (white)"]],
      ["Hair", ["L (long hair)"]],
    ]);
    const [complement] = blocks;
    expect(complement && togglesOf("Sex chromosomes")[0]).toBeDefined();
    expect(complement?.contains(togglesOf("Sex chromosomes")[0] ?? null)).toBe(
      true,
    );
  });

  test("each toggle's name starts with its row's label, and the toggles follow the blocks", () => {
    drawOne(wildType("XY"));
    expect(togglesOf("Sex chromosomes")).toHaveLength(1);
    expect(togglesOf("O (orange), allele on the X")).toHaveLength(1);
    expect(togglesOf("A (agouti), first allele")).toHaveLength(1);
    expect(togglesOf("A (agouti), second allele")).toHaveLength(1);
    expect(toggles()).toHaveLength(1 + 1 + 20);
    expect(
      toggles()
        .map((toggle) => accessibleName(toggle).split(" (")[0])
        .filter((_, index) => index % 2 === 0),
    ).toEqual([
      "Sex chromosomes: XY, male",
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
    ]);
  });

  test("a toggle's name reads with the allele's name: a, non-agouti", () => {
    const genotype = wildType("XY");
    drawOne({
      ...genotype,
      autosomes: { ...genotype.autosomes, A: ["A", "a"], C: ["cs", "C"] },
    });
    const [second] = togglesOf("A (agouti), second allele");
    expect(second && accessibleName(second)).toBe(
      "A (agouti), second allele: a, non-agouti",
    );
    const [first] = togglesOf("C (colour), first allele");
    expect(first && accessibleName(first)).toBe(
      "C (colour), first allele: cs, colourpoint (Siamese)",
    );
    const [complement] = togglesOf("Sex chromosomes");
    expect(complement && accessibleName(complement)).toBe(
      "Sex chromosomes: XY, male",
    );
  });

  test("the Y of a male reads as a Y that carries no allele of O", () => {
    drawOne(wildType("XY"));
    expect(readText(container)).toContain("Y: carries no allele of O");
    expect(readText(container)).not.toContain("/");
  });

  test.each([
    ["S", "wg"],
    ["wg", "S"],
    ["S", "S"],
  ] as const)(
    "no row has a note of an assumed dominance, and no toggle a description, for KIT %s/%s",
    (first, second) => {
      const genotype = wildType("XY");
      drawOne({
        ...genotype,
        autosomes: { ...genotype.autosomes, KIT: [first, second] },
      });
      for (const toggle of toggles()) {
        expect(toggle.hasAttribute("aria-describedby")).toBe(false);
      }
      expect(container.textContent).not.toContain("assumed");
      expect(container.textContent).not.toContain("gene unknown");
    },
  );
});

/**
 * The builder's editor with the page's state: each change is kept and
 * drawn again, as the builder does.
 */
function Stateful({
  first,
  language = "en",
}: {
  readonly first: Genotype;
  readonly language?: "es" | "en";
}): ReactElement {
  const [state, setState] = useState<{
    genotype: Genotype;
    spare: XChromosome | null;
  }>({ genotype: first, spare: null });
  return createElement(GenotypeEditor, {
    value: state.genotype,
    spare: state.spare,
    onChange: (genotype, spare) => {
      setState({ genotype, spare });
    },
    complements: ["XY", "XX", "XXY"],
    language,
  });
}

/** The toggle whose name starts with `label`, as it is now. */
function toggleOf(label: string): HTMLElement {
  const [found] = togglesOf(label);
  if (!(found instanceof HTMLElement)) throw new Error(`no toggle ${label}`);
  return found;
}

/** What the toggle whose name starts with `label` shows, as its name reads it after the colon. */
function shownBy(label: string): string {
  return accessibleName(toggleOf(label)).slice(`${label}: `.length);
}

describe("a toggle goes through the alleles in order of dominance", () => {
  const C1 = "C (colour), first allele";

  test("a press moves it forward, and the last goes back to the first: C, cb, cs, c, C", () => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    const seen = [shownBy(C1)];
    for (let press = 0; press < 4; press += 1) {
      act(() => {
        toggleOf(C1).click();
      });
      seen.push(shownBy(C1));
    }
    expect(seen).toEqual([
      "C, full colour",
      "cb, sepia (Burmese)",
      "cs, colourpoint (Siamese)",
      "c, albino",
      "C, full colour",
    ]);
    // The second allele is left as it was.
    expect(shownBy("C (colour), second allele")).toBe("C, full colour");
  });

  test.each([
    ["Enter", "a, non-agouti"],
    [" ", "a, non-agouti"],
    ["ArrowRight", "a, non-agouti"],
    ["ArrowDown", "a, non-agouti"],
    ["ArrowLeft", "a, non-agouti"],
    ["ArrowUp", "a, non-agouti"],
  ])("%j on A moves it to a, the only other allele", (key, shown) => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    press(toggleOf("A (agouti), first allele"), key);
    expect(shownBy("A (agouti), first allele")).toBe(shown);
  });

  test("the right and down arrows go forward, the left and up arrows back, the first going back to the last", () => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    const seen: string[] = [];
    for (const key of ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"]) {
      press(toggleOf(C1), key);
      seen.push(shownBy(C1));
    }
    expect(seen).toEqual([
      "c, albino",
      "cs, colourpoint (Siamese)",
      "c, albino",
      "C, full colour",
    ]);
  });

  test("the sex chromosomes go in the builder's order, XY, XX, XXY and XY again, and an O/o female made XY and XX again is O/o", () => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    const complement = "Sex chromosomes";
    act(() => {
      toggleOf(complement).click();
    });
    // One press from the first cat gives a female.
    expect(shownBy(complement)).toBe("XX, female");
    // O/o, whatever the new X carried.
    for (const [row, wanted] of [
      ["O (orange), first X", "O, orange"],
      ["O (orange), second X", "o, non-orange"],
    ] as const) {
      if (shownBy(row) !== wanted) press(toggleOf(row), "ArrowRight");
      expect(shownBy(row)).toBe(wanted);
    }
    const seen = [shownBy(complement)];
    for (let step = 0; step < 3; step += 1) {
      act(() => {
        toggleOf(complement).click();
      });
      seen.push(shownBy(complement));
    }
    expect(seen).toEqual([
      "XX, female",
      "XXY, male with an extra X chromosome",
      "XY, male",
      "XX, female",
    ]);
    expect(shownBy("O (orange), first X")).toBe("O, orange");
    expect(shownBy("O (orange), second X")).toBe("o, non-orange");
    press(toggleOf(complement), "ArrowLeft");
    expect(shownBy(complement)).toBe("XY, male");
  });

  test("each press calls onChange once, with the whole genotype and the toggle's new name", () => {
    const calls: Genotype[] = [];
    const names: string[] = [];
    draw(
      createElement(GenotypeEditor, {
        value: wildType("XY"),
        spare: null,
        onChange: (next, _spare, pressed) => {
          calls.push(next);
          names.push(pressed.text);
        },
        complements: ["XX", "XY", "XXY"],
        language: "en",
      }),
    );
    act(() => {
      toggleOf("KIT (white), second allele").click();
    });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.autosomes.KIT).toEqual(["wwt", "wg"]);
    expect(names).toEqual(["KIT (white), second allele: wg, gloves"]);
  });
});

describe("after a press, on a narrow screen", () => {
  /** The line under a row that names its alleles after a press, or null. */
  function lineOf(row: string): string | null {
    const found = [...group(row).querySelectorAll(":scope > p")];
    return found.length === 0 ? null : (found[0]?.textContent ?? null);
  }

  test("a line under the row names both alleles and marks the hidden one; it goes when another row is pressed", () => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    expect(lineOf("C (colour)")).toBeNull();
    act(() => {
      toggleOf("C (colour), first allele").click();
    });
    expect(lineOf("C (colour)")).toBe(
      "cb sepia (Burmese) (hidden) · C full colour",
    );
    act(() => {
      toggleOf("A (agouti), second allele").click();
    });
    expect(lineOf("C (colour)")).toBeNull();
    expect(lineOf("A (agouti)")).toBe("A agouti · a non-agouti (hidden)");
  });

  /** A wild-type XY cat with an O allele on its X and the pairs given. */
  function orangeMaleWith(changes: Partial<Genotype["autosomes"]>): Genotype {
    const genotype = wildType("XY");
    return {
      autosomes: { ...genotype.autosomes, ...changes },
      sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
    };
  }

  test.each([
    [
      "en",
      "B (brown), first allele",
      "B (brown)",
      "b chocolate (hidden) [inferred] · B black (hidden) [inferred]",
    ],
    [
      "es",
      "B (marrón), primer alelo",
      "B (marrón)",
      "b chocolate (oculto) [deducido] · B negro (oculto) [deducido]",
    ],
  ] as const)(
    "in %s, B hidden by an orange coat carries the mark inferred",
    (language, toggle, row, line) => {
      draw(
        createElement(Stateful, {
          first: orangeMaleWith({}),
          language,
        }),
      );
      act(() => {
        toggleOf(toggle).click();
      });
      expect(lineOf(row)).toBe(line);
    },
  );

  test.each([
    [
      "en",
      "KIT (white), second allele",
      "KIT (white)",
      "W dominant white · w+ no white (hidden in the coat; it changes the odds of blue eyes) [suggested by the data]",
    ],
    [
      "es",
      "KIT (blanco), segundo alelo",
      "KIT (blanco)",
      "W blanco dominante · w+ sin blanco (oculto en el pelaje; cambia la probabilidad de ojos azules) [sugerido por los datos]",
    ],
  ] as const)(
    "in %s, the partner of a single W changes the odds of blue eyes, suggested",
    (language, toggle, row, line) => {
      const genotype = wildType("XY");
      draw(
        createElement(Stateful, {
          first: {
            ...genotype,
            autosomes: { ...genotype.autosomes, KIT: ["W", "S"] },
          },
          language,
        }),
      );
      act(() => {
        toggleOf(toggle).click();
      });
      expect(lineOf(row)).toBe(line);
    },
  );

  test.each([
    [
      "en",
      "C (colour), second allele",
      "C (colour)",
      "C full colour (hidden in the coat; it acts on the eyes) [shown in cats] · cb sepia (Burmese) (hidden)",
    ],
    [
      "es",
      "C (color), segundo alelo",
      "C (color)",
      "C color completo (oculto en el pelaje; actúa sobre los ojos) [demostrado en gatos] · cb sepia (burmés) (oculto)",
    ],
  ] as const)(
    "in %s, C under W is hidden in the coat and acts on the eyes, shown in cats",
    (language, toggle, row, line) => {
      const genotype = wildType("XY");
      draw(
        createElement(Stateful, {
          first: {
            ...genotype,
            autosomes: { ...genotype.autosomes, KIT: ["W", "wwt"] },
          },
          language,
        }),
      );
      act(() => {
        toggleOf(toggle).click();
      });
      expect(lineOf(row)).toBe(line);
    },
  );

  test("the line goes when the row's summary opens, and the sex chromosomes leave none", () => {
    draw(createElement(Stateful, { first: wildType("XY") }));
    act(() => {
      toggleOf("O (orange), allele on the X").click();
    });
    expect(lineOf("O (orange)")).toBe("O orange");
    const narrow = infoButtons().narrow.find(
      (button) =>
        button.getAttribute("aria-label") === "About locus O (orange)",
    );
    act(() => {
      narrow?.click();
    });
    expect(lineOf("O (orange)")).toBeNull();
    act(() => {
      toggleOf("Sex chromosomes").click();
    });
    expect(container.querySelectorAll('[role="group"] > p')).toHaveLength(0);
  });
});

describe("a toggle's name and the editor's description", () => {
  test("the element that names a toggle is hidden, so that reading mode does not read it twice", () => {
    drawOne(wildType("XY"));
    for (const toggle of toggles()) {
      const id = toggle.getAttribute("aria-labelledby") ?? "";
      expect(document.getElementById(id)?.hidden).toBe(true);
    }
  });

  test("the editor's group is described by the text the page names", () => {
    draw(
      createElement("p", { id: "hint" }, "Click an allele"),
      createElement(GenotypeEditor, {
        value: wildType("XY"),
        spare: null,
        onChange: () => undefined,
        complements: ["XY"],
        language: "en",
        describedBy: "hint",
      }),
    );
    const editor = container.querySelector('[role="group"][aria-label]');
    expect(editor?.getAttribute("aria-describedby")).toBe("hint");
    for (const toggle of toggles()) {
      expect(toggle.hasAttribute("aria-describedby")).toBe(false);
    }
  });
});

describe("a value the editor does not offer", () => {
  test("an XXY cat given to an editor that offers XX alone throws a defect", () => {
    // act passes on what the render threw.
    expect(() => {
      draw(
        createElement(GenotypeEditor, {
          value: wildType("XXY"),
          spare: null,
          onChange: () => undefined,
          complements: ["XX"],
          language: "en",
        }),
      );
    }).toThrow(
      /^cat_coat defect: the editor was given an XXY cat, and offers XX\.$/,
    );
  });
});

/** What the editor reported: each locus the user moved to, and by what. */
type Moves = [LocusId, LocusEvent][];

/** Draws the builder's editor for a genotype, recording its moves to a locus. */
function drawRecording(value: Genotype): Moves {
  const moves: Moves = [];
  draw(
    createElement(GenotypeEditor, {
      value,
      spare: null,
      onChange: () => undefined,
      complements: ["XX", "XY", "XXY"],
      language: "en",
      onLocusActive: (locus, by) => {
        moves.push([locus, by]);
      },
    }),
  );
  return moves;
}

/** The group of a row or a block by its name. */
function group(name: string): Element {
  const found = [...container.querySelectorAll('[role="group"]')].find(
    (element) => accessibleName(element) === name,
  );
  if (found === undefined) throw new Error(`no group ${name}`);
  return found;
}

/** A pointer moving into an element, as the browser sends it. */
function pointerEnter(element: Element, pointerType: string): void {
  act(() => {
    element.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerType }),
    );
  });
}

/** A pointer leaving an element, as the browser sends it. */
function pointerLeave(element: Element, pointerType: string): void {
  act(() => {
    element.dispatchEvent(
      new PointerEvent("pointerout", {
        bubbles: true,
        pointerType,
        relatedTarget: document.body,
      }),
    );
    element.dispatchEvent(
      new PointerEvent("pointerleave", { bubbles: false, pointerType }),
    );
  });
}

/** The time passing, by `ms` milliseconds, on the fake clock. */
function wait(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

/** A key pressed on a control. */
function press(element: Element, key: string): void {
  act(() => {
    element.dispatchEvent(new KeyboardEvent("keydown", { bubbles: true, key }));
    element.dispatchEvent(new KeyboardEvent("keyup", { bubbles: true, key }));
  });
}

/** The info buttons: the wide ones, plain, and the narrow ones, disclosures. */
function infoButtons(): { wide: HTMLElement[]; narrow: HTMLElement[] } {
  const all = [
    ...container.querySelectorAll<HTMLElement>("button[aria-label]"),
  ].filter(
    (button) => button.getAttribute("aria-label")?.includes("About") === true,
  );
  return {
    wide: all.filter((button) => !button.hasAttribute("aria-expanded")),
    narrow: all.filter((button) => button.hasAttribute("aria-expanded")),
  };
}

describe("the locus the user moved to (section 7)", () => {
  test("a change of an allele reports its locus; the focus of a toggle alone does not", () => {
    const moves = drawRecording(wildType("XY"));
    const [first] = togglesOf("C (colour), first allele");
    if (!(first instanceof HTMLElement)) throw new Error("no toggle");
    act(() => {
      first.focus();
    });
    expect(moves).toEqual([]);
    press(first, "ArrowRight");
    expect(moves).toEqual([["C", "change"]]);
  });

  test("a change of the complement reports O", () => {
    const moves = drawRecording(wildType("XY"));
    const [complement] = togglesOf("Sex chromosomes");
    if (complement === undefined) throw new Error("no toggle");
    press(complement, "ArrowRight");
    expect(moves).toEqual([["O", "change"]]);
  });

  test("a mouse resting in a row reports its locus; a touch, a pen, a block's heading and the sex chromosomes do not", () => {
    vi.useFakeTimers();
    try {
      const moves = drawRecording(wildType("XY"));
      pointerEnter(group("KIT (white)"), "touch");
      pointerEnter(group("KIT (white)"), "pen");
      pointerEnter(group("Sex chromosomes"), "mouse");
      const heading = group("Pattern").querySelector("h3");
      if (heading === null) throw new Error("no heading");
      pointerEnter(heading, "mouse");
      wait(1000);
      expect(moves).toEqual([]);
      pointerEnter(group("KIT (white)"), "mouse");
      wait(249);
      expect(moves).toEqual([]);
      wait(1);
      expect(moves).toEqual([["KIT", "pointer"]]);
    } finally {
      vi.useRealTimers();
    }
  });

  test("a mouse crossing rows without resting reports none of them; a change stays immediate", () => {
    vi.useFakeTimers();
    try {
      const moves = drawRecording(wildType("XY"));
      const [first] = togglesOf("C (colour), first allele");
      if (first === undefined) throw new Error("no toggle");
      press(first, "ArrowRight");
      expect(moves).toEqual([["C", "change"]]);
      for (const name of ["A (agouti)", "T (tabby)", "Ti (ticked)"]) {
        pointerEnter(group(name), "mouse");
        wait(100);
        pointerLeave(group(name), "mouse");
      }
      wait(1000);
      expect(moves).toEqual([["C", "change"]]);
    } finally {
      vi.useRealTimers();
    }
  });

  test("the wide info button reports its locus by the button; the narrow one opens the summary under its row", () => {
    const moves = drawRecording(wildType("XY"));
    const { wide, narrow } = infoButtons();
    const aWide = wide.find(
      (button) =>
        button.getAttribute("aria-label") === "About locus A (agouti)",
    );
    act(() => {
      aWide?.click();
    });
    expect(moves).toEqual([["A", "info"]]);
    const aNarrow = narrow.find(
      (button) =>
        button.getAttribute("aria-label") === "About locus A (agouti)",
    );
    expect(aNarrow?.getAttribute("aria-expanded")).toBe("false");
    act(() => {
      aNarrow?.click();
    });
    expect(aNarrow?.getAttribute("aria-expanded")).toBe("true");
    const summary = document.getElementById(
      aNarrow?.getAttribute("aria-controls") ?? "",
    );
    expect(summary?.querySelector("h4 > a")?.getAttribute("aria-label")).toBe(
      "Locus A (agouti)",
    );
    expect(group("A (agouti)").contains(summary)).toBe(true);
    act(() => {
      aNarrow?.click();
    });
    expect(aNarrow?.getAttribute("aria-expanded")).toBe("false");
    expect(summary?.isConnected).toBe(false);
  });

  test("every locus has an info button per width, named after it, unique across two editors", () => {
    drawParents("en");
    const { wide, narrow } = infoButtons();
    expect(wide).toHaveLength(22);
    expect(narrow).toHaveLength(22);
    for (const buttons of [wide, narrow]) {
      const names = buttons.map((button) => button.getAttribute("aria-label"));
      expect(new Set(names).size).toBe(22);
      expect(names).toContain("Mother: About locus O (orange)");
      expect(names).toContain("Father: About locus L (long hair)");
    }
  });
});

describe("the summary of a gene", () => {
  /** Draws the summary of a locus for a genotype, in English unless said. */
  function drawSummary(
    locus: LocusId,
    value: Genotype,
    language: "es" | "en" = "en",
  ): void {
    draw(
      createElement(GeneSummary, {
        locus,
        genotype: value,
        language,
        headingLevel: 3,
      }),
    );
  }

  /** The mark of each allele marked as this cat's: "b: in this cat, hidden [inferred]". */
  function marksOf(): string[] {
    return [...container.querySelectorAll("li")].flatMap((item) => {
      const head = item.querySelector("p");
      const [symbol, mark] = [
        ...(head?.querySelectorAll(":scope > span") ?? []),
      ].map((span) => span.textContent);
      return mark === undefined ? [] : [`${symbol ?? ""}: ${mark}`];
    });
  }

  /** A genotype wild type, XY, but at the pairs given. */
  function catWith(changes: Partial<Genotype["autosomes"]>): Genotype {
    const genotype = wildType("XY");
    return { ...genotype, autosomes: { ...genotype.autosomes, ...changes } };
  }

  /**
   * The alleles of the summary marked as this cat's, by their symbol,
   * as "a:shows" or "a:hidden".
   */
  function carried(): string[] {
    return [...container.querySelectorAll("li")]
      .filter((item) => item.textContent.includes("in this cat"))
      .map(
        (item) =>
          `${item.querySelector("p span")?.textContent ?? ""}:${
            item.textContent.includes("in this cat, hidden")
              ? "hidden"
              : "shows"
          }`,
      );
  }

  test("an XY cat with O reads This cat: O/Y, and O is marked", () => {
    const genotype = wildType("XY");
    drawSummary("O", {
      ...genotype,
      sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
    });
    expect(container.textContent).toContain("This cat: O/Y");
    expect(carried()).toEqual(["O:shows"]);
  });

  test("an XXY cat reads its two X and its Y, both shown", () => {
    const genotype = wildType("XY");
    drawSummary("O", {
      ...genotype,
      sexChromosomes: { complement: "XXY", x: [{ O: "O" }, { O: "o" }] },
    });
    expect(container.textContent).toContain("This cat: O/o/Y");
    expect(carried()).toEqual(["O:shows", "o:shows"]);
  });

  test("A/a marks A in this cat, and a in this cat, hidden", () => {
    drawSummary("A", catWith({ A: ["a", "A"] }));
    expect(carried()).toEqual(["A:shows", "a:hidden"]);
  });

  test("W/w+ hides both alleles of B, and w+ at KIT", () => {
    const genotype = catWith({ KIT: ["W", "wwt"], B: ["B", "b"] });
    drawSummary("B", genotype);
    expect(carried()).toEqual(["B:hidden", "b:hidden"]);
    drawSummary("KIT", genotype);
    expect(carried()).toEqual(["W:shows", "w+:hidden"]);
  });

  test("W/w+ c/c: KIT and C each say the cat is white for two reasons; c/c alone does not", () => {
    const both = catWith({ KIT: ["W", "wwt"], C: ["c", "c"] });
    const line =
      "White for two reasons: no pigment cells (KIT) and no enzyme (TYR).";
    drawSummary("KIT", both);
    expect(container.textContent).toContain(line);
    expect(carried()).toEqual(["W:shows", "w+:hidden"]);
    drawSummary("C", both);
    expect(container.textContent).toContain(line);
    expect(carried()).toEqual(["c:shows"]);
    drawSummary("B", both);
    expect(container.textContent).not.toContain(line);
    drawSummary("C", catWith({ C: ["c", "c"] }));
    expect(container.textContent).not.toContain(line);
  });

  test.each([
    [
      "en",
      "w+: in this cat, hidden in the coat; it changes the odds of blue eyes [suggested by the data]",
    ],
    [
      "es",
      "w+: en este gato, oculto en el pelaje; cambia la probabilidad de ojos azules [sugerido por los datos]",
    ],
  ] as const)(
    "in %s, W/w+ marks w+ hidden in the coat, changing the odds of blue eyes, suggested",
    (language, partner) => {
      drawSummary("KIT", catWith({ KIT: ["W", "wwt"] }), language);
      expect(marksOf()).toEqual([
        language === "en" ? "W: in this cat" : "W: en este gato",
        partner,
      ]);
    },
  );

  test.each([
    [
      "en",
      [
        "C: in this cat, hidden in the coat; it acts on the eyes [shown in cats]",
        "cs: in this cat, hidden",
      ],
    ],
    [
      "es",
      [
        "C: en este gato, oculto en el pelaje; actúa sobre los ojos [demostrado en gatos]",
        "cs: en este gato, oculto",
      ],
    ],
  ] as const)(
    "in %s, W/w+ C/c^s marks C hidden in the coat, acting on the eyes, shown in cats",
    (language, expected) => {
      drawSummary(
        "C",
        catWith({ KIT: ["W", "wwt"], C: ["C", "cs"] }),
        language,
      );
      expect(marksOf()).toEqual(expected);
    },
  );

  test("W/w+ c^s/c^s marks w+ hidden alone, since TYR forces the eyes; W/W marks W", () => {
    drawSummary("KIT", catWith({ KIT: ["W", "wwt"], C: ["cs", "cs"] }));
    expect(marksOf()).toEqual(["W: in this cat", "w+: in this cat, hidden"]);
    drawSummary("KIT", catWith({ KIT: ["W", "W"] }));
    expect(marksOf()).toEqual(["W: in this cat"]);
  });

  test.each([
    ["en", "b: in this cat, hidden [inferred]"],
    ["es", "b: en este gato, oculto [deducido]"],
  ] as const)(
    "in %s, O/Y b/b marks b hidden, inferred; A hidden by orange carries no mark",
    (language, b) => {
      const genotype = wildType("XY");
      const red: Genotype = {
        autosomes: { ...genotype.autosomes, B: ["b", "b"], A: ["a", "a"] },
        sexChromosomes: { complement: "XY", x: [{ O: "O" }] },
      };
      drawSummary("B", red, language);
      expect(marksOf()).toEqual([b]);
      drawSummary("A", red, language);
      expect(marksOf()).toEqual([
        language === "en"
          ? "a: in this cat, hidden"
          : "a: en este gato, oculto",
      ]);
    },
  );

  test("c^s/c marks c hidden", () => {
    drawSummary("C", catWith({ C: ["cs", "c"] }));
    expect(carried()).toEqual(["cs:shows", "c:hidden"]);
  });

  test("a summary shows no chromosome, no status, no mark of uncertainty, no dominance and no line on the DNA", () => {
    drawSummary("Sp", catWith({ Sp: ["Sp", "sp"] }));
    const sp = container.textContent;
    expect(sp).not.toContain("Gene unknown");
    expect(sp).not.toContain("gene and location unknown");
    expect(sp).not.toContain("The order of dominance of this locus is assumed");
    expect(sp).not.toContain("It is assumed to be dominant");
    expect(sp).toContain("Spotted (dominant, assumed)");
    drawSummary("B", catWith({ B: ["b", "bl"] }));
    const b = container.textContent;
    expect(b).not.toContain("chromosome");
    expect(b).not.toContain("gene and variant known");
    expect(b).not.toContain("It is dominant over");
    expect(b).not.toContain("it is recessive");
    expect(b).not.toContain("stop codon");
    expect(b).toContain("With two copies: cinnamon, a light brown.");
    drawSummary("KIT", catWith({ KIT: ["S", "wg"] }));
    expect(container.textContent).not.toContain(
      "S is assumed to be dominant over wg",
    );
  });

  test("its heading is the one link, to the locus's page in the page's language, in a new tab", () => {
    // Vitest gives BASE_URL "/"; the site's base is set as the build sets it.
    vi.stubEnv("BASE_URL", "/cat_coat/");
    try {
      drawSummary("C", wildType("XY"));
      const links = container.querySelectorAll("a");
      expect(links).toHaveLength(1);
      const link = container.querySelector("h3 > a");
      expect(link).toBe(links[0]);
      expect(link?.getAttribute("href")).toBe("/cat_coat/gene/C/?lang=en");
      expect(link?.getAttribute("target")).toBe("_blank");
      // The heading is announced by the locus's name alone; that the link
      // opens a tab is its description (page.md, section 13).
      expect(link?.getAttribute("aria-label")).toBe("Locus C (colour)");
      expect(
        document.getElementById(link?.getAttribute("aria-describedby") ?? "")
          ?.textContent,
      ).toBe("(opens in a new tab)");
      draw(
        createElement(GeneSummary, {
          locus: "KIT",
          genotype: wildType("XY"),
          language: "es",
          headingLevel: 4,
        }),
      );
      const spanish = container.querySelector("h4 > a");
      expect(spanish?.getAttribute("href")).toBe("/cat_coat/gene/KIT/?lang=es");
      expect(spanish?.getAttribute("aria-label")).toBe("Locus KIT (blanco)");
      expect(
        document.getElementById(spanish?.getAttribute("aria-describedby") ?? "")
          ?.textContent,
      ).toBe("(se abre en una pestaña nueva)");
    } finally {
      vi.unstubAllEnvs();
    }
  });

  test("every appearance of a term is a button named by its word, closed", () => {
    drawSummary("C", wildType("XY"));
    const points = [...container.querySelectorAll("button")].filter(
      (button) => button.textContent === "points",
    );
    expect(points).toHaveLength(2);
    for (const button of points) {
      expect(button.getAttribute("aria-expanded")).toBe("false");
    }
  });
});

describe("an editor without info buttons, as the index of the gene pages draws it", () => {
  // docs/specs/apps/genes/diagram.md, section 4.
  test("infoButtons false leaves out the info buttons of every row; the builder's, with none given, keeps one per width", () => {
    draw(
      createElement(GenotypeEditor, {
        value: wildType("XY"),
        spare: null,
        onChange: () => undefined,
        complements: ["XY", "XX", "XXY"],
        language: "en",
        infoButtons: false,
      }),
    );
    expect(infoButtons()).toEqual({ wide: [], narrow: [] });
    expect(togglesOf("C (colour), first allele")).toHaveLength(1);
    draw(
      createElement(GenotypeEditor, {
        value: wildType("XY"),
        spare: null,
        onChange: () => undefined,
        complements: ["XY", "XX", "XXY"],
        language: "en",
      }),
    );
    expect(infoButtons().wide).toHaveLength(11);
    expect(infoButtons().narrow).toHaveLength(11);
  });
});
