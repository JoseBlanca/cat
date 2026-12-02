/**
 * The last two sections of a gene page (`docs/specs/apps/genes/page.md`,
 * section 2, items 8 and 9): the legend of the marks of certainty the
 * page uses, each with its words and its sentence; and the references
 * its statements cite, as their citations, in English, the name of a
 * journal in italics.
 */
import { Fragment, type ReactElement, type ReactNode } from "react";
import { classOf } from "../../ui/classOf.ts";
import type { Mark } from "./data.ts";
import styles from "./GenesPage.module.css";
import type { Reference } from "./pageFacts.ts";
import type { PageTexts } from "./pageTexts.tsx";

/** What the legend is drawn with. */
export interface CertaintyLegendProps {
  readonly marks: readonly Mark[];
  readonly abstractOnly: boolean;
  readonly texts: PageTexts;
}

/** The legend of the marks of certainty. */
export function CertaintyLegend({
  marks,
  abstractOnly,
  texts,
}: CertaintyLegendProps): ReactElement {
  const { say } = texts;
  const keys = [
    ...marks.map((mark) => `genePages.mark.${mark}`),
    ...(abstractOnly ? ["genePages.mark.abstractOnly"] : []),
  ];
  return (
    <>
      <p className={classOf(styles, "text")}>
        {say("genePages.certainty.intro").node}
      </p>
      <dl className={classOf(styles, "legend")}>
        {keys.map((key) => (
          <div key={key} className={classOf(styles, "legendItem")}>
            <dt className={classOf(styles, "legendTerm")}>[{say(key).node}]</dt>
            <dd className={classOf(styles, "legendAbout")}>
              {say(`${key}.about`).node}
            </dd>
          </div>
        ))}
      </dl>
    </>
  );
}

/** A citation with the `*…*` of a journal's name in italics. */
function citationNode(citation: string): ReactNode {
  return citation
    .split(/\*([^*]+)\*/)
    .map((part, index) =>
      index % 2 === 1 ? (
        <i key={index}>{part}</i>
      ) : (
        <Fragment key={index}>{part}</Fragment>
      ),
    );
}

/** What the sources are drawn with. */
export interface SourcesProps {
  readonly references: readonly Reference[];
  readonly texts: PageTexts;
}

/** The sources of the page. */
export function Sources({ references, texts }: SourcesProps): ReactElement {
  return (
    <>
      <p className={classOf(styles, "text")}>
        {texts.say("genePages.sources.intro").node}
      </p>
      <ul lang="en" className={classOf(styles, "sources")}>
        {references.map((reference) => (
          <li key={reference.id} className={classOf(styles, "source")}>
            {citationNode(reference.citation)}
          </li>
        ))}
      </ul>
    </>
  );
}
