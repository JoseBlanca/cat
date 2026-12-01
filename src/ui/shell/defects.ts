/**
 * The log of the errors of our own code that nothing else shows, which
 * the error bar at the top of the page reads (react.md, "Errors";
 * typescript.md, "Errors"). The entry of a page gives it what the
 * window's `error` and `unhandledrejection` events carry, and what
 * React's `onUncaughtError` and `onCaughtError` give, the second for an
 * error that the boundary of a screen caught. A small store of its own,
 * which the bar reads with `useSyncExternalStore`.
 *
 * The details are for a report of the bug, read by whoever fixes it, and
 * are in English, the language of the code; the bar's words are in
 * `shell.json`.
 */
import type { RootOptions } from "react-dom/client";

/**
 * Where an error came from: the window's `error` event, its
 * `unhandledrejection` event, React drawing outside every boundary, or
 * React drawing a screen, whose error boundary caught it.
 */
export type DefectOrigin = "event" | "rejection" | "drawing" | "boundary";

/** One error, as the log keeps it. */
export interface Defect {
  /** The message of the error, or the text of what was thrown. */
  readonly message: string;
  /** Where it came from. */
  readonly origin: DefectOrigin;
  /** The message, the stack and the components being drawn, for a report. */
  readonly details: string;
}

/** What the bar shows. */
export interface DefectsState {
  /** The first error since the bar was last closed, or `null`. */
  readonly first: Defect | null;
  /** How many errors were reported since then, the first included. */
  readonly count: number;
}

/** The log of the errors, made once by the entry of the page. */
export interface Defects {
  /** What the bar shows now, the same object until an error or a close. */
  getState(): DefectsState;
  /**
   * Calls `listener` after every change; returns the function that stops
   * it. A property made once, so that React keeps it between renders.
   */
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Adds an error: `error` is what was thrown, `componentStack` the
   * components being drawn, for an error of React, or `null`.
   */
  report(
    error: unknown,
    origin: DefectOrigin,
    componentStack: string | null,
  ): void;
  /** The bar is closed: the log starts again empty. */
  dismiss(): void;
  /** The details of every error kept, for "Copy the details"; "" when none. */
  details(): string;
}

/**
 * The errors whose details are kept; the rest are only counted, so that
 * an error thrown in a loop does not fill the memory of the tab.
 */
export const MAX_DEFECTS_KEPT = 20;

/** Where each origin came from, in the details. */
const ORIGIN_TEXT: Readonly<Record<DefectOrigin, string>> = {
  event: "thrown in an event handler",
  rejection: "a promise rejected with nothing to handle it",
  drawing: "thrown while React drew the page, outside every error boundary",
  boundary: "thrown while React drew a screen, caught by its error boundary",
};

const EMPTY: DefectsState = Object.freeze({ first: null, count: 0 });

/** Makes the log of the errors, empty. */
export function createDefects(): Defects {
  let state = EMPTY;
  let kept: Defect[] = [];
  const listeners = new Set<() => void>();

  function changed(next: DefectsState): void {
    state = next;
    for (const listener of [...listeners]) {
      listener();
    }
  }

  return {
    getState: () => state,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    report(error, origin, componentStack) {
      const count = state.count + 1;
      const defect = toDefect(error, origin, componentStack, count);
      if (kept.length < MAX_DEFECTS_KEPT) {
        kept.push(defect);
      }
      changed({ first: state.first ?? defect, count });
    },
    dismiss() {
      kept = [];
      changed(EMPTY);
    },
    details() {
      const blocks = kept.map((defect) => defect.details);
      const notKept = state.count - kept.length;
      if (notKept > 0) {
        blocks.push(
          `${String(notKept)} more ${notKept === 1 ? "error" : "errors"} followed, whose details were not kept.`,
        );
      }
      return blocks.join("\n\n");
    },
  };
}

/**
 * Gives `defects` every error of our own code that no error boundary
 * sees: one thrown in an event handler, and a promise rejected with
 * nothing to handle it. The browser still writes each to the console.
 * Returns the function that stops listening.
 */
export function listenForDefects(defects: Defects, target: Window): () => void {
  const onError = (event: ErrorEvent): void => {
    if (isResizeObserverNoise(event.message)) {
      return;
    }
    // The browser leaves `error` null for an error it does not describe.
    const thrown: unknown = event.error;
    defects.report(thrown ?? event.message, "event", null);
  };
  const onRejection = (event: PromiseRejectionEvent): void => {
    const reason: unknown = event.reason;
    defects.report(reason, "rejection", null);
  };
  target.addEventListener("error", onError);
  target.addEventListener("unhandledrejection", onRejection);
  return () => {
    target.removeEventListener("error", onError);
    target.removeEventListener("unhandledrejection", onRejection);
  };
}

/**
 * The options of the root of an application: what React could not draw,
 * outside every boundary or caught by one, goes to `defects`, and to the
 * console.
 */
export function defectsRootOptions(defects: Defects): RootOptions {
  return {
    onUncaughtError: (error, errorInfo) => {
      defects.report(error, "drawing", errorInfo.componentStack ?? null);
      console.error(error, errorInfo.componentStack);
    },
    onCaughtError: (error, errorInfo) => {
      defects.report(error, "boundary", errorInfo.componentStack ?? null);
      console.error(error, errorInfo.componentStack);
    },
  };
}

/** The error `number` of the log, as it is kept. */
function toDefect(
  error: unknown,
  origin: DefectOrigin,
  componentStack: string | null,
  number: number,
): Defect {
  const message = messageOf(error);
  const lines = [`Error ${String(number)}, ${ORIGIN_TEXT[origin]}:`, message];
  if (error instanceof Error) {
    lines.push(error.stack ?? "No stack.");
  }
  if (componentStack !== null) {
    lines.push(`The components being drawn:${componentStack}`);
  }
  return { message, origin, details: lines.join("\n") };
}

/** The message of what was thrown: an error's message, a text, or its JSON. */
function messageOf(thrown: unknown): string {
  if (thrown instanceof Error) {
    return thrown.message;
  }
  if (typeof thrown === "string") {
    return thrown;
  }
  // JSON.stringify gives undefined, whatever its declaration says, for
  // undefined, a function or a symbol.
  const write: (value: unknown) => string | undefined = JSON.stringify;
  try {
    return write(thrown) ?? String(thrown);
  } catch {
    return String(thrown);
  }
}

/**
 * Whether the message of an `error` event is one of the ResizeObserver
 * messages that break nothing, which a browser fires when an element
 * that watches its size takes more than one frame to settle.
 */
function isResizeObserverNoise(message: string): boolean {
  return message.startsWith("ResizeObserver loop");
}
