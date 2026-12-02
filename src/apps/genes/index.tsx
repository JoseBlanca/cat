/**
 * The entry of the index of the gene pages, genes/index.html. Its title
 * stays the English one of the HTML file in both languages until the
 * pages' own texts give the Spanish one.
 */
import home from "../../data/i18n/home.json";
import { GenesIndex } from "./GenesIndex.tsx";
import { mountGenesPage } from "./mountGenesPage.tsx";

mountGenesPage({
  titles: { es: document.title, en: document.title },
  heading: (language) => home["home.genes.link"][language],
  page: (language) => <GenesIndex language={language} />,
});
