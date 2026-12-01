/**
 * A toggle that cycles through a list of values, React Aria's `Button`
 * with our look (react.md, "Widgets"): it shows the value chosen, and a
 * press, from the mouse, a touch, Enter or Space, moves it to the next
 * value of the list, the last going back to the first. While it has the
 * focus, the right and down arrows move it forward too, and the left and
 * up arrows back, without scrolling the page. It is one stop of the Tab
 * key, and it is controlled, so the value shown is always the page's
 * (`docs/specs/ui/genotype-editor.md`, amendment D).
 *
 * Its name is read and not shown: it sits in a row whose visible label
 * says what it is for, and its name starts with that label (WCAG 2.5.3),
 * then says the value, "A (agouti), first allele: a, non-agouti". The
 * name is one element with the `hidden` attribute, so that a term kept in
 * another language keeps its `lang` there, and a screen reader's reading
 * mode does not read it a second time beside the button: `aria-labelledby`
 * reads a hidden element all the same.
 */
import { type ReactElement, useId } from "react";
import { Button as AriaButton } from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./CycleButton.module.css";

/** What a toggle is drawn with. */
export interface CycleButtonProps<V extends string> {
  /** Its whole accessible name, with the value chosen; it starts with the visible label of its row. */
  readonly name: Message;
  /** What it shows: the value chosen, an allele's symbol or the sex chromosomes. */
  readonly shown: Message;
  /** The values, in the order a press goes through them. */
  readonly values: readonly V[];
  /** The value chosen, one of `values`. */
  readonly value: V;
  /** Called with the next or the previous value, once per press or arrow. */
  readonly onChange: (value: V) => void;
  /** Whether what it shows may wrap, for words such as "XXY, male with an extra X chromosome"; an allele's symbol never does. */
  readonly wraps?: boolean;
}

/** The keys that move a toggle, and which way. */
const ARROWS: ReadonlyMap<string, 1 | -1> = new Map([
  ["ArrowRight", 1],
  ["ArrowDown", 1],
  ["ArrowLeft", -1],
  ["ArrowUp", -1],
]);

/** A toggle: a button that shows a value and moves to the next at each press. */
export function CycleButton<V extends string>({
  name,
  shown,
  values,
  value,
  onChange,
  wraps = false,
}: CycleButtonProps<V>): ReactElement {
  const nameId = useId();
  const index = values.indexOf(value);
  if (index === -1) {
    throw new Error(`cat_coat defect: the toggle has no value ${value}.`);
  }
  function move(step: 1 | -1): void {
    const next = values[(index + step + values.length) % values.length];
    if (next === undefined) {
      throw new Error("cat_coat defect: the toggle has no values.");
    }
    if (next !== value) {
      onChange(next);
    }
  }
  return (
    <>
      <span id={nameId} hidden>
        {name.node}
      </span>
      <AriaButton
        className={classOf(styles, "toggle")}
        aria-labelledby={nameId}
        onPress={() => {
          move(1);
        }}
        onKeyDown={(event) => {
          const step = ARROWS.get(event.key);
          if (step === undefined || event.altKey || event.metaKey) {
            event.continuePropagation();
            return;
          }
          event.preventDefault();
          move(step);
        }}
      >
        <span
          aria-hidden="true"
          className={classOf(styles, wraps ? "words" : "value")}
        >
          {shown.node}
        </span>
      </AriaButton>
    </>
  );
}
