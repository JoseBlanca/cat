/**
 * The addresses of the site's own pages, each built from the site's base,
 * `import.meta.env.BASE_URL`, `/cat_coat/`, and carrying the page's
 * language in `?lang=` (docs/architecture.md, section 8). Every link to a
 * gene page is made here from an id of `LOCI`, with its capitals, so that
 * no file writes the address of a gene page by hand and none needs the
 * site's 404 to repair its case (`docs/specs/apps/genes/page.md`, the
 * design).
 */
import type { LocusId } from "../core/loci.ts";
import { type Language, LANGUAGE_PARAMETER } from "./language.ts";

/** The path of a locus's page, `gene/<LOCUS>/` under the base. */
export function genePagePath(locus: LocusId): string {
  return `${import.meta.env.BASE_URL}gene/${locus}/`;
}

/** The page of a locus: `gene/<LOCUS>/` under the base, with `?lang=`. */
export function genePageHref(locus: LocusId, language: Language): string {
  return `${genePagePath(locus)}?${LANGUAGE_PARAMETER}=${language}`;
}

/** The index of the gene pages, `/cat_coat/genes/?lang=es`. */
export function genesIndexHref(language: Language): string {
  return `${import.meta.env.BASE_URL}genes/?${LANGUAGE_PARAMETER}=${language}`;
}
