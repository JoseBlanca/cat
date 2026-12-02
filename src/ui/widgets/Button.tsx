/**
 * The button of the site, React Aria's `Button` with our look (react.md,
 * "Widgets"): its label is a message of the texts, and it calls
 * `onPress` from the mouse, a touch, Enter or Space.
 *
 * An inactive button is shown by its colour, says so with
 * `aria-disabled`, and stays in the order of the Tab key, so that a
 * keyboard user reaches it and a screen reader reads why, from the text
 * that describes it; a press of it does nothing. React Aria's
 * `isDisabled` would take it out of that order (`docs/specs/apps/builder/screen.md`,
 * section 1).
 */
import type { ReactElement } from "react";
import { Button as AriaButton } from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./Button.module.css";

/** What a button is drawn with. */
export interface ButtonProps {
  /** Its visible label, which is also its accessible name. */
  readonly label: Message;
  /** What a press does, when it is active. */
  readonly onPress: () => void;
  /**
   * The ids of the texts that describe the button, read with it, in
   * order, separated by spaces; none when it has none.
   */
  readonly describedBy?: string;
  /** Whether it is inactive: shown so, read so, and pressing it does nothing. */
  readonly inactive?: boolean;
  /**
   * `"primary"`, filled, the default; `"secondary"`, outlined, for an
   * action that should not draw the eye, "Back to the cat before".
   */
  readonly variant?: "primary" | "secondary";
}

/** A button. */
export function Button({
  label,
  onPress,
  describedBy,
  inactive = false,
  variant = "primary",
}: ButtonProps): ReactElement {
  return (
    <AriaButton
      className={
        variant === "primary"
          ? classOf(styles, "button")
          : `${classOf(styles, "button")} ${classOf(styles, "secondary")}`
      }
      onPress={() => {
        if (!inactive) {
          onPress();
        }
      }}
      {...(inactive ? { "aria-disabled": true } : {})}
      {...(describedBy === undefined
        ? {}
        : { "aria-describedby": describedBy })}
    >
      {label.node}
    </AriaButton>
  );
}
