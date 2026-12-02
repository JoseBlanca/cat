/**
 * What the entry of every page of the site does first (react.md,
 * "Errors"): listens for the errors nothing else shows, chooses the
 * page's language, and draws the error bar with the status region, and
 * the page under its error boundary, each in a root of React that reads
 * the language from one store, so that both follow a change of it. The
 * home page, the builder and the gene pages share it, so that the order
 * of the start-up is written once.
 *
 * The page is a function called while React draws it, under the
 * boundary: whatever it reads there, a data file among it, throws to the
 * boundary and the error bar, not to a blank page.
 */
import { type ReactElement, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { type Language, pageLanguage } from "../language.ts";
import { createLanguageStore } from "../languageStore.ts";
import { type Announcer, createAnnouncer } from "./announcer.ts";
import {
  createDefects,
  defectsRootOptions,
  listenForDefects,
} from "./defects.ts";
import { ErrorBar } from "./ErrorBar.tsx";
import { ErrorBoundary } from "./ErrorBoundary.tsx";
import { PageLanguage } from "./PageLanguage.tsx";
import { StatusRegion } from "./StatusRegion.tsx";

/** What a page gives its entry to be drawn. */
export interface PageParts {
  /** The page's title in each language. */
  readonly titles: Readonly<Record<Language, string>>;
  /** The heading the error boundary shows in place of a page that failed. */
  readonly heading: (language: Language) => string;
  /**
   * The page, in the language it is shown in, with the status region's
   * announcer; called under the error boundary.
   */
  readonly page: (language: Language, announcer: Announcer) => ReactElement;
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

/** The page under its boundary: `page` is called while React draws it. */
function Page({
  parts,
  language,
  announcer,
}: {
  readonly parts: PageParts;
  readonly language: Language;
  readonly announcer: Announcer;
}): ReactElement {
  return parts.page(language, announcer);
}

/** Draws a page of the site into the `#errors` and `#root` elements of its HTML file. */
export function mountPage(parts: PageParts): void {
  // The listeners and the error bar first, so that an error of what
  // follows reaches the bar. What the bar needs comes before it and
  // reaches the console alone if it throws: the lookup of #errors, and
  // the choice of the language, which also sets the page's lang and title.
  const defects = createDefects();
  listenForDefects(defects, window);
  const errorsElement = pageElement("errors");
  // The status region of the shell, present and empty from the first moment.
  const announcer = createAnnouncer();
  const languages = createLanguageStore(pageLanguage(), parts.titles);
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
          <ErrorBoundary heading={parts.heading(language)}>
            <Page parts={parts} language={language} announcer={announcer} />
          </ErrorBoundary>
        )}
      </PageLanguage>
    </StrictMode>,
  );
}
