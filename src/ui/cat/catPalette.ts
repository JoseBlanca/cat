/**
 * The palette of the cat, `src/data/palette.json`, read once for the
 * pages that draw a cat. A refusal of the file is a defect of the build,
 * which the palette's data test finds first.
 */
import paletteJson from "../../data/palette.json";
import { type Palette, readPalette } from "../../render/palette.ts";

/** The palette of the file. */
export const CAT_PALETTE: Palette = readOnce();

function readOnce(): Palette {
  const read = readPalette(paletteJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: palette.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}
