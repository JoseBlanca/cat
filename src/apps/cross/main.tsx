/** The entry of the cross simulator's page, cross/index.html. */
import "../../ui/tokens.css";
import "../../ui/base.css";
import cross from "../../data/i18n/cross.json";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import { CrossApp } from "./CrossApp.tsx";

mountPage({
  titles: { es: cross["cross.title"].es, en: cross["cross.title"].en },
  heading: (language) => cross["cross.heading"][language],
  page: (language, announcer) => (
    <CrossApp language={language} announcer={announcer} />
  ),
});
