/**
 * The check that the built site holds React Aria's words in Spanish and
 * English alone: `@react-aria/optimize-locales-plugin`, in vite.config.ts,
 * leaves the others out of the build (i18n.md, "The language of the
 * page"), and a component that brings its own words, a date picker among
 * them, would bring all 34 of React Aria's languages if the plugin were
 * lost or no longer matched its imports. React Aria keys its words by
 * locale tags, `"de-DE": …`, and the plugin keeps every key but gives the
 * others no words, `"de-DE": void 0`; so a key of the form "ll-CC" in the
 * scripts of `dist/assets/`, other than es-ES and en-US, with any value
 * but `void 0`, fails the check.
 *
 * Run by `npm run build`, after `vite build`. It exits with an error and
 * names each script and the tags it holds.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** The locales the site gives React Aria, those of `LOCALES` in src/ui/language.ts. */
const ALLOWED = new Set(["es-ES", "en-US"]);

/**
 * A locale tag between quotes, "de-DE", 'zh-CN' or `pt-BR`, as the key of
 * an object whose value is not `void 0`: a language whose words are in
 * the build.
 */
const QUOTED_TAG = /["'`]([a-z]{2,3}-[A-Z]{2})["'`]\s*:\s*(?!void 0\b)/g;

const assets = join(import.meta.dirname, "..", "dist", "assets");
const scripts = readdirSync(assets).filter((file) => file.endsWith(".js"));
if (scripts.length === 0) {
  console.error(`No script in ${assets}: run vite build first.`);
  process.exit(1);
}

let failed = false;
for (const script of scripts) {
  const text = readFileSync(join(assets, script), { encoding: "utf8" });
  const others = new Set(
    [...text.matchAll(QUOTED_TAG)]
      .map((match) => match[1])
      .filter((tag) => tag !== undefined && !ALLOWED.has(tag)),
  );
  if (others.size > 0) {
    failed = true;
    console.error(
      `dist/assets/${script} holds ${String(others.size)} locales besides es-ES and en-US: ${[...others].toSorted().join(", ")}.`,
    );
  }
}

if (failed) {
  console.error(
    "React Aria's words in other languages are in the build: check optimizeLocales in vite.config.ts.",
  );
  process.exit(1);
}
console.log(
  `The scripts of dist/assets, ${String(scripts.length)}, hold no locale but es-ES and en-US.`,
);
