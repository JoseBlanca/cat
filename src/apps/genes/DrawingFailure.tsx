/**
 * The line that says the drawings of the cats could not be downloaded
 * (`docs/specs/apps/genes/page.md`, section 13): said once, above the
 * first section, as a download that failed and with "reload the page",
 * not as an error of the site's code; gone when a later try succeeds.
 */
import { type ReactElement, useSyncExternalStore } from "react";
import { classOf } from "../../ui/classOf.ts";
import { drawingFailed, onDrawingFailure } from "../../ui/cat/catLoader.ts";
import styles from "./GenesPage.module.css";
import type { PageTexts } from "./pageTexts.tsx";

/** What the line is drawn with. */
export interface DrawingFailureProps {
  readonly texts: PageTexts;
}

/** The line, when the last download of the drawing failed. */
export function DrawingFailure({
  texts,
}: DrawingFailureProps): ReactElement | null {
  const failed = useSyncExternalStore(onDrawingFailure, drawingFailed);
  if (!failed) return null;
  return (
    <p role="alert" className={classOf(styles, "failure")}>
      {texts.say("genePages.drawings.failed").node}
    </p>
  );
}
