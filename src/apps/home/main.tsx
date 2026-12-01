/**
 * The entry of the home page, index.html: listens for the errors nothing
 * else shows, chooses the page's language, sets the page's `lang` and
 * title to it, and draws the error bar and the page.
 */
import { StrictMode } from "react";
import { I18nProvider } from "react-aria-components";
import { createRoot } from "react-dom/client";
import shell from "../../data/i18n/shell.json";
import { LOCALES, pageLanguage } from "../../ui/language.ts";
import {
  createDefects,
  defectsRootOptions,
  listenForDefects,
} from "../../ui/shell/defects.ts";
import { ErrorBar } from "../../ui/shell/ErrorBar.tsx";
import { ErrorBoundary } from "../../ui/shell/ErrorBoundary.tsx";
import { HomeApp } from "./HomeApp.tsx";

// First, so that an error of what follows reaches the bar
// (react.md, "Errors").
const defects = createDefects();
listenForDefects(defects, window);

const language = pageLanguage();
// The static lang and title of index.html are English, for the preview of
// a pasted link; the page takes its own language here (docs/architecture.md,
// section 8, and i18n.md, "The language of the page").
document.documentElement.lang = language;
document.title = shell["site.name"][language];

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
    <I18nProvider locale={LOCALES[language]}>
      <ErrorBar defects={defects} language={language} />
    </I18nProvider>
  </StrictMode>,
);
createRoot(pageElement("root"), defectsRootOptions(defects)).render(
  <StrictMode>
    <I18nProvider locale={LOCALES[language]}>
      <ErrorBoundary heading={shell["site.name"][language]}>
        <HomeApp language={language} />
      </ErrorBoundary>
    </I18nProvider>
  </StrictMode>,
);
