/**
 * The "i" in a circle of the info buttons, drawn alone: in the info
 * button itself, and inline in a text that points at those buttons, the
 * line above the genotype editor. It is hidden from a screen reader,
 * which reads the words given beside it instead. Its colour is the
 * text's; an info button fills its ring when open by setting
 * `--info-ring-fill` and `--info-mark` on it.
 */
import type { ReactElement } from "react";
import { classOf } from "../classOf.ts";
import styles from "./InfoIcon.module.css";

/** What the icon is drawn with. */
export interface InfoIconProps {
  /** `fill` for a button, the whole of its box; `inline` in a line of text, the size of its letters. */
  readonly size: "fill" | "inline";
}

/** An "i" in a circle, hidden from a screen reader. */
export function InfoIcon({ size }: InfoIconProps): ReactElement {
  return (
    <svg
      className={classOf(styles, size)}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.75" className={classOf(styles, "ring")} />
      <path d="M8 7.25v4.25" className={classOf(styles, "stroke")} />
      <circle cx="8" cy="4.75" r="1" className={classOf(styles, "dot")} />
    </svg>
  );
}
