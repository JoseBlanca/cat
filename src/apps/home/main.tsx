/**
 * The entry of the home page, index.html: listens for the errors nothing
 * else shows, chooses the page's language, and draws the error bar and
 * the page, each in a root of React that reads the language from one
 * store, so that both follow a change of it.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import shell from "../../data/i18n/shell.json";
import { pageLanguage } from "../../ui/language.ts";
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
import { HomeApp } from "./HomeApp.tsx";

/** The element of index.html with the id `id`; a defect when it lacks it. */
function pageElement(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error(`cat_coat defect: index.html has no element #${id}.`);
  }
  return found;
}

// The listeners first, and then the error bar, drawn before anything else
// that can throw, so that such an error reaches the bar (react.md,
// "Errors"). What the bar needs comes before it and reaches the console
// alone if it throws: the lookup of #errors, and the choice of the
// language, which also sets the page's lang and title (docs/architecture.md,
// section 8; i18n.md, "The language of the page"). Both run on every load,
// so every flow of e2e/ would fail on either.
const defects = createDefects();
listenForDefects(defects, window);
const errorsElement = pageElement("errors");
// The status region of the shell, empty: on the home page only the error
// bar announces, whether the details were copied.
const announcer = createAnnouncer();
const languages = createLanguageStore(pageLanguage(), shell["site.name"]);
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
        <ErrorBoundary heading={shell["site.name"][language]}>
          <HomeApp language={language} />
        </ErrorBoundary>
      )}
    </PageLanguage>
  </StrictMode>,
);
