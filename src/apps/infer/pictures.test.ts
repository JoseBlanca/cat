// @vitest-environment jsdom
/**
 * A cat of the finder that throws while it is drawn takes only its own
 * place: the question and the last screen stay (code review of 3
 * December 2026, finding 14). A flow cannot make a drawing throw without
 * a hook in the built site, so this is tested here, with a seed the core
 * refuses.
 */
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { type Inference, preparing } from "../../core/inference.ts";
import { inferWords } from "./inferWords.tsx";
import { LastScreen } from "./LastScreen.tsx";
import { QuestionView } from "./QuestionView.tsx";

declare global {
  // React's flag for a test that draws with act.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined;
}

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

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  vi.stubGlobal("IntersectionObserver", SilentObserver);
  // React writes the caught error to the console; it is the one expected.
  vi.spyOn(console, "error").mockImplementation(() => undefined);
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
  vi.restoreAllMocks();
});

/** The inference of no answers, its pictures' and its cat's seeds one the core refuses. */
function broken(): Inference {
  const first = preparing();
  if (first.next === null) throw new Error("no question");
  return {
    ...first,
    next: {
      ...first.next,
      pictures: first.next.pictures.map((p) => ({ ...p, seed: -1 })),
    },
    cat: { ...first.cat, seed: -1 },
  } as Inference;
}

const words = inferWords("en");

describe("a cat that throws while it is drawn", () => {
  test("leaves the question, its heading and its answers on the page", () => {
    const next = broken().next;
    if (next === null) throw new Error("no question");
    act(() => {
      root.render(
        createElement(QuestionView, {
          next,
          answers: [],
          current: null,
          preparing: false,
          preparingId: "preparing",
          onAnswer: () => undefined,
          onKeep: null,
          headingRef: null,
          words,
        }),
      );
    });
    expect(container.textContent).toContain(
      words.say("infer.q.white.heading").text,
    );
    expect(container.querySelectorAll("button")).toHaveLength(3);
  });

  test("leaves the last screen, its heading and its description on the page", () => {
    act(() => {
      root.render(
        createElement(LastScreen, {
          inference: broken(),
          answers: [],
          onAgain: () => undefined,
          headingRef: null,
          words,
        }),
      );
    });
    expect(container.textContent).toContain(
      words.say("infer.last.heading").text,
    );
    expect(container.textContent).toContain(words.say("infer.last.again").text);
  });
});
