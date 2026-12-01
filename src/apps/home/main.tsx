/**
 * The entry of the home page, index.html: chooses the page's language,
 * sets the page's `lang` and title to it, and draws the page.
 */
import { StrictMode } from "react";
import { I18nProvider } from "react-aria-components";
import { createRoot } from "react-dom/client";
import shell from "../../data/i18n/shell.json";
import { LOCALES, pageLanguage } from "../../ui/language.ts";
import { HomeApp } from "./HomeApp.tsx";

const language = pageLanguage();
// The static lang and title of index.html are English, for the preview of
// a pasted link; the page takes its own language here (docs/architecture.md,
// section 8, and i18n.md, "The language of the page").
document.documentElement.lang = language;
document.title = shell["site.name"][language];

const container = document.getElementById("root");
if (container === null) {
  throw new Error("cat_coat defect: index.html has no element #root.");
}
createRoot(container).render(
  <StrictMode>
    <I18nProvider locale={LOCALES[language]}>
      <HomeApp language={language} />
    </I18nProvider>
  </StrictMode>,
);
