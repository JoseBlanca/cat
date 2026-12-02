/**
 * The lazy drawing of the cats of a gene page (`docs/specs/apps/genes/page.md`,
 * the design): a cat is drawn when its place scrolls within one screen of
 * the window, as the browser's `IntersectionObserver` reports it; the
 * places it reports together are drawn one per frame of the browser, in
 * the order of the page, each in a task of its own, never all in one.
 * Twenty-four cats drawn at once took 76 to 124 ms in WebKit and in
 * Chromium with the CPU slowed four times (the design's table), past the
 * 50 ms of a long task; one took 18 ms.
 */

/** The places waiting to be drawn, with what draws each. */
const waiting = new Map<Element, () => void>();

/** The places within one screen of the window, in the order of the page. */
let queue: Element[] = [];

/** The frame asked of the browser for the next drawing, if any. */
let frame: number | null = null;

let observer: IntersectionObserver | null = null;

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
  if (frame === null && queue.length > 0) {
    frame = requestAnimationFrame(drawNext);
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
  return () => {
    forget(place);
  };
}
