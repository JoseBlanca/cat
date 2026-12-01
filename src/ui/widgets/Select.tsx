/**
 * The menu of the site, React Aria's `Select` with our look (react.md,
 * "Widgets"): a button that shows the value chosen and opens a list of
 * the options. It is one stop of the Tab key. On the closed menu, Enter,
 * Space and the up and down arrows open the list; the left and right
 * arrows and a typed letter choose another option without opening it. In
 * the open list the arrows move, a letter jumps, Enter chooses and Escape
 * closes it without a change. It is controlled, so the value shown is
 * always the page's.
 *
 * Its name is read and not shown: it sits in a row whose visible label
 * says what it is for, and its name starts with that label (WCAG 2.5.3).
 * The button is named by the name and then the value, "Locus A (agouti),
 * first allele a, non-agouti", where React Aria would put the value
 * first.
 */
import { type ReactElement, useId } from "react";
import {
  Select as AriaSelect,
  Button,
  ListBox,
  ListBoxItem,
  Popover,
} from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import { ScreenReaderOnly } from "./ScreenReaderOnly.tsx";
import styles from "./Select.module.css";

/** One option of a menu. */
export interface SelectOption<V extends string> {
  /** The value it chooses, an id of the model. */
  readonly value: V;
  /** Its words in the open list, which are also its accessible name: "cs colourpoint (Siamese)". */
  readonly label: Message;
  /** What the closed menu shows when it is chosen; its text is the value read with the name. */
  readonly shown: Message;
}

/** What a menu is drawn with. */
export interface SelectProps<V extends string> {
  /** Its accessible name, read and not shown; it starts with the visible label of its row. */
  readonly label: Message;
  /** The options, in the order of the list. */
  readonly options: readonly SelectOption<V>[];
  /** The value chosen. */
  readonly value: V;
  /** Called with the value the user chose, once per choice. */
  readonly onChange: (value: V) => void;
  /** The id of a note that describes the menu, read with it; null when none. */
  readonly describedBy: string | null;
}

/** A menu: a button that shows the value chosen and opens the list of options. */
export function Select<V extends string>({
  label,
  options,
  value,
  onChange,
  describedBy,
}: SelectProps<V>): ReactElement {
  const labelId = useId();
  const valueId = useId();
  const chosen = options.find((option) => option.value === value);
  if (chosen === undefined) {
    throw new Error(`cat_coat defect: the menu has no option ${value}.`);
  }
  function choose(key: unknown): void {
    const option = options.find((candidate) => candidate.value === key);
    if (option === undefined) {
      throw new Error(`cat_coat defect: no option ${String(key)} in the menu.`);
    }
    if (option.value !== value) {
      onChange(option.value);
    }
  }
  const description =
    describedBy === null ? {} : { "aria-describedby": describedBy };
  return (
    <AriaSelect
      className={classOf(styles, "select")}
      value={value}
      onChange={choose}
      aria-labelledby={labelId}
      {...description}
    >
      <ScreenReaderOnly id={labelId}>{label.node}</ScreenReaderOnly>
      <Button
        className={classOf(styles, "trigger")}
        aria-labelledby={`${labelId} ${valueId}`}
      >
        <span id={valueId} className={classOf(styles, "value")}>
          {chosen.shown.node}
        </span>
        <svg
          className={classOf(styles, "chevron")}
          viewBox="0 0 12 12"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </Button>
      <Popover className={classOf(styles, "popover")} placement="bottom start">
        <ListBox className={classOf(styles, "list")}>
          {options.map((option) => (
            <ListBoxItem
              key={option.value}
              id={option.value}
              textValue={option.label.text}
              className={classOf(styles, "option")}
            >
              <svg
                className={classOf(styles, "check")}
                viewBox="0 0 12 12"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M2 6.5 5 9.5 10 3" />
              </svg>
              <span>{option.label.node}</span>
            </ListBoxItem>
          ))}
        </ListBox>
      </Popover>
    </AriaSelect>
  );
}
