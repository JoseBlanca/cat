/**
 * The loader of the breed data (`docs/specs/ui/breed-menu.md`, section
 * 8): one download shared while it runs, a failed one not kept, and a
 * response that is not the file refused.
 */
import { describe, expect, test, vi } from "vitest";
import notesJson from "../../data/i18n/breedNotes.json";
import presetsJson from "../../data/presets.json";
import { readBreedData } from "./breedData.ts";
import { breedDataLoader } from "./loadBreedData.ts";

/** The two files' contents, in the order the loader asks for them. */
function files(url: string): Promise<unknown> {
  return Promise.resolve(url.includes("presets") ? presetsJson : notesJson);
}

describe("the loader of the breed data", () => {
  test("two uses while the download runs share it", async () => {
    const fetchJson = vi.fn(files);
    const loader = breedDataLoader(fetchJson);
    const [first, second] = await Promise.all([loader.load(), loader.load()]);
    expect(first).toBe(second);
    expect(fetchJson).toHaveBeenCalledTimes(2);
  });

  test("a failed download is not kept: the next use tries again", async () => {
    let online = false;
    const loader = breedDataLoader((url) =>
      online ? files(url) : Promise.reject(new Error("offline")),
    );
    await expect(loader.load()).rejects.toThrow("offline");
    online = true;
    const data = await loader.load();
    expect(data.presets.size).toBe(69);
  });

  test("a page of the server in place of a file is refused", async () => {
    const loader = breedDataLoader(() => Promise.resolve("<html>"));
    await expect(loader.load()).rejects.toThrow("refused");
  });

  test("the data holds the 69 entries and the Bengal's two notes", () => {
    const read = readBreedData(presetsJson, notesJson);
    if (!read.ok) throw new Error(read.error);
    const bengal = read.value.presets.get("bengal.brownSpotted");
    if (bengal === undefined) throw new Error("no Bengal");
    expect(read.value.notes(bengal, "en").map((note) => note.id)).toEqual([
      "spots",
      "bengal",
    ]);
  });
});
