/**
 * The save of a file made in the browser (`docs/designs/cross-simulator.md`,
 * D13): its text in a Blob, a block of data the browser holds; a
 * temporary address for it; a link to that address with the `download`
 * attribute, which makes the browser save the file under its name rather
 * than open it. Nothing leaves the browser.
 */
import type { CrossFile } from "./crossFile.ts";

/**
 * How long the temporary address is kept after the click: releasing it
 * at once can stop the download in some browsers (screen spec, section 5).
 */
const RELEASE_AFTER_MS = 10_000;

/** Saves `file` as a CSV file, as the browser saves a download. */
export function saveFile(file: CrossFile): void {
  const blob = new Blob([file.text], { type: "text/csv;charset=utf-8" });
  const address = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = address;
  link.download = file.name;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => {
    URL.revokeObjectURL(address);
  }, RELEASE_AFTER_MS);
}
