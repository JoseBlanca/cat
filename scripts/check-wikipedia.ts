/**
 * The check that every article of the glossary exists on Wikipedia, in
 * Spanish and in English (`docs/specs/data/glossary.md`, section 4). It
 * needs the network, so it is run by hand when the glossary changes, and
 * not by the tests, which run offline:
 *
 *     node scripts/check-wikipedia.ts
 *
 * It asks each Wikipedia's API for the titles of
 * `src/data/i18n/glossary.json`, and names each one that is missing, and
 * each one that has become a redirect, with its target, which is then
 * written in the file in its place. It exits with an error when either is
 * found; when none is, the date of the check is written by hand in the
 * `checked` of each term.
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";

/** What the API says of the titles asked for, the part this script reads. */
interface QueryAnswer {
  readonly query?: {
    readonly redirects?: readonly { from: string; to: string }[];
    readonly normalized?: readonly { from: string; to: string }[];
    readonly pages?: Readonly<
      Record<string, { title: string; missing?: string }>
    >;
  };
}

/** The site's glossary and the terms a page loads with itself, the cross's. */
const FILES = ["glossary.json", join("glossary", "cross.json")];

const glossary = Object.assign(
  {},
  ...FILES.map(
    (file) =>
      JSON.parse(
        readFileSync(
          join(import.meta.dirname, "..", "src", "data", "i18n", file),
          { encoding: "utf8" },
        ),
      ) as Readonly<Record<string, { wikipedia: { es: string; en: string } }>>,
  ),
) as Readonly<Record<string, { wikipedia: { es: string; en: string } }>>;

let problems = 0;
for (const language of ["es", "en"] as const) {
  const titles = [
    ...new Set(Object.values(glossary).map((term) => term.wikipedia[language])),
  ];
  const address = new URL(`https://${language}.wikipedia.org/w/api.php`);
  address.search = new URLSearchParams({
    action: "query",
    format: "json",
    redirects: "1",
    titles: titles.join("|"),
  }).toString();
  const response = await fetch(address, {
    headers: { "User-Agent": "cat_coat glossary check" },
  });
  const answer = (await response.json()) as QueryAnswer;
  const redirects = new Map(
    (answer.query?.redirects ?? []).map(({ from, to }) => [from, to]),
  );
  const normalized = new Map(
    (answer.query?.normalized ?? []).map(({ from, to }) => [from, to]),
  );
  const missing = new Set(
    Object.values(answer.query?.pages ?? {})
      .filter((page) => page.missing !== undefined)
      .map((page) => page.title),
  );
  for (const title of titles) {
    const asked = normalized.get(title) ?? title;
    const target = redirects.get(asked);
    if (missing.has(asked)) {
      console.error(`${language}: "${title}" does not exist.`);
      problems += 1;
    } else if (target !== undefined) {
      console.error(`${language}: "${title}" redirects to "${target}".`);
      problems += 1;
    }
  }
}
if (problems > 0) {
  process.exitCode = 1;
} else {
  console.warn("Every article of the glossary exists, in both languages.");
}
