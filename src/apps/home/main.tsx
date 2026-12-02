/**
 * The entry of the home page, index.html: the site's start-up
 * (`mountPage`), with the page's title and its screen.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import shell from "../../data/i18n/shell.json";
import { mountPage } from "../../ui/shell/mountPage.tsx";
import { HomeApp } from "./HomeApp.tsx";

mountPage({
  titles: shell["site.name"],
  heading: (language) => shell["site.name"][language],
  page: (language) => <HomeApp language={language} />,
});
