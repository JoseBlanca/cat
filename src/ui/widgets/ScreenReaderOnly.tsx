/**
 * Words for a screen reader alone, kept off the screen but in the
 * accessible name of what holds them (css.md: one class of the site for
 * them, never a copy of its rule in each component).
 */
import type { ReactElement, ReactNode } from "react";
import { classOf } from "../classOf.ts";
import styles from "./ScreenReaderOnly.module.css";

/** What the hidden words are drawn with. */
export interface ScreenReaderOnlyProps {
  /** The words, already in the page's language. */
  readonly children: ReactNode;
  /** An id, for an element whose name or description these words are. */
  readonly id?: string;
}

/** Words that a screen reader reads and the screen does not show. */
export function ScreenReaderOnly({
  children,
  id,
}: ScreenReaderOnlyProps): ReactElement {
  return (
    <span id={id} className={classOf(styles, "hidden")}>
      {children}
    </span>
  );
}
