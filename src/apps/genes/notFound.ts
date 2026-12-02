/**
 * The script of the site's 404, 404.html, which GitHub Pages sends for
 * any missing address under /cat_coat/ (`docs/specs/apps/genes/page.md`,
 * the design). An address that names a gene page with the wrong case, or
 * under the index's address, is replaced by the locus's page, its query
 * and its fragment kept; any other gets a short page, in the site's
 * language, that says the page does not exist and links to the home page,
 * to the index and to the builder. It draws with the DOM alone, without React, so that
 * the page stays a few kilobytes.
 */
import "../../ui/tokens.css";
import "../../ui/base.css";
import notFound from "../../data/i18n/notFound.json";
import { classOf } from "../../ui/classOf.ts";
import { type Language, pageLanguage } from "../../ui/language.ts";
import { builderHref, genesIndexHref, homeHref } from "../../ui/siteLinks.ts";
import styles from "./notFound.module.css";
import { redirectFor } from "./redirect.ts";

/** A list item holding a link to `href` named `words`. */
function linkItem(href: string, words: string): HTMLLIElement {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = href;
  link.textContent = words;
  item.append(link);
  return item;
}

/** Draws the page that says the address does not exist, in `language`. */
function showNotFound(language: Language): void {
  document.documentElement.lang = language;
  document.title = notFound["notFound.title"][language];
  const main = document.createElement("main");
  main.className = classOf(styles, "main");
  const heading = document.createElement("h1");
  heading.textContent = notFound["notFound.heading"][language];
  const text = document.createElement("p");
  text.textContent = notFound["notFound.text"][language];
  const links = document.createElement("ul");
  links.className = classOf(styles, "links");
  links.append(
    linkItem(homeHref(language), notFound["notFound.home"][language]),
    linkItem(genesIndexHref(language), notFound["notFound.index"][language]),
    linkItem(builderHref(language), notFound["notFound.builder"][language]),
  );
  main.append(heading, text, links);
  const root = document.getElementById("root");
  if (root === null) {
    throw new Error("cat_coat defect: 404.html has no element #root.");
  }
  root.replaceChildren(main);
}

const target = redirectFor(window.location.pathname, window.location.search);
if (target === null) {
  showNotFound(pageLanguage());
} else {
  window.location.replace(`${target}${window.location.hash}`);
}
