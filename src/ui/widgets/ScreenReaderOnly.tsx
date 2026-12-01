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
}

/** Words that a screen reader reads and the screen does not show. */
export function ScreenReaderOnly({
  children,
}: ScreenReaderOnlyProps): ReactElement {
  return <span className={classOf(styles, "hidden")}>{children}</span>;
}
