/**
 * The palette of the cat, `src/data/palette.json`, read once for the
 * pages that draw a cat. A refusal of the file is a defect of the build,
 * which the palette's data test finds first.
 */
import paletteJson from "../../data/palette.json";
import { type Palette, readPalette } from "../../render/palette.ts";

/** The palette read, once it has been asked for. */
let cached: Palette | null = null;

/**
 * The palette of the file, read the first time it is asked for: while a
 * page is drawn, under its error boundary, so that a refused file shows
 * the error bar and not a blank page.
 */
export function catPalette(): Palette {
  cached ??= readOnce();
  return cached;
}

function readOnce(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: palette.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}
