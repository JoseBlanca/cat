/**
 * The radio group of the site, React Aria's `RadioGroup` with our look
 * (react.md, "Widgets"): a visible label, every option in sight, one
 * stop of the Tab key, and the arrow keys moving between the options. It
 * is controlled, so the value shown is always the page's.
 */
import type { ReactElement } from "react";
import {
  RadioGroup as AriaRadioGroup,
  Label,
  RadioButton,
  RadioField,
  Text,
} from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./RadioGroup.module.css";

/** One option: its value, and its label, which is its accessible name. */
export interface RadioOption<V extends string> {
  /** The value it chooses, an id of the model. */
  readonly value: V;
  /** Its visible label. */
  readonly label: Message;
}

/** What a radio group is drawn with. */
export interface RadioGroupProps<V extends string> {
  /** Its visible label, which names the group. */
  readonly label: Message;
  /** The options, in the order shown. */
  readonly options: readonly RadioOption<V>[];
  /** The value chosen. */
  readonly value: V;
  /** Called with the value the user chose. */
  readonly onChange: (value: V) => void;
  /** A line under the options that describes the group, read with it. */
  readonly description?: Message;
}

/** A group of options of which one is chosen. */
export function RadioGroup<V extends string>({
  label,
  options,
  value,
  onChange,
  description,
}: RadioGroupProps<V>): ReactElement {
  function choose(chosen: string): void {
    const option = options.find((candidate) => candidate.value === chosen);
    if (option === undefined) {
      throw new Error(`cat_coat defect: no option ${chosen} in the group.`);
    }
    onChange(option.value);
  }
  return (
    <AriaRadioGroup
      className={classOf(styles, "group")}
      value={value}
      onChange={choose}
    >
      <Label className={classOf(styles, "label")}>{label.node}</Label>
      <div className={classOf(styles, "options")}>
        {options.map((option) => (
          <RadioField
            key={option.value}
            value={option.value}
            className={classOf(styles, "field")}
          >
            <RadioButton className={classOf(styles, "radio")}>
              <span className={classOf(styles, "indicator")} aria-hidden />
              <span>{option.label.node}</span>
            </RadioButton>
          </RadioField>
        ))}
      </div>
      {description !== undefined && (
        <Text slot="description" className={classOf(styles, "description")}>
          {description.node}
        </Text>
      )}
    </AriaRadioGroup>
  );
}
