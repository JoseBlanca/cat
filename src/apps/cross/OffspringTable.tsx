/**
 * The table of the classes of kittens (`docs/specs/apps/cross/screen.md`,
 * section 1, item 6; the design, D8): per class its drawing, its name,
 * its expected proportion with a bar, and with a sample the observed
 * count and the expected count each with its bar, the observed filled
 * and the expected outlined, and, where linkage matters, the count
 * expected if KIT and L were inherited independently. The bars are
 * hidden from screen readers, which read the numbers. Under it, the
 * notes of the marks, the line on the drawings, and the χ² test behind
 * its button. The box of the table scrolls sideways on a narrow screen
 * and takes the focus, so that the keyboard can scroll it.
 */
import { type ReactElement, useId } from "react";
import { chiSquare, type Mark, type Offspring } from "../../core/cross.ts";
import { type Fraction, toNumber } from "../../core/fraction.ts";
import { classOf } from "../../ui/classOf.ts";
import { plainMessage } from "../../ui/text/formatMessage.tsx";
import { ClassCat } from "./ClassCat.tsx";
import styles from "./CrossApp.module.css";
import {
  classWords,
  type CrossKey,
  type CrossWords,
  decimal,
  itemName,
  proportionWords,
  pValueWords,
  wholeNumber,
} from "./crossWords.tsx";

/** What the table is drawn with. */
export interface OffspringTableProps {
  readonly offspring: Offspring;
  /** The sample's counts, one per class, and its size; null for the expected proportions. */
  readonly sample: {
    readonly counts: readonly number[];
    readonly size: number;
  } | null;
  /** Whether the χ² test is open. */
  readonly chiOpen: boolean;
  readonly onChiToggle: (open: boolean) => void;
  readonly words: CrossWords;
}

/** How far an arrow key scrolls the box of the table, in CSS pixels. */
const SCROLL_STEP_PX = 40;

/** The key of the note of each mark. */
const MARK_KEYS: Readonly<Record<Mark, CrossKey>> = {
  dominanceAssumed: "cross.mark.dominanceAssumed",
  pairAssumed: "cross.mark.pairAssumed",
  dosageUnshown: "cross.mark.dosageUnshown",
  independenceAssumed: "cross.mark.independenceAssumed",
};

/** A bar of a share from 0 to 1, filled or outlined, hidden from screen readers. */
function Bar({
  share,
  filled,
}: {
  readonly share: number;
  readonly filled: boolean;
}): ReactElement {
  return (
    <span className={classOf(styles, "barTrack")} aria-hidden="true">
      <span
        className={classOf(styles, filled ? "barFilled" : "barOutlined")}
        style={{ inlineSize: `${String(Math.min(1, share) * 100)}%` }}
      />
    </span>
  );
}

/** The table of the classes, its notes and its test. */
export function OffspringTable({
  offspring,
  sample,
  chiOpen,
  onChiToggle,
  words,
}: OffspringTableProps): ReactElement {
  const regionId = useId();
  const notesId = useId();
  const { say, language } = words;
  const { classes, focus, linkageMatters } = offspring;

  // The marks in the order they first appear, numbered from 1.
  const marks: Mark[] = [];
  for (const c of classes) {
    for (const label of c.labels) {
      for (const mark of label.marks) {
        if (!marks.includes(mark)) marks.push(mark);
      }
    }
  }
  const noteId = (mark: Mark): string => `${notesId}-${mark}`;

  const items = focus.map((item) => itemName(item, words).text);
  const caption =
    items.length === 0
      ? say("cross.table.captionAll")
      : say("cross.table.caption", {
          items: plainMessage(
            new Intl.ListFormat(language === "es" ? "es" : "en-GB", {
              type: "conjunction",
            }).format(items),
          ),
        });

  const expectedCount = (share: Fraction, size: number): string =>
    decimal(size * toNumber(share), 1, language);

  const tests =
    sample !== null && classes.length >= 2
      ? [
          {
            key: "cross.chi.model" as const,
            test: chiSquare(
              sample.counts,
              classes.map((c) => c.probability),
              sample.size,
            ),
          },
          ...(linkageMatters
            ? [
                {
                  key: "cross.chi.independent" as const,
                  test: chiSquare(
                    sample.counts,
                    classes.map((c) => c.independent ?? c.probability),
                    sample.size,
                  ),
                },
              ]
            : []),
        ]
      : [];

  /** A class's name, with the note mark of each of its marks. */
  function className(index: number): ReactElement {
    const c = classes[index];
    if (c === undefined) throw new Error("cat_coat defect: no class");
    const own = [...new Set(c.labels.flatMap((label) => label.marks))];
    return (
      <>
        {classWords(c.labels, words).node}
        {own.map((mark) => {
          const number = String(marks.indexOf(mark) + 1);
          return (
            <sup key={mark}>
              <a
                href={`#${noteId(mark)}`}
                aria-label={say("cross.mark.link", { number }).text}
                className={classOf(styles, "noteMark")}
              >
                {number}
              </a>
            </sup>
          );
        })}
      </>
    );
  }

  return (
    <>
      <div
        role="region"
        aria-labelledby={regionId}
        // Takes the focus, so that the keyboard can scroll it sideways.
        tabIndex={0}
        className={classOf(styles, "tableBox")}
        onKeyDown={(event) => {
          // WebKit does not scroll a focused box with the arrow keys, as
          // Chromium does: the box scrolls itself, the same in each.
          const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
          if (step === undefined || event.target !== event.currentTarget) {
            return;
          }
          event.preventDefault();
          event.currentTarget.scrollBy({ left: step * SCROLL_STEP_PX });
        }}
      >
        <span id={regionId} hidden>
          {say("cross.table.region").text}
        </span>
        <table className={classOf(styles, "table")}>
          <caption className={classOf(styles, "caption")}>
            {caption.node}
          </caption>
          <thead>
            <tr>
              <th scope="col">{say("cross.col.cat").node}</th>
              <th scope="col">{say("cross.col.class").node}</th>
              <th scope="col">{say("cross.col.proportion").node}</th>
              {sample !== null && (
                <>
                  <th scope="col">{say("cross.col.observed").node}</th>
                  <th scope="col">{say("cross.col.expected").node}</th>
                  {linkageMatters && (
                    <th scope="col">{say("cross.col.independent").node}</th>
                  )}
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {classes.map((c, index) => (
              <tr key={c.key}>
                <td className={classOf(styles, "catCell")}>
                  <ClassCat genotype={c.representative} words={words} />
                </td>
                <th scope="row" className={classOf(styles, "classCell")}>
                  {className(index)}
                </th>
                <td>
                  <span className={classOf(styles, "number")}>
                    {proportionWords(c.probability, linkageMatters, words).node}
                  </span>
                  <Bar share={toNumber(c.probability)} filled={false} />
                </td>
                {sample !== null && (
                  <>
                    <td>
                      <span className={classOf(styles, "number")}>
                        {wholeNumber(sample.counts[index] ?? 0, language)}
                      </span>
                      <Bar
                        share={(sample.counts[index] ?? 0) / sample.size}
                        filled
                      />
                    </td>
                    <td>
                      <span className={classOf(styles, "number")}>
                        {expectedCount(c.probability, sample.size)}
                      </span>
                      <Bar share={toNumber(c.probability)} filled={false} />
                    </td>
                    {linkageMatters && (
                      <td>
                        <span className={classOf(styles, "number")}>
                          {expectedCount(
                            c.independent ?? c.probability,
                            sample.size,
                          )}
                        </span>
                      </td>
                    )}
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {marks.length > 0 && (
        <ol className={classOf(styles, "notes")}>
          {marks.map((mark) => (
            <li key={mark} id={noteId(mark)} tabIndex={-1}>
              {say(MARK_KEYS[mark]).node}
            </li>
          ))}
        </ol>
      )}
      <p className={classOf(styles, "muted")}>
        {say("cross.drawing.note").node}
      </p>
      {tests.length > 0 && (
        <details
          className={classOf(styles, "chi")}
          open={chiOpen}
          onToggle={(event) => {
            onChiToggle(event.currentTarget.open);
          }}
        >
          <summary className={classOf(styles, "chiSummary")}>
            {say("cross.chi.show").node}
          </summary>
          <div className={classOf(styles, "chiBody")}>
            {tests.map(({ key, test }) => (
              <p key={key}>
                {
                  say(key, {
                    statistic: decimal(test.statistic, 2, language),
                    df: wholeNumber(test.df, language),
                    p: pValueWords(test.p, words),
                  }).node
                }
              </p>
            ))}
            {tests.some(({ test }) => test.smallExpected) && (
              <p className={classOf(styles, "warning")}>
                {say("cross.chi.small").node}
              </p>
            )}
            <p className={classOf(styles, "muted")}>
              {say("cross.chi.meaning").node}
            </p>
          </div>
        </details>
      )}
    </>
  );
}
