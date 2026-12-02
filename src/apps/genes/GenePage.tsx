/**
 * The page of one locus (`docs/specs/apps/genes/page.md`, sections 2, 12
 * and 13): the header, the name with the link to the page of
 * explanations and the list of the sections, and the sections in the
 * owner's order, where it is, the molecular gene, the Mendelian gene with
 * its allele table, the cat of each genotype, why one allele is dominant
 * over another, how it works with other loci, and the sources; then the
 * way back to the builder. What it shows is fixed by its locus and its
 * language (`docs/architecture.md`, invariant 3).
 *
 * Each section is drawn under an error boundary of its own, and so is
 * each cat, so that a failure loses that section, its heading kept, or
 * that cat, and the rest of the page stays.
 */
import { type ReactElement, type ReactNode, useEffect } from "react";
import ui from "../../data/i18n/ui.json";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import type { Language } from "../../ui/language.ts";
import { ErrorBoundary } from "../../ui/shell/ErrorBoundary.tsx";
import { alleleMessage, genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { locusLabelEntry } from "../../ui/text/texts.ts";
import {
  builderHref,
  genePageHref,
  guideHref,
  type GuideSection,
} from "../../ui/siteLinks.ts";
import { ExternalLink } from "../../ui/widgets/ExternalLink.tsx";
import { AlleleTable, isExtraRow } from "./AlleleTable.tsx";
import { CatFigure } from "./CatFigure.tsx";
import { genePagesCommon, genePagesInteractions } from "./content.ts";
import type { LocusPage, MolecularGene, Statement } from "./data.ts";
import { DrawingFailure } from "./DrawingFailure.tsx";
import { GenesHeader } from "./GenesHeader.tsx";
import { landOnAnchor } from "./landOnAnchor.ts";
import { locusHeading } from "./locusHeading.ts";
import styles from "./GenesPage.module.css";
import { InteractionBlock } from "./InteractionBlock.tsx";
import { Sources } from "./PageEnd.tsx";
import {
  firstMarked,
  hiddenByLine,
  locationStatement,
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

/** The ids of the sections, for a link to one, in the order of the page. */
const SECTION_IDS = {
  location: "location",
  molecular: "molecular",
  mendelian: "alleles",
  drawings: "cats",
  dominance: "dominance",
  interactions: "interactions",
  sources: "sources",
} as const;

/** A section of the page. */
type SectionName = keyof typeof SECTION_IDS;

/** The sections, in the order of the page. */
const SECTIONS = Object.keys(SECTION_IDS) as readonly SectionName[];

/** What every part of the page reads. */
interface Parts<L extends LocusId = LocusId> {
  readonly content: PageContent<L>;
  readonly texts: PageTexts;
}

/**
 * A section of the page: its heading of level 2, then what it holds,
 * under a boundary of its own, so that a failure there loses that
 * section's content alone, its heading kept.
 */
function Section({
  name,
  texts,
  children,
}: {
  readonly name: SectionName;
  readonly texts: PageTexts;
  readonly children: ReactNode;
}): ReactElement {
  const heading = texts.say(`genePages.${name}.heading`);
  return (
    <section className={classOf(styles, "section")}>
      <h2 id={SECTION_IDS[name]}>{heading.node}</h2>
      <ErrorBoundary heading={heading.text} fallback={null}>
        {children}
      </ErrorBoundary>
    </section>
  );
}

/** The addresses of the databases, by the patterns of research 10.13. */
const NCBI = "https://www.ncbi.nlm.nih.gov";

/** The address of an OMIA phene page, `000202-9685`: its number without the species. */
function omiaUrl(phene: string): string {
  return `https://omia.org/OMIA${phene.replace(/-9685$/, "")}/9685/`;
}

/** A link to a section of the page of explanations, in the same tab. */
function GuideLink({
  section,
  textKey,
  texts,
}: {
  readonly section?: GuideSection;
  readonly textKey: string;
  readonly texts: PageTexts;
}): ReactElement {
  return (
    <p className={classOf(styles, "text")}>
      <a href={guideHref(texts.language, section)}>{texts.say(textKey).node}</a>
    </p>
  );
}

/** The page of a locus. */
export function GenePage<L extends LocusId>({
  locus,
  page,
  texts: locusTexts,
  language,
}: GenePageProps<L>): ReactElement {
  const interactions = genePagesInteractions().filter((interaction) =>
    interaction.loci.includes(locus),
  );
  const content: PageContent<L> = {
    locus,
    page,
    texts: locusTexts,
    interactions,
    common: genePagesCommon(),
  };
  const texts = pageTexts(
    language,
    locusTexts,
    page.alleles.filter(isExtraRow),
    firstMarked(content),
  );
  const { say } = texts;
  const parts: Parts<L> = { content, texts };

  // The browser looked for the address's anchor, `#cats`, before the page
  // was drawn; once it is, the page goes there (page.md, section 13).
  useEffect(landOnAnchor, []);

  return (
    <>
      <GenesHeader language={language} onIndex={false} />
      <main className={classOf(styles, "main")}>
        <div className={classOf(styles, "intro")}>
          {/* Focusable, so that Close of the error bar can give it the focus. */}
          <h1 tabIndex={-1}>{locusHeading(locus, language).node}</h1>
          <GuideLink textKey="genePages.guide.link" texts={texts} />
          <DrawingFailure texts={texts} />
          <nav
            aria-label={say("genePages.sections.label").text}
            className={classOf(styles, "sectionList")}
          >
            <ul>
              {SECTIONS.map((name) => (
                <li key={name}>
                  <a href={`#${SECTION_IDS[name]}`}>
                    {say(`genePages.${name}.heading`).node}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <Section name="location" texts={texts}>
          <Location {...parts} />
        </Section>
        <Section name="molecular" texts={texts}>
          <Molecular {...parts} />
        </Section>
        <Section name="mendelian" texts={texts}>
          <Mendelian {...parts} />
        </Section>
        <Section name="drawings" texts={texts}>
          <Drawings {...parts} />
        </Section>
        <Section name="dominance" texts={texts}>
          <GuideLink
            section="dominance"
            textKey="genePages.guide.toDominance"
            texts={texts}
          />
          <Statements statements={page.dominance} texts={texts} />
        </Section>
        <Section name="interactions" texts={texts}>
          <Interactions {...parts} />
        </Section>
        <Section name="sources" texts={texts}>
          <Sources references={referencesOnPage(content)} texts={texts} />
        </Section>

        <p>
          <a href={builderHref(language)}>
            {say("genePages.builderLink").node}
          </a>
        </p>
      </main>
    </>
  );
}

/** Statements, one paragraph each, with their marks. */
function Statements({
  statements,
  texts,
}: {
  readonly statements: readonly Statement[];
  readonly texts: PageTexts;
}): ReactElement {
  return (
    <>
      {statements.map((statement) => (
        <StatementText
          key={statement.text}
          statement={statement}
          texts={texts}
        />
      ))}
    </>
  );
}

/** Where it is: the chromosome and the strand, with the RefSeq link; or what is known instead. */
function Location({ content, texts }: Parts): ReactElement {
  const { page } = content;
  const { say } = texts;
  const { location } = page;
  const statement = locationStatement(content);
  if (location.kind !== "known") {
    return statement === null ? (
      <></>
    ) : (
      <StatementText statement={statement} texts={texts} />
    );
  }
  return (
    <>
      <p className={classOf(styles, "text")}>
        {
          say("genePages.location.known", {
            chromosome: location.chromosome,
            start: texts.number(location.start),
            end: texts.number(location.end),
            strand: say(
              `genePages.strand.${location.strand === "+" ? "plus" : "minus"}`,
            ),
          }).node
        }
      </p>
      <p>
        <NewTabLink
          href={`${NCBI}/nuccore/${location.refseq}`}
          label={say("genePages.links.chromosome", {
            chromosome: location.chromosome,
            accession: location.refseq,
          })}
          texts={texts}
        />
      </p>
    </>
  );
}

/** A link to another site, in a new tab that it names. */
function NewTabLink({
  href,
  label,
  texts,
}: {
  readonly href: string;
  readonly label: Message;
  readonly texts: PageTexts;
}): ReactElement {
  return (
    <ExternalLink
      href={href}
      label={label}
      name={label}
      newTab={formatMessage(ui["glossary.newTab"], texts.language)}
    />
  );
}

/** The molecular gene: its name, what it does, its length and its links; or that none is known. */
function Molecular({ content, texts }: Parts): ReactElement {
  const { locus, page } = content;
  const { say } = texts;
  const { gene } = page;
  return (
    <>
      {gene === null ? (
        <p className={classOf(styles, "text")}>
          {say("genePages.molecular.none").node}
        </p>
      ) : (
        <GeneName locus={locus} gene={gene} texts={texts} />
      )}
      <Statements statements={page.about} texts={texts} />
      {gene !== null && (
        <p className={classOf(styles, "text")}>
          {
            say("genePages.molecular.length", {
              length: texts.number(gene.length),
            }).node
          }
        </p>
      )}
      {(gene !== null || page.omia.length > 0) && (
        <>
          <h3>{say("genePages.links.heading").node}</h3>
          <ul className={classOf(styles, "links")}>
            {gene !== null && (
              <>
                <li>
                  <NewTabLink
                    href={`${NCBI}/gene/${String(gene.ncbiGeneId)}`}
                    label={say("genePages.links.gene", {
                      gene: geneSymbol(gene.symbol),
                    })}
                    texts={texts}
                  />
                </li>
                <li>
                  <NewTabLink
                    href={`${NCBI}/nuccore/${gene.mrna}`}
                    label={say("genePages.links.mrna", {
                      accession: gene.mrna,
                    })}
                    texts={texts}
                  />
                </li>
                <li>
                  <NewTabLink
                    href={`${NCBI}/protein/${gene.protein}`}
                    label={say("genePages.links.protein", {
                      accession: gene.protein,
                    })}
                    texts={texts}
                  />
                </li>
              </>
            )}
            {page.omia.map((phene) => (
              <li key={phene}>
                <NewTabLink
                  href={omiaUrl(phene)}
                  label={say("genePages.links.omia", { phene })}
                  texts={texts}
                />
              </li>
            ))}
          </ul>
          {gene !== null && (
            <p className={classOf(styles, "text")}>
              {say(`genePages.refseq.${gene.record}`).node}
            </p>
          )}
        </>
      )}
    </>
  );
}

/** The Mendelian gene: the frame, the allele table, the link to the notation, and the notes. */
function Mendelian({ content, texts }: Parts): ReactElement {
  const { locus, page } = content;
  return (
    <>
      <p className={classOf(styles, "text")}>
        {texts.say("genePages.mendelian.intro").node}
      </p>
      <AlleleTable locus={locus} rows={page.alleles} texts={texts} />
      <GuideLink
        section="notation"
        textKey="genePages.guide.notation"
        texts={texts}
      />
      <Statements statements={page.notes} texts={texts} />
    </>
  );
}

/** The cats of the typical variation, each under a boundary of its own. */
function Drawings({ content, texts }: Parts): ReactElement {
  const { locus, page } = content;
  const { say } = texts;
  return (
    <>
      <p className={classOf(styles, "text")}>{say(page.background).node}</p>
      {page.variation.some((cat) => (cat.also ?? []).length > 0) && (
        <p className={classOf(styles, "text")}>
          {say("genePages.drawings.one").node}
        </p>
      )}
      <ul className={classOf(styles, "cats")}>
        {page.variation.map((cat, index) => (
          <li key={index} className={classOf(styles, "catItem")}>
            <ErrorBoundary heading="" fallback={null}>
              <CatFigure
                cat={cat}
                loci={[locus]}
                position={index + 1}
                total={page.variation.length}
                texts={texts}
              />
            </ErrorBoundary>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The interactions of the locus, and the line on white where white hides it. */
function Interactions({ content, texts }: Parts): ReactElement {
  const { interactions } = content;
  const hiddenBy = hiddenByLine(content);
  return (
    <>
      <GuideLink
        section="epistasis"
        textKey="genePages.guide.toEpistasis"
        texts={texts}
      />
      {interactions.some((interaction) => interaction.rows.length > 0) && (
        <p className={classOf(styles, "text")}>
          {texts.say("genePages.interactions.pair").node}
        </p>
      )}
      {interactions.map((interaction) => (
        <InteractionBlock
          key={interaction.id}
          interaction={interaction}
          texts={texts}
        />
      ))}
      {hiddenBy !== null && <HiddenBy statement={hiddenBy} texts={texts} />}
    </>
  );
}

/** The line that says a white cat hides the locus, with links to the KIT and C pages, and its marks. */
function HiddenBy({
  statement,
  texts,
}: {
  readonly statement: Statement;
  readonly texts: PageTexts;
}): ReactElement {
  const { language } = texts;
  return (
    <StatementText
      statement={statement}
      texts={texts}
      values={{
        W: alleleMessage("KIT", "W"),
        cc: genotypeMessage("C", ["c", "c"]),
        kitPage: pageLink("KIT", language),
        cPage: pageLink("C", language),
      }}
    />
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
