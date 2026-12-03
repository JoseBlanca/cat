/**
 * The addresses of the site's own pages, each built from the site's base,
 * `import.meta.env.BASE_URL`, `/cat/`, and carrying the page's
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

/** The path of the index of the gene pages, `genes/` under the base. */
export function genesIndexPath(): string {
  return `${import.meta.env.BASE_URL}genes/`;
}

/** The index of the gene pages, `/cat/genes/?lang=es`. */
export function genesIndexHref(language: Language): string {
  return `${genesIndexPath()}?${LANGUAGE_PARAMETER}=${language}`;
}

/** The home page, `/cat/?lang=es`. */
export function homeHref(language: Language): string {
  return `${import.meta.env.BASE_URL}?${LANGUAGE_PARAMETER}=${language}`;
}

/** The coat builder, `/cat/builder/?lang=es`. */
export function builderHref(language: Language): string {
  return `${import.meta.env.BASE_URL}builder/?${LANGUAGE_PARAMETER}=${language}`;
}

/** The cross simulator, `/cat/cross/?lang=es`. */
export function crossHref(language: Language): string {
  return `${import.meta.env.BASE_URL}cross/?${LANGUAGE_PARAMETER}=${language}`;
}

/** "From cat to genes", the genotype finder, `/cat/infer/?lang=es`. */
export function inferHref(language: Language): string {
  return `${import.meta.env.BASE_URL}infer/?${LANGUAGE_PARAMETER}=${language}`;
}

/**
 * The page of explanations of the gene pages, `/cat/guide/?lang=es`,
 * with the fragment of one of its sections when given, `#notation`
 * (`docs/specs/apps/genes/page.md`, section 12).
 */
export function guideHref(language: Language, section?: GuideSection): string {
  const fragment = section === undefined ? "" : `#${section}`;
  return `${import.meta.env.BASE_URL}guide/?${LANGUAGE_PARAMETER}=${language}${fragment}`;
}

/** The sections of the page of explanations, the ids a link can reach. */
export const GUIDE_SECTIONS = [
  "gene",
  "notation",
  "certainty",
  "dominance",
  "epistasis",
] as const;

/** A section of the page of explanations. */
export type GuideSection = (typeof GUIDE_SECTIONS)[number];
