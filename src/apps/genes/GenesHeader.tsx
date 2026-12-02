/**
 * The header of the gene pages and of their index: the links to the home
 * page, to the index, left out on the index itself, and to the builder,
 * each in the page's language (`docs/specs/apps/genes/page.md`, sections
 * 2 and 3). The links are made from the site's base and open in the same
 * tab. For now they are named by the texts of the home page; the gene
 * pages' own words for them come with the pages' content.
 */
import type { ReactElement } from "react";
import home from "../../data/i18n/home.json";
import shell from "../../data/i18n/shell.json";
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
      <nav className={classOf(styles, "nav")}>
        <ul className={classOf(styles, "navList")}>
          <li>
            <a href={`${base}?lang=${language}`}>
              {shell["site.name"][language]}
            </a>
          </li>
          {!onIndex && (
            <li>
              <a href={genesIndexHref(language)}>
                {home["home.genes.link"][language]}
              </a>
            </li>
          )}
          <li>
            <a href={`${base}builder/?lang=${language}`}>
              {home["home.builder.link"][language]}
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
