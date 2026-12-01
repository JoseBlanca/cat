/**
 * The language of a page, Spanish or English, and how it is chosen when
 * the page opens (docs/architecture.md, section 8).
 */

/** The languages of the site, as the texts of `src/data/i18n` key them. */
export const LANGUAGES = ["es", "en"] as const;

/** A language of the site. */
export type Language = (typeof LANGUAGES)[number];

/**
 * The locale given to React Aria's `I18nProvider` for each language. The
 * list of `optimizeLocales` in `vite.config.ts` holds the same two, and
 * the two change together (i18n.md).
 */
export const LOCALES: Readonly<Record<Language, string>> = {
  es: "es-ES",
  en: "en-US",
};

/** The language of a page when nothing else chooses one. */
export const DEFAULT_LANGUAGE: Language = "en";

/** The key under which the browser's storage keeps the user's last choice. */
export const LANGUAGE_STORAGE_KEY = "cat_coat.language";

/** The parameter of the address that names the language, `?lang=es`. */
export const LANGUAGE_PARAMETER = "lang";

/**
 * The language a value names, or `null` when it names none of the site's.
 * The value comes from outside, the address or the storage, so it is
 * compared with the list and never trusted.
 */
export function asLanguage(value: string | null): Language | null {
  return LANGUAGES.find((language) => language === value) ?? null;
}

/**
 * The language a tag of BCP 47 names by its primary subtag, in any case,
 * `es-AR` and `ES` giving `es`, or `null` when it names none of the site's.
 */
function fromTag(tag: string | null): Language | null {
  return asLanguage(tag?.split("-")[0]?.toLowerCase() ?? null);
}

/**
 * The language of the first of the browser's languages whose primary
 * subtag is one of the site's, `es-AR` giving `es`, or `null` when none is.
 */
function fromBrowser(browserLanguages: readonly string[]): Language | null {
  for (const tag of browserLanguages) {
    const language = fromTag(tag);
    if (language !== null) {
      return language;
    }
  }
  return null;
}

/**
 * Chooses the language of a page, in the order of docs/architecture.md,
 * section 8: the `lang` parameter of the address; then the user's last
 * choice, kept in the browser's storage; then the first of the browser's
 * languages that is Spanish or English; then English. The parameter is
 * read as the browser's tags are, `?lang=ES` and `?lang=es-ES` giving
 * `es`; the stored choice, which the page writes itself, must be `es` or
 * `en`. A value that names no language of the site is passed over.
 *
 * @param search the query of the address, `?lang=es&v=1`, or `""`.
 * @param stored what the storage holds under `LANGUAGE_STORAGE_KEY`, or
 *   `null` when it holds nothing or could not be read.
 * @param browserLanguages the browser's languages in its order of
 *   preference, `navigator.languages`.
 */
export function chooseLanguage(
  search: string,
  stored: string | null,
  browserLanguages: readonly string[],
): Language {
  return (
    fromTag(new URLSearchParams(search).get(LANGUAGE_PARAMETER)) ??
    asLanguage(stored) ??
    fromBrowser(browserLanguages) ??
    DEFAULT_LANGUAGE
  );
}

/**
 * What the browser's storage holds under `LANGUAGE_STORAGE_KEY`, or `null`.
 * Reading the storage can throw, in some private windows among others, and
 * the page then goes on to the browser's languages.
 *
 * @param storage gives the storage, `window.localStorage` unless a test
 *   passes another; reaching the storage can throw as well as reading it.
 */
export function readStoredLanguage(
  storage: () => Pick<Storage, "getItem"> = () => window.localStorage,
): string | null {
  try {
    return storage().getItem(LANGUAGE_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Writes `language` to the browser's storage under `LANGUAGE_STORAGE_KEY`,
 * as the user's last choice. Writing can throw, in a private window or a
 * full storage, and the choice is then kept by the address alone.
 *
 * @param storage gives the storage, as for `readStoredLanguage`.
 */
export function writeStoredLanguage(
  language: Language,
  storage: () => Pick<Storage, "setItem"> = () => window.localStorage,
): void {
  try {
    storage().setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Nothing to do: the next page opens in the address's language, or
    // the browser's.
  }
}

/** The language of the page now open, chosen as `chooseLanguage` says. */
export function pageLanguage(): Language {
  return chooseLanguage(
    window.location.search,
    readStoredLanguage(),
    navigator.languages,
  );
}
