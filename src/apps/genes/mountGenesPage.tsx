/**
 * What every entry of the gene pages does first, as the home page's and
 * the builder's entries do: listens for the errors nothing else shows,
 * chooses the page's language, and draws the error bar with the status
 * region, and the page, each in a root of React that reads the language
 * from one store, so that both follow a change of it.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import { type ReactElement, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { type Language, pageLanguage } from "../../ui/language.ts";
import { createLanguageStore } from "../../ui/languageStore.ts";
import { createAnnouncer } from "../../ui/shell/announcer.ts";
import {
  createDefects,
  defectsRootOptions,
  listenForDefects,
} from "../../ui/shell/defects.ts";
import { ErrorBar } from "../../ui/shell/ErrorBar.tsx";
import { ErrorBoundary } from "../../ui/shell/ErrorBoundary.tsx";
import { PageLanguage } from "../../ui/shell/PageLanguage.tsx";
import { StatusRegion } from "../../ui/shell/StatusRegion.tsx";

/** What a gene page gives its entry to be drawn. */
export interface GenesPageParts {
  /** The page's title in each language. */
  readonly titles: Readonly<Record<Language, string>>;
  /** The heading the error boundary shows in place of a page that failed. */
  readonly heading: (language: Language) => string;
  /** The page, in the language it is shown in. */
  readonly page: (language: Language) => ReactElement;
}

/** The element of the page with the id `id`; a defect when it lacks it. */
function pageElement(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error(
      `cat_coat defect: ${window.location.pathname} has no element #${id}.`,
    );
  }
  return found;
}

/**
 * Draws a gene page, or their index, into the `#errors` and `#root`
 * elements of its HTML file.
 */
export function mountGenesPage({
  titles,
  heading,
  page,
}: GenesPageParts): void {
  // The listeners and the error bar first, so that an error of what
  // follows reaches the bar (react.md, "Errors").
  const defects = createDefects();
  listenForDefects(defects, window);
  const errorsElement = pageElement("errors");
  // The status region of the shell, empty: these pages announce nothing
  // but, through the error bar, that the details were copied.
  const announcer = createAnnouncer();
  const languages = createLanguageStore(pageLanguage(), titles);
  createRoot(errorsElement).render(
    <StrictMode>
      <PageLanguage store={languages}>
        {(language) => (
          <>
            <ErrorBar
              defects={defects}
              announcer={announcer}
              language={language}
            />
            <StatusRegion announcer={announcer} />
          </>
        )}
      </PageLanguage>
    </StrictMode>,
  );

  createRoot(pageElement("root"), defectsRootOptions(defects)).render(
    <StrictMode>
      <PageLanguage store={languages}>
        {(language) => (
          <ErrorBoundary heading={heading(language)}>
            {page(language)}
          </ErrorBoundary>
        )}
      </PageLanguage>
    </StrictMode>,
  );
}
