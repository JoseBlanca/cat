/**
 * Brings the element the address's anchor names, a locus page's `#cats`, into
 * view once the page is drawn (`docs/specs/apps/genes/page.md`, section
 * 13): the browser looked for it when the HTML file arrived, before React
 * had drawn the headings, and left the page at its top.
 */
export function landOnAnchor(): void {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (id === "") return;
  document.getElementById(id)?.scrollIntoView();
}
