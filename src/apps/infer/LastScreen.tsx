/**
 * The last screen of the finder (`docs/specs/apps/infer/screen.md`,
 * sections 1 and 4, "The last screen"): a cat that fits the answers with
 * its description, what the coat told, what it could not tell grouped by
 * the reason, what would tell it, what the site does not model, and a
 * button to start again.
 */
import type { ReactElement, Ref } from "react";
import type {
  Answer,
  Explanation,
  HidingCause,
  Inference,
  UnitReport,
} from "../../core/inference.ts";
import { LOCUS_ORDER, type LocusId } from "../../core/loci.ts";
import { phenotypeClass } from "../../core/phenotypeClass.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { classOf } from "../../ui/classOf.ts";
import { ErrorBoundary } from "../../ui/shell/ErrorBoundary.tsx";
import { lociData } from "../../ui/lociData.ts";
import { phenotypeWords } from "../../ui/phenotypeWords.tsx";
import { crossHref } from "../../ui/siteLinks.ts";
import { type Message, plainMessage } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import styles from "./InferApp.module.css";
import { SeededCat } from "./SeededCat.tsx";
import {
  CAUSE_KEYS,
  type InferKey,
  type InferWords,
  markKey,
} from "./inferWords.tsx";
import {
  explanationHeading,
  listMessage,
  reasonsMessage,
  reportWritten,
  unitName,
} from "./unitWords.tsx";

/** What the last screen is drawn with. */
export interface LastScreenProps {
  readonly inference: Inference;
  readonly answers: readonly Answer[];
  readonly onAgain: () => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly words: InferWords;
}

/** The lines of what the site does not model, in the spec's order. */
const OUTSIDE: readonly InferKey[] = [
  "infer.last.outside.spotting",
  "infer.last.outside.silver",
  "infer.last.outside.rosettes",
  "infer.last.outside.tipping",
  "infer.last.outside.chimera",
  "infer.last.outside.whiteShape",
  "infer.last.outside.eyes",
  "infer.last.outside.warmth",
];

/** The names of units, joined as a list, "B, D and I". */
function namesOf(reports: readonly UnitReport[], words: InferWords): Message {
  return listMessage(
    reports.map((r) => unitName(r.unit, words)),
    words.language,
    "conjunction",
  );
}

/** A heading of the level given, 3 or 4. */
function Heading({
  level,
  children,
}: {
  readonly level: 3 | 4;
  readonly children: Message;
}): ReactElement {
  return level === 3 ? <h3>{children.node}</h3> : <h4>{children.node}</h4>;
}

/**
 * What the coat told and what it could not, of one explanation: the units
 * known and with one allele known; then, under four headings, the units
 * hidden by epistasis, one line per cause with its marks, those hidden by
 * dominance, those whose genotypes look the same, and those the student
 * could not tell. A heading with nothing under it is left out.
 */
function ToldAndNot({
  explanation,
  answers,
  level,
  words,
}: {
  readonly explanation: Explanation;
  readonly answers: readonly Answer[];
  readonly level: 3 | 4;
  readonly words: InferWords;
}): ReactElement {
  const { language } = words;
  const of = (kind: UnitReport["state"]["kind"]): UnitReport[] =>
    explanation.units.filter((r) => r.state.kind === kind);
  const told = explanation.units.filter(
    (r) => r.state.kind === "known" || r.state.kind === "oneAllele",
  );
  // The causes in the order the units first name them, each with its loci.
  const causes = new Map<HidingCause, UnitReport[]>();
  for (const report of of("hidden")) {
    if (report.state.kind !== "hidden") continue;
    for (const cause of report.state.by) {
      causes.set(cause, [...(causes.get(cause) ?? []), report]);
    }
  }
  const dominance = of("oneAllele");
  const overlap = of("overlap");
  const couldNotTell = of("couldNotTell");
  const sub: 3 | 4 = level;
  const inner = level === 3 ? 4 : 5;
  const anyNot =
    causes.size + dominance.length + overlap.length + couldNotTell.length > 0;
  return (
    <>
      {told.length > 0 && (
        <>
          <Heading level={sub}>{words.say("infer.last.told")}</Heading>
          <ul className={classOf(styles, "lastList")}>
            {told.map((report) => (
              <li key={report.unit}>
                {
                  words.say("infer.last.toldItem", {
                    unit: unitName(report.unit, words),
                    genotype:
                      reportWritten(report, language) ?? plainMessage(""),
                  }).node
                }
                <OwnMarks report={report} words={words} />
              </li>
            ))}
          </ul>
        </>
      )}
      {anyNot && (
        <>
          <Heading level={sub}>{words.say("infer.last.couldNot")}</Heading>
          {causes.size > 0 && (
            <SubHeading level={inner}>
              {words.say("infer.last.epistasis")}
            </SubHeading>
          )}
          {causes.size > 0 && (
            <ul className={classOf(styles, "lastList")}>
              {[...causes].map(([cause, reports]) => (
                <li key={cause}>
                  {
                    words.say(CAUSE_KEYS[cause].last, {
                      loci: namesOf(reports, words),
                    }).node
                  }
                  <MarksOf reports={reports} words={words} />
                </li>
              ))}
            </ul>
          )}
          {dominance.length > 0 && (
            <>
              <SubHeading level={inner}>
                {words.say("infer.last.dominance")}
              </SubHeading>
              <p>
                {
                  words.say("infer.last.dominance.text", {
                    loci: namesOf(dominance, words),
                  }).node
                }
                <MarksOf reports={dominance} words={words} />
              </p>
            </>
          )}
          {overlap.length > 0 && (
            <>
              <SubHeading level={inner}>
                {words.say("infer.last.overlap")}
              </SubHeading>
              <ul className={classOf(styles, "lastList")}>
                {overlap.map((report) => (
                  <li key={report.unit}>
                    {
                      words.say("infer.last.overlapItem", {
                        unit: unitName(report.unit, words),
                        genotype:
                          reportWritten(report, language) ?? plainMessage(""),
                        reason: reasonsMessage(
                          report.state.kind === "overlap"
                            ? report.state.reasons
                            : [],
                          words,
                          answers,
                        ),
                      }).node
                    }
                    <OwnMarks report={report} words={words} />
                  </li>
                ))}
              </ul>
            </>
          )}
          {couldNotTell.length > 0 && (
            <>
              <SubHeading level={inner}>
                {words.say("infer.last.couldNotTell")}
              </SubHeading>
              <p>
                {
                  words.say("infer.last.couldNotTell.text", {
                    loci: namesOf(couldNotTell, words),
                  }).node
                }
              </p>
            </>
          )}
        </>
      )}
    </>
  );
}

/** The marks of one unit, after the line that names it alone. */
function OwnMarks({
  report,
  words,
}: {
  readonly report: UnitReport;
  readonly words: InferWords;
}): ReactElement {
  return (
    <>
      {report.marks.map((mark) => (
        <span key={mark} className={classOf(styles, "lastMark")}>
          {" "}
          {words.say(markKey(mark)).node}
        </span>
      ))}
    </>
  );
}

/**
 * The marks of each unit a line names with others, each with its locus,
 * "O (orange): Inferred…", so that none reads as the line's own.
 */
function MarksOf({
  reports,
  words,
}: {
  readonly reports: readonly UnitReport[];
  readonly words: InferWords;
}): ReactElement {
  return (
    <>
      {reports.flatMap((report) =>
        report.marks.map((mark) => (
          <span
            key={`${report.unit}-${mark}`}
            className={classOf(styles, "lastMark")}
          >
            {" "}
            {
              words.say("infer.last.markOf", {
                unit: unitName(report.unit, words),
                mark: words.say(markKey(mark)),
              }).node
            }
          </span>
        )),
      )}
    </>
  );
}

/** A heading under "What the coat cannot tell", one level below it. */
function SubHeading({
  level,
  children,
}: {
  readonly level: 4 | 5;
  readonly children: Message;
}): ReactElement {
  return level === 4 ? <h4>{children.node}</h4> : <h5>{children.node}</h5>;
}

/** The loci whose variants are known, so that their genotype can be read in the DNA. */
function lociWithVariants(): LocusId[] {
  const data = lociData();
  return LOCUS_ORDER.filter((locus) => data[locus].status === "geneAndVariant");
}

/** The last screen. */
export function LastScreen({
  inference,
  answers,
  onAgain,
  headingRef,
  words,
}: LastScreenProps): ReactElement {
  const female = answers.some(
    (a) => a.question === "sex" && a.answer === "female",
  );
  const norm = reactionNorm(inference.cat.genotype);
  const description = phenotypeWords(phenotypeClass(norm), words, female);
  const several = inference.explanations.length > 1;
  return (
    <section className={classOf(styles, "last")} aria-labelledby="last-heading">
      <h2 id="last-heading" ref={headingRef} tabIndex={-1}>
        {words.say("infer.last.heading").node}
      </h2>
      <div className={classOf(styles, "lastCat")}>
        {/* The drawing is hidden from screen readers: the sentence beside
            it describes the cat (screen spec, section 5). */}
        <div aria-hidden="true" className={classOf(styles, "pictureCat")}>
          {/* A cat that throws while it is drawn leaves its place empty,
              and the rest of the last screen on the page. */}
          <ErrorBoundary heading="" fallback={null}>
            <SeededCat
              genotype={inference.cat.genotype}
              seed={inference.cat.seed}
              name={description.text}
              words={words}
            />
          </ErrorBoundary>
        </div>
        <p>
          {
            words.say(female ? "infer.last.cat.female" : "infer.last.cat", {
              description,
            }).node
          }
        </p>
      </div>
      {several
        ? inference.explanations.map((explanation) => (
            <section
              key={explanation.coat}
              aria-labelledby={`last-${explanation.coat}`}
              className={classOf(styles, "explanation")}
            >
              <h3 id={`last-${explanation.coat}`}>
                {explanationHeading(explanation.coat, words).node}
              </h3>
              <ToldAndNot
                explanation={explanation}
                answers={answers}
                level={4}
                words={words}
              />
            </section>
          ))
        : inference.explanations.map((explanation) => (
            <ToldAndNot
              key={explanation.coat}
              explanation={explanation}
              answers={answers}
              level={3}
              words={words}
            />
          ))}
      <h3>{words.say("infer.last.learnMore").node}</h3>
      <p>
        {words.say("infer.last.learnMore.cross").node}{" "}
        <a href={crossHref(words.language)}>
          {words.say("infer.last.learnMore.crossLink").node}
        </a>
      </p>
      <p>
        {
          words.say("infer.last.learnMore.dna", {
            loci: listMessage(
              lociWithVariants().map((locus) => unitName(locus, words)),
              words.language,
              "conjunction",
            ),
          }).node
        }
      </p>
      <h3>{words.say("infer.last.outside").node}</h3>
      <p>{words.say("infer.last.outside.intro").node}</p>
      <ul className={classOf(styles, "lastList")}>
        {OUTSIDE.map((key) => (
          <li key={key}>{words.say(key).node}</li>
        ))}
      </ul>
      <p>
        <Button label={words.say("infer.last.again")} onPress={onAgain} />
      </p>
    </section>
  );
}
