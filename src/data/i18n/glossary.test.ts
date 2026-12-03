/**
 * The glossary, `glossary.json` (`docs/specs/data/glossary.md`, section
 * 4): every term has its word, its gloss and its Wikipedia title in both
 * languages, and the date they were checked; every term a text of
 * `src/data/i18n/` names exists, with a plural where the text asks for
 * one; and every title gives a well-formed address. Whether each article
 * exists is checked with the network by `scripts/check-wikipedia.ts`,
 * since the tests run offline.
 */
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import {
  GLOSSARY as SITE,
  type Term,
  wikipediaUrl,
} from "../../ui/text/glossary.tsx";
import crossTerms from "./glossary/cross.json";

/** Every term: the site's, and those of a page that loads its own. */
const GLOSSARY: Readonly<Record<string, Term>> = { ...SITE, ...crossTerms };

const LANGUAGES = ["es", "en"] as const;

/** Every text of the files of `src/data/i18n/` but the glossary, with its key. */
function texts(): [string, string][] {
  const found: [string, string][] = [];
  for (const file of readdirSync(import.meta.dirname)) {
    if (!file.endsWith(".json") || file === "glossary.json") continue;
    const parsed: unknown = JSON.parse(
      readFileSync(new URL(file, import.meta.url), { encoding: "utf8" }),
    );
    for (const [key, entry] of Object.entries(parsed as object)) {
      for (const language of LANGUAGES) {
        const text: unknown = (entry as Record<string, unknown>)[language];
        if (typeof text === "string") {
          found.push([`${file} ${key} ${language}`, text]);
        }
      }
    }
  }
  return found;
}

describe("glossary.json", () => {
  test("every term has its word, its gloss and its Wikipedia titles in both languages, and a checked date", () => {
    expect(Object.keys(GLOSSARY).length).toBeGreaterThanOrEqual(25);
    for (const [id, term] of Object.entries(GLOSSARY)) {
      for (const language of LANGUAGES) {
        expect(term.word[language], `${id} word`).toMatch(/\S/);
        expect(term.gloss[language], `${id} gloss`).toMatch(/\S/);
        expect(term.wikipedia[language], `${id} wikipedia`).toMatch(/\S/);
        if (term.plural !== undefined) {
          expect(term.plural[language], `${id} plural`).toMatch(/\S/);
        }
      }
      expect(term.checked, id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(term.checked)), id).toBe(false);
      // A word kept in English is kept on the Spanish page alone.
      expect(Object.keys(term.lang ?? {}), id).not.toContain("en");
      expect(term.lang?.es ?? "en", id).toBe("en");
    }
  });

  test("every term a text names exists, and every plural asked for is there", () => {
    const named = texts().flatMap(([where, text]) =>
      [...text.matchAll(/\{term:(\w+)(:plural)?\}/g)].map(
        ([, id, plural]) => [where, id ?? "", plural !== undefined] as const,
      ),
    );
    expect(named.length).toBeGreaterThan(0);
    for (const [where, id, plural] of named) {
      const term = Object.hasOwn(GLOSSARY, id) ? GLOSSARY[id] : undefined;
      expect(term, `${where}: ${id}`).toBeDefined();
      if (plural) {
        expect(term?.plural, `${where}: ${id}:plural`).toBeDefined();
      }
    }
  });

  test("a term mark is {term:id} or {term:id:plural}, and nothing else", () => {
    for (const [where, text] of texts()) {
      for (const [mark] of text.matchAll(/\{term[^}]*\}/g)) {
        expect(mark, where).toMatch(/^\{term:\w+(:plural)?\}$/);
      }
    }
  });

  test("no term stands for Mendel's factor, and no text says it: the site says Mendelian variation", () => {
    expect(Object.hasOwn(GLOSSARY, "factor")).toBe(false);
    expect(Object.hasOwn(GLOSSARY, "mendelianVariation")).toBe(true);
    for (const [where, text] of texts()) {
      expect(text, where).not.toMatch(/Mendel's factor|factor de Mendel/i);
      expect(text, where).not.toMatch(
        /what Mendel called|lo que Mendel llamaba/i,
      );
    }
  });

  test("no gloss holds a term, so that a popover never opens another", () => {
    for (const [id, term] of Object.entries(GLOSSARY)) {
      for (const language of LANGUAGES) {
        expect(term.gloss[language], `${id} ${language}`).not.toMatch(
          /\{term:/,
        );
      }
    }
  });

  test("every title gives a well-formed address on the Wikipedia of its language", () => {
    for (const [id, term] of Object.entries(GLOSSARY)) {
      for (const language of LANGUAGES) {
        const address = new URL(
          wikipediaUrl(term.wikipedia[language], language),
        );
        expect(address.protocol, id).toBe("https:");
        expect(address.host, id).toBe(`${language}.wikipedia.org`);
        expect(address.pathname, id).toMatch(/^\/wiki\/[^\s/]+$/);
        expect(
          decodeURIComponent(address.pathname.slice("/wiki/".length)),
          id,
        ).toBe(term.wikipedia[language].replaceAll(" ", "_"));
      }
    }
    expect(wikipediaUrl("Dominancia (genética)", "es")).toBe(
      "https://es.wikipedia.org/wiki/Dominancia_(gen%C3%A9tica)",
    );
  });
});
