/**
 * The summary of the gene of one locus (`docs/specs/ui/genotype-editor.md`,
 * section 7, amendment C): its heading, a link to the locus's gene page
 * in a new tab (`docs/specs/apps/genes/page.md`, section 4), this cat's
 * genotype there, one line on what the gene does, and one short line per
 * allele on what the cat looks like, the alleles this cat carries marked in words, "in this
 * cat" when they show and "in this cat, hidden" when they do not, as
 * `allelesInView` of the core decides, with the partner of a single W
 * "hidden in the coat" and changing the odds of blue eyes, C under W
 * "hidden in the coat" and acting on the eyes, and the
 * research's mark where the core gives one; at KIT and C, for a cat with W and
 * c/c, the line that says it is white for two reasons. The texts are `genes.json`'s; each
 * technical word is a button that opens its definition. The chromosome,
 * what is known of the gene, the dominance and the DNA wait for the gene
 * pages (`genes.md`, section 4).
 *
 * It is drawn in the gene panel beside the editor on a wide screen, and
 * under its row on a narrow one.
 */
import type { ReactElement, Ref } from "react";
import genes from "../../data/i18n/genes.json";
import ui from "../../data/i18n/ui.json";
import type { Genotype } from "../../core/genotype.ts";
import { ALLELES, type AlleleOf, type LocusId } from "../../core/loci.ts";
import {
  type AlleleInView,
  allelesInView,
  reactionNorm,
} from "../../core/reactionNorm.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import {
  AlleleSymbol,
  alleleMessage,
  genotypeMessage,
} from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
  type MessageValues,
} from "../text/formatMessage.tsx";
import { glossaryTerms } from "../text/glossary.tsx";
import { entryOf, locusLabelEntry } from "../text/texts.ts";
import { genePageHref } from "../siteLinks.ts";
import { ExternalLink } from "../widgets/ExternalLink.tsx";
import styles from "./GeneSummary.module.css";

/** The key of a gene's one line, built from the locus's id: `genes.A.molecular`. */
type MolecularKey = `genes.${LocusId}.molecular`;

/** The key of an allele's short line, built from the ids: `genes.C.allele.cs.looks`. */
type LooksKey = {
  [L in LocusId]: `genes.${L}.allele.${AlleleOf[L]}.looks`;
}[LocusId];

/**
 * The entries of `genes.json`, by key. Typed with every key the summary
 * builds from the ids of the model, so that a locus or an allele whose
 * text is missing from the file fails the type check here
 * (`docs/specs/data/genes.md`, section 1).
 */
const GENES: Readonly<Record<MolecularKey | LooksKey, Entry>> = genes;

/** What a summary is drawn with (`genotype-editor.md`, section 7). */
export interface GeneSummaryProps {
  readonly locus: LocusId;
  /** The cat's genotype, for "This cat" and the marks of the alleles it carries. */
  readonly genotype: Genotype;
  readonly language: Language;
  /** The level of its heading: 3 in the panel, 4 under a row of the editor. */
  readonly headingLevel: 3 | 4;
  /**
   * Its heading, which the panel gives the focus to; the link inside it
   * is reached by the Tab key from there.
   */
  readonly headingRef?: Ref<HTMLHeadingElement>;
}

/** The summary of the gene of one locus. */
export function GeneSummary({
  locus,
  genotype,
  language,
  headingLevel,
  headingRef,
}: GeneSummaryProps): ReactElement {
  const terms = glossaryTerms(language);
  const say = (key: string, values?: MessageValues): Message =>
    formatMessage(entryOf(GENES, key), language, values, terms);
  const alleles: readonly AlleleOf[typeof locus][] = ALLELES[locus];
  const symbols: MessageValues = Object.fromEntries(
    alleles.map((allele) => [allele, alleleMessage(locus, allele)]),
  );
  const norm = reactionNorm(genotype);
  const carried = new Map<string, AlleleInView<LocusId>>(
    allelesInView(norm, locus).map((inView) => [inView.allele, inView]),
  );
  // W with c/c: white for two reasons, each enough alone, said by KIT and
  // by C (genotype-editor.md, section 7, "White for two reasons").
  const twoReasons =
    (locus === "KIT" || locus === "C") &&
    norm.coat.kind === "white" &&
    norm.coat.causes.length === 2;
  const Heading = headingLevel === 3 ? "h3" : "h4";
  const heading = say("genes.panel.locus", {
    locus: formatMessage(locusLabelEntry(locus), language),
  });

  return (
    <div className={classOf(styles, "summary")}>
      <Heading
        ref={headingRef}
        tabIndex={-1}
        className={classOf(styles, "heading")}
      >
        <ExternalLink
          href={genePageHref(locus, language)}
          label={heading}
          name={heading}
          newTab={formatMessage(ui["glossary.newTab"], language)}
          newTabIn="description"
        />
      </Heading>
      <p className={classOf(styles, "thisCat")}>
        {
          say("genes.panel.thisCat", { genotype: catGenotype(locus, genotype) })
            .node
        }
      </p>
      {twoReasons && <p>{say("genes.panel.twoReasons").node}</p>}
      <p>{say(`genes.${locus}.molecular`).node}</p>
      <ul className={classOf(styles, "alleles")}>
        {alleles.map((allele) => {
          const inView = carried.get(allele);
          return (
            <li key={allele} className={classOf(styles, "allele")}>
              <p className={classOf(styles, "alleleHead")}>
                <span className={classOf(styles, "symbol")}>
                  <AlleleSymbol locus={locus} allele={allele} />
                </span>
                {inView !== undefined && (
                  <span
                    className={classOf(
                      styles,
                      inView.shows ? "carried" : "carriedHidden",
                    )}
                  >
                    {carriedMark(inView, say).node}
                  </span>
                )}
              </p>
              <p>
                {say(`genes.${locus}.allele.${allele}.looks`, symbols).node}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The words that mark an allele this cat carries: "in this cat", "in this
 * cat, hidden", or, for the partner of a single W, "in this cat, hidden in
 * the coat; it changes the odds of blue eyes", and for C under W, "in this
 * cat, hidden in the coat; it acts on the eyes"; followed by the
 * research's mark when the core gives one, "[inferred]"
 * (`genotype-editor.md`, section 7).
 */
function carriedMark(
  inView: AlleleInView<LocusId>,
  say: (key: string, values?: MessageValues) => Message,
): Message {
  const words = say(
    inView.shows
      ? "genes.panel.carried"
      : inView.changesEyeOdds
        ? "genes.panel.carriedEyes"
        : inView.actsOnEyes
          ? "genes.panel.carriedActsOnEyes"
          : "genes.panel.carriedHidden",
  );
  return inView.mark === null
    ? words
    : say("genes.panel.marked", {
        text: words,
        mark: say(`genes.panel.mark.${inView.mark}`),
      });
}

/**
 * The cat's genotype at a locus, as the notation writes it: a pair at an
 * autosomal locus; at O, an allele per X, and the Y of a male.
 */
export function catGenotype(locus: LocusId, genotype: Genotype): Message {
  if (locus === "O") {
    const { complement, x } = genotype.sexChromosomes;
    return genotypeMessage(
      "O",
      x.map((chromosome) => chromosome.O),
      complement !== "XX",
    );
  }
  return genotypeMessage(locus, genotype.autosomes[locus]);
}
