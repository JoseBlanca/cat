/**
 * The index of the gene pages, at /cat_coat/genes/
 * (`docs/specs/apps/genes/page.md`, section 3). For now its header, its
 * heading and a list of the eleven loci, each a link to its page named
 * by the locus's label; the blocks, the gene lines and what is known of
 * each locus come with the pages' content.
 */
import type { ReactElement } from "react";
import home from "../../data/i18n/home.json";
import { LOCI } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { genePageHref } from "../../ui/siteLinks.ts";
import { locusHeading } from "./GenePage.tsx";
import { GenesHeader } from "./GenesHeader.tsx";
import styles from "./GenesPage.module.css";

/** What the index is drawn with. */
export interface GenesIndexProps {
  readonly language: Language;
}

/** The index of the gene pages. */
export function GenesIndex({ language }: GenesIndexProps): ReactElement {
  return (
    <>
      <GenesHeader language={language} onIndex />
      <main className={classOf(styles, "main")}>
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1}>{home["home.genes.link"][language]}</h1>
        <ul className={classOf(styles, "loci")}>
          {LOCI.map((locus) => (
            <li key={locus}>
              <a href={genePageHref(locus, language)}>
                {locusHeading(locus, language).node}
              </a>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
