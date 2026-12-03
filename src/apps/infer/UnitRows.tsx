/**
 * "What the coat says so far" (`docs/specs/apps/infer/screen.md`, section
 * 1): one row per unit, in the order of `REPORT_UNITS`, with its name,
 * the status badge of its locus, the short word of its state and its
 * sentence, with the genotypes, the reason, the marks and the notes. When
 * the answers leave more than one explanation, the rows are given once per
 * explanation, under a heading each; before question 1 is answered, when
 * every row is "not asked yet", once. A state is said in words, never by
 * its colour or its place alone (section 5).
 */
import { type ReactElement, useEffect, useState } from "react";
import type {
  Answer,
  Explanation,
  Inference,
  UnitReport,
} from "../../core/inference.ts";
import { classOf } from "../../ui/classOf.ts";
import { ScreenReaderOnly } from "../../ui/widgets/ScreenReaderOnly.tsx";
import { classes } from "./classes.ts";
import styles from "./InferApp.module.css";
import type { InferWords } from "./inferWords.tsx";
import {
  badgeWords,
  explanationHeading,
  marksAndNotes,
  stateSentence,
  stateWord,
  unitName,
} from "./unitWords.tsx";

/** The row of one unit. */
function UnitRow({
  report,
  answers,
  words,
}: {
  readonly report: UnitReport;
  readonly answers: readonly Answer[];
  readonly words: InferWords;
}): ReactElement {
  const badge =
    report.unit === "complement"
      ? null
      : badgeWords(report.unit, words.language);
  return (
    <li className={classes("row", `state-${report.state.kind}`)}>
      <p className={classOf(styles, "rowHead")}>
        <span className={classOf(styles, "unitName")}>
          {unitName(report.unit, words).node}
        </span>
        {badge !== null && (
          <>
            {" "}
            <ScreenReaderOnly>
              {words.say("infer.row.knownLabel").node}{" "}
            </ScreenReaderOnly>
            <span className={classes("badge", `badge-${badge.status}`)}>
              {badge.message.node}
            </span>
          </>
        )}
      </p>
      {/* The state on a line of its own in every row, so that a long
          badge, I's or Sp's, never splits it from its row's others. */}
      <p className={classOf(styles, "stateWord")}>
        <ScreenReaderOnly>
          {words.say("infer.row.stateLabel").node}{" "}
        </ScreenReaderOnly>
        {stateWord(report, words).node}
      </p>
      <p className={classOf(styles, "sentence")}>
        {stateSentence(report, words, answers).node}
      </p>
      {marksAndNotes(report, words, answers).map(({ key, message }) => (
        <p key={key} className={classOf(styles, "mark")}>
          {message.node}
        </p>
      ))}
    </li>
  );
}

/** The rows of one explanation. */
function Rows({
  explanation,
  answers,
  words,
}: {
  readonly explanation: Explanation;
  readonly answers: readonly Answer[];
  readonly words: InferWords;
}): ReactElement {
  return (
    <ul className={classOf(styles, "rows")}>
      {explanation.units.map((report) => (
        <UnitRow
          key={report.unit}
          report={report}
          answers={answers}
          words={words}
        />
      ))}
    </ul>
  );
}

/** Whether every unit of every explanation is "not asked yet": before question 1. */
function nothingAsked(inference: Inference): boolean {
  return inference.explanations.every((e) =>
    e.units.every((r) => r.state.kind === "notYetAsked"),
  );
}

/**
 * The sentences before several explanations (screen spec, section 4,
 * "The explanations"): with the coloured one among them, that the student
 * could not tell whether the cat is white; white and albino alone, that
 * nothing seen tells them apart, and why.
 */
export function explanationsIntro(
  inference: Inference,
  words: InferWords,
): ReactElement {
  const coloured = inference.explanations.some((e) => e.coat === "coloured");
  return coloured ? (
    <p className={classOf(styles, "explanationsIntro")}>
      {words.say("infer.explanations.anyCoat").node}
    </p>
  ) : (
    <>
      <p className={classOf(styles, "explanationsIntro")}>
        {words.say("infer.explanations.intro").node}
      </p>
      <p className={classOf(styles, "explanationsIntro")}>
        {words.say("infer.explanations.whiteOrAlbino").node}
      </p>
    </>
  );
}

/**
 * What the coat says so far. The rows are drawn after the question, at a
 * lower priority (`InferApp`), and with several explanations one
 * explanation per frame, so that no frame draws 36 rows: in Chromium
 * slowed six times a frame of three explanations took 92 to 100 ms (the
 * plan, work package 5). While they are drawn, `updating`, the region says
 * so to screen readers with `aria-busy` and is dimmed; once settled the
 * rows are those of the answers (`docs/architecture.md`, invariant 3).
 */
export function UnitRows({
  inference,
  updating,
  words,
}: {
  readonly inference: Inference;
  /** Whether the rows still show an earlier list of answers. */
  readonly updating: boolean;
  readonly words: InferWords;
}): ReactElement {
  const [first] = inference.explanations;
  const several = inference.explanations.length > 1 && !nothingAsked(inference);
  // How many explanations are drawn, one more each frame, from one again
  // for each new inference (react.dev, "Adjusting some state when a prop
  // changes").
  const [drawn, setDrawn] = useState({ inference, count: 1 });
  if (drawn.inference !== inference) {
    setDrawn({ inference, count: 1 });
  }
  const total = several ? inference.explanations.length : 1;
  const count = drawn.inference === inference ? drawn.count : 1;
  useEffect(() => {
    if (count >= total) return undefined;
    const frame = requestAnimationFrame(() => {
      setDrawn((now) =>
        now.inference === inference ? { inference, count: now.count + 1 } : now,
      );
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [count, total, inference]);
  const busy = updating || count < total;
  return (
    <section
      className={busy ? classes("units", "updating") : classOf(styles, "units")}
      aria-labelledby="units-heading"
      aria-busy={busy}
    >
      <h2 id="units-heading">{words.say("infer.units.heading").node}</h2>
      {several ? (
        <>
          {explanationsIntro(inference, words)}
          {inference.explanations.slice(0, count).map((explanation) => (
            <section
              key={explanation.coat}
              aria-labelledby={`units-${explanation.coat}`}
              className={classOf(styles, "explanation")}
            >
              <h3 id={`units-${explanation.coat}`}>
                {explanationHeading(explanation.coat, words).node}
              </h3>
              <Rows
                explanation={explanation}
                answers={inference.answers}
                words={words}
              />
            </section>
          ))}
        </>
      ) : (
        first !== undefined && (
          <Rows explanation={first} answers={inference.answers} words={words} />
        )
      )}
    </section>
  );
}
