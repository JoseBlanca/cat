// @vitest-environment jsdom
/**
 * The scheduler of the lazy drawing (`docs/specs/apps/genes/page.md`, the
 * design): the places the browser's observer reports together are drawn
 * one per frame, in the order of the page, and a place that leaves the
 * page before its frame is not drawn. The observer and the frames are
 * stand-ins the test drives.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { drawWhenNear } from "./lazyDrawing.ts";

/** The callback of the one observer the module makes. */
let report: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null =
  null;

class DrivenObserver {
  constructor(
    callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
  ) {
    report = callback;
  }
  observe(): void {
    // The test reports the places itself.
  }
  unobserve(): void {
    // Nothing to undo.
  }
  disconnect(): void {
    // Nothing to undo.
  }
}

/** The frames asked for, run by the test one at a time. */
let frames: FrameRequestCallback[] = [];

beforeEach(() => {
  vi.stubGlobal("IntersectionObserver", DrivenObserver);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  frames = [];
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

/** Runs the frame asked for first. */
function nextFrame(): void {
  const frame = frames.shift();
  if (frame === undefined) throw new Error("no frame was asked for");
  frame(0);
}

describe("the lazy drawing", () => {
  test("places reported together are drawn one per frame, in the order of the page", () => {
    const place = (): HTMLElement =>
      document.body.appendChild(document.createElement("div"));
    const places = [place(), place(), place()] as const;
    const drawn: number[] = [];
    for (const [index, element] of places.entries()) {
      drawWhenNear(element, () => drawn.push(index));
    }
    // Reported out of the page's order, as an observer may.
    report?.(
      [places[2], places[0], places[1]].map((target) => ({
        target,
        isIntersecting: true,
      })),
    );
    expect(drawn).toEqual([]);
    nextFrame();
    expect(drawn).toEqual([0]);
    nextFrame();
    expect(drawn).toEqual([0, 1]);
    nextFrame();
    expect(drawn).toEqual([0, 1, 2]);
    expect(frames).toEqual([]);
  });

  test("a place that leaves the page before its frame is not drawn", () => {
    const place = document.body.appendChild(document.createElement("div"));
    let drawn = false;
    const stop = drawWhenNear(place, () => {
      drawn = true;
    });
    report?.([{ target: place, isIntersecting: true }]);
    stop();
    nextFrame();
    expect(drawn).toBe(false);
  });

  test("a place not near the window waits", () => {
    const place = document.body.appendChild(document.createElement("div"));
    let drawn = false;
    drawWhenNear(place, () => {
      drawn = true;
    });
    report?.([{ target: place, isIntersecting: false }]);
    expect(frames).toEqual([]);
    expect(drawn).toBe(false);
  });
});
