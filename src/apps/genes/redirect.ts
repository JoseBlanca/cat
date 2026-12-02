/**
 * Where the site's 404 sends an address that names a gene page wrongly
 * (`docs/specs/apps/genes/page.md`, the design, "The case of the
 * address"). GitHub Pages is case-sensitive, so a locus's page with its
 * id in lower case is a missing file, and the index's address with an id
 * after it is one too; both are sent to the locus's page,
 * with the capitals of `LOCI`, the query kept. It is a pure function, so
 * that it is tested alone, and the 404's script imports it with the
 * 404's texts and little else.
 */
import { LOCI } from "../../core/loci.ts";
import { genePagePath } from "../../ui/siteLinks.ts";

/** The part of a path under the base that may name a locus, its id the group. */
const LOCUS_PATH = /^genes?\/([^/]+)\/?$/;

/**
 * The address of the gene page that `pathname` names with the wrong case,
 * or under the index's address, followed by `search`, the query as
 * `location.search` gives it, `?lang=es` or `""`; `null` when the path
 * names no locus, or names its page exactly, which then really is
 * missing and must not be sent to itself again.
 */
export function redirectFor(pathname: string, search: string): string | null {
  const base = import.meta.env.BASE_URL;
  if (!pathname.startsWith(base)) {
    return null;
  }
  const typed = LOCUS_PATH.exec(pathname.slice(base.length))?.[1];
  if (typed === undefined) {
    return null;
  }
  const locus = LOCI.find((id) => id.toLowerCase() === typed.toLowerCase());
  if (locus === undefined) {
    return null;
  }
  const path = genePagePath(locus);
  return path === pathname ? null : `${path}${search}`;
}
