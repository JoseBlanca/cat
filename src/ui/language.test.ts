import { describe, expect, test } from "vitest";
import { chooseLanguage } from "./language.ts";

describe("chooseLanguage", () => {
  test("the address's lang wins over the storage and the browser", () => {
    expect(chooseLanguage("?lang=es", "en", ["en-US"])).toBe("es");
    expect(chooseLanguage("?v=1&lang=en", "es", ["es-ES"])).toBe("en");
  });

  test("with no lang in the address, the stored choice wins over the browser", () => {
    expect(chooseLanguage("", "es", ["en-GB", "en"])).toBe("es");
  });

  test("with nothing stored, the first browser language that is Spanish or English is taken", () => {
    expect(chooseLanguage("", null, ["fr-FR", "es-AR", "en-US"])).toBe("es");
    expect(chooseLanguage("", null, ["de", "EN-gb"])).toBe("en");
  });

  test("with no Spanish or English anywhere, the page is in English", () => {
    expect(chooseLanguage("", null, ["fr-FR", "de"])).toBe("en");
    expect(chooseLanguage("", null, [])).toBe("en");
  });

  test("a value that names no language of the site is passed over", () => {
    expect(chooseLanguage("?lang=fr", "de", ["es"])).toBe("es");
    expect(chooseLanguage("?lang=ES", null, ["en"])).toBe("en");
    expect(chooseLanguage("?lang=", "__proto__", ["et-EE", "es"])).toBe("es");
  });

  test("a browser language is matched by its primary subtag, not by its first letters", () => {
    expect(chooseLanguage("", null, ["est", "eng"])).toBe("en");
  });
});
