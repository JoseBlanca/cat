/**
 * The page of explanations of the gene pages, at /cat_coat/guide/
 * (`docs/specs/apps/genes/page.md`, section 12): what every locus page
 * would otherwise repeat, in five sections, each a heading of level 2 with
 * an `id` a link reaches: the two meanings of "gene", how the changes in
 * the DNA are named, how sure each statement is, why one allele is
 * dominant over another, and how the loci work together. Then the sources
 * its texts cite, and the links to the index and to the builder. It draws
 * no cat and reads no locus's data.
 */
import { type ReactElement, type ReactNode, useEffect } from "react";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { MARKS } from "./data.ts";
import {
  builderHref,
  genesIndexHref,
  type GuideSection,
} from "../../ui/siteLinks.ts";
import { genePagesCommon } from "./content.ts";
import { GenesHeader } from "./GenesHeader.tsx";
import styles from "./GenesPage.module.css";
import { landOnAnchor } from "./landOnAnchor.ts";
import { CertaintyLegend, Sources } from "./PageEnd.tsx";
import { referencesOf } from "./pageFacts.ts";
import { type PageTexts, pageTexts } from "./pageTexts.tsx";
import { StatementText } from "./StatementText.tsx";

/** What the page is drawn with. */
export interface GuidePageProps {
  readonly language: Language;
}

/** A section of the page, its heading reached by its `id`. */
function Section({
  id,
  texts,
  children,
}: {
  readonly id: GuideSection;
  readonly texts: PageTexts;
  readonly children: ReactNode;
}): ReactElement {
  return (
    <section className={classOf(styles, "section")}>
      <h2 id={id}>{texts.say(`genePages.guide.${id}`).node}</h2>
      {children}
    </section>
  );
}

/** The page of explanations. */
export function GuidePage({ language }: GuidePageProps): ReactElement {
  const texts = pageTexts(language, {}, []);
  const { say } = texts;
  const common = genePagesCommon();
  const markKeys = [
    ...MARKS.flatMap((mark) => [
      `genePages.mark.${mark}`,
      `genePages.mark.${mark}.about`,
    ]),
  ];
  const references = referencesOf({}, [
    "genes.panel.intro",
    "genePages.alleles.notation",
    "genePages.certainty.intro",
    ...markKeys,
    common.dominanceIntro.text,
    common.interactionsIntro.text,
  ]);

  // The browser looked for the anchor, `#notation`, before the page was
  // drawn; once it is, the page goes there (page.md, section 12).
  useEffect(landOnAnchor, []);

  return (
    <>
      <GenesHeader language={language} onIndex={false} />
      <main className={classOf(styles, "main")}>
        <div className={classOf(styles, "intro")}>
          {/* Focusable, so that Close of the error bar can give it the focus. */}
          <h1 tabIndex={-1}>{say("genePages.guide.heading").node}</h1>
        </div>
        <Section id="gene" texts={texts}>
          <p className={classOf(styles, "text")}>
            {say("genes.panel.intro").node}
          </p>
        </Section>
        <Section id="notation" texts={texts}>
          <p className={classOf(styles, "text")}>
            {say("genePages.alleles.notation").node}
          </p>
        </Section>
        <Section id="certainty" texts={texts}>
          <CertaintyLegend marks={MARKS} abstractOnly texts={texts} />
        </Section>
        <Section id="dominance" texts={texts}>
          <StatementText statement={common.dominanceIntro} texts={texts} />
        </Section>
        <Section id="epistasis" texts={texts}>
          <StatementText statement={common.interactionsIntro} texts={texts} />
        </Section>
        <section className={classOf(styles, "section")}>
          <h2 id="sources">{say("genePages.sources.heading").node}</h2>
          <Sources references={references} texts={texts} />
        </section>
        <ul className={classOf(styles, "links")}>
          <li>
            <a href={genesIndexHref(language)}>
              {say("genePages.nav.index").node}
            </a>
          </li>
          <li>
            <a href={builderHref(language)}>
              {say("genePages.builderLink").node}
            </a>
          </li>
        </ul>
      </main>
    </>
  );
}
