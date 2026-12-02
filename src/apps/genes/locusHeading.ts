/**
 * The heading of a locus's page, and its name in the index and in the
 * error boundary: "Locus C (colour)", as the builder's summary writes it.
 * A module of its own, so that the index does not load the page of a
 * locus to name one.
 */
import genes from "../../data/i18n/genes.json";
import type { LocusId } from "../../core/loci.ts";
import type { Language } from "../../ui/language.ts";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";

/** The heading of a locus's page, "Locus C (colour)". */
export function locusHeading(locus: LocusId, language: Language): Message {
  return formatMessage(genes["genes.panel.locus"], language, {
    locus: formatMessage(locusLabelEntry(locus), language),
  });
}
