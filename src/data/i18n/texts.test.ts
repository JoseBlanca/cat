import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import type { Complement } from "../../core/genotype.ts";
import { ALLELES, LOCI } from "../../core/loci.ts";
import { STATUSES } from "../../core/lociData.ts";
import type { EyeColour } from "../../core/phenotype.ts";
import sources from "../sources.json";
import builder from "./builder.json";
import catDescription from "./catDescription.json";
import genetics from "./genetics.json";
import shell from "./shell.json";
import ui from "./ui.json";

/**
 * The files of the texts, `shell.json` and those added after it; not the
 * glossary, whose entries are terms with their own format, checked by
 * `glossary.test.ts`.
 */
const FILES = readdirSync(import.meta.dirname).filter(
  (file) => file.endsWith(".json") && file !== "glossary.json",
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

/**
 * What is wrong with a mark of a message, with the mark: a tag other than
 * the three of i18n.md, one of them with an attribute, a placeholder that
 * is not `{name}` or a brace alone, a tag not closed or closed out of turn.
 */
interface MarkProblem {
  readonly kind: "tag" | "attribute" | "placeholder" | "unbalanced";
  readonly mark: string;
}

/**
 * The tags a message may hold, `<gene>`, `<sup>`, `<em>`, and `<en>`, a
 * term kept in English in a Spanish text (i18n.md).
 */
const TAG_NAMES = ["gene", "sup", "em", "en"];

/** The marks of a message without its `<en>` tags, which only Spanish holds. */
function withoutEnglishTags(marks: readonly string[]): string[] {
  return marks.filter((mark) => mark !== "<en>" && mark !== "</en>");
}

/**
 * The marks of a message, sorted, and what is wrong with them. A mark is
 * anything between `<` and `>`, anything between braces, or a brace alone,
 * so that a mark the formatter would not read is found and not passed over.
 */
function marksOf(message: string): {
  marks: string[];
  problems: MarkProblem[];
} {
  const marks = message.match(/<[^>]*>|\{[^{}]*\}|[{}]/g) ?? [];
  const problems: MarkProblem[] = [];
  const open: string[] = [];
  for (const mark of marks) {
    if (mark.startsWith("{") || mark.startsWith("}")) {
      // A placeholder, or a term of the glossary (glossary.md, section 1).
      if (!/^\{(\w+|term:\w+(:plural)?)\}$/.test(mark)) {
        problems.push({ kind: "placeholder", mark });
      }
      continue;
    }
    const tag = /^<(\/?)(\w+)>$/.exec(mark);
    const name = tag?.[2];
    if (tag === null || name === undefined || !TAG_NAMES.includes(name)) {
      const withAttribute = TAG_NAMES.some((known) =>
        new RegExp(`^</?${known}\\s`).test(mark),
      );
      problems.push({ kind: withAttribute ? "attribute" : "tag", mark });
    } else if (tag[1] === "") {
      open.push(name);
    } else if (open.at(-1) === name) {
      open.pop();
    } else {
      problems.push({ kind: "unbalanced", mark });
    }
  }
  for (const name of open) {
    problems.push({ kind: "unbalanced", mark: `<${name}>` });
  }
  return { marks: marks.toSorted(), problems };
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
        const esMarks = marksOf(es ?? "");
        const enMarks = marksOf(en ?? "");
        expect(esMarks.problems, `${key}, es`).toEqual([]);
        expect(enMarks.problems, `${key}, en`).toEqual([]);
        expect(enMarks.marks, `${key}, en`).not.toContain("<en>");
        expect(withoutEnglishTags(esMarks.marks), key).toEqual(enMarks.marks);
      }
    },
  );

  test("every Spanish text quotes with « », never with straight or English quotation marks", () => {
    /** The Spanish texts of a parsed file, at any depth, with their paths. */
    function spanish(value: unknown, path: string): [string, string][] {
      if (typeof value !== "object" || value === null) return [];
      return Object.entries(value).flatMap(([key, inner]) =>
        key === "es" && typeof inner === "string"
          ? [[`${path}.es`, inner] as [string, string]]
          : spanish(inner, `${path}.${key}`),
      );
    }
    const files = readdirSync(import.meta.dirname).filter((file) =>
      file.endsWith(".json"),
    );
    const found = files.flatMap((file) =>
      spanish(
        JSON.parse(
          readFileSync(new URL(file, import.meta.url), { encoding: "utf8" }),
        ),
        file,
      )
        .filter(([, text]) => /["“”]/.test(text))
        .map(([path]) => path),
    );
    expect(found).toEqual([]);
  });

  test("the marks of a message are its placeholders and its three tags", () => {
    expect(
      marksOf(
        "El locus <gene>KIT</gene> lleva <em>{allele}</em>, c<sup>s</sup>",
      ),
    ).toEqual({
      marks: [
        "</em>",
        "</gene>",
        "</sup>",
        "<em>",
        "<gene>",
        "<sup>",
        "{allele}",
      ],
      problems: [],
    });
    expect(marksOf("<em><gene>O</gene></em>").problems).toEqual([]);
    expect(marksOf("3/16, sin marcas").marks).toEqual([]);
    expect(
      marksOf("un {term:stopCodon} y dos {term:base:plural}").problems,
    ).toEqual([]);
  });

  test.each<[string, MarkProblem]>([
    ["un <b>gato</b>", { kind: "tag", mark: "<b>" }],
    ["un <br/> gato", { kind: "tag", mark: "<br/>" }],
    ["un <!-- nota --> gato", { kind: "tag", mark: "<!-- nota -->" }],
    ["un < gato >", { kind: "tag", mark: "< gato >" }],
    [
      'un <gene class="x">KIT</gene>',
      { kind: "attribute", mark: '<gene class="x">' },
    ],
    ["un <em >gato</em>", { kind: "attribute", mark: "<em >" }],
    ["{alelo-1}", { kind: "placeholder", mark: "{alelo-1}" }],
    ["{ allele }", { kind: "placeholder", mark: "{ allele }" }],
    ["{}", { kind: "placeholder", mark: "{}" }],
    ["{term:}", { kind: "placeholder", mark: "{term:}" }],
    [
      "{term:base:plurals}",
      { kind: "placeholder", mark: "{term:base:plurals}" },
    ],
    ["{allele", { kind: "placeholder", mark: "{" }],
    ["allele}", { kind: "placeholder", mark: "}" }],
    ["<gene>KIT", { kind: "unbalanced", mark: "<gene>" }],
    ["KIT</gene>", { kind: "unbalanced", mark: "</gene>" }],
    ["<em><gene>KIT</em></gene>", { kind: "unbalanced", mark: "</em>" }],
  ])("%s is refused", (message, problem) => {
    expect(marksOf(message).problems).toContainEqual(problem);
  });

  test("the same marks in another order are the same, other marks are not", () => {
    expect(marksOf("{a} y {b}").marks).toEqual(marksOf("{b} and {a}").marks);
    expect(marksOf("{count} gatos").marks).not.toEqual(
      marksOf("{num} cats").marks,
    );
    expect(marksOf("<gene>O</gene>").marks).not.toEqual(
      marksOf("<em>O</em>").marks,
    );
  });

  test("every entry of genetics.json names its sources, and each exists in sources.json", () => {
    for (const [key, entry] of Object.entries(genetics)) {
      expect(entry.sources.length, key).toBeGreaterThan(0);
      for (const source of entry.sources) {
        expect(Object.hasOwn(sources, source), `${key}: ${source}`).toBe(true);
      }
    }
  });

  test("every key built from an id of the model exists", () => {
    const keys = new Set([
      ...Object.keys(genetics),
      ...Object.keys(ui),
      ...Object.keys(builder),
      ...Object.keys(catDescription),
    ]);
    const expected = [
      ...LOCI.map((locus) => `locus.${locus}.label`),
      ...LOCI.flatMap((locus) =>
        ALLELES[locus].map((allele) => `allele.${locus}.${allele}.name`),
      ),
      ...STATUSES.map((status) => `badge.${status}`),
      ...(["XX", "XY", "XXY"] satisfies Complement[]).map(
        (complement) => `complement.${complement}`,
      ),
      ...(["gold", "blue", "aqua", "paleBlue"] satisfies EyeColour[]).map(
        (colour) => `eyes.${colour}`,
      ),
    ];
    for (const key of expected) {
      expect(keys.has(key), key).toBe(true);
    }
  });

  test("the static title of builder/index.html is the English title of the builder", () => {
    const html = readFileSync(
      new URL("../../../builder/index.html", import.meta.url),
      { encoding: "utf8" },
    );
    expect(html).toContain(`<title>${builder["builder.title"].en}</title>`);
    expect(html).toContain('<html lang="en">');
  });

  test("the static title of index.html is the English name of the site", () => {
    const html = readFileSync(new URL("../../../index.html", import.meta.url), {
      encoding: "utf8",
    });
    expect(html).toContain(`<title>${shell["site.name"].en}</title>`);
    expect(html).toContain('<html lang="en">');
  });

  test("both pages name an empty icon, so that no browser asks the server for /favicon.ico", () => {
    for (const page of ["../../../index.html", "../../../builder/index.html"]) {
      const html = readFileSync(new URL(page, import.meta.url), {
        encoding: "utf8",
      });
      expect(html, page).toContain('<link rel="icon" href="data:," />');
    }
  });
});
