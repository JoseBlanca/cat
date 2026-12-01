/**
 * A link that opens in a new tab (`docs/specs/ui/genotype-editor.md`,
 * section 7, accessibility): `target="_blank"` and `rel="noopener
 * noreferrer"`, so that the page and its cat are kept. No visible text
 * says it opens a tab: a small icon follows its words, hidden from
 * screen readers, and words for screen readers alone say it (decided by
 * the owner on 1 December 2026). It is underlined, as every link.
 */
import type { ReactElement } from "react";
import { classOf } from "../classOf.ts";
import type { Message } from "../text/formatMessage.tsx";
import styles from "./ExternalLink.module.css";
import { ScreenReaderOnly } from "./ScreenReaderOnly.tsx";

/** What a link to a new tab is drawn with. */
export interface ExternalLinkProps {
  /** The address. */
  readonly href: string;
  /** Its visible words: "Wikipedia". */
  readonly label: Message;
  /**
   * Its accessible name before the words of the new tab, which starts
   * with the visible words (WCAG 2.5.3): "Wikipedia: tyrosinase".
   */
  readonly name: Message;
  /** The words that say it opens a tab: "(opens in a new tab)". */
  readonly newTab: Message;
}

/** A link that opens in a new tab and says so. */
export function ExternalLink({
  href,
  label,
  name,
  newTab,
}: ExternalLinkProps): ReactElement {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${name.text} ${newTab.text}`}
      className={classOf(styles, "link")}
    >
      {label.node}
      <svg
        className={classOf(styles, "icon")}
        viewBox="0 0 16 16"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M9.5 2.5h4v4M13.5 2.5 7 9M11.5 9.5v4h-9v-9h4" />
      </svg>
      <ScreenReaderOnly>{newTab.node}</ScreenReaderOnly>
    </a>
  );
}
