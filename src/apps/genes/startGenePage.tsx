/**
 * The start of the page of one locus, which each entry of `loci/` calls
 * with its id and its two files, so that a page downloads the data of
 * its own locus alone (`docs/specs/apps/genes/page.md`, the design): the
 * page's title in each language, its heading and the page.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import genePages from "../../data/i18n/genePages.json";
import type { LocusId } from "../../core/loci.ts";
import type { Language } from "../../ui/language.ts";
import { formatMessage } from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";
import { locusPage } from "./content.ts";
import { GenePage } from "./GenePage.tsx";
import { locusHeading } from "./locusHeading.ts";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import type { Texts } from "./pageTexts.tsx";

/**
 * Draws the page of `locus` from its content, `src/data/genePages/<LOCUS>.json`,
 * and its texts, `src/data/i18n/genePages/<LOCUS>.json`. The content is
 * checked as the page is drawn; a file refused is a defect, which the
 * error bar shows.
 */
export function startGenePage(
  locus: LocusId,
  content: unknown,
  texts: Texts,
): void {
  const title = (language: Language): string =>
    formatMessage(genePages["genePages.page.title"], language, {
      locus: formatMessage(locusLabelEntry(locus), language),
    }).text;
  mountPage({
    titles: { es: title("es"), en: title("en") },
    heading: (language) => locusHeading(locus, language).text,
    // The content is read while the page is drawn, under its error
    // boundary, so that a refused file shows the error bar (page.md,
    // section 13).
    page: (language) => (
      <GenePage
        locus={locus}
        page={locusPage(locus, content)}
        texts={texts}
        language={language}
      />
    ),
  });
}
