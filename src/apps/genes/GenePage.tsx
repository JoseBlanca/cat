/**
 * The page of one locus (`docs/specs/apps/genes/page.md`, section 2). For
 * now its header and its heading, the locus's label, "Locus C (colour)";
 * the sections of the page come with its content.
 */
import type { ReactElement } from "react";
import genes from "../../data/i18n/genes.json";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";
import { GenesHeader } from "./GenesHeader.tsx";
import styles from "./GenesPage.module.css";

/** What the page of a locus is drawn with. */
export interface GenePageProps {
  readonly locus: LocusId;
  readonly language: Language;
}

/** The heading of a locus's page, "Locus C (colour)", as the builder's summary writes it. */
export function locusHeading(locus: LocusId, language: Language): Message {
  return formatMessage(genes["genes.panel.locus"], language, {
    locus: formatMessage(locusLabelEntry(locus), language),
  });
}

/** The page of a locus. */
export function GenePage({ locus, language }: GenePageProps): ReactElement {
  return (
    <>
      <GenesHeader language={language} onIndex={false} />
      <main className={classOf(styles, "main")}>
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1}>{locusHeading(locus, language).node}</h1>
      </main>
    </>
  );
}
