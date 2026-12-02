/**
 * The download of the breed data when the menu is first used
 * (`docs/specs/ui/breed-menu.md`, section 8): `presets.json` and
 * `i18n/breedNotes.json`, fetched as files of the build, which Vite
 * copies beside the scripts. A fetch rather than a dynamic import of a
 * script, since a browser keeps a failed import and never tries it
 * again; a failed fetch is not kept, so the next use of the menu tries
 * again. One download is shared by every caller while it runs.
 */
import notesUrl from "../../data/i18n/breedNotes.json?url";
import presetsUrl from "../../data/presets.json?url";
import { type BreedData, readBreedData } from "./breedData.ts";

/** A loader of the breed data. */
export interface BreedDataLoader {
  /** The breed data, from the download running or a new one. */
  load(): Promise<BreedData>;
}

/** A loader over `fetchJson`, which gives a file's content, and which a test replaces. */
export function breedDataLoader(
  fetchJson: (url: string) => Promise<unknown>,
): BreedDataLoader {
  let running: Promise<BreedData> | null = null;
  return {
    load() {
      running ??= Promise.all([fetchJson(presetsUrl), fetchJson(notesUrl)])
        .then(([presets, notes]) => {
          const read = readBreedData(presets, notes);
          if (!read.ok) {
            throw new Error(`the breed data was refused: ${read.error}`);
          }
          return read.value;
        })
        .catch((error: unknown) => {
          running = null;
          throw error instanceof Error ? error : new Error(String(error));
        });
      return running;
    },
  };
}

/** The content of a file of the site, or a rejection when it does not come. */
async function fetchJson(url: string): Promise<unknown> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} answered ${String(response.status)}`);
  }
  const content: unknown = await response.json();
  return content;
}

/** The page's loader. */
export const BREED_DATA_LOADER: BreedDataLoader = breedDataLoader(fetchJson);
