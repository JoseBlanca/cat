/**
 * The suffix of each cat drawn on a page, `-c1`, `-c2`, which the
 * component gives every id of its copy of the artwork and every
 * reference to one, so that a second cat is not cut by the first one's
 * masks (`docs/specs/render/plan-cat.md`, section 6; `docs/architecture.md`,
 * section 9). Not React's `useId`, whose characters a `url(#…)` must
 * escape.
 */

let drawn = 0;

/** The suffix of the next cat drawn on this page: `-c1`, then `-c2`, and so on. */
export function nextCatSuffix(): string {
  drawn += 1;
  return `-c${String(drawn)}`;
}
