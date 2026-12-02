/**
 * The entries of the breed menu, read once from `src/data/presets.json`
 * for the builder, which alone loads them. A refusal of the file is a
 * defect of the build, which the data test finds first
 * (`docs/specs/ui/breed-menu.md`, section 3).
 */
import presetsJson from "../../data/presets.json";
import { type Preset, readPresets } from "../../core/presets.ts";

/** Every entry of the breed menu, in the file's order. */
export const PRESETS: readonly Preset[] = readOnce();

function readOnce(): readonly Preset[] {
  const read = readPresets(presetsJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: presets.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}
