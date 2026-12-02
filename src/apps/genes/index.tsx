/** The entry of the index of the gene pages, genes/index.html. */
import "../../ui/tokens.css";
import "../../ui/base.css";
import genePages from "../../data/i18n/genePages.json";
import { GenesIndex } from "./GenesIndex.tsx";
import { mountPage } from "../../ui/shell/mountPage.tsx";

mountPage({
  titles: {
    es: genePages["genePages.index.title"].es,
    en: genePages["genePages.index.title"].en,
  },
  heading: (language) => genePages["genePages.index.heading"][language],
  page: (language, announcer) => (
    <GenesIndex language={language} announcer={announcer} />
  ),
});
