/**
 * A statement of a gene page as a paragraph: its text, then its marks of
 * certainty in words, in brackets (`docs/specs/data/gene-pages.md`,
 * section 3), never a colour or an icon alone.
 */
import type { ReactElement } from "react";
import { classOf } from "../../ui/classOf.ts";
import type { Statement } from "./data.ts";
import styles from "./GenesPage.module.css";
import { type PageTexts, statementMarks } from "./pageTexts.tsx";

/** What a statement is drawn with. */
export interface StatementTextProps {
  readonly statement: Statement;
  readonly texts: PageTexts;
}

/** A statement and its marks. */
export function StatementText({
  statement,
  texts,
}: StatementTextProps): ReactElement {
  const marks = statementMarks(texts, statement);
  return (
    <p className={classOf(styles, "text")}>
      {texts.say(statement.text).node}
      {marks !== null && (
        <>
          {" "}
          <span className={classOf(styles, "marks")}>{marks.node}</span>
        </>
      )}
    </p>
  );
}
