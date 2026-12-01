import { readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import loci from "./loci.json";
import sources from "./sources.json";

/** The research, whose references and sections sources.json reproduces. */
const RESEARCH = readFileSync(
  new URL("../../docs/research/cat-coat-genetics-research.md", import.meta.url),
  { encoding: "utf8" },
);

const IDS = new Set(Object.keys(sources));

describe("sources.json", () => {
  test("every source named in loci.json exists", () => {
    for (const [locus, data] of Object.entries(loci)) {
      for (const source of data.sources) {
        expect(IDS.has(source), `${locus}: ${source}`).toBe(true);
      }
    }
  });

  test("every reference of the research is there, with its citation as the research writes it", () => {
    const references = [...RESEARCH.matchAll(/^- \[(R\d+)\] (.+)$/gm)].map(
      ([, id, citation]) => [id, citation],
    );
    expect(references.length).toBeGreaterThan(0);
    const fromJson = Object.entries(sources)
      .filter(([, entry]) => entry.kind === "reference")
      .map(([id, entry]) => [id, "citation" in entry ? entry.citation : null]);
    expect(fromJson).toEqual(references);
  });

  test("every numbered section of the research is there, with its title", () => {
    const sections = [
      ...RESEARCH.matchAll(/^### (\d+\.\d+) (.+)$|^## (\d+)\. (.+)$/gm),
    ].map(([, sub, subTitle, top, topTitle]) => [
      `research ${sub ?? top ?? ""}`,
      subTitle ?? topTitle,
    ]);
    const fromJson = Object.entries(sources)
      .filter(([, entry]) => entry.kind === "section")
      .map(([id, entry]) => [id, "title" in entry ? entry.title : null]);
    expect(fromJson.toSorted(byId)).toEqual(sections.toSorted(byId));
  });

  test("every entry is a reference with a citation or a section with a title, and nothing else", () => {
    for (const [id, entry] of Object.entries(sources)) {
      const expected =
        entry.kind === "reference" ? ["citation", "kind"] : ["kind", "title"];
      expect(Object.keys(entry).toSorted(), id).toEqual(expected);
      expect(id, id).toMatch(
        entry.kind === "reference" ? /^R\d+$/ : /^research \d+(\.\d+)?$/,
      );
    }
  });
});

/** Orders pairs by their first element, as text. */
function byId(a: readonly unknown[], b: readonly unknown[]): number {
  const left = String(a[0]);
  const right = String(b[0]);
  return left < right ? -1 : left > right ? 1 : 0;
}
