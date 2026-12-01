/**
 * The entry of the builder's page, builder/index.html: listens for the
 * errors nothing else shows, chooses the page's language, and draws the
 * shell, the error bar and the status region, and the screen, each in a
 * root of React that reads the language from one store, as the home
 * page's entry does.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import builder from "../../data/i18n/builder.json";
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
import { BuilderApp } from "./BuilderApp.tsx";

/** The element of builder/index.html with the id `id`; a defect when it lacks it. */
function pageElement(id: string): HTMLElement {
  const found = document.getElementById(id);
  if (found === null) {
    throw new Error(
      `cat_coat defect: builder/index.html has no element #${id}.`,
    );
  }
  return found;
}

// The listeners and the error bar first, so that an error of what follows
// reaches the bar (react.md, "Errors"); the status region with them, in
// the shell's root, present and empty from the first moment.
const defects = createDefects();
listenForDefects(defects, window);
const announcer = createAnnouncer();
const shellElement = pageElement("errors");
const languages = createLanguageStore(pageLanguage(), builder["builder.title"]);
createRoot(shellElement).render(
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
        <ErrorBoundary heading={builder["builder.heading"][language]}>
          <BuilderApp language={language} announcer={announcer} />
        </ErrorBoundary>
      )}
    </PageLanguage>
  </StrictMode>,
);
