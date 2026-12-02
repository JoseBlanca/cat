/**
 * The code that draws a cat, `Cat` of `src/ui/cat` with the artwork, loaded
 * apart from the page (`docs/specs/apps/genes/page.md`, the design,
 * "Download"): the first screen of a gene page shows no cat, so the 35 KB
 * of the artwork come when the first cat nears the window, or once the
 * page has loaded, whichever is first.
 *
 * A download that fails is not kept: the next call tries again
 * (`page.md`, section 13). Whether the last try failed is a small store,
 * which the page reads to say once that the drawings could not be
 * downloaded.
 */
import { createElement, type ReactElement } from "react";
import type { CatProps } from "../../ui/cat/Cat.tsx";

/** The component that draws a cat, once its code has come. */
let loaded: ((props: CatProps) => ReactElement) | null = null;

/** The loading under way, if any; forgotten when it fails. */
let loading: Promise<void> | null = null;

/** Whether the last download failed, and who listens to it. */
let failed = false;
const listeners = new Set<() => void>();

function setFailed(value: boolean): void {
  if (failed === value) return;
  failed = value;
  for (const listener of [...listeners]) listener();
}

/**
 * Starts loading the code of the drawing, unless it is under way or has
 * come; resolves when it has come, and rejects when the download fails,
 * after which the next call tries again.
 */
export function loadCat(): Promise<void> {
  loading ??= import("../../ui/cat/Cat.tsx").then(
    (module) => {
      loaded = module.Cat;
      setFailed(false);
    },
    (error: unknown) => {
      loading = null;
      setFailed(true);
      throw error;
    },
  );
  return loading;
}

/** Whether the last download of the drawing failed, for `useSyncExternalStore`. */
export function drawingFailed(): boolean {
  return failed;
}

/** Calls `listener` when the failure changes; returns the function that stops it. */
export function onDrawingFailure(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** A cat drawn by `Cat`; a defect before its code has come. */
export function loadedCat(props: CatProps): ReactElement {
  if (loaded === null) {
    throw new Error(
      "cat_coat defect: a cat was drawn before the code of the drawing came.",
    );
  }
  return createElement(loaded, props);
}
