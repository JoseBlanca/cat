/**
 * The start of the page of one locus, which each entry of `loci/` calls
 * with its id: the page's title, its heading and the page.
 */
import type { LocusId } from "../../core/loci.ts";
import { GenePage, locusHeading } from "./GenePage.tsx";
import { mountGenesPage } from "./mountGenesPage.tsx";

/**
 * Draws the page of `locus`. Its title stays the English one of its HTML
 * file in both languages until the pages' own texts give the Spanish one.
 */
export function startGenePage(locus: LocusId): void {
  mountGenesPage({
    titles: { es: document.title, en: document.title },
    heading: (language) => locusHeading(locus, language).text,
    page: (language) => <GenePage locus={locus} language={language} />,
  });
}
