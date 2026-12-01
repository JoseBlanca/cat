/**
 * The bar at the top of the page that shows an error of our own code
 * (react.md, "Errors"): it says that the application met an error of its
 * own and what to do, with a button that copies the details for a
 * report, and stays until it is closed. The entry draws it in a root of
 * its own, `#errors`, outside the application's, so that it stays when
 * React empties the application's root after an error outside every
 * boundary.
 *
 * Its alert and its status region are drawn empty from the start, since
 * a screen reader announces what changes in a live region that was
 * already on the page, and may miss one added with its text.
 */
import {
  type ReactElement,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "react-aria-components";
import shell from "../../data/i18n/shell.json";
import type { Language } from "../language.ts";
import type { Defects } from "./defects.ts";

/** What the bar is drawn with. */
export interface ErrorBarProps {
  /** The log of the errors, which the bar reads. */
  readonly defects: Defects;
  /** The language of the page. */
  readonly language: Language;
}

/** What the status region of the bar says after a copy of the details. */
type CopyOutcome = "none" | "copied" | "notCopied";

/** The error bar: empty regions until the first error, then its words and buttons. */
export function ErrorBar({ defects, language }: ErrorBarProps): ReactElement {
  const { first } = useSyncExternalStore(defects.subscribe, () =>
    defects.getState(),
  );
  const [outcome, setOutcome] = useState<CopyOutcome>("none");
  // The number of the last copy, raised by Close, so that a copy that
  // settles after it, or after a later copy, says nothing.
  const copies = useRef(0);

  async function copyDetails(): Promise<void> {
    copies.current += 1;
    const copy = copies.current;
    const text = defects.details();
    try {
      // navigator.clipboard is missing on a page served over plain HTTP
      // from another machine, and the call then throws.
      await navigator.clipboard.writeText(text);
      if (copy === copies.current) setOutcome("copied");
    } catch {
      if (copy === copies.current) setOutcome("notCopied");
    }
  }

  function close(): void {
    copies.current += 1;
    setOutcome("none");
    defects.dismiss();
    moveFocusAfterClose();
  }

  const shown = first !== null;
  return (
    <div>
      <div role="alert">
        {shown && <p>{shell["errorBar.message"][language]}</p>}
      </div>
      {shown && (
        <div>
          <Button
            onPress={() => {
              void copyDetails();
            }}
          >
            {shell["errorBar.copy.label"][language]}
          </Button>{" "}
          <Button onPress={close}>
            {shell["errorBar.close.label"][language]}
          </Button>
        </div>
      )}
      <p role="status">
        {outcome === "copied" && shell["errorBar.copied"][language]}
        {outcome === "notCopied" && shell["errorBar.notCopied"][language]}
      </p>
      {shown && outcome === "notCopied" && (
        <label>
          {shell["errorBar.details.label"][language]}
          {/* The details are in English, the language of the code, on a
              Spanish page too; lang tells a screen reader to read them so. */}
          <textarea lang="en" readOnly rows={8} value={defects.details()} />
        </label>
      )}
    </div>
  );
}

/**
 * After Close, the focus goes to the `<h1>` of the screen, or, when the
 * application's root was emptied, to the start of the page.
 */
function moveFocusAfterClose(): void {
  const heading = document.querySelector("#root h1");
  if (heading instanceof HTMLElement) {
    heading.focus();
    return;
  }
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}
