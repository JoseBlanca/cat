/**
 * The save of a file made in the browser (`docs/designs/cross-simulator.md`,
 * D13): its text in a Blob, a block of data the browser holds; a
 * temporary address for it; a link to that address with the `download`
 * attribute, which makes the browser save the file under its name rather
 * than open it. Nothing leaves the browser.
 */
import { fail, ok, type Result } from "../../core/result.ts";
import type { CrossFile } from "./crossFile.ts";

/**
 * Why the file was not made: the browser refused to make the block of
 * data or its temporary address, as a browser whose settings or whose host
 * app forbid it may (screen spec, section 5, "When the browser refuses").
 */
export interface SaveRefused {
  readonly kind: "refused";
  /** What the browser said, for no reader but a developer. */
  readonly message: string;
}

/**
 * How long the temporary address is kept after the click: releasing it
 * at once can stop the download in some browsers (screen spec, section 5).
 */
const RELEASE_AFTER_MS = 10_000;

/**
 * Saves `file` as a CSV file, as the browser saves a download; the
 * refusal when the browser would not make the file or its address. The
 * click itself cannot report whether the browser saved it.
 */
export function saveFile(file: CrossFile): Result<void, SaveRefused> {
  let address: string;
  try {
    const blob = new Blob([file.text], { type: "text/csv;charset=utf-8" });
    address = URL.createObjectURL(blob);
  } catch (error) {
    return fail({
      kind: "refused",
      message: error instanceof Error ? error.message : String(error),
    });
  }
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
  return ok(undefined);
}
