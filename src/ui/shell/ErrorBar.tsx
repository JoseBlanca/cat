/**
 * The bar at the top of the page that shows an error of our own code
 * (react.md, "Errors"): it says that the application met an error of its
 * own and what to do, reload the page, or report the error on the issues
 * page of the repository, with a button that copies the details for the
 * report; it stays until it is closed. The entry draws it in a root of
 * its own, `#errors`, outside the application's, so that it stays when
 * React empties the application's root after an error outside every
 * boundary.
 *
 * Its alert is drawn empty from the start, since a screen reader
 * announces what changes in a live region that was already on the page,
 * and may miss one added with its text. Whether the details were copied
 * is shown under the buttons and said through the page's announcer, in
 * the page's one status region (react.md, "Announcements"). An error
 * reported before the bar is first drawn, in the first render of the
 * page, would give the alert its text in the same commit as the alert
 * itself; so the bar shows nothing on its first commit, and its words
 * come on a task after it, a timer of 0 ms.
 */
import {
  type ReactElement,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import shell from "../../data/i18n/shell.json";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { plainMessage } from "../text/formatMessage.tsx";
import { Button } from "../widgets/Button.tsx";
import type { Announcer } from "./announcer.ts";
import type { Defects } from "./defects.ts";
import styles from "./ErrorBar.module.css";

/** Where an error of the site is reported: the issues of its repository. */
export const ISSUES_URL = "https://github.com/JoseBlanca/cat_coat/issues";

/** What the bar is drawn with. */
export interface ErrorBarProps {
  /** The log of the errors, which the bar reads. */
  readonly defects: Defects;
  /** The page's announcements, which say whether the details were copied. */
  readonly announcer: Announcer;
  /** The language of the page. */
  readonly language: Language;
}

/**
 * How the last copy of the details went, and how many errors the log
 * counted when it was made, or `null` before a copy and after Close.
 */
interface CopyOutcome {
  readonly copied: boolean;
  readonly count: number;
}

/** The error bar: empty regions until the first error, then its words and buttons. */
export function ErrorBar({
  defects,
  announcer,
  language,
}: ErrorBarProps): ReactElement {
  const { first, count } = useSyncExternalStore(defects.subscribe, () =>
    defects.getState(),
  );
  const [outcome, setOutcome] = useState<CopyOutcome | null>(null);
  // The number of the last copy, raised by Close, so that a copy that
  // settles after it, or after a later copy, says nothing.
  const copies = useRef(0);
  // False on the first commit, when the regions are drawn empty, and true
  // from the task after it.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setReady(true);
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  async function copyDetails(): Promise<void> {
    copies.current += 1;
    const copy = copies.current;
    const text = defects.details();
    const countCopied = defects.getState().count;
    try {
      // navigator.clipboard is missing on a page served over plain HTTP
      // from another machine, and the call then throws.
      await navigator.clipboard.writeText(text);
      if (copy === copies.current) {
        setOutcome({ copied: true, count: countCopied });
        announcer.announce(shell["errorBar.copied"][language]);
      }
    } catch {
      if (copy === copies.current) {
        setOutcome({ copied: false, count: countCopied });
        announcer.announce(shell["errorBar.notCopied"][language]);
      }
    }
  }

  function close(): void {
    copies.current += 1;
    setOutcome(null);
    defects.dismiss();
    moveFocusAfterClose();
  }

  const shown = ready && first !== null;
  // "Copied" holds only while no error has come after the copy, which
  // the clipboard then lacks. A copy that failed keeps its box, which
  // always shows the details of every error kept.
  const copied = outcome?.copied === true && outcome.count === count;
  const notCopied = outcome?.copied === false;
  return (
    <div className={shown ? classOf(styles, "bar") : undefined}>
      <div role="alert">{shown && message(language)}</div>
      {shown && (
        <div className={classOf(styles, "buttons")}>
          <Button
            label={plainMessage(shell["errorBar.copy.label"][language])}
            onPress={() => {
              void copyDetails();
            }}
          />
          <Button
            label={plainMessage(shell["errorBar.close.label"][language])}
            onPress={close}
          />
        </div>
      )}
      {shown && (copied || notCopied) && (
        <p>
          {copied
            ? shell["errorBar.copied"][language]
            : shell["errorBar.notCopied"][language]}
        </p>
      )}
      {shown && notCopied && (
        <label className={classOf(styles, "details")}>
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

/**
 * The message of the bar in `language`, with `{issues}` drawn as the link
 * to the issues page. The texts test checks that both languages hold the
 * same placeholders, and the bar's tests draw it in both.
 */
function message(language: Language): ReactElement {
  const parts = shell["errorBar.message"][language].split("{issues}");
  const [before, after] = parts;
  if (parts.length !== 2 || before === undefined || after === undefined) {
    throw new Error(
      `cat_coat defect: errorBar.message in ${language} must hold {issues} once.`,
    );
  }
  return (
    <p>
      {before}
      <a href={ISSUES_URL}>{shell["errorBar.issues.link"][language]}</a>
      {after}
    </p>
  );
}
