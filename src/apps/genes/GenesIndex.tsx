/**
 * The index of the gene pages, at /cat_coat/genes/
 * (`docs/specs/apps/genes/page.md`, sections 3 and 12): the header, the
 * heading, the link to the page of explanations and what a page holds;
 * then the loci in the blocks of the builder's editor, each a link named
 * by the locus, with its gene and chromosome. No cat.
 */
import type { ReactElement } from "react";
import genePages from "../../data/i18n/genePages.json";
import ui from "../../data/i18n/ui.json";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import { LOCUS_BLOCKS } from "../../ui/genotype/blocks.ts";
import type { Language } from "../../ui/language.ts";
import { lociData } from "../../ui/lociData.ts";
import { genePageHref, guideHref } from "../../ui/siteLinks.ts";
import {
  formatMessage,
  type Message,
  type MessageValues,
} from "../../ui/text/formatMessage.tsx";
import { locusHeading } from "./locusHeading.ts";
import { GenesHeader } from "./GenesHeader.tsx";
import styles from "./GenesPage.module.css";

/** What the index is drawn with. */
export interface GenesIndexProps {
  readonly language: Language;
}

/** A gene's symbol, which the `<gene>` of the line draws in italics. */
function geneName(symbol: string): Message {
  return { node: symbol, text: symbol };
}

/**
 * The line of a locus: its gene and chromosome, "Gene TYR, chromosome
 * D1.", or, for a locus whose gene is not known, where it is, "Gene
 * unknown; mapped to chromosome D2."; what is known of it is not on the
 * index (the owner, 2 December 2026).
 */
function locusLine(locus: LocusId, language: Language): Message {
  const { gene, chromosome } = lociData()[locus];
  const say = (
    entry: { es: string; en: string },
    values: MessageValues = {},
  ): Message => formatMessage(entry, language, values);
  return say(genePages["genePages.index.item"], {
    gene:
      gene !== null
        ? say(genePages["genes.line.known"], {
            gene: geneName(gene),
            chromosome: chromosome ?? "",
          })
        : chromosome !== null
          ? say(genePages["genes.line.mappedOnly"], { chromosome })
          : say(genePages["genes.line.unknown"]),
  });
}

/** The index of the gene pages. */
export function GenesIndex({ language }: GenesIndexProps): ReactElement {
  return (
    <>
      <GenesHeader language={language} onIndex />
      <main className={classOf(styles, "main")}>
        <div className={classOf(styles, "intro")}>
          {/* Focusable, so that Close of the error bar can give it the focus. */}
          <h1 tabIndex={-1}>
            {genePages["genePages.index.heading"][language]}
          </h1>
          <p className={classOf(styles, "text")}>
            <a href={guideHref(language)}>
              {genePages["genePages.guide.link"][language]}
            </a>
          </p>
          <p className={classOf(styles, "text")}>
            {genePages["genePages.index.intro"][language]}
          </p>
        </div>
        {LOCUS_BLOCKS.map(({ block, loci }) => (
          <section key={block} className={classOf(styles, "section")}>
            <h2>{ui[`genotypeEditor.block.${block}`][language]}</h2>
            <ul className={classOf(styles, "loci")}>
              {loci.map((locus) => (
                <li key={locus} className={classOf(styles, "locusItem")}>
                  <a href={genePageHref(locus, language)}>
                    {locusHeading(locus, language).node}
                  </a>
                  <span>{locusLine(locus, language).node}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
