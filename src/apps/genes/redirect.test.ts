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
    vi.stubEnv("BASE_URL", "/cat/");
    return () => {
      vi.unstubAllEnvs();
    };
  });

  test.each([
    ["/cat/gene/c/", "?lang=es", "/cat/gene/C/?lang=es"],
    ["/cat/gene/kit/", "", "/cat/gene/KIT/"],
    ["/cat/gene/kit", "?lang=es", "/cat/gene/KIT/?lang=es"],
    ["/cat/genes/C/", "", "/cat/gene/C/"],
    ["/cat/genes/ti", "?lang=en&x=1", "/cat/gene/Ti/?lang=en&x=1"],
    ["/cat/gene/SP/", "", "/cat/gene/Sp/"],
    ["/cat/Gene/C/", "?lang=es", "/cat/gene/C/?lang=es"],
    ["/cat/GENE/kit/", "", "/cat/gene/KIT/"],
    ["/cat/GENES/", "?lang=es", "/cat/genes/?lang=es"],
    ["/cat/Genes", "", "/cat/genes/"],
    ["/cat/gene/c/index.html", "", "/cat/gene/C/"],
    ["/cat/gene//C/", "?lang=en", "/cat/gene/C/?lang=en"],
    ["/cat//gene/c/", "", "/cat/gene/C/"],
    ["/cat/genes//", "", "/cat/genes/"],
  ])("%s%s goes to %s", (pathname, search, expected) => {
    expect(redirectFor(pathname, search)).toBe(expected);
  });

  test.each([
    ["/cat/gene/x/", "an id that is no locus"],
    ["/cat/gene/", "no id"],
    ["/cat/gene/C/", "the page itself, which then really is missing"],
    ["/cat/gene/c/extra/", "a path below a locus"],
    ["/cat/other/c/", "another folder"],
    ["/gene/c/", "an address outside the base"],
    ["/cat/gene/constructor/", "a name an object already has"],
    ["/cat/genes/", "the index itself, which then really is missing"],
  ])("%s goes nowhere: %s", (pathname) => {
    expect(redirectFor(pathname, "?lang=es")).toBeNull();
  });
});
