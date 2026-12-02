/**
 * A field of a whole number, React Aria's `NumberField` with our look
 * (react.md, "Widgets"): a visible label, the number typed or stepped
 * with the arrow keys and its two buttons, and a line under it that
 * describes it. React Aria gives NaN for an empty field. The field does
 * not keep the number in a range itself, which it would do in silence:
 * the page checks the number, and says what it did with one out of range.
 */
import type { ReactElement } from "react";
import {
  Button,
  Group,
  Input,
  Label,
  NumberField as AriaNumberField,
  Text,
} from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./NumberField.module.css";

/** What a number field is drawn with. */
export interface NumberFieldProps {
  /** Its visible label. */
  readonly label: Message;
  /** The number shown; the page holds it. */
  readonly value: number;
  /** A number typed or stepped, or NaN for an empty field. */
  readonly onChange: (value: number) => void;
  /** The line under the field, which describes it. */
  readonly description: Message;
  /** The language of the page, for the digits and the separators. */
  readonly language: Language;
}

/** A field of a whole number. */
export function NumberField({
  label,
  value,
  onChange,
  description,
  language,
}: NumberFieldProps): ReactElement {
  return (
    <AriaNumberField
      className={classOf(styles, "field")}
      value={value}
      step={1}
      formatOptions={{ maximumFractionDigits: 0, useGrouping: true }}
      onChange={onChange}
      // The page's language, so that 10 000 and 10,000 are read as such.
      lang={language}
    >
      <Label className={classOf(styles, "label")}>{label.node}</Label>
      <Group className={classOf(styles, "group")}>
        <Button slot="decrement" className={classOf(styles, "step")}>
          −
        </Button>
        <Input className={classOf(styles, "input")} />
        <Button slot="increment" className={classOf(styles, "step")}>
          +
        </Button>
      </Group>
      <Text slot="description" className={classOf(styles, "description")}>
        {description.node}
      </Text>
    </AriaNumberField>
  );
}
