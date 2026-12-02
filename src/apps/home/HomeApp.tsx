import type { ReactElement } from "react";
import home from "../../data/i18n/home.json";
import shell from "../../data/i18n/shell.json";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { builderHref, crossHref, genesIndexHref } from "../../ui/siteLinks.ts";
import styles from "./HomeApp.module.css";

/** The props of the home page. */
interface HomeAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
}

/**
 * The home page of the site, at /cat_coat/: the site's name in the page's
 * language, and a link to each application, and to the gene pages, with
 * what each does.
 */
export function HomeApp({ language }: HomeAppProps): ReactElement {
  return (
    <main className={classOf(styles, "main")}>
      {/* Focusable, so that Close of the error bar can give it the focus. */}
      <h1 tabIndex={-1}>{shell["site.name"][language]}</h1>
      <ul className={classOf(styles, "apps")}>
        <li>
          <a href={builderHref(language)}>
            {home["home.builder.link"][language]}
          </a>
          <p>{home["home.builder.about"][language]}</p>
        </li>
        <li>
          <a href={crossHref(language)}>{home["home.cross.link"][language]}</a>
          <p>{home["home.cross.about"][language]}</p>
        </li>
        <li>
          <a href={genesIndexHref(language)}>
            {home["home.genes.link"][language]}
          </a>
          <p>{home["home.genes.about"][language]}</p>
        </li>
      </ul>
    </main>
  );
}
