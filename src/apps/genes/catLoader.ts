/**
 * The code that draws a cat, `Cat` of `src/ui/cat` with the artwork, loaded
 * apart from the page (`docs/specs/apps/genes/page.md`, the design,
 * "Download"): the first screen of a gene page shows no cat, so the 35 KB
 * of the artwork come when the first cat nears the window, or once the
 * page has loaded, whichever is first.
 */
import { createElement, type ReactElement } from "react";
import type { CatProps } from "../../ui/cat/Cat.tsx";

/** The component that draws a cat, once its code has come. */
let loaded: ((props: CatProps) => ReactElement) | null = null;

/** The loading under way, started once. */
let loading: Promise<void> | null = null;

/** Starts loading the code of the drawing, once; resolves when it has come. */
export function loadCat(): Promise<void> {
  loading ??= import("../../ui/cat/Cat.tsx").then((module) => {
    loaded = module.Cat;
  });
  return loading;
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
