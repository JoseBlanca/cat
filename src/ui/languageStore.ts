/**
 * The language of a page while it is open, held once and read by every
 * root of React on the page, the application's and the error bar's, with
 * `useSyncExternalStore` (react.md, "What state goes where"). The store
 * also keeps the page's `<html lang>` and `<title>` in its language
 * (i18n.md, "The language of the page"), and a change of language, which
 * the switch of a page will make, rewrites the address and the stored
 * choice (docs/architecture.md, section 8).
 */
import { type AddressWriter, createAddressWriter } from "./address.ts";
import {
  type Language,
  LANGUAGE_PARAMETER,
  writeStoredLanguage,
} from "./language.ts";

/** The language of a page, made once by its entry. */
export interface LanguageStore {
  /** The language the page is shown in now. */
  readonly getLanguage: () => Language;
  /**
   * Calls `listener` after every change of the language; returns the
   * function that stops it. A property made once, so that React keeps it
   * between renders.
   */
  readonly subscribe: (listener: () => void) => () => void;
  /**
   * Shows the page in `language`: sets `<html lang>` and the title, writes
   * `lang` into the address and the choice into the storage, and tells
   * the listeners. A storage or an address that refuses the write leaves
   * the page in the new language all the same.
   */
  readonly setLanguage: (language: Language) => void;
}

/**
 * Makes the store of a page's language, and sets the page's `<html lang>`
 * and title to `initial`: the static ones of `index.html` are English, for
 * the preview of a pasted link.
 *
 * @param initial the language chosen when the page opened.
 * @param titles the page's title in each language.
 * @param address the writer of the page's address; one of its own unless
 *   the entry shares one.
 */
export function createLanguageStore(
  initial: Language,
  titles: Readonly<Record<Language, string>>,
  address: AddressWriter = createAddressWriter(),
): LanguageStore {
  let language = initial;
  const listeners = new Set<() => void>();

  function showPageIn(shown: Language): void {
    document.documentElement.lang = shown;
    document.title = titles[shown];
  }

  showPageIn(initial);
  return {
    getLanguage: () => language,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    setLanguage: (next) => {
      if (next === language) {
        return;
      }
      language = next;
      showPageIn(next);
      writeStoredLanguage(next);
      address.setParameter(LANGUAGE_PARAMETER, next);
      for (const listener of [...listeners]) {
        listener();
      }
    },
  };
}
