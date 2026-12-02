/**
 * A statement of a gene page as a paragraph: its text, then its marks of
 * certainty in words, in brackets (`docs/specs/data/gene-pages.md`,
 * section 3), never a colour or an icon alone; after the first marks of
 * the page, the link to their legend on the page of explanations
 * (`page.md`, section 12).
 */
import type { ReactElement } from "react";
import { classOf } from "../../ui/classOf.ts";
import { guideHref } from "../../ui/siteLinks.ts";
import type { MessageValues } from "../../ui/text/formatMessage.tsx";
import type { Statement } from "./data.ts";
import styles from "./GenesPage.module.css";
import { type PageTexts, statementMarks } from "./pageTexts.tsx";

/** What a statement is drawn with. */
export interface StatementTextProps {
  readonly statement: Statement;
  readonly texts: PageTexts;
  /** The values of its text's named placeholders, beside the alleles. */
  readonly values?: MessageValues;
}

/** A statement and its marks. */
export function StatementText({
  statement,
  texts,
  values,
}: StatementTextProps): ReactElement {
  const marks = statementMarks(texts, statement);
  return (
    <p className={classOf(styles, "text")}>
      {texts.say(statement.text, values).node}
      {marks !== null && (
        <>
          {" "}
          <span className={classOf(styles, "marks")}>{marks.node}</span>
          {texts.firstMarked === statement.text && (
            <>
              {" "}
              <a href={guideHref(texts.language, "certainty")}>
                {texts.say("genePages.guide.toMarks").node}
              </a>
            </>
          )}
        </>
      )}
    </p>
  );
}
