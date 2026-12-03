// @vitest-environment jsdom
/**
 * The scheduler of the lazy drawing (`docs/specs/apps/genes/page.md`, the
 * design): the code that draws a cat is loaded when the first place comes
 * near the window, and no cat is drawn before it has come; the places the
 * browser's observer reports together are drawn one per frame, in the
 * order of the page; a place that leaves the page before its frame is not
 * drawn. The observer, the frames and the loading of the code are
 * stand-ins the test drives; each test takes a fresh copy of the module.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type * as LazyDrawing from "./lazyDrawing.ts";

/** The callback of the observer the module makes. */
let report: ((entries: Partial<IntersectionObserverEntry>[]) => void) | null =
  null;

/** The options the module gave its observer. */
let observerOptions: IntersectionObserverInit | undefined;

class DrivenObserver {
  constructor(
    callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
    options?: IntersectionObserverInit,
  ) {
    report = callback;
    observerOptions = options;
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

/** How many times the code of the drawing was asked for, and its arrival. */
let loads = 0;
let arrive: () => void = () => undefined;
let failLoad: () => void = () => undefined;

vi.mock("./catLoader.ts", () => ({
  loadCat: (): Promise<void> => {
    loads += 1;
    return new Promise((resolve, reject) => {
      arrive = resolve;
      failLoad = () => {
        reject(new Error("the download failed"));
      };
    });
  },
}));

beforeEach(() => {
  vi.resetModules();
  vi.stubGlobal("IntersectionObserver", DrivenObserver);
  vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
    frames.push(callback);
    return frames.length;
  });
  frames = [];
  loads = 0;
  report = null;
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

/** A fresh copy of the scheduler. */
async function scheduler(): Promise<typeof LazyDrawing> {
  return import("./lazyDrawing.ts");
}

/** Runs the frame asked for first. */
function nextFrame(): void {
  const frame = frames.shift();
  if (frame === undefined) throw new Error("no frame was asked for");
  frame(0);
}

/** Lets the code of the drawing arrive, and its promise settle. */
async function codeArrives(): Promise<void> {
  arrive();
  await Promise.resolve();
  await Promise.resolve();
}

function newPlace(): HTMLElement {
  return document.body.appendChild(document.createElement("div"));
}

describe("the lazy drawing", () => {
  test("the code is loaded when the first place comes near, and nothing is drawn before it arrives", async () => {
    const { drawWhenNear } = await scheduler();
    const place = newPlace();
    let drawn = false;
    drawWhenNear(place, () => {
      drawn = true;
    });
    expect(loads).toBe(0);
    report?.([{ target: place, isIntersecting: true }]);
    expect(loads).toBe(1);
    expect(frames).toEqual([]);
    await codeArrives();
    nextFrame();
    expect(drawn).toBe(true);
  });

  test("a place counts as near when it is within one screen above or below the window", async () => {
    const { drawWhenNear } = await scheduler();
    drawWhenNear(newPlace(), () => undefined);
    expect(observerOptions?.rootMargin).toBe("100% 0px 100% 0px");
  });

  test("places reported together are drawn one per frame, in the order of the page", async () => {
    const { drawWhenNear } = await scheduler();
    const places = [newPlace(), newPlace(), newPlace()] as const;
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
    await codeArrives();
    expect(drawn).toEqual([]);
    nextFrame();
    expect(drawn).toEqual([0]);
    nextFrame();
    expect(drawn).toEqual([0, 1]);
    nextFrame();
    expect(drawn).toEqual([0, 1, 2]);
    expect(frames).toEqual([]);
    expect(loads).toBe(1);
  });

  test("a place that leaves the page before its frame is not drawn", async () => {
    const { drawWhenNear } = await scheduler();
    const place = newPlace();
    let drawn = false;
    const stop = drawWhenNear(place, () => {
      drawn = true;
    });
    report?.([{ target: place, isIntersecting: true }]);
    await codeArrives();
    stop();
    for (const frame of frames.splice(0)) frame(0);
    expect(drawn).toBe(false);
  });

  test("a place reported as not near the window is not drawn and starts no download", async () => {
    const { drawWhenNear } = await scheduler();
    const place = newPlace();
    let drawn = false;
    drawWhenNear(place, () => {
      drawn = true;
    });
    report?.([{ target: place, isIntersecting: false }]);
    expect(frames).toEqual([]);
    expect(loads).toBe(0);
    expect(drawn).toBe(false);
  });

  test("a download that fails is tried again by the next place to come near", async () => {
    const { drawWhenNear } = await scheduler();
    const [first, second] = [newPlace(), newPlace()];
    const drawn: string[] = [];
    drawWhenNear(first, () => drawn.push("first"));
    drawWhenNear(second, () => drawn.push("second"));
    report?.([{ target: first, isIntersecting: true }]);
    expect(loads).toBe(1);
    failLoad();
    await Promise.resolve();
    await Promise.resolve();
    expect(frames).toEqual([]);
    report?.([{ target: second, isIntersecting: true }]);
    expect(loads).toBe(2);
    await codeArrives();
    nextFrame();
    nextFrame();
    expect(drawn).toEqual(["first", "second"]);
  });

  test("once the page has loaded, the code is loaded after a pause, and a failure there is caught", async () => {
    vi.useFakeTimers();
    try {
      const rejections: unknown[] = [];
      const onRejection = (event: PromiseRejectionEvent): void => {
        rejections.push(event.reason);
      };
      window.addEventListener("unhandledrejection", onRejection);
      const { drawWhenNear } = await scheduler();
      drawWhenNear(newPlace(), () => undefined);
      // jsdom's document has loaded, so the pause starts at once.
      expect(loads).toBe(0);
      vi.runAllTimers();
      expect(loads).toBe(1);
      failLoad();
      await vi.runAllTimersAsync();
      window.removeEventListener("unhandledrejection", onRejection);
      expect(rejections).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  test("before the page prints, every place still waiting is drawn at once", async () => {
    vi.useFakeTimers();
    try {
      const { drawWhenNear } = await scheduler();
      const drawn: number[] = [];
      for (const index of [0, 1, 2]) {
        drawWhenNear(newPlace(), () => drawn.push(index));
      }
      vi.runAllTimers();
      await codeArrives();
      window.dispatchEvent(new Event("beforeprint"));
      expect(drawn).toEqual([0, 1, 2]);
    } finally {
      vi.useRealTimers();
    }
  });
});
