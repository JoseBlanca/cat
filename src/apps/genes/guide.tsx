/** The entry of the page of explanations of the gene pages, guide/index.html. */
import "../../ui/tokens.css";
import "../../ui/base.css";
import genePages from "../../data/i18n/genePages.json";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import { GuidePage } from "./GuidePage.tsx";

mountPage({
  titles: {
    es: genePages["genePages.guide.title"].es,
    en: genePages["genePages.guide.title"].en,
  },
  heading: (language) => genePages["genePages.guide.heading"][language],
  page: (language) => <GuidePage language={language} />,
});
