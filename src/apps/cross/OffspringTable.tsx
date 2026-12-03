/**
 * The table of the classes of kittens (`docs/specs/apps/cross/screen.md`,
 * section 1, item 5): per class its drawing, its words, by phenotype its
 * description and by genotype its genotypes, with the numbers of its
 * notes, its expected proportion with a bar, and with a sample the
 * observed count and the expected count each with its bar, the observed
 * filled and the expected outlined, and, where linkage matters, the count
 * expected if KIT and L were inherited independently. The bars are hidden
 * from screen readers, which read the numbers. It has 16 rows at most,
 * made at once; a larger cross is offered as a file instead. The box of
 * the table scrolls sideways on a narrow screen and takes the focus, so
 * that the keyboard can scroll it.
 */
import { type ReactElement, useId } from "react";
import type { Offspring } from "../../core/cross.ts";
import { type Fraction, toNumber } from "../../core/fraction.ts";
import { classOf } from "../../ui/classOf.ts";
import { plainMessage } from "../../ui/text/formatMessage.tsx";
import { ClassCat } from "./ClassCat.tsx";
import styles from "./CrossApp.module.css";
import {
  classNotes,
  classWords,
  type CrossWords,
  decimal,
  lociList,
  type Note,
  proportionWords,
  tableProportions,
  wholeNumber,
} from "./crossWords.tsx";

/** The most rows a table shows: a projected screen, a Punnett square of two loci (screen spec, section 1). */
export const MAX_ROWS = 16;

/** How far an arrow key scrolls the box of the table, in CSS pixels. */
const SCROLL_STEP_PX = 40;

/** A sample as the page holds it. */
export interface Sample {
  readonly counts: readonly number[];
  readonly size: number;
  /** What it was drawn from: the classes, the size, the seed, the parents. */
  readonly key: string;
}

/** What the table is drawn with. */
export interface OffspringTableProps {
  readonly offspring: Offspring;
  /** The sample's counts, one per class; null for the expected proportions or while it is counted. */
  readonly sample: Sample | null;
  /** Whether a sample is being counted: the table is then busy. */
  readonly busy: boolean;
  /** The notes of the table, numbered from 1 in this order. */
  readonly notes: readonly Note[];
  /** The start of the ids of the notes, which a note mark links to. */
  readonly notesId: string;
  readonly words: CrossWords;
}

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

/** The table of the classes. */
export function OffspringTable({
  offspring,
  sample,
  busy,
  notes,
  notesId,
  words,
}: OffspringTableProps): ReactElement {
  const regionId = useId();
  const { say, language } = words;
  const { classes, linkageMatters: linked, loci, view } = offspring;
  const caption =
    loci.length === 0
      ? say("cross.table.captionAll")
      : view === "phenotype"
        ? say("cross.table.caption.phenotype")
        : say("cross.table.caption.genotype", {
            loci: plainMessage(lociList(loci, language)),
          });
  // Every exact proportion of the table over one denominator: 12/16, not 3/4.
  const written = tableProportions(offspring);
  const expectedCount = (share: Fraction, n: number): string =>
    decimal(n * toNumber(share), 1, language);

  return (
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
        aria-busy={busy ? true : undefined}
      >
        <caption className={classOf(styles, "caption")}>{caption.node}</caption>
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
                {linked && (
                  <th scope="col">{say("cross.col.independent").node}</th>
                )}
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {classes.map((c, index) => {
            const count = sample?.counts[index] ?? 0;
            return (
              <tr key={c.key}>
                <td className={classOf(styles, "catCell")}>
                  <ClassCat genotype={c.representative} words={words} />
                </td>
                <th scope="row" className={classOf(styles, "classCell")}>
                  {classWords(c, offspring, words).node}
                  {classNotes(c).map((note) => {
                    const number = String(
                      notes.findIndex((n) => n.id === note.id) + 1,
                    );
                    // A space before the mark, so that a screen reader
                    // says "black, smoke Note 1", not "smokeNote 1".
                    return (
                      <sup key={note.id}>
                        {" "}
                        <a
                          href={`#${notesId}-${note.id}`}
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
                    {
                      proportionWords(
                        c.probability,
                        linked,
                        words,
                        written[index],
                      ).node
                    }
                  </span>
                  <Bar share={toNumber(c.probability)} filled={false} />
                </td>
                {sample !== null && (
                  <>
                    <td>
                      <span className={classOf(styles, "number")}>
                        {wholeNumber(count, language)}
                      </span>
                      <Bar share={count / sample.size} filled />
                    </td>
                    <td>
                      <span className={classOf(styles, "number")}>
                        {expectedCount(c.probability, sample.size)}
                      </span>
                      <Bar share={toNumber(c.probability)} filled={false} />
                    </td>
                    {linked && (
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
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
