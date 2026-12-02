/**
 * The breeds and varieties of the breed menu, read once from
 * `src/data/breedList.json`, in the builder's first download; their
 * genotypes load when the menu is first used
 * (`docs/specs/ui/breed-menu.md`, section 8). A refusal of the file is a
 * defect of the build, which the data test finds first.
 */
import breedListJson from "../../data/breedList.json";
import { type BreedListing, readBreedList } from "../../core/presets.ts";

/** Every breed of the menu with its varieties, in the file's order. */
export const BREED_LIST: readonly BreedListing[] = readOnce();

function readOnce(): readonly BreedListing[] {
  const read = readBreedList(breedListJson);
  if (!read.ok) {
    throw new Error(
      `cat_coat defect: breedList.json was refused: ${JSON.stringify(read.error)}`,
    );
  }
  return read.value;
}
