/**
 * The page of one locus (`docs/specs/apps/genes/page.md`, section 2): the
 * header, the name, and the sections in the owner's order, where it is,
 * the molecular gene, the Mendelian gene with its allele table, the cat
 * of each genotype, why one allele is dominant over another, how it works
 * with other loci, how sure each statement is, and the sources; then the
 * way back to the builder. What it shows is fixed by its locus and its
 * language (`docs/architecture.md`, invariant 3).
 */
import type { ReactElement, ReactNode } from "react";
import genes from "../../data/i18n/genes.json";
import ui from "../../data/i18n/ui.json";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { LOCI_DATA } from "../../ui/lociData.ts";
import { alleleMessage, genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";
import { genePageHref } from "../../ui/siteLinks.ts";
import { ExternalLink } from "../../ui/widgets/ExternalLink.tsx";
import { AlleleTable, isExtraRow } from "./AlleleTable.tsx";
import { CatFigure } from "./CatFigure.tsx";
import { COMMON, INTERACTIONS } from "./content.ts";
import type { LocusPage, MolecularGene } from "./data.ts";
import { GenesHeader } from "./GenesHeader.tsx";
import styles from "./GenesPage.module.css";
import { InteractionBlock } from "./InteractionBlock.tsx";
import { CertaintyLegend, Sources } from "./PageEnd.tsx";
import {
  marksOnPage,
  type PageContent,
  referencesOnPage,
} from "./pageFacts.ts";
import { type PageTexts, pageTexts, type Texts } from "./pageTexts.tsx";
import { StatementText } from "./StatementText.tsx";

/** What the page of a locus is drawn with. */
export interface GenePageProps<L extends LocusId = LocusId> {
  readonly locus: L;
  /** Its content, `src/data/genePages/<LOCUS>.json`, read. */
  readonly page: LocusPage<L>;
  /** Its texts, `src/data/i18n/genePages/<LOCUS>.json`. */
  readonly texts: Texts;
  readonly language: Language;
}

/** The heading of a locus's page, "Locus C (colour)", as the builder's summary writes it. */
export function locusHeading(locus: LocusId, language: Language): Message {
  return formatMessage(genes["genes.panel.locus"], language, {
    locus: formatMessage(locusLabelEntry(locus), language),
  });
}

/** The ids of the sections, for a link to one. */
const SECTION_IDS = {
  location: "location",
  molecular: "molecular",
  mendelian: "alleles",
  drawings: "cats",
  dominance: "dominance",
  interactions: "interactions",
  certainty: "certainty",
  sources: "sources",
} as const;

/** A section of the page: its heading of level 2 and what it holds. */
function Section({
  name,
  texts,
  children,
}: {
  readonly name: keyof typeof SECTION_IDS;
  readonly texts: PageTexts;
  readonly children: ReactNode;
}): ReactElement {
  return (
    <section className={classOf(styles, "section")}>
      <h2 id={SECTION_IDS[name]}>
        {texts.say(`genePages.${name}.heading`).node}
      </h2>
      {children}
    </section>
  );
}

/** The addresses of the databases, by the patterns of research 10.13. */
const NCBI = "https://www.ncbi.nlm.nih.gov";

/** The address of an OMIA phene page, `000202-9685`: its number without the species. */
function omiaUrl(phene: string): string {
  return `https://omia.org/OMIA${phene.replace(/-9685$/, "")}/9685/`;
}

/** The page of a locus. */
export function GenePage<L extends LocusId>({
  locus,
  page,
  texts: locusTexts,
  language,
}: GenePageProps<L>): ReactElement {
  const extras = page.alleles.filter(isExtraRow);
  const texts = pageTexts(language, locusTexts, extras);
  const { say } = texts;
  const interactions = INTERACTIONS.filter((interaction) =>
    interaction.loci.includes(locus),
  );
  const content: PageContent<L> = {
    locus,
    page,
    texts: locusTexts,
    interactions,
    common: COMMON,
  };
  const { marks, abstractOnly } = marksOnPage(content);
  const newTab = formatMessage(ui["glossary.newTab"], language);
  const link = (href: string, label: Message): ReactElement => (
    <ExternalLink href={href} label={label} name={label} newTab={newTab} />
  );
  const status = LOCI_DATA[locus].status;

  return (
    <>
      <GenesHeader language={language} onIndex={false} />
      <main className={classOf(styles, "main")}>
        <div className={classOf(styles, "intro")}>
          {/* Focusable, so that Close of the error bar can give it the focus. */}
          <h1 tabIndex={-1}>{locusHeading(locus, language).node}</h1>
          <p className={classOf(styles, "text")}>
            {
              say("genePages.status", {
                status: say(`genes.status.${status}`),
              }).node
            }
          </p>
          <p className={classOf(styles, "text")}>
            {say("genes.panel.intro").node}
          </p>
        </div>

        <Section name="location" texts={texts}>
          {page.location.kind === "known" ? (
            <>
              <p className={classOf(styles, "text")}>
                {
                  say("genePages.location.known", {
                    chromosome: page.location.chromosome,
                    start: texts.number(page.location.start),
                    end: texts.number(page.location.end),
                    strand: page.location.strand,
                  }).node
                }
              </p>
              <p>
                {link(
                  `${NCBI}/nuccore/${page.location.refseq}`,
                  say("genePages.links.chromosome", {
                    chromosome: page.location.chromosome,
                    accession: page.location.refseq,
                  }),
                )}
              </p>
            </>
          ) : (
            <p className={classOf(styles, "text")}>
              {say(`genePages.${locus}.location`).node}
            </p>
          )}
        </Section>

        <Section name="molecular" texts={texts}>
          {page.gene === null ? (
            <p className={classOf(styles, "text")}>
              {say("genePages.molecular.none").node}
            </p>
          ) : (
            <GeneName locus={locus} gene={page.gene} texts={texts} />
          )}
          {page.about.map((statement) => (
            <StatementText
              key={statement.text}
              statement={statement}
              texts={texts}
            />
          ))}
          {page.gene !== null && (
            <p className={classOf(styles, "text")}>
              {
                say("genePages.molecular.length", {
                  length: texts.number(page.gene.length),
                }).node
              }
            </p>
          )}
          {(page.gene !== null || page.omia.length > 0) && (
            <>
              <h3>{say("genePages.links.heading").node}</h3>
              <ul className={classOf(styles, "links")}>
                {page.gene !== null && (
                  <>
                    <li>
                      {link(
                        `${NCBI}/gene/${String(page.gene.ncbiGeneId)}`,
                        say("genePages.links.gene", {
                          gene: geneSymbol(page.gene.symbol),
                        }),
                      )}
                    </li>
                    <li>
                      {link(
                        `${NCBI}/nuccore/${page.gene.mrna}`,
                        say("genePages.links.mrna", {
                          accession: page.gene.mrna,
                        }),
                      )}
                    </li>
                    <li>
                      {link(
                        `${NCBI}/protein/${page.gene.protein}`,
                        say("genePages.links.protein", {
                          accession: page.gene.protein,
                        }),
                      )}
                    </li>
                  </>
                )}
                {page.omia.map((phene) => (
                  <li key={phene}>
                    {link(
                      omiaUrl(phene),
                      say("genePages.links.omia", { phene }),
                    )}
                  </li>
                ))}
              </ul>
              {page.gene !== null && (
                <p className={classOf(styles, "text")}>
                  {say(`genePages.refseq.${page.gene.record}`).node}
                </p>
              )}
            </>
          )}
        </Section>

        <Section name="mendelian" texts={texts}>
          <p className={classOf(styles, "text")}>
            {say("genePages.mendelian.intro").node}
          </p>
          <AlleleTable locus={locus} rows={page.alleles} texts={texts} />
          <p className={classOf(styles, "text")}>
            {say("genePages.alleles.notation").node}
          </p>
          {page.notes.map((statement) => (
            <StatementText
              key={statement.text}
              statement={statement}
              texts={texts}
            />
          ))}
        </Section>

        <Section name="drawings" texts={texts}>
          <p className={classOf(styles, "text")}>
            {
              say(
                locus === "O"
                  ? "genePages.drawings.backgroundO"
                  : "genePages.drawings.background",
              ).node
            }
          </p>
          {page.variation.some((cat) => (cat.also ?? []).length > 0) && (
            <p className={classOf(styles, "text")}>
              {say("genePages.drawings.one").node}
            </p>
          )}
          <ul className={classOf(styles, "cats")}>
            {page.variation.map((cat, index) => (
              <li key={index} className={classOf(styles, "catItem")}>
                <CatFigure
                  cat={cat}
                  loci={[locus]}
                  position={index + 1}
                  total={page.variation.length}
                  texts={texts}
                />
              </li>
            ))}
          </ul>
        </Section>

        <Section name="dominance" texts={texts}>
          <StatementText statement={COMMON.dominanceIntro} texts={texts} />
          {page.dominance.map((statement) => (
            <StatementText
              key={statement.text}
              statement={statement}
              texts={texts}
            />
          ))}
        </Section>

        <Section name="interactions" texts={texts}>
          <StatementText statement={COMMON.interactionsIntro} texts={texts} />
          {interactions.some((interaction) => interaction.rows.length > 0) && (
            <p className={classOf(styles, "text")}>
              {say("genePages.interactions.pair").node}
            </p>
          )}
          {interactions.map((interaction) => (
            <InteractionBlock
              key={interaction.id}
              interaction={interaction}
              texts={texts}
            />
          ))}
          {page.hiddenByWhite && (
            <p className={classOf(styles, "text")}>
              {
                say("genePages.interactions.hiddenBy", {
                  W: alleleMessage("KIT", "W"),
                  cc: genotypeMessage("C", ["c", "c"]),
                  kitPage: pageLink("KIT", language),
                  cPage: pageLink("C", language),
                }).node
              }
            </p>
          )}
        </Section>

        <Section name="certainty" texts={texts}>
          <CertaintyLegend
            marks={marks}
            abstractOnly={abstractOnly}
            texts={texts}
          />
        </Section>

        <Section name="sources" texts={texts}>
          <Sources references={referencesOnPage(content)} texts={texts} />
        </Section>

        <p>
          <a href={`${import.meta.env.BASE_URL}builder/?lang=${language}`}>
            {say("genePages.builderLink").node}
          </a>
        </p>
      </main>
    </>
  );
}

/** A gene's symbol, in italics. */
function geneSymbol(symbol: string): Message {
  return { node: <i>{symbol}</i>, text: symbol };
}

/** A link to the page of another locus, named by its label, in the same tab. */
function pageLink(locus: LocusId, language: Language): Message {
  const label = formatMessage(locusLabelEntry(locus), language);
  return {
    node: <a href={genePageHref(locus, language)}>{label.node}</a>,
    text: label.text,
  };
}

/** The gene's symbol and its name: NCBI's, in English; on the Spanish page its Spanish name first, the official one in brackets. */
function GeneName({
  locus,
  gene,
  texts,
}: {
  readonly locus: LocusId;
  readonly gene: MolecularGene;
  readonly texts: PageTexts;
}): ReactElement {
  return (
    <p className={classOf(styles, "geneName")}>
      <i>{gene.symbol}</i>
      {", "}
      {texts.language === "en" ? (
        gene.officialName
      ) : (
        <>
          {texts.say(`genePages.${locus}.geneName`).node} (
          <span lang="en">{gene.officialName}</span>)
        </>
      )}
    </p>
  );
}
