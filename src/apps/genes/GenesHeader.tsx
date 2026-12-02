/**
 * The header of the gene pages and of their index: a navigation named
 * "Site navigation", with the links to the home page, to the index, left
 * out on the index itself, and to the builder, each in the page's
 * language (`docs/specs/apps/genes/page.md`, sections 2 and 3). The links
 * are made from the site's base and open in the same tab.
 */
import type { ReactElement } from "react";
import genePages from "../../data/i18n/genePages.json";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { genesIndexHref } from "../../ui/siteLinks.ts";
import styles from "./GenesPage.module.css";

/** What the header is drawn with. */
export interface GenesHeaderProps {
  readonly language: Language;
  /** Whether the page is the index, which leaves out its own link. */
  readonly onIndex: boolean;
}

/** The header of a gene page. */
export function GenesHeader({
  language,
  onIndex,
}: GenesHeaderProps): ReactElement {
  const base = import.meta.env.BASE_URL;
  return (
    <header className={classOf(styles, "header")}>
      <nav
        aria-label={genePages["genePages.nav.label"][language]}
        className={classOf(styles, "nav")}
      >
        <ul className={classOf(styles, "navList")}>
          <li>
            <a href={`${base}?lang=${language}`}>
              {genePages["genePages.nav.home"][language]}
            </a>
          </li>
          {!onIndex && (
            <li>
              <a href={genesIndexHref(language)}>
                {genePages["genePages.nav.index"][language]}
              </a>
            </li>
          )}
          <li>
            <a href={`${base}builder/?lang=${language}`}>
              {genePages["genePages.nav.builder"][language]}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
