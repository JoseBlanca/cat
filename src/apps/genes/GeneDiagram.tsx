/**
 * The diagram of the index of the gene pages
 * (`docs/specs/apps/genes/diagram.md`, section 2): a figure of the order
 * in which the coat genes act, KIT first, over the two lanes, the pattern
 * and the pigment, each a list of its stages with their loci, then the
 * loci outside the order. It is HTML placed by a CSS grid (the design,
 * section 2), so that the order of the page is the order of action at
 * every width. Each locus is a box that links to its page and says, in
 * words, a dashed border and a hatching, whether it is hidden in this
 * cat, or in one kind of patch of a tortoiseshell, with the marks of the
 * hiding; the state comes from `locusInView`, which reads the core.
 */
import type { ReactElement } from "react";
import type { LocusId } from "../../core/loci.ts";
import type { ReactionNorm } from "../../core/reactionNorm.ts";
import { classOf } from "../../ui/classOf.ts";
import { lociData } from "../../ui/lociData.ts";
import { genePageHref, guideHref } from "../../ui/siteLinks.ts";
import {
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
} from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";
import { diagram, type Stage } from "./diagram.ts";
import styles from "./GeneDiagram.module.css";
import { type LocusInView, locusInView } from "./locusInView.ts";
import type { Mark } from "./data.ts";
import { marksText, type PageTexts } from "./pageTexts.tsx";

/** What the diagram is drawn with. */
export interface GeneDiagramProps {
  /** The reaction norm of the cat beside it. */
  readonly norm: ReactionNorm;
  /** The texts of the index, the diagram's words among them. */
  readonly texts: PageTexts;
}

/** The words of a locus's state, with its marks; null when it shows. */
export function stateWords(
  state: LocusInView,
  texts: PageTexts,
): Message | null {
  switch (state.kind) {
    case "shows":
      return null;
    case "actsOnEyes":
      // As the gene panel says it: C under W (genotype-editor.md, section 7).
      return withMarks(texts.say("geneDiagram.actsOnEyes"), ["shown"], texts);
    case "hidden":
      return withMarks(texts.say("geneDiagram.hidden"), state.marks, texts);
    case "hiddenIn":
      return withMarks(
        texts.say(`geneDiagram.hiddenIn.${state.area}`),
        state.marks,
        texts,
      );
  }
}

/** Words followed by their marks in brackets, "hidden in this cat [inferred]". */
export function withMarks(
  words: Message,
  marks: readonly Mark[],
  texts: PageTexts,
): Message {
  const marked = marksText(texts, marks);
  return marked === null ? words : joinMessages([words, marked], " ");
}

/** A locus's label, "B (brown)". */
export function locusLabel(locus: LocusId, texts: PageTexts): Message {
  return formatMessage(locusLabelEntry(locus), texts.language);
}

/** A locus's box: a link to its page, its label, its gene and its state. */
function LocusBox({
  locus,
  norm,
  texts,
}: {
  readonly locus: LocusId;
  readonly norm: ReactionNorm;
  readonly texts: PageTexts;
}): ReactElement {
  const state = locusInView(norm, locus);
  const label = locusLabel(locus, texts);
  const { gene } = lociData()[locus];
  const geneWords: Message =
    gene === null
      ? texts.say("geneDiagram.noGene")
      : {
          node: <span className={classOf(styles, "geneSymbol")}>{gene}</span>,
          text: gene,
        };
  const words = stateWords(state, texts);
  const name = joinMessages(
    [label, geneWords, ...(words === null ? [] : [words])],
    ", ",
  );
  const look =
    state.kind === "shows" || state.kind === "actsOnEyes"
      ? "shows"
      : state.kind === "hidden"
        ? "hidden"
        : state.area === "orange"
          ? "hiddenInOrange"
          : "hiddenInNonOrange";
  return (
    <a
      href={genePageHref(locus, texts.language)}
      aria-label={name.text}
      className={`${classOf(styles, "box")} ${classOf(styles, look)}`}
      data-locus={locus}
    >
      <span className={classOf(styles, "label")}>{label.node}</span>
      <span className={classOf(styles, "gene")}>{geneWords.node}</span>
      {words !== null && (
        <span className={classOf(styles, "state")}>{words.node}</span>
      )}
    </a>
  );
}

/** The boxes of a stage, a list. */
function Boxes({
  loci,
  norm,
  texts,
}: {
  readonly loci: readonly LocusId[];
  readonly norm: ReactionNorm;
  readonly texts: PageTexts;
}): ReactElement {
  return (
    // role="list": Safari drops the role of a list whose markers are
    // hidden (diagram.md, section 7).
    <ul role="list" className={classOf(styles, "boxes")}>
      {loci.map((locus) => (
        <li key={locus}>
          <LocusBox locus={locus} norm={norm} texts={texts} />
        </li>
      ))}
    </ul>
  );
}

/** The name of a stage, "3. The kind of pigment is chosen, dark or red". */
function stageName(stage: Stage, texts: PageTexts): Message {
  if (stage.id !== "cells") return texts.say(`geneDiagram.stage.${stage.id}`);
  // KIT's stage: its mark, and after it, as the first mark of the page,
  // the link to their meaning (section 1, "The marks of certainty").
  return texts.say("geneDiagram.stage.cells", {
    proposal: markWords(texts, "proposal"),
    toMarks: {
      node: (
        <a href={guideHref(texts.language, "certainty")}>
          {texts.say("genePages.guide.toMarks").node}
        </a>
      ),
      text: texts.say("genePages.guide.toMarks").text,
    },
  });
}

/** One mark in the page's words, in brackets: "[proposed by the authors]". */
export function markWords(texts: PageTexts, mark: Mark): Message {
  const marked = marksText(texts, [mark]);
  if (marked === null)
    throw new Error(`cat_coat defect: no words for the mark ${mark}.`);
  return marked;
}

/**
 * The values of the lines of the loci outside the order: L's carries the
 * marks of its statement on L's page, by analogy and from the paper's
 * abstract (research 11.3, L).
 */
function outsideValues(texts: PageTexts): MessageValues {
  const marks = marksText(texts, ["analogy"], true);
  if (marks === null) throw new Error("cat_coat defect: no marks for L.");
  return { marks };
}

/** A lane of stages under its heading. */
function LaneSection({
  lane,
  stages,
  norm,
  texts,
}: {
  readonly lane: "pattern" | "pigment";
  readonly stages: readonly Stage[];
  readonly norm: ReactionNorm;
  readonly texts: PageTexts;
}): ReactElement {
  return (
    <section
      className={`${classOf(styles, "lane")} ${classOf(styles, lane === "pattern" ? "patternLane" : "pigmentLane")}`}
    >
      <h4 className={classOf(styles, "laneHeading")}>
        {texts.say(`geneDiagram.lane.${lane}`).node}
      </h4>
      <ol role="list" className={classOf(styles, "stages")}>
        {stages.map((stage) => (
          <li key={stage.id} className={classOf(styles, "stage")}>
            <p className={classOf(styles, "stageName")}>
              {stageName(stage, texts).node}
            </p>
            <Boxes loci={stage.loci} norm={norm} texts={texts} />
          </li>
        ))}
      </ol>
      <span aria-hidden="true" className={classOf(styles, "laneArrow")} />
    </section>
  );
}

/** The diagram of the order of action, with the state of each locus in the cat of `norm`. */
export function GeneDiagram({ norm, texts }: GeneDiagramProps): ReactElement {
  const { stages, outside } = diagram();
  const inLane = (lane: Stage["lane"]): Stage[] =>
    stages.filter((stage) => stage.lane === lane);
  return (
    <figure className={classOf(styles, "figure")}>
      {/* A heading, so that the lanes' headings below it, level 4, are
          not read as more blocks of the editor (diagram.md, section 1). */}
      <figcaption>
        <h3 className={classOf(styles, "caption")}>
          {texts.say("geneDiagram.caption").node}
        </h3>
      </figcaption>
      <div className={classOf(styles, "grid")}>
        {inLane("both").map((stage) => (
          <div key={stage.id} className={classOf(styles, "first")}>
            <p className={classOf(styles, "stageName")}>
              {stageName(stage, texts).node}
            </p>
            <Boxes loci={stage.loci} norm={norm} texts={texts} />
          </div>
        ))}
        <LaneSection
          lane="pattern"
          stages={inLane("pattern")}
          norm={norm}
          texts={texts}
        />
        <LaneSection
          lane="pigment"
          stages={inLane("pigment")}
          norm={norm}
          texts={texts}
        />
        <section className={classOf(styles, "outside")}>
          <h4 className={classOf(styles, "laneHeading")}>
            {texts.say("geneDiagram.outside.heading").node}
          </h4>
          <ul role="list" className={classOf(styles, "outsideList")}>
            {outside.map((locus) => (
              <li key={locus} className={classOf(styles, "outsideItem")}>
                <LocusBox locus={locus} norm={norm} texts={texts} />
                <p className={classOf(styles, "why")}>
                  {
                    texts.say(
                      `geneDiagram.outside.${locus}`,
                      outsideValues(texts),
                    ).node
                  }
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </figure>
  );
}
