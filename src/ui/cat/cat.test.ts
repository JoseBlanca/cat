// @vitest-environment jsdom
/**
 * The cat drawn by React in jsdom (`docs/specs/render/plan-cat.md`,
 * section 7): two cats in one document share no id, every reference of
 * each resolves inside its own cat after the first plan and again after a
 * second, a second plan changes attributes without replacing the root
 * `<svg>`, and the title and description are in place and named. The
 * pixels are the browsers' and are seen in the flows of e2e/.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import type { Autosomes, SexChromosomes } from "../../core/genotype.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { type CatPlan, planCat } from "../../render/planCat.ts";
import { Cat } from "./Cat.tsx";
import { catPalette } from "./catPalette.ts";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

const WILD: Autosomes = {
  A: ["A", "A"],
  B: ["B", "B"],
  C: ["C", "C"],
  D: ["D", "D"],
  I: ["i", "i"],
  T: ["TM", "TM"],
  Ti: ["Tiwt", "Tiwt"],
  Sp: ["sp", "sp"],
  KIT: ["wwt", "wwt"],
  L: ["L", "L"],
};

/** The plan of a cat wild type but at the pairs given, with a seed. */
function plan(
  changes: Partial<Autosomes>,
  sexChromosomes: SexChromosomes,
  seed: number,
): CatPlan {
  return planCat(
    phenotype(
      reactionNorm({ autosomes: { ...WILD, ...changes }, sexChromosomes }),
      { seed },
    ),
    catPalette(),
  );
}

const MALE: SexChromosomes = { complement: "XY", x: [{ O: "o" }] };
const TORTIE: SexChromosomes = {
  complement: "XX",
  x: [{ O: "O" }, { O: "o" }],
};
/** A long-haired calico, which uses the tortie mask, the white mask and the long clip. */
const CALICO = plan(
  { A: ["a", "a"], KIT: ["S", "wwt"], L: ["l", "l"] },
  TORTIE,
  1,
);
/** A gloved blotched tabby, which uses the gloves mask and another pattern. */
const GLOVED = plan({ KIT: ["wg", "wg"], T: ["tb", "tb"] }, MALE, 2);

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

/** Draws two cats side by side, each with its plan. */
function drawTwo(first: CatPlan, second: CatPlan): void {
  act(() => {
    root.render(
      createElement(
        "div",
        null,
        createElement(Cat, {
          key: "one",
          plan: first,
          name: "one",
          description: "first",
        }),
        createElement(Cat, {
          key: "two",
          plan: second,
          name: "two",
          description: "second",
        }),
      ),
    );
  });
}

/** The root `<svg>` of each cat drawn. */
function cats(): SVGSVGElement[] {
  return [...container.querySelectorAll("svg")].filter(
    (svg) => svg.parentElement?.tagName === "DIV",
  );
}

/** The ids that each `url(#…)` and `href="#…"` inside an element names. */
function references(svg: Element): string[] {
  const found: string[] = [];
  for (const element of [svg, ...svg.querySelectorAll("*")]) {
    for (const attribute of element.attributes) {
      for (const match of attribute.value.matchAll(/url\(#([^)]+)\)/g)) {
        if (match[1] !== undefined) found.push(match[1]);
      }
      if (
        (attribute.localName === "href" || attribute.name === "xlink:href") &&
        attribute.value.startsWith("#")
      ) {
        found.push(attribute.value.slice(1));
      }
    }
  }
  return found;
}

/** Each cat's references resolve to an element inside that same cat. */
function expectReferencesInside(svgs: readonly SVGSVGElement[]): void {
  for (const svg of svgs) {
    const names = references(svg);
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const target = document.getElementById(name);
      expect(target, name).not.toBeNull();
      expect(svg.contains(target), name).toBe(true);
    }
  }
}

describe("Cat, two on one page", () => {
  test("share no id, and every reference resolves inside its own cat", () => {
    drawTwo(CALICO, GLOVED);
    const svgs = cats();
    expect(svgs).toHaveLength(2);
    const ids = [...container.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    expect(ids.length).toBeGreaterThan(50);
    expect(new Set(ids).size).toBe(ids.length);
    expectReferencesInside(svgs);
  });

  test("after a second plan, the same root svg, and the references still resolve inside", () => {
    drawTwo(CALICO, GLOVED);
    const before = cats();
    drawTwo(GLOVED, CALICO);
    const after = cats();
    expect(after[0]).toBe(before[0]);
    expect(after[1]).toBe(before[1]);
    expectReferencesInside(after);
    const ids = [...container.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    expect(new Set(ids).size).toBe(ids.length);
  });

  test("a second plan changes the attributes the plan gives", () => {
    drawTwo(CALICO, GLOVED);
    drawTwo(GLOVED, CALICO);
    const [first] = cats();
    if (first === undefined) throw new Error("no cat");
    const suffix = first.id.replace("cat", "");
    const part = (id: string): Element | null =>
      first.querySelector(`[id="${id}${suffix}"]`);
    expect(part("layer-white")?.getAttribute("mask")).toBe(
      `url(#mask-gloves${suffix})`,
    );
    expect(part("layer-tortie")?.getAttribute("display")).toBe("none");
    expect(part("tortie-blobs")?.children).toHaveLength(0);
    expect(part("use-pattern")?.getAttribute("href")).toBe(
      `#pattern-blotched${suffix}`,
    );
    expect(part("coat")?.getAttribute("clip-path")).toBe(
      `url(#silhouette-short${suffix})`,
    );
    expect(part("outline-long")?.getAttribute("display")).toBe("none");
    expect(first.style.getPropertyValue("--ground")).toBe(
      GLOVED.properties["--ground"],
    );
  });

  test("the calico's white filter and blobs are the plan's", () => {
    drawTwo(CALICO, GLOVED);
    const [first] = cats();
    if (first === undefined) throw new Error("no cat");
    const suffix = first.id.replace("cat", "");
    const part = (id: string): Element | null =>
      first.querySelector(`[id="${id}${suffix}"]`);
    if (CALICO.white?.kind !== "graded") throw new Error("expected graded");
    expect(part("white-threshold-func")?.getAttribute("intercept")).toBe(
      CALICO.white.intercept,
    );
    expect(part("white-noise")?.getAttribute("seed")).toBe(
      String(CALICO.white.noiseSeed),
    );
    expect(
      [...(part("tortie-blobs")?.children ?? [])].map((blob) =>
        blob.getAttribute("d"),
      ),
    ).toEqual(CALICO.tortieBlobs);
    expect(part("coat")?.getAttribute("clip-path")).toBe(
      `url(#silhouette-long${suffix})`,
    );
  });

  test("each cat is one picture, named by its title and described by its desc", () => {
    drawTwo(CALICO, GLOVED);
    for (const [index, svg] of cats().entries()) {
      expect(svg.getAttribute("role")).toBe("img");
      const title = document.getElementById(
        svg.getAttribute("aria-labelledby") ?? "",
      );
      const desc = document.getElementById(
        svg.getAttribute("aria-describedby") ?? "",
      );
      expect(title?.tagName).toBe("title");
      expect(desc?.tagName).toBe("desc");
      expect(title?.textContent).toBe(index === 0 ? "one" : "two");
      expect(desc?.textContent).toBe(index === 0 ? "first" : "second");
      expect(svg.querySelectorAll("title")).toHaveLength(1);
    }
  });

  test("a cat inside a button is hidden from screen readers, with no name, and its references still resolve inside it", () => {
    act(() => {
      root.render(
        createElement(
          "div",
          null,
          createElement(Cat, {
            key: "main",
            plan: CALICO,
            name: "main",
            description: "the main cat",
          }),
          createElement(Cat, { key: "small", plan: CALICO, inButton: true }),
        ),
      );
    });
    const [main, small] = cats();
    expect(main?.getAttribute("role")).toBe("img");
    expect(main?.hasAttribute("aria-hidden")).toBe(false);
    expect(small?.getAttribute("aria-hidden")).toBe("true");
    for (const name of ["role", "aria-labelledby", "aria-describedby"]) {
      expect(small?.hasAttribute(name), name).toBe(false);
    }
    expect(small?.querySelector("title")?.textContent).toBe("");
    expect(small?.querySelector("desc")?.textContent).toBe("");
    expectReferencesInside(cats());
  });
});
