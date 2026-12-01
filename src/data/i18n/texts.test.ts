import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import shell from "./shell.json";

/** The files of the texts, `shell.json` and those added after it. */
const FILES = readdirSync(import.meta.dirname).filter((file) =>
  file.endsWith(".json"),
);

/** The entries of one file of texts, as read from the disk. */
function entriesOf(file: string): [string, unknown][] {
  const parsed: unknown = JSON.parse(
    readFileSync(new URL(file, import.meta.url), { encoding: "utf8" }),
  );
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`${file} is not an object of entries.`);
  }
  return Object.entries(parsed);
}

/** The text of an entry in one language, or `null` when it has none. */
function textOf(entry: unknown, language: "es" | "en"): string | null {
  if (typeof entry !== "object" || entry === null || !(language in entry)) {
    return null;
  }
  const text: unknown = Object.getOwnPropertyDescriptor(entry, language)?.value;
  return typeof text === "string" ? text : null;
}

/** The placeholders `{name}` and the tags `<gene>` of a message, sorted. */
function marksOf(message: string): string[] {
  return (message.match(/\{\w+\}|<\/?\w+>/g) ?? []).toSorted();
}

describe("the texts of src/data/i18n", () => {
  test("there is at least the file of the shell", () => {
    expect(FILES).toContain("shell.json");
  });

  test.each(FILES)(
    "every entry of %s has both languages, neither empty, with the same placeholders and tags",
    (file) => {
      for (const [key, entry] of entriesOf(file)) {
        const es = textOf(entry, "es");
        const en = textOf(entry, "en");
        expect(es, `${key}, es`).toMatch(/\S/);
        expect(en, `${key}, en`).toMatch(/\S/);
        expect(marksOf(es ?? ""), key).toEqual(marksOf(en ?? ""));
      }
    },
  );

  test("the static title of index.html is the English name of the site", () => {
    const html = readFileSync(new URL("../../../index.html", import.meta.url), {
      encoding: "utf8",
    });
    expect(html).toContain(`<title>${shell["site.name"].en}</title>`);
    expect(html).toContain('<html lang="en">');
  });
});
