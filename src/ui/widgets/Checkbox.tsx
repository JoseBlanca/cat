/**
 * A checkbox of the site, React Aria's `Checkbox` with our look
 * (react.md, "Widgets"): its label is a message of the texts, its state
 * is the page's, and a disabled one can carry the text that says why.
 */
import type { ReactElement } from "react";
import { CheckboxButton, CheckboxField } from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./Checkbox.module.css";

/** What a checkbox is drawn with. */
export interface CheckboxProps {
  /** Its visible label, which is also its accessible name. */
  readonly label: Message;
  /** Whether it is checked; the page holds it. */
  readonly checked: boolean;
  /** A change by the user, with the new state. */
  readonly onChange: (checked: boolean) => void;
  /** Whether it cannot be changed. */
  readonly disabled?: boolean;
  /** The id of the text that describes it; none when it has none. */
  readonly describedBy?: string;
}

/** A checkbox. */
export function Checkbox({
  label,
  checked,
  onChange,
  disabled = false,
  describedBy,
}: CheckboxProps): ReactElement {
  return (
    <CheckboxField
      className={classOf(styles, "field")}
      isSelected={checked}
      onChange={onChange}
      isDisabled={disabled}
      {...(describedBy === undefined
        ? {}
        : { "aria-describedby": describedBy })}
    >
      <CheckboxButton className={classOf(styles, "checkbox")}>
        <span className={classOf(styles, "box")} aria-hidden="true">
          <svg viewBox="0 0 16 16" className={classOf(styles, "tick")}>
            <polyline points="3,8.5 6.5,12 13,4.5" />
          </svg>
        </span>
        <span>{label.node}</span>
      </CheckboxButton>
    </CheckboxField>
  );
}
