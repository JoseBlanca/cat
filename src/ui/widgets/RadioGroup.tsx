/**
 * A group of radio buttons of the site, React Aria's `RadioGroup` with
 * our look (react.md, "Widgets"): a visible label, one option chosen of
 * a few, each named by a message of the texts; the arrows move between
 * them. The value is the page's.
 */
import type { ReactElement } from "react";
import {
  Label,
  RadioButton,
  RadioField,
  RadioGroup as AriaRadioGroup,
} from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./RadioGroup.module.css";

/** What a group of radio buttons is drawn with. */
export interface RadioGroupProps<V extends string> {
  /** The group's visible label. */
  readonly label: Message;
  /** The options, in order, each with its value and its label. */
  readonly options: readonly { readonly value: V; readonly label: Message }[];
  /** The value chosen; the page holds it. */
  readonly value: V;
  /** A choice of the user. */
  readonly onChange: (value: V) => void;
  /** The id of the text that describes the group; none when it has none. */
  readonly describedBy?: string;
}

/** A group of radio buttons. */
export function RadioGroup<V extends string>({
  label,
  options,
  value,
  onChange,
  describedBy,
}: RadioGroupProps<V>): ReactElement {
  return (
    <AriaRadioGroup
      className={classOf(styles, "group")}
      value={value}
      onChange={(chosen) => {
        const option = options.find((candidate) => candidate.value === chosen);
        if (option !== undefined) onChange(option.value);
      }}
      {...(describedBy === undefined
        ? {}
        : { "aria-describedby": describedBy })}
    >
      <Label className={classOf(styles, "label")}>{label.node}</Label>
      <div className={classOf(styles, "options")}>
        {options.map((option) => (
          <RadioField key={option.value} value={option.value}>
            <RadioButton className={classOf(styles, "radio")}>
              <span
                className={classOf(styles, "indicator")}
                aria-hidden="true"
              />
              <span>{option.label.node}</span>
            </RadioButton>
          </RadioField>
        ))}
      </div>
    </AriaRadioGroup>
  );
}
