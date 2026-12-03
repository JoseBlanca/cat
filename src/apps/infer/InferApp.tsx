/**
 * "From cat to genes", the genotype finder, at /cat/infer/
 * (`docs/specs/apps/infer/screen.md`; the design
 * `docs/designs/genotype-finder.md`): a student answers questions about a
 * cat they can see, and after each answer sees what the coat says of each
 * unit of its genotype, and why the rest is out of reach; at the end,
 * what the coat could not tell, grouped by the reason.
 *
 * The page holds, once (`docs/architecture.md`, invariant 3), the list of
 * answers, the question being changed, if any, and the tables once made,
 * which are the same for every student. Everything else is made from the
 * list on each change by the core: `infer` gives the explanations, their
 * rows and the next question with its pictures; `withAnswer` the new list
 * when an answer is pressed (screen spec, section 3).
 */
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  type Answer,
  type Inference,
  infer,
  preparing,
  type QuestionId,
  questionAt,
  type Tables,
  withAnswer,
} from "../../core/inference.ts";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { homeHref } from "../../ui/siteLinks.ts";
import { Button } from "../../ui/widgets/Button.tsx";
import styles from "./InferApp.module.css";
import { inferWords, shortKey } from "./inferWords.tsx";
import { LastScreen } from "./LastScreen.tsx";
import { QuestionView } from "./QuestionView.tsx";
import { madeTables, makeTables } from "./tables.ts";
import { UnitRows } from "./UnitRows.tsx";
import { answerWords, changeAnnouncement } from "./unitWords.tsx";

/** What the page is drawn with. */
export interface InferAppProps {
  readonly language: Language;
  /** The page's status region. */
  readonly announcer: Announcer;
}

/**
 * The inference before the tables are made: question 1, every unit not
 * asked yet. Made once, while the page is first drawn, under its error
 * boundary.
 */
let preparingInference: Inference | null = null;

function preparingOnce(): Inference {
  preparingInference ??= preparing();
  return preparingInference;
}

/**
 * The last inference made, by the list it was made from: the handler that
 * announces the change and the render that draws it ask for the same,
 * and a click's inference took up to 8 ms in Node, about 49 ms six times
 * slower (the plan, work package 3).
 */
let last: { answers: readonly Answer[]; inference: Inference } | null = null;

function inferenceOf(answers: readonly Answer[], tables: Tables): Inference {
  if (last?.answers === answers) return last.inference;
  const inference = infer(answers, tables);
  last = { answers, inference };
  return inference;
}

/** The genotype finder. */
export function InferApp({ language, announcer }: InferAppProps): ReactElement {
  const [answers, setAnswers] = useState<readonly Answer[]>([]);
  const [changing, setChanging] = useState<QuestionId | null>(null);
  const [tables, setTables] = useState<Tables | null>(madeTables);
  const heading = useRef<HTMLHeadingElement>(null);
  const preparingId = useId();
  const words = inferWords(language);
  // The words of the last render, for the frame that ends the tables.
  const latestWords = useRef(words);
  useEffect(() => {
    latestWords.current = words;
  });

  // The tables, one piece per frame after the page shows; the work is a
  // thing outside React that runs while the page is on the screen.
  useEffect(() => {
    if (tables !== null) return undefined;
    return makeTables((made) => {
      setTables(made);
      announcer.announce(latestWords.current.say("infer.announce.ready").text);
    });
  }, [tables, announcer]);

  const inference =
    tables === null ? preparingOnce() : inferenceOf(answers, tables);
  const shown =
    changing !== null && tables !== null
      ? questionAt(answers, changing, tables)
      : inference.next;
  const current =
    changing === null
      ? null
      : (answers.find((a) => a.question === changing) ?? null);

  /** Moves the keyboard's place to the heading of the question or of the last screen. */
  function focusHeading(): void {
    heading.current?.focus();
  }

  /**
   * An answer pressed: the new list from `withAnswer`, drawn at once, the
   * keyboard's place on the next question's heading, and the units that
   * changed said in the status region (screen spec, section 5).
   */
  function answer(given: Answer): void {
    if (tables === null) return;
    const next = withAnswer(answers, given, tables);
    const after = inferenceOf(next, tables);
    flushSync(() => {
      setAnswers(next);
      setChanging(null);
    });
    focusHeading();
    const said = changeAnnouncement(inference, after, words);
    if (said !== null) announcer.announce(said);
  }

  /** A button of "Your answers": its question comes back to be changed. */
  function change(question: QuestionId): void {
    flushSync(() => {
      setChanging(question);
    });
    focusHeading();
  }

  /** Back to the next question, nothing changed. */
  function keep(): void {
    flushSync(() => {
      setChanging(null);
    });
    focusHeading();
  }

  /** Start again with another cat: no answers. */
  function again(): void {
    if (tables === null) return;
    const after = inferenceOf([], tables);
    flushSync(() => {
      setAnswers([]);
      setChanging(null);
    });
    focusHeading();
    const said = changeAnnouncement(inference, after, words);
    if (said !== null) announcer.announce(said);
  }

  return (
    <>
      <header className={classOf(styles, "header")}>
        <nav className={classOf(styles, "nav")}>
          <a href={homeHref(language)}>{words.say("infer.home").node}</a>
        </nav>
      </header>
      <main className={classOf(styles, "main")}>
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1}>{words.say("infer.title").node}</h1>
        <p className={classOf(styles, "intro")}>
          {words.say("infer.intro").node}
        </p>
        <div className={classOf(styles, "layout")}>
          <div className={classOf(styles, "ask")}>
            {shown === null ? (
              <LastScreen
                inference={inference}
                answers={answers}
                onAgain={again}
                headingRef={heading}
                words={words}
              />
            ) : (
              <QuestionView
                key={`${shown.question}-${changing ?? ""}`}
                next={shown}
                answers={answers}
                current={current}
                preparing={tables === null}
                preparingId={preparingId}
                onAnswer={answer}
                onKeep={changing === null ? null : keep}
                headingRef={heading}
                words={words}
              />
            )}
            {answers.length > 0 && (
              <section
                className={classOf(styles, "answers")}
                aria-labelledby="answers-heading"
              >
                <h2 id="answers-heading">
                  {words.say("infer.answers.heading").node}
                </h2>
                <ol className={classOf(styles, "answerList")}>
                  {answers.map((given, index) => {
                    const values = {
                      question: words.say(shortKey(given.question)),
                      answer: answerWords(
                        given,
                        answers.slice(0, index),
                        words,
                      ),
                    };
                    return (
                      <li key={given.question}>
                        <Button
                          label={words.say("infer.answers.item", values)}
                          name={words.say("infer.answers.change", values)}
                          onPress={() => {
                            change(given.question);
                          }}
                        />
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}
          </div>
          <UnitRows inference={inference} words={words} />
        </div>
      </main>
    </>
  );
}
