/**
 * The language of a page given to what a root of React draws: it reads the
 * page's store of the language, gives React Aria its locale through
 * `I18nProvider`, and draws its children in the language, again whenever
 * the language changes. Each root of the page, the application's and the
 * error bar's, is drawn inside one, so that both change together.
 */
import { type ReactNode, useSyncExternalStore } from "react";
import { I18nProvider } from "react-aria-components";
import { type Language, LOCALES } from "../language.ts";
import type { LanguageStore } from "../languageStore.ts";

/** What the language of a root is drawn with. */
export interface PageLanguageProps {
  /** The store of the page's language, made once by its entry. */
  readonly store: LanguageStore;
  /** What the root draws, in the language it is given. */
  readonly children: (language: Language) => ReactNode;
}

/** The page's language, for one root of React. */
export function PageLanguage({
  store,
  children,
}: PageLanguageProps): ReactNode {
  const language = useSyncExternalStore(store.subscribe, store.getLanguage);
  return (
    <I18nProvider locale={LOCALES[language]}>{children(language)}</I18nProvider>
  );
}
