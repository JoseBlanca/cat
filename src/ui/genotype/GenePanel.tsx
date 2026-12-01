/**
 * The gene panel (`docs/specs/ui/genotype-editor.md`, section 7): beside
 * the genotype editor on a wide screen, the summary of the gene of the
 * locus the user is on, or, before any, the two meanings of "gene" and
 * how to fill the panel. It is a region named by its heading. Its changes
 * are not announced: the cat's announcement is the one of an action.
 *
 * When its text is taller than the window, its scrolling area takes the
 * focus and scrolls with the arrow keys, so that a keyboard user can read
 * all of it. When the locus came from a row's info button, the page asks
 * it to give its locus's heading the focus; when the locus changes while
 * a term's popover is open, the popover goes with its summary and the
 * focus goes to the new locus's heading.
 */
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import genes from "../../data/i18n/genes.json";
import type { Genotype } from "../../core/genotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { formatMessage } from "../text/formatMessage.tsx";
import { glossaryTerms } from "../text/glossary.tsx";
import { PopoverHostContext, usePopoverHost } from "../widgets/popoverHost.ts";
import styles from "./GenePanel.module.css";
import { GeneSummary } from "./GeneSummary.tsx";

/** What the panel is drawn with (`genotype-editor.md`, section 7). */
export interface GenePanelProps {
  /** The locus to show; null before the user is on any. */
  readonly locus: LocusId | null;
  readonly genotype: Genotype;
  readonly language: Language;
  /**
   * The count of the page's requests to give the locus's heading the
   * focus, one per press of an info button: each new count moves it there.
   */
  readonly focusRequests: number;
}

/** The gene panel. */
export function GenePanel({
  locus,
  genotype,
  language,
  focusRequests,
}: GenePanelProps): ReactElement {
  const headingId = useId();
  const scroller = useRef<HTMLElement>(null);
  const locusHeading = useRef<HTMLHeadingElement>(null);
  const overflowing = useOverflow(scroller);

  // Moving the focus is what an effect is for (react.md, "Effects"): the
  // heading of the locus asked for exists only once it is drawn.
  useEffect(() => {
    if (focusRequests > 0) {
      locusHeading.current?.focus();
    }
  }, [focusRequests]);

  const terms = glossaryTerms(language);
  const host = usePopoverHost(locusHeading, locus);
  return (
    <PopoverHostContext value={host}>
      <section
        ref={scroller}
        aria-labelledby={headingId}
        className={classOf(styles, "panel")}
        {...(overflowing ? { tabIndex: 0 } : {})}
      >
        <h2 id={headingId} className={classOf(styles, "heading")}>
          {formatMessage(genes["genes.panel.heading"], language).node}
        </h2>
        {locus === null ? (
          <div className={classOf(styles, "intro")}>
            <p>
              {
                formatMessage(genes["genes.panel.intro"], language, {}, terms)
                  .node
              }
            </p>
            <p>
              {
                formatMessage(genes["genes.panel.howTo"], language, {}, terms)
                  .node
              }
            </p>
          </div>
        ) : (
          <GeneSummary
            key={locus}
            locus={locus}
            genotype={genotype}
            language={language}
            headingLevel={3}
            headingRef={locusHeading}
          />
        )}
      </section>
    </PopoverHostContext>
  );
}

/**
 * Whether an element's content is taller than the element, watched as
 * either changes size: the window, the text of another locus.
 */
function useOverflow(ref: { readonly current: HTMLElement | null }): boolean {
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (element === null) {
      return undefined;
    }
    const measure = (): void => {
      setOverflowing(element.scrollHeight > element.clientHeight);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) {
      observer.observe(child);
    }
    // A new locus brings new children, which the observer is told of.
    const children = new MutationObserver(() => {
      observer.disconnect();
      observer.observe(element);
      for (const child of element.children) {
        observer.observe(child);
      }
      measure();
    });
    children.observe(element, { childList: true });
    return () => {
      children.disconnect();
      observer.disconnect();
    };
  }, [ref]);
  return overflowing;
}
