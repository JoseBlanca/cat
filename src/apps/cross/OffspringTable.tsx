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
import { memo, type ReactElement, useEffect, useId, useState } from "react";
import {
  chiSquare,
  type Mark,
  type Offspring,
  type OffspringClass,
} from "../../core/cross.ts";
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
  /**
   * The sample's counts, one per class, its size, and the key of what it
   * was drawn from, which changes with a new sample; null for the expected
   * proportions.
   */
  readonly sample: Sample | null;
  /**
   * Whether a sample is being counted: the table then has no column of a
   * sample and no test, the line that says so in their place, and is busy.
   */
  readonly busy: boolean;
  /** Whether the χ² test is open. */
  readonly chiOpen: boolean;
  readonly onChiToggle: (open: boolean) => void;
  readonly words: CrossWords;
}

/** How far an arrow key scrolls the box of the table, in CSS pixels. */
const SCROLL_STEP_PX = 40;

/** A sample as the table shows it. */
export interface Sample {
  readonly counts: readonly number[];
  readonly size: number;
  /** What it was drawn from: the classes, the size, the seed, the parents. */
  readonly key: string;
  /** The keys of the classes it counts, joined by commas. */
  readonly classesKey: string;
}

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

/** The rows drawn at once, about a screen of them. */
const FIRST_ROWS = 16;

/**
 * The rows added, or given a new sample's counts, in each later frame:
 * with 32 a frame took 50 to 63 ms in Chromium slowed six times, with 24
 * under 50 (phase 3 of the plan).
 */
const ROW_PIECE = 24;

/** What a row is drawn with: plain values, so that an unchanged row is not drawn again. */
interface RowProps {
  readonly offspringClass: OffspringClass;
  /** Whether linkage matters, which makes the proportion approximate and adds a column. */
  readonly linked: boolean;
  /**
   * The class's count in the sample, null in a row the sample has not yet
   * reached; and the sample's size, null without a sample.
   */
  readonly count: number | null;
  readonly size: number | null;
  /** The marks of the table in the order of their numbers, joined by commas. */
  readonly markOrder: string;
  /** The start of the ids of the notes. */
  readonly notesId: string;
  readonly words: CrossWords;
}

/**
 * One row of the table. Kept apart and memoized, since a new sample
 * changes the numbers of every row but not its drawing or its name: a
 * table of 256 rows drawn whole again took 94 to 127 ms in Chromium slowed
 * six times (phase 3).
 */
const Row = memo(function Row({
  offspringClass: c,
  linked,
  count,
  size,
  markOrder,
  notesId,
  words,
}: RowProps): ReactElement {
  const { say, language } = words;
  const order = markOrder.split(",");
  const own = [...new Set(c.labels.flatMap((label) => label.marks))];
  const expectedCount = (share: Fraction, n: number): string =>
    decimal(n * toNumber(share), 1, language);
  return (
    <tr>
      <td className={classOf(styles, "catCell")}>
        <ClassCat genotype={c.representative} words={words} />
      </td>
      <th scope="row" className={classOf(styles, "classCell")}>
        {classWords(c.labels, words).node}
        {own.map((mark) => {
          const number = String(order.indexOf(mark) + 1);
          return (
            <sup key={mark}>
              <a
                href={`#${notesId}-${mark}`}
                aria-label={say("cross.mark.link", { number }).text}
                className={classOf(styles, "noteMark")}
              >
                {number}
              </a>
            </sup>
          );
        })}
      </th>
      <td>
        <span className={classOf(styles, "number")}>
          {proportionWords(c.probability, linked, words).node}
        </span>
        <Bar share={toNumber(c.probability)} filled={false} />
      </td>
      {size !== null && (
        <>
          <td>
            {count !== null && (
              <>
                <span className={classOf(styles, "number")}>
                  {wholeNumber(count, language)}
                </span>
                <Bar share={count / size} filled />
              </>
            )}
          </td>
          <td>
            <span className={classOf(styles, "number")}>
              {expectedCount(c.probability, size)}
            </span>
            <Bar share={toNumber(c.probability)} filled={false} />
          </td>
          {linked && (
            <td>
              <span className={classOf(styles, "number")}>
                {expectedCount(c.independent ?? c.probability, size)}
              </span>
            </td>
          )}
        </>
      )}
    </tr>
  );
});

/** The table of the classes, its notes and its test. */
export function OffspringTable({
  offspring,
  sample,
  busy,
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

  // The rows come in pieces, the first that fill a screen at once and the
  // rest one piece per frame, so that a table of 256 rows never holds the
  // page for long (phase 3 of the plan); the table says it is busy until
  // the last piece.
  const classesKey = classes.map((c) => c.key).join(",");
  const [rows, setRows] = useState({ key: classesKey, shown: FIRST_ROWS });
  let shown = rows.shown;
  if (rows.key !== classesKey) {
    shown = FIRST_ROWS;
    setRows({ key: classesKey, shown });
  }
  const complete = shown >= classes.length;
  useEffect(() => {
    if (complete) return undefined;
    const frame = requestAnimationFrame(() => {
      setRows((current) => ({ ...current, shown: current.shown + ROW_PIECE }));
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [complete, shown]);
  const markOrder = marks.join(",");

  // A new sample reaches the rows in pieces too, the rows not yet reached
  // with empty cells, never another sample's counts, and the table busy
  // meanwhile: 256 rows given new counts at once took about 100 ms in
  // Chromium slowed six times (phase 3).
  const [counted, setCounted] = useState<{
    readonly key: string | null;
    readonly upTo: number;
  }>({ key: sample?.key ?? null, upTo: Number.POSITIVE_INFINITY });
  let upTo = counted.upTo;
  const sampleKey = sample?.key ?? null;
  if (counted.key !== sampleKey) {
    upTo = FIRST_ROWS;
    setCounted({ key: sampleKey, upTo });
  }
  const counting = sample !== null && upTo < shown;
  useEffect(() => {
    if (!counting) return undefined;
    const frame = requestAnimationFrame(() => {
      setCounted((current) => ({ ...current, upTo: current.upTo + ROW_PIECE }));
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [counting, upTo]);
  const countOf = (index: number): number | null =>
    sample === null || index >= upTo ? null : (sample.counts[index] ?? 0);

  return (
    <>
      {busy && (
        <p className={classOf(styles, "counting")}>
          {say("cross.sample.drawing").node}
        </p>
      )}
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
        <table
          className={classOf(styles, "table")}
          aria-busy={complete && !counting && !busy ? undefined : true}
        >
          <caption className={classOf(styles, "caption")}>
            {caption.node}
          </caption>
          <thead>
            <tr>
              <th scope="col">{say("cross.col.cat").node}</th>
              <th scope="col" className={classOf(styles, "classHeader")}>
                {say("cross.col.class").node}
              </th>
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
            {classes.slice(0, shown).map((c, index) => (
              <Row
                key={c.key}
                offspringClass={c}
                linked={linkageMatters}
                count={countOf(index)}
                size={sample?.size ?? null}
                markOrder={markOrder}
                notesId={notesId}
                words={words}
              />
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
