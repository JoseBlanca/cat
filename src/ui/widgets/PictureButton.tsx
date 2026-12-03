/**
 * A button whose face is a picture, React Aria's `Button` with our look
 * (react.md, "Widgets"): a small cat of the builder's row. The picture
 * inside is hidden from screen readers, and the button is named by a
 * message of the texts, which says what the picture shows; it calls
 * `onPress` from the mouse, a touch, Enter or Space.
 */
import type { ReactElement, ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./PictureButton.module.css";

/** What a picture button is drawn with. */
export interface PictureButtonProps {
  /** Its accessible name, read and not shown: what the picture shows. */
  readonly name: Message;
  /** What a press does. */
  readonly onPress: () => void;
  /** The ids of the texts that describe the button, in order, separated by spaces; none when it has none. */
  readonly describedBy?: string;
  /**
   * Whether it is inactive: shown so, read so with `aria-disabled`, kept
   * in the order of the Tab key, and pressing it does nothing, as the
   * site's `Button`.
   */
  readonly inactive?: boolean;
  /** The picture, hidden from screen readers. */
  readonly children: ReactNode;
}

/** A button with a picture for its face. */
export function PictureButton({
  name,
  onPress,
  describedBy,
  inactive = false,
  children,
}: PictureButtonProps): ReactElement {
  return (
    <AriaButton
      className={classOf(styles, "button")}
      aria-label={name.text}
      {...(describedBy === undefined
        ? {}
        : { "aria-describedby": describedBy })}
      {...(inactive ? { "aria-disabled": true } : {})}
      onPress={() => {
        if (!inactive) onPress();
      }}
    >
      {children}
    </AriaButton>
  );
}
