/**
 * The links to the site's pages (`docs/specs/apps/genes/page.md`, section
 * 8, "The case of the links"): every link to a gene page is made from an
 * id of `LOCI` and the base, with the id's capitals, and no source file
 * writes the address of a gene page by hand.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { LOCI } from "../core/loci.ts";
import { genePageHref, genesIndexHref, inferHref } from "./siteLinks.ts";

/** The folder `src/` of the repository. */
const SRC = join(import.meta.dirname, "..");

/** Every source file under `folder`, tests and data left out. */
function sourceFiles(folder: string): string[] {
  return readdirSync(folder, { withFileTypes: true, recursive: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        /\.tsx?$/.test(entry.name) &&
        !entry.name.endsWith(".test.ts"),
    )
    .map((entry) => join(entry.parentPath, entry.name));
}

describe("the links to the gene pages", () => {
  // Vitest gives BASE_URL "/" and not the base of vite.config.ts; the
  // site's base is set here, as the build sets it.
  beforeEach(() => {
    vi.stubEnv("BASE_URL", "/cat/");
    return () => {
      vi.unstubAllEnvs();
    };
  });

  test("a locus's page is gene/<LOCUS>/ under the base, with the language", () => {
    expect(genePageHref("KIT", "es")).toBe("/cat/gene/KIT/?lang=es");
    expect(genePageHref("Ti", "en")).toBe("/cat/gene/Ti/?lang=en");
    expect(genePageHref("C", "en")).toBe("/cat/gene/C/?lang=en");
  });

  test("the index is genes/ under the base, with the language", () => {
    expect(genesIndexHref("es")).toBe("/cat/genes/?lang=es");
  });

  test("the finder is infer/ under the base, with the language", () => {
    expect(inferHref("es")).toBe("/cat/infer/?lang=es");
  });

  test("every id of LOCI gives a page whose folder is the id as LOCI writes it", () => {
    for (const locus of LOCI) {
      const path = new URL(genePageHref(locus, "en"), "https://jblanca.net")
        .pathname;
      expect(path).toBe(`/cat/gene/${locus}/`);
    }
  });

  test("no source file writes the address of a gene page by hand", () => {
    const byHand = new RegExp(`gene/(?:${LOCI.join("|")})\\b`, "i");
    const found = sourceFiles(SRC)
      .filter((file) => byHand.test(readFileSync(file, { encoding: "utf8" })))
      .map((file) => relative(SRC, file));
    expect(found).toEqual([]);
  });
});
