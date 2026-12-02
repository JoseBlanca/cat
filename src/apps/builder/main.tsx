/**
 * The entry of the builder's page, builder/index.html: the site's
 * start-up (`mountPage`), with the page's title and its screen, which
 * announces through the status region.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import builder from "../../data/i18n/builder.json";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import { BuilderApp } from "./BuilderApp.tsx";

mountPage({
  titles: builder["builder.title"],
  heading: (language) => builder["builder.heading"][language],
  page: (language, announcer) => (
    <BuilderApp language={language} announcer={announcer} />
  ),
});
