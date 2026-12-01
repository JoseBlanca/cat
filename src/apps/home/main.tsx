/**
 * The entry of the home page, index.html: listens for the errors nothing
 * else shows, chooses the page's language, and draws the error bar and
 * the page, each in a root of React that reads the language from one
 * store, so that both follow a change of it.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import shell from "../../data/i18n/shell.json";
import { pageLanguage } from "../../ui/language.ts";
import { createLanguageStore } from "../../ui/languageStore.ts";
import {
  createDefects,
  defectsRootOptions,
  listenForDefects,
} from "../../ui/shell/defects.ts";
import { ErrorBar } from "../../ui/shell/ErrorBar.tsx";
import { ErrorBoundary } from "../../ui/shell/ErrorBoundary.tsx";
import { PageLanguage } from "../../ui/shell/PageLanguage.tsx";
import { HomeApp } from "./HomeApp.tsx";

// First, so that an error of what follows reaches the bar
// (react.md, "Errors").
const defects = createDefects();
listenForDefects(defects, window);

// The store also sets the page's lang and title: the static ones of
// index.html are English, for the preview of a pasted link
// (docs/architecture.md, section 8, and i18n.md, "The language of the
// page").
const languages = createLanguageStore(pageLanguage(), shell["site.name"]);

/** The element of index.html with the id `id`; a defect when it lacks it. */
function pageElement(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error(`cat_coat defect: index.html has no element #${id}.`);
  }
  return found;
}

createRoot(pageElement("errors")).render(
  <StrictMode>
    <PageLanguage store={languages}>
      {(language) => <ErrorBar defects={defects} language={language} />}
    </PageLanguage>
  </StrictMode>,
);
createRoot(pageElement("root"), defectsRootOptions(defects)).render(
  <StrictMode>
    <PageLanguage store={languages}>
      {(language) => (
        <ErrorBoundary heading={shell["site.name"][language]}>
          <HomeApp language={language} />
        </ErrorBoundary>
      )}
    </PageLanguage>
  </StrictMode>,
);
