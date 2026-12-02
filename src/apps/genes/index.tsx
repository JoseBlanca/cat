/** The entry of the index of the gene pages, genes/index.html. */
import genePages from "../../data/i18n/genePages.json";
import { GenesIndex } from "./GenesIndex.tsx";
import { mountGenesPage } from "./mountGenesPage.tsx";

mountGenesPage({
  titles: {
    es: genePages["genePages.index.title"].es,
    en: genePages["genePages.index.title"].en,
  },
  heading: (language) => genePages["genePages.index.heading"][language],
  page: (language) => <GenesIndex language={language} />,
});
