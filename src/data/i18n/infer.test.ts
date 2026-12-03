import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import sources from "../sources.json";
import infer from "./infer.json";
import phenotypeClass from "./phenotypeClass.json";

/** The screen spec of the finder, whose section 4 holds its words. */
const SPEC = readFileSync(
  new URL("../../../docs/specs/apps/infer/screen.md", import.meta.url),
  { encoding: "utf8" },
);

/**
 * The rows of the tables of the spec's section 4 whose key is the
 * finder's: the key, the Spanish and the English, as the spec writes them.
 */
function specRows(): { key: string; es: string; en: string }[] {
  const start = SPEC.indexOf("## 4. Its words");
  const end = SPEC.indexOf("## 5. Accessibility");
  return [
    ...SPEC.slice(start, end).matchAll(
      /^\| `(infer\.[\w.]+)` \| (.*?) \| (.*?) \|(?: .*? \|)?$/gm,
    ),
  ].map(([, key = "", es = "", en = ""]) => ({ key, es, en }));
}

/**
 * The entries whose words differ from the spec's, with the reason: the
 * signs ♀ and ♂ are their own entries, `infer.symbol.*`, so that the page
 * can hide them from screen readers, which read the word (section 4, "The
 * sex"); a text cannot hide a part of itself.
 */
const DIFFERENT = new Set(["infer.a.sex.female", "infer.a.sex.male"]);

const ENTRIES: Readonly<
  Record<string, { es: string; en: string; sources?: string[] }>
> = infer;

describe("infer.json", () => {
  test("the spec's section 4 has the finder's words, more than a hundred keys", () => {
    expect(specRows().length).toBeGreaterThan(100);
  });

  test("every key of the spec's section 4 is there, with the spec's words in both languages", () => {
    for (const { key, es, en } of specRows()) {
      const entry = ENTRIES[key];
      expect(entry, key).toBeDefined();
      if (DIFFERENT.has(key)) continue;
      expect(entry?.es, `${key}, es`).toBe(es);
      expect(entry?.en, `${key}, en`).toBe(en);
    }
  });

  test("the sex keeps its sign apart, the word alone in the answer", () => {
    expect(infer["infer.a.sex.female"].es).toBe("Hembra");
    expect(infer["infer.symbol.female"].es).toBe("♀");
    expect(infer["infer.a.sex.male"].en).toBe("Male");
    expect(infer["infer.symbol.male"].en).toBe("♂");
  });

  test("every infer.q.* question has its heading and its short name", () => {
    const questions = new Set(
      Object.keys(infer).flatMap((key) => {
        const match = /^infer\.q\.(\w+)\./.exec(key);
        return match?.[1] === undefined ? [] : [match[1]];
      }),
    );
    expect(questions.size).toBe(11);
    for (const q of questions) {
      expect(Object.hasOwn(infer, `infer.q.${q}.heading`), q).toBe(true);
      expect(Object.hasOwn(infer, `infer.q.${q}.short`), q).toBe(true);
    }
  });

  test("every pheno.*.female twin has the English of its plain entry", () => {
    const words: Readonly<Record<string, { es: string; en: string }>> =
      phenotypeClass;
    for (const [key, entry] of Object.entries(words)) {
      // pheno.ofSex.female, "hembra: {d}", is the sex before a description, not a twin.
      if (!key.endsWith(".female") || key.startsWith("pheno.ofSex.")) continue;
      expect(words[key.slice(0, -".female".length)]?.en, key).toBe(entry.en);
    }
  });

  test("the last screen's cat has a female twin with the English of the plain entry", () => {
    expect(infer["infer.last.cat.female"].en).toBe(infer["infer.last.cat"].en);
  });

  test("every source named exists in sources.json", () => {
    for (const [key, entry] of Object.entries(ENTRIES)) {
      for (const source of entry.sources ?? []) {
        expect(Object.hasOwn(sources, source), `${key}: ${source}`).toBe(true);
      }
    }
  });

  test("every claim of genetics names its sources: the answers, causes, reasons, marks, notes, and what the site does not model", () => {
    const claims = Object.keys(ENTRIES).filter((key) =>
      /^infer\.(a\.|cause\.|reason\.|mark\.|note\.|last\.cause\.|last\.outside\.(?!intro))/.test(
        key,
      ),
    );
    expect(claims.length).toBeGreaterThan(60);
    for (const key of claims) {
      if (key === "infer.reason.sameLook") continue; // says only that the looks are the same
      expect(ENTRIES[key]?.sources?.length ?? 0, key).toBeGreaterThan(0);
    }
  });
});

test("the static title of infer/index.html is the English title of the finder", () => {
  const html = readFileSync(
    new URL("../../../infer/index.html", import.meta.url),
    { encoding: "utf8" },
  );
  expect(html).toContain(`<title>${infer["infer.pageTitle"].en}</title>`);
  expect(html).toContain('<html lang="en">');
  expect(html).toContain('<link rel="icon" href="data:," />');
});

test("every allele with a superscript is written with <sup>, never a Unicode superscript", () => {
  for (const [key, entry] of Object.entries(ENTRIES)) {
    expect(entry.es, `${key}, es`).not.toMatch(/[⁺⁰¹²³ᴬᴹ]/);
    expect(entry.en, `${key}, en`).not.toMatch(/[⁺⁰¹²³ᴬᴹ]/);
  }
});
