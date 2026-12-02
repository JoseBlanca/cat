/**
 * A cat drawn lazily (`docs/specs/apps/genes/page.md`, the design; the
 * gene pages and the cross simulator): until
 * its place comes within one screen of the window, it is an image of the
 * drawing's size, with the drawing's name and description from the
 * start, so that the page does not jump and a screen reader finds every
 * cat with what it shows; then the `Cat` of `src/ui`, whose code and
 * artwork come apart from the page's (`catLoader.ts`), takes its place,
 * with the same name and description.
 */
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { CatPlan } from "../../render/planCat.ts";
import { classOf } from "../classOf.ts";
import { loadedCat } from "./catLoader.ts";
import { drawWhenNear } from "./lazyDrawing.ts";
import styles from "./LazyCat.module.css";

/** What a lazy cat is drawn with: the `Cat`'s plan, name and description. */
export interface LazyCatProps {
  /**
   * The plan of the drawing, or the function that makes it when the cat
   * is drawn, for a page of many cats, the cross's table, which need not
   * plan the ones never scrolled to.
   */
  readonly plan: CatPlan | (() => CatPlan);
  readonly name: string;
  readonly description: string;
}

/** A cat drawn when it scrolls near the window. */
export function LazyCat({
  plan,
  name,
  description,
}: LazyCatProps): ReactElement {
  const [drawn, setDrawn] = useState(false);
  const place = useRef<HTMLDivElement>(null);
  const descriptionId = useId();

  // The browser's observer is outside React: waiting for it is an effect,
  // undone when the place leaves the page.
  useEffect(() => {
    const element = place.current;
    if (drawn || element === null) return undefined;
    return drawWhenNear(element, () => {
      // Drawn in the frame the scheduler gave it, with its effects, which
      // copy the artwork, so that each cat is one task of its own.
      flushSync(() => {
        setDrawn(true);
      });
    });
  }, [drawn]);

  if (drawn) {
    return loadedCat({
      plan: typeof plan === "function" ? plan() : plan,
      name,
      description,
    });
  }
  return (
    <>
      <div
        ref={place}
        role="img"
        aria-label={name}
        aria-describedby={descriptionId}
        className={classOf(styles, "place")}
      />
      {/* Hidden from everyone: a screen reader reads it once, as the
          image's description, and not again as text of the page. */}
      <span id={descriptionId} hidden>
        {description}
      </span>
    </>
  );
}
