/**
 * A small button that shows an "i" in a circle and no words, React Aria's
 * `Button` with our look (react.md, "Widgets"): its name is read and not
 * shown, and it is 24 × 24 CSS pixels (WCAG 2.5.8). As a disclosure it
 * says whether what it opens is open, `aria-expanded`, and names it,
 * `aria-controls`, while it is there.
 */
import type { ReactElement, Ref } from "react";
import { Button as AriaButton } from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import { InfoIcon } from "./InfoIcon.tsx";
import styles from "./InfoButton.module.css";

/** What an info button is drawn with. */
export interface InfoButtonProps {
  /** Its accessible name, read and not shown: "About locus A (agouti)". */
  readonly label: Message;
  /** What a press does. */
  readonly onPress: () => void;
  /** The button, for a page that gives it the focus. */
  readonly buttonRef?: Ref<HTMLButtonElement>;
  /**
   * For a disclosure: whether what it opens is open, and the id of that,
   * which is there only while it is open; none for a plain button.
   */
  readonly disclosure?: {
    readonly expanded: boolean;
    readonly controls: string;
  };
}

/** A button with an "i" in a circle. */
export function InfoButton({
  label,
  onPress,
  buttonRef,
  disclosure,
}: InfoButtonProps): ReactElement {
  const state =
    disclosure === undefined
      ? {}
      : disclosure.expanded
        ? { "aria-expanded": true, "aria-controls": disclosure.controls }
        : { "aria-expanded": false };
  return (
    <AriaButton
      ref={buttonRef}
      className={classOf(styles, "button")}
      aria-label={label.text}
      onPress={onPress}
      {...state}
    >
      <InfoIcon size="fill" />
    </AriaButton>
  );
}
