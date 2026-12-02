/**
 * The diagram of the index of the gene pages
 * (`docs/specs/apps/genes/diagram.md`, section 2): a figure of the order
 * in which the coat genes act, KIT first, over the two lanes, the pattern
 * and the pigment, each a list of its stages with their loci, then the
 * loci outside the order. It is HTML placed by a CSS grid (the design,
 * section 2), so that the order of the page is the order of action at
 * every width. Each locus is a box that holds, in order, the link to its
 * page, its gene, the toggles of its alleles, which the page gives, and
 * says, in words, a dashed border and a hatching, whether it is hidden in
 * this cat, or in one kind of patch of a tortoiseshell, with the marks of
 * the hiding (the amendment of 2 December 2026); the state comes from
 * `locusInView`, which reads the core.
 */
import { type ReactElement, type ReactNode, useId } from "react";
import type { LocusId } from "../../core/loci.ts";
import type { ReactionNorm } from "../../core/reactionNorm.ts";
import { classOf } from "../../ui/classOf.ts";
import { lociData } from "../../ui/lociData.ts";
import { genePageHref } from "../../ui/siteLinks.ts";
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
  /** The toggles of a locus's alleles, drawn in its box. */
  readonly toggles: (locus: LocusId) => ReactNode;
}

/** What every box of the diagram is drawn with. */
interface BoxShared {
  readonly norm: ReactionNorm;
  readonly texts: PageTexts;
  readonly toggles: (locus: LocusId) => ReactNode;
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

/**
 * A locus's box: the link to its page, named by the locus's label and
 * described by its gene and its state, so that the Tab key hears "B
 * (brown), TYRP1, hidden in this cat"; then the gene, the toggles and the
 * state. The box is not a link, since it holds buttons.
 */
function LocusBox({
  locus,
  shared,
}: {
  readonly locus: LocusId;
  readonly shared: BoxShared;
}): ReactElement {
  const { norm, texts, toggles } = shared;
  const geneId = useId();
  const stateId = useId();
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
  const look =
    state.kind === "shows" || state.kind === "actsOnEyes"
      ? "shows"
      : state.kind === "hidden"
        ? "hidden"
        : state.area === "orange"
          ? "hiddenInOrange"
          : "hiddenInNonOrange";
  return (
    <div
      className={`${classOf(styles, "box")} ${classOf(styles, look)}`}
      data-locus={locus}
    >
      <a
        href={genePageHref(locus, texts.language)}
        aria-describedby={words === null ? geneId : `${geneId} ${stateId}`}
        className={classOf(styles, "label")}
      >
        {label.node}
      </a>
      <span id={geneId} className={classOf(styles, "gene")} data-part="gene">
        {geneWords.node}
      </span>
      <span className={classOf(styles, "toggles")}>{toggles(locus)}</span>
      {words !== null && (
        <span
          id={stateId}
          className={classOf(styles, "state")}
          data-part="state"
        >
          {words.node}
        </span>
      )}
    </div>
  );
}

/** The boxes of a stage, a list. */
function Boxes({
  loci,
  shared,
}: {
  readonly loci: readonly LocusId[];
  readonly shared: BoxShared;
}): ReactElement {
  return (
    // role="list": Safari drops the role of a list whose markers are
    // hidden (diagram.md, section 7).
    <ul role="list" className={classOf(styles, "boxes")}>
      {loci.map((locus) => (
        <li key={locus}>
          <LocusBox locus={locus} shared={shared} />
        </li>
      ))}
    </ul>
  );
}

/**
 * The sentence of KIT's place or of a group, with its marks: KIT's the
 * authors' proposal, and O's, C's and B's the inferred hidings
 * (diagram.md, amendment, "The groups").
 */
function stageName(stage: Stage, texts: PageTexts): Message {
  switch (stage.id) {
    case "cells":
      return texts.say("geneDiagram.stage.cells", {
        proposal: markWords(texts, "proposal"),
      });
    case "switch":
    case "make":
    case "dark":
      return texts.say(`geneDiagram.stage.${stage.id}`, {
        inferred: markWords(texts, "inferred"),
      });
    case "transport":
    case "pattern":
    case "banding":
      return texts.say(`geneDiagram.stage.${stage.id}`);
  }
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

/** A lane of groups under its heading. */
function LaneSection({
  lane,
  stages,
  shared,
}: {
  readonly lane: "pattern" | "pigment";
  readonly stages: readonly Stage[];
  readonly shared: BoxShared;
}): ReactElement {
  const { texts } = shared;
  return (
    <section
      className={`${classOf(styles, "lane")} ${classOf(styles, lane === "pattern" ? "patternLane" : "pigmentLane")}`}
    >
      <h3 className={classOf(styles, "laneHeading")}>
        {texts.say(`geneDiagram.lane.${lane}`).node}
      </h3>
      <p className={classOf(styles, "laneAbout")}>
        {texts.say(`geneDiagram.lane.${lane}.about`).node}
      </p>
      <ol role="list" className={classOf(styles, "stages")}>
        {stages.map((stage) => (
          // A group: the loci that act on the same thing, under its
          // label, with its sentence.
          <li key={stage.id} className={classOf(styles, "stage")}>
            <h4 className={classOf(styles, "groupLabel")}>
              {texts.say(`geneDiagram.stage.${stage.id}.label`).node}
            </h4>
            <p className={classOf(styles, "stageName")}>
              {stageName(stage, texts).node}
            </p>
            <Boxes loci={stage.loci} shared={shared} />
          </li>
        ))}
      </ol>
      <span aria-hidden="true" className={classOf(styles, "laneArrow")} />
    </section>
  );
}

/** The diagram of the order of action, with the state of each locus in the cat of `norm`. */
export function GeneDiagram({
  norm,
  texts,
  toggles,
}: GeneDiagramProps): ReactElement {
  const { stages, outside } = diagram();
  const shared: BoxShared = { norm, texts, toggles };
  const inLane = (lane: Stage["lane"]): Stage[] =>
    stages.filter((stage) => stage.lane === lane);
  return (
    <figure className={classOf(styles, "figure")}>
      {/* A heading, level 2 under the page's, with the lanes' headings
          level 3 under it (the amendment of 2 December 2026). */}
      <figcaption>
        <h2 className={classOf(styles, "caption")}>
          {texts.say("geneDiagram.caption").node}
        </h2>
      </figcaption>
      <div className={classOf(styles, "grid")}>
        {inLane("both").map((stage) => (
          <div key={stage.id} className={classOf(styles, "first")}>
            <p className={classOf(styles, "stageName")}>
              {stageName(stage, texts).node}
            </p>
            <Boxes loci={stage.loci} shared={shared} />
          </div>
        ))}
        {/* The pigment lane on top, the pattern lane under it, parallel
            branches after KIT (the owner, 2 December 2026): the order of
            the HTML is the order seen. */}
        <LaneSection
          lane="pigment"
          stages={inLane("pigment")}
          shared={shared}
        />
        <LaneSection
          lane="pattern"
          stages={inLane("pattern")}
          shared={shared}
        />
        <section className={classOf(styles, "outside")}>
          <h3 className={classOf(styles, "laneHeading")}>
            {texts.say("geneDiagram.outside.heading").node}
          </h3>
          <ul role="list" className={classOf(styles, "outsideList")}>
            {outside.map((locus) => (
              <li key={locus} className={classOf(styles, "outsideItem")}>
                <LocusBox locus={locus} shared={shared} />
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
