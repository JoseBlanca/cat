// @vitest-environment jsdom
/**
 * The error bar drawn by React in jsdom: what its status region says after
 * a copy of the details, and the box of the details when the copy fails.
 * The flows of e2e/errors.spec.ts test it in the browsers; these are the
 * states a flow reaches only by timing.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import shell from "../../data/i18n/shell.json";
import type { Language } from "../language.ts";
import { createDefects, type Defects } from "./defects.ts";
import { ErrorBar } from "./ErrorBar.tsx";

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

let defects: Defects;
let container: HTMLElement;
let root: Root;

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  defects = createDefects();
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "clipboard");
});

/** Gives the page a clipboard whose writeText does what `write` does. */
function giveClipboard(write: (text: string) => Promise<void>): void {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: write },
    configurable: true,
  });
}

/** Draws the bar, and lets its words in after the first task. */
async function drawBar(language: Language = "en"): Promise<void> {
  act(() => {
    root.render(createElement(ErrorBar, { defects, language }));
  });
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** Reports a defect to the log, as the window's listener would. */
function reportDefect(message: string): void {
  act(() => {
    defects.report(new Error(message), "event", null);
  });
}

/** Presses Copy the details and waits for the copy to settle. */
async function pressCopy(): Promise<void> {
  const copy = [...container.querySelectorAll("button")].find(
    (button) => button.textContent === shell["errorBar.copy.label"].en,
  );
  expect(copy).toBeDefined();
  await act(async () => {
    copy?.click();
    await Promise.resolve();
  });
}

/** The text of the status region of the bar. */
function statusText(): string | null | undefined {
  return container.querySelector('[role="status"]')?.textContent;
}

describe("the message", () => {
  test.each<Language>(["en", "es"])(
    "in %s, links to the issues page of the repository, by a text that says where it goes",
    async (language) => {
      await drawBar(language);
      reportDefect("cat_coat defect: one.");

      const link = container.querySelector('[role="alert"] a');
      expect(link?.getAttribute("href")).toBe(
        "https://github.com/JoseBlanca/cat_coat/issues",
      );
      expect(link?.textContent).toBe(shell["errorBar.issues.link"][language]);
      expect(container.querySelector('[role="alert"]')?.textContent).toBe(
        barMessage(language),
      );
    },
  );
});

describe("an error reported before the bar is drawn", () => {
  test("finds the alert drawn empty, and its words put in on a later task", () => {
    vi.useFakeTimers();
    defects.report(new Error("cat_coat defect: one."), "drawing", null);

    act(() => {
      root.render(createElement(ErrorBar, { defects, language: "en" }));
    });
    const alert = container.querySelector('[role="alert"]');
    expect(alert?.textContent).toBe("");

    act(() => {
      vi.runAllTimers();
    });
    expect(container.querySelector('[role="alert"]')).toBe(alert);
    expect(alert?.textContent).toBe(barMessage("en"));
  });
});

describe("Copy the details", () => {
  test("says the details were copied until a later error, which the copy did not hold", async () => {
    giveClipboard(() => Promise.resolve());
    await drawBar();
    reportDefect("cat_coat defect: one.");

    await pressCopy();
    expect(statusText()).toBe(shell["errorBar.copied"].en);

    reportDefect("cat_coat defect: two.");
    expect(statusText()).toBe("");

    await pressCopy();
    expect(statusText()).toBe(shell["errorBar.copied"].en);
  });

  test("when the copy fails, shows the details in a box marked as English", async () => {
    giveClipboard(() => Promise.reject(new Error("refused")));
    await drawBar();
    reportDefect("cat_coat defect: one.");

    await pressCopy();

    expect(statusText()).toBe(shell["errorBar.notCopied"].en);
    const box = container.querySelector("textarea");
    expect(box?.value).toContain("cat_coat defect: one.");
    expect(box?.lang).toBe("en");
  });
});
