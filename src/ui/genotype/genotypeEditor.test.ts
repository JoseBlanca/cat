// @vitest-environment jsdom
/**
 * Two genotype editors on one page, as the cross will have them for the
 * mother and the father (`docs/specs/ui/genotype-editor.md`, section 5):
 * no id in common, no two radio groups with the same accessible name, and
 * no two groups of radio buttons sharing the name that ties them
 * together. The radios of the alleles repeat by design and are not
 * compared. What the keyboard and the pointer do is tested in the
 * browsers, in the flows of e2e/.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { wildType } from "../../core/genotype.ts";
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

/** Draws the mother's and the father's editors, in `language`. */
function drawParents(language: "es" | "en"): void {
  act(() => {
    root.render(
      createElement(
        "div",
        null,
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
      ),
    );
  });
}

/** The accessible name of an element from aria-labelledby or aria-label, as a screen reader joins it. */
function accessibleName(element: Element): string {
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy !== null) {
    return labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
  }
  return element.getAttribute("aria-label") ?? "";
}

describe("two genotype editors on one page", () => {
  test.each(["en", "es"] as const)("in %s, they share no id", (language) => {
    drawParents(language);
    const ids = [...container.querySelectorAll("[id]")].map(
      (element) => element.id,
    );
    expect(ids.length).toBeGreaterThan(20);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test.each(["en", "es"] as const)(
    "in %s, no two radio groups have the same accessible name, and each names its parent",
    (language) => {
      drawParents(language);
      const groups = [...container.querySelectorAll('[role="radiogroup"]')];
      // The mother: two X at O and two alleles at each of ten loci; the
      // father: one X; no control of the complement in either.
      expect(groups).toHaveLength(22 + 21);
      const names = groups.map(accessibleName);
      expect(new Set(names).size).toBe(names.length);
      expect(names.filter((name) => name.startsWith("Mother: "))).toHaveLength(
        22,
      );
      expect(names.filter((name) => name.startsWith("Father: "))).toHaveLength(
        21,
      );
    },
  );

  test("no two radio groups share the name that ties their buttons together", () => {
    drawParents("en");
    const groups = [...container.querySelectorAll('[role="radiogroup"]')];
    const inputNames = groups.map((group) => {
      const names = new Set(
        [...group.querySelectorAll('input[type="radio"]')].map(
          (input) => input.getAttribute("name") ?? "",
        ),
      );
      expect(names.size).toBe(1);
      return [...names][0];
    });
    expect(new Set(inputNames).size).toBe(inputNames.length);
  });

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
});
