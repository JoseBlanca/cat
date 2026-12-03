import { resolve } from "node:path";
import optimizeLocales from "@react-aria/optimize-locales-plugin";
import babel from "@rolldown/plugin-babel";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { LOCI } from "./src/core/loci.ts";

// Each page is <name>/index.html at the root of the repository, so the
// build writes it to dist/<name>/ and it is served at /cat/<name>/
// (docs/architecture.md, section 7). The home page is index.html, and the
// site's 404, which GitHub Pages sends for a missing address, 404.html.
const page = (name: string): string =>
  resolve(
    import.meta.dirname,
    name === "index" || name === "404" ? `${name}.html` : `${name}/index.html`,
  );

// The gene pages: their index, and one page per id of LOCI, with the
// capitals of the id, so that a locus without its HTML file stops the
// build (docs/specs/apps/genes/page.md, the design).
const genePages = Object.fromEntries(
  LOCI.map((locus) => [`gene/${locus}`, page(`gene/${locus}`)]),
);

export default defineConfig({
  // GitHub Pages serves the repository cat at /cat/, under the
  // owner's domain, https://jblanca.net/cat/ (CLAUDE.md).
  base: "/cat/",
  // Several pages and no single-page fallback: a missing file is a 404,
  // as on GitHub Pages, and not index.html with status 200.
  appType: "mpa",
  // The React Compiler memoizes the components at build time, through
  // Babel, the route @vitejs/plugin-react 6 documents (react.md). React
  // Aria's words in the two languages of the site alone (i18n.md).
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    optimizeLocales.vite({ locales: ["es-ES", "en-US"] }),
  ],
  // A page is added here with its application: the build fails on a page
  // that does not exist.
  input: {
    index: page("index"),
    builder: page("builder"),
    cross: page("cross"),
    infer: page("infer"),
    genes: page("genes"),
    guide: page("guide"),
    ...genePages,
    404: page("404"),
  },
  // The floor of the browsers (typescript.md). Vite does not read the
  // "browserslist" of package.json, which the lint reads, so the two are
  // written twice and eslint.config.test.ts checks that they agree.
  build: { target: ["chrome111", "edge111", "firefox115", "safari16.4"] },
  // The tests that need no browser (testing.md, "Vitest"). The include
  // names src/ and .test.ts, so that the Playwright files of e2e/, which
  // end in .spec.ts, are not run here.
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "node",
          include: [
            "src/core/**/*.test.ts",
            "src/data/**/*.test.ts",
            "src/render/**/*.test.ts",
            "src/ui/**/*.test.ts",
            "src/apps/**/*.test.ts",
            "tools/home-art/**/*.test.ts",
            "eslint.config.test.ts",
          ],
          environment: "node",
        },
      },
    ],
  },
});
