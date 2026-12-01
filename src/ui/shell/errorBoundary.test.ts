// @vitest-environment jsdom
/**
 * The error boundary and the error bar drawn by React in jsdom, as the
 * entry of a page joins them: a screen that throws while it is drawn is
 * replaced by its heading alone, and the bar says, in the page's
 * language, that the application met an error (react.md, "Errors").
 * A flow cannot make a screen throw without a hook in the built site, so
 * this is tested here; the errors of the window are tested in the flows.
 */
import { act, createElement, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import shell from "../../data/i18n/shell.json";
import type { Language } from "../language.ts";
import { createDefects, defectsRootOptions, type Defects } from "./defects.ts";
import { ErrorBar } from "./ErrorBar.tsx";
import { ErrorBoundary } from "./ErrorBoundary.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

let defects: Defects;
let barContainer: HTMLElement;
let screenContainer: HTMLElement;
let barRoot: Root;
let screenRoot: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  defects = createDefects();
  barContainer = document.createElement("div");
  screenContainer = document.createElement("div");
  document.body.append(barContainer, screenContainer);
  barRoot = createRoot(barContainer);
  screenRoot = createRoot(screenContainer, defectsRootOptions(defects));
});

afterEach(() => {
  act(() => {
    barRoot.unmount();
    screenRoot.unmount();
  });
  barContainer.remove();
  screenContainer.remove();
});

/** A screen that throws a defect while it is drawn when `fails`. */
function Screen({ fails }: { readonly fails: boolean }): ReactElement {
  if (fails) {
    throw new Error("cat_coat defect: thrown by the test.");
  }
  return createElement("p", null, "drawn");
}

/** Draws the bar, and the screen inside its boundary. */
function draw(language: Language, fails: boolean): void {
  act(() => {
    barRoot.render(createElement(ErrorBar, { defects, language }));
    screenRoot.render(
      createElement(ErrorBoundary, {
        heading: "Heading of the screen",
        children: createElement(Screen, { fails }),
      }),
    );
  });
}

/** The text of the alert of the bar. */
function alertText(): string | null | undefined {
  return barContainer.querySelector('[role="alert"]')?.textContent;
}

describe("a screen that throws while it is drawn", () => {
  test.each<Language>(["en", "es"])(
    "leaves its heading alone, and the bar says so in %s",
    (language) => {
      // React logs what a boundary caught to the console as well.
      const consoleError = console.error;
      console.error = () => undefined;
      try {
        draw(language, true);
      } finally {
        console.error = consoleError;
      }
      expect(screenContainer.innerHTML).toBe(
        '<h1 tabindex="-1">Heading of the screen</h1>',
      );
      expect(alertText()).toBe(shell["errorBar.message"][language]);
      expect(defects.getState().first?.origin).toBe("boundary");
      expect(defects.details()).toContain(
        "cat_coat defect: thrown by the test.",
      );
    },
  );

  test("a screen that does not throw is drawn, and the bar is empty", () => {
    draw("en", false);
    expect(screenContainer.textContent).toBe("drawn");
    expect(alertText()).toBe("");
    expect(barContainer.querySelector("button")).toBeNull();
  });

  test("Close empties the bar", () => {
    const consoleError = console.error;
    console.error = () => undefined;
    try {
      draw("en", true);
    } finally {
      console.error = consoleError;
    }
    const close = [...barContainer.querySelectorAll("button")].find(
      (button) => button.textContent === shell["errorBar.close.label"].en,
    );
    expect(close).toBeDefined();
    act(() => {
      close?.click();
    });
    expect(alertText()).toBe("");
    expect(defects.getState().first).toBeNull();
  });
});
