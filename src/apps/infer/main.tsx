/** The entry of the genotype finder's page, infer/index.html. */
import "../../ui/tokens.css";
import "../../ui/base.css";
import infer from "../../data/i18n/infer.json";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import { InferApp } from "./InferApp.tsx";

mountPage({
  titles: { es: infer["infer.pageTitle"].es, en: infer["infer.pageTitle"].en },
  heading: (language) => infer["infer.title"][language],
  page: (language, announcer) => (
    <InferApp language={language} announcer={announcer} />
  ),
});
