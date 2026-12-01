/**
 * The summary of the gene of one locus (`docs/specs/ui/genotype-editor.md`,
 * section 7): its name, its gene and chromosome, what is known of it, this
 * cat's genotype there, what the molecular gene does, a line per allele
 * on what the cat looks like and its dominance, with a shorter line on
 * the change in the DNA, the alleles this cat carries marked in words,
 * and the marks of what is assumed. The texts are `genes.json`'s; the
 * technical words are glossed the first time the summary uses them.
 *
 * It is drawn in the gene panel beside the editor on a wide screen, and
 * under its row on a narrow one.
 */
import type { ReactElement, Ref } from "react";
import genes from "../../data/i18n/genes.json";
import ui from "../../data/i18n/ui.json";
import type { Genotype } from "../../core/genotype.ts";
import { ALLELES, type AlleleOf, type LocusId } from "../../core/loci.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { LOCI_DATA } from "../lociData.ts";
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
  plainMessage,
} from "../text/formatMessage.tsx";
import { textUnit } from "../text/glossary.tsx";
import { entryOf, locusLabelEntry } from "../text/texts.ts";
import styles from "./GeneSummary.module.css";

/** The entries of `genes.json`, by key. */
const GENES: Readonly<Record<string, Entry>> = genes;

/** What a summary is drawn with (`genotype-editor.md`, section 7). */
export interface GeneSummaryProps {
  readonly locus: LocusId;
  /** The cat's genotype, for "This cat" and the marks of the alleles it carries. */
  readonly genotype: Genotype;
  readonly language: Language;
  /** The level of its heading: 3 in the panel, 4 under a row of the editor. */
  readonly headingLevel: 3 | 4;
  /** Its heading, which the panel gives the focus to. */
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
  // One text unit per drawing: a term is glossed where it first appears.
  const terms = textUnit(language);
  const say = (key: string, values?: MessageValues): Message =>
    formatMessage(entryOf(GENES, key), language, values, terms);
  const data = LOCI_DATA[locus];
  const alleles: readonly AlleleOf[typeof locus][] = ALLELES[locus];
  const symbols: MessageValues = Object.fromEntries(
    alleles.map((allele) => [allele, alleleMessage(locus, allele)]),
  );
  const carried = carriedAlleles(locus, genotype);
  const wildType = data.alleles.find((allele) => allele.wildType)?.id;
  const Heading = headingLevel === 3 ? "h3" : "h4";

  return (
    <div className={classOf(styles, "summary")}>
      <Heading
        ref={headingRef}
        tabIndex={-1}
        className={classOf(styles, "heading")}
      >
        {
          say("genes.panel.locus", {
            locus: formatMessage(locusLabelEntry(locus), language),
          }).node
        }
      </Heading>
      <p className={classOf(styles, "facts")}>
        <span>{geneLine(locus, say).node}</span>
        {/* A separator seen and not read. */}
        <span aria-hidden="true" className={classOf(styles, "status")}>
          {"·"}
        </span>
        <span className={classOf(styles, "status")}>
          {say(`genes.status.${data.status}`).node}
        </span>
      </p>
      <p className={classOf(styles, "thisCat")}>
        {
          say("genes.panel.thisCat", { genotype: catGenotype(locus, genotype) })
            .node
        }
      </p>
      <p>{say(`genes.${locus}.molecular`).node}</p>
      <ul className={classOf(styles, "alleles")}>
        {alleles.map((allele) => (
          <li key={allele} className={classOf(styles, "allele")}>
            <p className={classOf(styles, "alleleHead")}>
              <span className={classOf(styles, "symbol")}>
                <AlleleSymbol locus={locus} allele={allele} />
              </span>
              {carried.has(allele) && (
                <span className={classOf(styles, "carried")}>
                  {say("genes.panel.carried").node}
                </span>
              )}
            </p>
            <p>{say(`genes.${locus}.allele.${allele}.looks`, symbols).node}</p>
            {allele !== wildType &&
              Object.hasOwn(GENES, `genes.${locus}.allele.${allele}.dna`) && (
                <p className={classOf(styles, "dna")}>
                  {say(`genes.${locus}.allele.${allele}.dna`, symbols).node}
                </p>
              )}
          </li>
        ))}
      </ul>
      {assumedMarks(locus, ALLELES[locus], language).map((mark) => (
        <p key={mark.text} className={classOf(styles, "mark")}>
          {mark.node}
        </p>
      ))}
    </div>
  );
}

/** The gene line: the gene and its chromosome, or what is not known of them. */
function geneLine(
  locus: LocusId,
  say: (key: string, values?: MessageValues) => Message,
): Message {
  const { gene, chromosome } = LOCI_DATA[locus];
  if (gene !== null && chromosome !== null) {
    return say("genes.line.known", {
      gene: plainMessage(gene),
      chromosome: plainMessage(chromosome),
    });
  }
  if (chromosome !== null) {
    return say("genes.line.mappedOnly", {
      chromosome: plainMessage(chromosome),
    });
  }
  return say("genes.line.unknown");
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

/** The alleles the cat carries at a locus, shown or hidden by another locus. */
export function carriedAlleles(
  locus: LocusId,
  genotype: Genotype,
): ReadonlySet<string> {
  if (locus === "O") {
    return new Set(genotype.sexChromosomes.x.map((chromosome) => chromosome.O));
  }
  return new Set<string>(genotype.autosomes[locus]);
}

/**
 * The marks of an assumed dominance of a locus, in the words the editor
 * once showed under its rows: for a locus whose whole order is assumed,
 * Sp; for the pairs assumed, KIT's S over w^g (`loci.json`, `dominance`).
 */
function assumedMarks<L extends LocusId>(
  locus: L,
  alleles: readonly AlleleOf[L][],
  language: Language,
): Message[] {
  const { dominance } = LOCI_DATA[locus];
  if (dominance === "established") {
    return [];
  }
  if (dominance === "assumed") {
    return [formatMessage(ui["genotypeEditor.dominanceAssumed"], language)];
  }
  return dominance.assumedPairs.map((assumed) => {
    const [dominant, recessive] = assumed
      .split("/")
      .map((id) => alleles.find((allele) => allele === id));
    if (dominant === undefined || recessive === undefined) {
      throw new Error(
        `cat_coat defect: the assumed pair ${assumed} names no allele of ${locus}.`,
      );
    }
    return formatMessage(ui["genotypeEditor.pairAssumed"], language, {
      dominant: alleleMessage(locus, dominant),
      recessive: alleleMessage(locus, recessive),
    });
  });
}
