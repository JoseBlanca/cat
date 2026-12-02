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
import { genePageHref, genesIndexHref } from "./siteLinks.ts";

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
    vi.stubEnv("BASE_URL", "/cat_coat/");
    return () => {
      vi.unstubAllEnvs();
    };
  });

  test("a locus's page is gene/<LOCUS>/ under the base, with the language", () => {
    expect(genePageHref("KIT", "es")).toBe("/cat_coat/gene/KIT/?lang=es");
    expect(genePageHref("Ti", "en")).toBe("/cat_coat/gene/Ti/?lang=en");
    expect(genePageHref("C", "en")).toBe("/cat_coat/gene/C/?lang=en");
  });

  test("the index is genes/ under the base, with the language", () => {
    expect(genesIndexHref("es")).toBe("/cat_coat/genes/?lang=es");
  });

  test("every id of LOCI gives a page whose folder is the id as LOCI writes it", () => {
    for (const locus of LOCI) {
      const path = new URL(genePageHref(locus, "en"), "https://jblanca.net")
        .pathname;
      expect(path).toBe(`/cat_coat/gene/${locus}/`);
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
