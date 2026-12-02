/**
 * The HTML files of the gene pages (`docs/specs/apps/genes/page.md`,
 * section 8): one per id of `LOCI` and the index, each naming its own
 * entry, with its English title and language, for the preview of a
 * pasted link, and the empty icon of every page; and the build's inputs
 * hold all twelve, and the site's 404.
 */
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import genetics from "../../data/i18n/genetics.json";
import notFound from "../../data/i18n/notFound.json";
import shell from "../../data/i18n/shell.json";
import { LOCI } from "../../core/loci.ts";
import viteConfig from "../../../vite.config.ts";

/** The root of the repository. */
const ROOT = new URL("../../../", import.meta.url);

/** The text of a file, by its path from the root of the repository. */
function fileText(path: string): string {
  return readFileSync(new URL(path, ROOT), { encoding: "utf8" });
}

describe("the HTML files of the gene pages", () => {
  test("404.html loads its script, with its English title", () => {
    const html = fileText("404.html");
    expect(html).toContain(`<title>${notFound["notFound.title"].en}</title>`);
    expect(html).toContain(
      '<script type="module" src="/src/apps/genes/notFound.ts"></script>',
    );
    expect(html).toContain('<html lang="en">');
  });

  test.each(LOCI)(
    "gene/%s/index.html loads its entry, with its English title",
    (locus) => {
      const html = fileText(`gene/${locus}/index.html`);
      const label = genetics[`locus.${locus}.label`].en;
      expect(html).toContain(
        `<title>Locus ${label} · Genes · ${shell["site.name"].en}</title>`,
      );
      expect(html).toContain(
        `<script type="module" src="/src/apps/genes/loci/${locus}.tsx"></script>`,
      );
      expect(
        existsSync(new URL(`src/apps/genes/loci/${locus}.tsx`, ROOT)),
      ).toBe(true);
      expect(html).toContain('<html lang="en">');
      expect(html).toContain('<link rel="icon" href="data:," />');
    },
  );

  test("genes/index.html loads the index's entry, with its English title", () => {
    const html = fileText("genes/index.html");
    expect(html).toContain(`<title>Genes · ${shell["site.name"].en}</title>`);
    expect(html).toContain(
      '<script type="module" src="/src/apps/genes/index.tsx"></script>',
    );
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<link rel="icon" href="data:," />');
  });

  test("guide/index.html loads the page of explanations, with its English title", () => {
    const html = fileText("guide/index.html");
    expect(html).toContain(
      `<title>How to read the gene pages · Genes · ${shell["site.name"].en}</title>`,
    );
    expect(html).toContain(
      '<script type="module" src="/src/apps/genes/guide.tsx"></script>',
    );
    expect(html).toContain('<html lang="en">');
    expect(html).toContain('<link rel="icon" href="data:," />');
  });

  test("the build's inputs hold the index, the page of every locus and the site's 404", () => {
    const inputs = Object.values(viteConfig.input ?? {}).map((path) =>
      path.replace(ROOT.pathname, ""),
    );
    expect(inputs).toEqual(
      expect.arrayContaining([
        "genes/index.html",
        "guide/index.html",
        ...LOCI.map((locus) => `gene/${locus}/index.html`),
        "404.html",
      ]),
    );
  });
});
