/**
 * The lazy drawing of the cats of a gene page (`docs/specs/apps/genes/page.md`,
 * the design): a cat is drawn when its place scrolls within one screen of
 * the window, as the browser's `IntersectionObserver` reports it; the
 * places it reports together are drawn one per frame of the browser, in
 * the order of the page, each in a task of its own, never all in one.
 * Twenty-four cats drawn at once took 76 to 124 ms in WebKit and in
 * Chromium with the CPU slowed four times (the design's table), past the
 * 50 ms of a long task; one took 18 ms. The code that draws a cat comes
 * apart from the page's (`catLoader.ts`): its loading starts when the
 * first place comes near the window, or once the page has loaded, and
 * no cat is drawn before it has come. A download that fails is said by
 * the page, not as an error of the code, and the next place to come
 * near tries again; before the page prints, every cat still waiting is
 * drawn (`page.md`, section 13).
 */
import { loadCat } from "./catLoader.ts";

/** The places waiting to be drawn, with what draws each. */
const waiting = new Map<Element, () => void>();

/** The places within one screen of the window, in the order of the page. */
let queue: Element[] = [];

/** The frame asked of the browser for the next drawing, if any. */
let frame: number | null = null;

let observer: IntersectionObserver | null = null;

/** Whether the code of the drawing has come, and whether it is awaited. */
let codeReady = false;
let codeAwaited = false;

/** Whether the loading after the page's own load, and the drawing before printing, are set. */
let preloadSet = false;

/** The observer of every place, made with the first one. */
function placesObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(seen, {
    // One screen above and below the window: the margin's percentages
    // are of the window's height.
    rootMargin: "100% 0px 100% 0px",
  });
  return observer;
}

/** Puts the places that came within one screen in the queue, in page order. */
function seen(entries: readonly IntersectionObserverEntry[]): void {
  for (const entry of entries) {
    if (
      entry.isIntersecting &&
      waiting.has(entry.target) &&
      !queue.includes(entry.target)
    ) {
      queue.push(entry.target);
    }
  }
  queue = queue.toSorted((a, b) =>
    (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
      ? -1
      : 1,
  );
  askFrame();
}

function askFrame(): void {
  if (frame !== null || queue.length === 0) return;
  if (!codeReady) {
    if (!codeAwaited) {
      codeAwaited = true;
      loadCat().then(
        () => {
          codeReady = true;
          askFrame();
        },
        () => {
          // The page says the download failed (catLoader.ts); the next
          // place to come near asks again.
          codeAwaited = false;
        },
      );
    }
    return;
  }
  frame = requestAnimationFrame(drawNext);
}

/**
 * Loads the code of the drawing once the page has loaded and painted,
 * so that a reader who scrolls finds it there.
 */
function preloadAfterLoad(): void {
  if (preloadSet) return;
  preloadSet = true;
  const preload = (): void => {
    setTimeout(() => {
      // A failure is said by the page, from the loader's store.
      loadCat().then(
        () => {
          codeReady = true;
        },
        () => undefined,
      );
    }, 0);
  };
  window.addEventListener("beforeprint", drawAllNow);
  if (document.readyState === "complete") {
    preload();
  } else {
    window.addEventListener("load", preload, { once: true });
  }
}

/**
 * Before the page prints, draws every place still waiting, at once, so
 * that a printed page or a PDF has no empty boxes; when the code of the
 * drawing has not come, there is nothing to draw them with.
 */
function drawAllNow(): void {
  if (!codeReady) return;
  for (const [place, draw] of [...waiting]) {
    forget(place);
    draw();
  }
}

/** Draws the first place of the queue, and asks a frame for the next. */
function drawNext(): void {
  frame = null;
  const place = queue.shift();
  if (place !== undefined) {
    const draw = waiting.get(place);
    forget(place);
    draw?.();
  }
  askFrame();
}

function forget(place: Element): void {
  waiting.delete(place);
  queue = queue.filter((queued) => queued !== place);
  observer?.unobserve(place);
}

/**
 * Calls `draw` once, in a frame of its own, when `place` comes within one
 * screen of the window. Gives the function that stops waiting, for a
 * place that leaves the page first.
 */
export function drawWhenNear(place: Element, draw: () => void): () => void {
  waiting.set(place, draw);
  placesObserver().observe(place);
  preloadAfterLoad();
  return () => {
    forget(place);
  };
}
