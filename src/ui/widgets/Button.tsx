/**
 * The button of the site, React Aria's `Button` with our look (react.md,
 * "Widgets"): its label is a message of the texts, and it calls
 * `onPress` from the mouse, a touch, Enter or Space.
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
  /** What a press does. */
  readonly onPress: () => void;
}

/** A button. */
export function Button({ label, onPress }: ButtonProps): ReactElement {
  return (
    <AriaButton className={classOf(styles, "button")} onPress={onPress}>
      {label.node}
    </AriaButton>
  );
}
