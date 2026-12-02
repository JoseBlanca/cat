/**
 * The redirects of the site's 404 (`docs/specs/apps/genes/page.md`,
 * section 8): a gene page named with the wrong case, or under the index's
 * address, is sent to the locus's page with the query kept; any other
 * missing address is not.
 */
import { beforeEach, describe, expect, test, vi } from "vitest";
import { redirectFor } from "./redirect.ts";

describe("redirectFor", () => {
  // Vitest gives BASE_URL "/"; the site's base is set as the build sets it.
  beforeEach(() => {
    vi.stubEnv("BASE_URL", "/cat_coat/");
    return () => {
      vi.unstubAllEnvs();
    };
  });

  test.each([
    ["/cat_coat/gene/c/", "?lang=es", "/cat_coat/gene/C/?lang=es"],
    ["/cat_coat/gene/kit/", "", "/cat_coat/gene/KIT/"],
    ["/cat_coat/gene/kit", "?lang=es", "/cat_coat/gene/KIT/?lang=es"],
    ["/cat_coat/genes/C/", "", "/cat_coat/gene/C/"],
    ["/cat_coat/genes/ti", "?lang=en&x=1", "/cat_coat/gene/Ti/?lang=en&x=1"],
    ["/cat_coat/gene/SP/", "", "/cat_coat/gene/Sp/"],
    ["/cat_coat/Gene/C/", "?lang=es", "/cat_coat/gene/C/?lang=es"],
    ["/cat_coat/GENE/kit/", "", "/cat_coat/gene/KIT/"],
    ["/cat_coat/GENES/", "?lang=es", "/cat_coat/genes/?lang=es"],
    ["/cat_coat/Genes", "", "/cat_coat/genes/"],
    ["/cat_coat/gene/c/index.html", "", "/cat_coat/gene/C/"],
    ["/cat_coat/gene//C/", "?lang=en", "/cat_coat/gene/C/?lang=en"],
    ["/cat_coat//gene/c/", "", "/cat_coat/gene/C/"],
    ["/cat_coat/genes//", "", "/cat_coat/genes/"],
  ])("%s%s goes to %s", (pathname, search, expected) => {
    expect(redirectFor(pathname, search)).toBe(expected);
  });

  test.each([
    ["/cat_coat/gene/x/", "an id that is no locus"],
    ["/cat_coat/gene/", "no id"],
    ["/cat_coat/gene/C/", "the page itself, which then really is missing"],
    ["/cat_coat/gene/c/extra/", "a path below a locus"],
    ["/cat_coat/other/c/", "another folder"],
    ["/gene/c/", "an address outside the base"],
    ["/cat_coat/gene/constructor/", "a name an object already has"],
    ["/cat_coat/genes/", "the index itself, which then really is missing"],
  ])("%s goes nowhere: %s", (pathname) => {
    expect(redirectFor(pathname, "?lang=es")).toBeNull();
  });
});
