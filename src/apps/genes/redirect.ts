/**
 * Where the site's 404 sends an address that names a gene page wrongly
 * (`docs/specs/apps/genes/page.md`, the design, "The case of the
 * address"). GitHub Pages is case-sensitive, so a locus's page with its
 * id in lower case is a missing file, and the index's address with an id
 * after it is one too; both are sent to the locus's page, with the
 * capitals of `LOCI`, the query kept, as are the folder in another case,
 * a trailing `index.html` and a doubled slash
 * (`page.md`, section 13). It is a pure function, so
 * that it is tested alone, and the 404's script imports it with the
 * 404's texts and little else.
 */
import { LOCI } from "../../core/loci.ts";
import { genePagePath, genesIndexPath } from "../../ui/siteLinks.ts";

/**
 * The part of a path under the base that may name the index or a
 * locus, in any case: `genes/`, or `gene/<id>/` or `genes/<id>/`.
 */
const GENES_PATH = /^(genes?)(?:\/([^/]+))?\/?$/i;

/**
 * The address of the gene page, or of the index, that `pathname` names
 * wrongly, followed by `search`, the query as `location.search` gives it,
 * `?lang=es` or `""`: a locus's id or the folder in the wrong case, the
 * index's address with an id after it, a trailing `index.html`, a doubled
 * slash. `null` when the path names no locus and not the index, or names
 * the address it would be sent to, which then really is missing and must
 * not be sent to itself again.
 */
export function redirectFor(pathname: string, search: string): string | null {
  const base = import.meta.env.BASE_URL;
  if (!pathname.startsWith(base)) {
    return null;
  }
  const rest = pathname
    .slice(base.length)
    .replace(/\/{2,}/g, "/")
    .replace(/^\//, "")
    .replace(/(^|\/)index\.html$/, "$1");
  const match = GENES_PATH.exec(rest);
  if (match === null) {
    return null;
  }
  const [, folder = "", typed] = match;
  let path: string;
  if (typed === undefined) {
    if (folder.toLowerCase() !== "genes") {
      return null;
    }
    path = genesIndexPath();
  } else {
    const locus = LOCI.find((id) => id.toLowerCase() === typed.toLowerCase());
    if (locus === undefined) {
      return null;
    }
    path = genePagePath(locus);
  }
  return path === pathname ? null : `${path}${search}`;
}
