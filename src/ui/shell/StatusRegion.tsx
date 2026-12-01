/**
 * The status region of a page (react.md, "Announcements"): a part of the
 * page whose changes a screen reader reads aloud without moving the
 * focus, drawn empty from the first render, since a region added at the
 * moment of a change is not announced by every screen reader. It is
 * heard and not seen: what it says is already on the screen, the cat
 * redrawn. Each announcement is drawn as a new element, so that the same
 * words said twice, "The cat looks the same.", are read twice.
 */
import { type ReactElement, useSyncExternalStore } from "react";
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import type { Announcer } from "./announcer.ts";

/** What the region is drawn with. */
export interface StatusRegionProps {
  /** The announcements of the page. */
  readonly announcer: Announcer;
}

/** The page's status region, off the screen and read by a screen reader. */
export function StatusRegion({ announcer }: StatusRegionProps): ReactElement {
  const { text, count } = useSyncExternalStore(
    announcer.subscribe,
    announcer.getState,
  );
  return (
    <ScreenReaderOnly>
      <span role="status">
        {text !== "" && <span key={count}>{text}</span>}
      </span>
    </ScreenReaderOnly>
  );
}
