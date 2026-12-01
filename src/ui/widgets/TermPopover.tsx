/**
 * A word of a text that opens a popover, React Aria's `DialogTrigger`
 * with a `Button`, a `Popover` and a `Dialog`, with our look (react.md,
 * "Widgets"; `docs/specs/data/glossary.md`, section 1). The word sits in
 * the flow of the text, in the colour of links and with a dotted
 * underline, so that it is told from the text by more than its colour
 * and from a link, whose underline is solid. A click, a tap, Enter or
 * Space opens the popover beside it; the focus moves into the dialog,
 * which is named by its heading; Escape, a click outside or a second
 * press closes it, and the focus returns to the word.
 */
import {
  type ReactElement,
  type ReactNode,
  use,
  useEffect,
  useRef,
} from "react";
import {
  Button,
  Dialog,
  DialogTrigger,
  Heading,
  Popover,
} from "react-aria-components";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import { PopoverHostContext } from "./popoverHost.ts";
import styles from "./TermPopover.module.css";

/** What a term and its popover are drawn with. */
export interface TermPopoverProps {
  /** The word as the text has it, plural or not; also the button's name. */
  readonly label: Message;
  /** The popover's heading, which names the dialog: the word. */
  readonly title: Message;
  /** What the popover says under its heading. */
  readonly children: ReactNode;
}

/** A word that opens a popover. */
export function TermPopover({
  label,
  title,
  children,
}: TermPopoverProps): ReactElement {
  const host = use(PopoverHostContext);
  const open = useRef(false);
  // When the word leaves the page with its popover open, its host gives
  // the focus a place (popoverHost.ts).
  useEffect(
    () => () => {
      if (open.current) {
        host.lostWhileOpen();
      }
    },
    [host],
  );
  return (
    <DialogTrigger
      onOpenChange={(isOpen) => {
        open.current = isOpen;
      }}
    >
      <Button className={classOf(styles, "term")}>{label.node}</Button>
      <Popover className={classOf(styles, "popover")} offset={4}>
        <Dialog className={classOf(styles, "dialog")}>
          <Heading slot="title" className={classOf(styles, "heading")}>
            {title.node}
          </Heading>
          {children}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
