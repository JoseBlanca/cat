/**
 * The addresses the flows open: the built site under vite preview, and
 * the same build served as GitHub Pages serves it, by the static server
 * of `pagesServer.ts`, which answers a missing file with the site's
 * 404.html and the status 404, as vite preview does not
 * (`docs/specs/apps/genes/page.md`, section 8). A server already running,
 * the deployed site among them, is given in `BASE_URL`, and then serves
 * both.
 */

/** The port of vite preview. */
export const PREVIEW_PORT = 4173;

/** The port of the static server that answers as GitHub Pages does. */
export const PAGES_PORT = 4174;

/** A server already running, `BASE_URL`, or `undefined`. */
export const RUNNING = process.env["BASE_URL"];

/** The built site under vite preview. */
export const PREVIEW_SITE = `http://localhost:${String(PREVIEW_PORT)}/cat_coat/`;

/** The site whose missing addresses get the site's 404, as on GitHub Pages. */
export const PAGES_SITE =
  RUNNING ?? `http://localhost:${String(PAGES_PORT)}/cat_coat/`;
