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
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import shell from "../../data/i18n/shell.json";
import type { Language } from "../language.ts";
import { createAnnouncer } from "./announcer.ts";
import { createDefects, defectsRootOptions, type Defects } from "./defects.ts";
import { ErrorBar } from "./ErrorBar.tsx";
import { ErrorBoundary } from "./ErrorBoundary.tsx";

/** The text of the bar's alert in `language`: its message, with the words of the link. */
function barMessage(language: Language): string {
  return shell["errorBar.message"][language].replace(
    "{issues}",
    shell["errorBar.issues.link"][language],
  );
}

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

/** The message of the defect the tests throw, the one error expected. */
const THROWN = "cat_coat defect: thrown by the test.";

let defects: Defects;
let barContainer: HTMLElement;
let screenContainer: HTMLElement;
let barRoot: Root;
let screenRoot: Root;
/** What was written to console.error, other than the defect thrown. */
let unexpectedErrors: unknown[][];

/** Whether a value given to console.error is the defect the test threw. */
function isThrown(value: unknown): boolean {
  return (
    (value instanceof Error && value.message === THROWN) ||
    (typeof value === "string" && value.includes(THROWN))
  );
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  // The options of the root write the defect to the console; anything
  // else written there, a warning of React among them, fails the test.
  unexpectedErrors = [];
  vi.spyOn(console, "error").mockImplementation((...values: unknown[]) => {
    if (!values.some(isThrown)) {
      unexpectedErrors.push(values);
    }
  });
  defects = createDefects();
  barContainer = document.createElement("div");
  screenContainer = document.createElement("div");
  document.body.append(barContainer, screenContainer);
  barRoot = createRoot(barContainer);
  screenRoot = createRoot(screenContainer, defectsRootOptions(defects));
});

afterEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  act(() => {
    barRoot.unmount();
    screenRoot.unmount();
  });
  barContainer.remove();
  screenContainer.remove();
  vi.restoreAllMocks();
  expect(unexpectedErrors).toEqual([]);
});

/** A screen that throws a defect while it is drawn when `fails`. */
function Screen({ fails }: { readonly fails: boolean }): ReactElement {
  if (fails) {
    throw new Error(THROWN);
  }
  return createElement("p", null, "drawn");
}

/**
 * Draws the bar, and the screen inside its boundary, and waits for the
 * task after the first commit, when the bar puts in its words.
 */
async function draw(language: Language, fails: boolean): Promise<void> {
  act(() => {
    barRoot.render(
      createElement(ErrorBar, {
        defects,
        announcer: createAnnouncer(),
        language,
      }),
    );
    screenRoot.render(
      createElement(ErrorBoundary, {
        heading: "Heading of the screen",
        children: createElement(Screen, { fails }),
      }),
    );
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** The text of the alert of the bar. */
function alertText(): string | null | undefined {
  return barContainer.querySelector('[role="alert"]')?.textContent;
}

describe("a screen that throws while it is drawn", () => {
  test.each<Language>(["en", "es"])(
    "leaves its heading alone, in the page's main landmark, and the bar says so in %s",
    async (language) => {
      await draw(language, true);
      expect(screenContainer.innerHTML).toBe(
        '<main><h1 tabindex="-1">Heading of the screen</h1></main>',
      );
      expect(alertText()).toBe(barMessage(language));
      expect(defects.getState().first?.origin).toBe("boundary");
      expect(defects.details()).toContain(THROWN);
    },
  );

  test("a screen that does not throw is drawn, and the bar is empty", async () => {
    await draw("en", false);
    expect(screenContainer.textContent).toBe("drawn");
    expect(alertText()).toBe("");
    expect(barContainer.querySelector("button")).toBeNull();
  });

  test("Close empties the bar", async () => {
    await draw("en", true);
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

describe("an error outside every boundary", () => {
  test("is reported as thrown while drawing, and the bar outlives the emptied root", async () => {
    // Not in act, which throws the error again into the test: React's own
    // scheduler draws, and the test waits for what it commits.
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    barRoot.render(
      createElement(ErrorBar, {
        defects,
        announcer: createAnnouncer(),
        language: "en",
      }),
    );
    screenRoot.render(createElement(Screen, { fails: true }));

    await vi.waitFor(() => {
      expect(alertText()).toBe(barMessage("en"));
    });
    expect(defects.getState().first?.origin).toBe("drawing");
    expect(screenContainer.innerHTML).toBe("");
    expect(barContainer.querySelectorAll("button")).toHaveLength(2);
  });
});
