/**
 * The one component that draws an allele in its notation, c<sup>s</sup>,
 * from its symbol in `loci.json` (i18n.md, "The notation"), and the
 * messages made of alleles, a pair with a slash and a male's X with its
 * Y, which the texts take as values of their placeholders. No text of
 * the site writes an allele by hand.
 */
import { Fragment, type ReactElement } from "react";
import type { AlleleSymbol as SymbolData } from "../../core/lociData.ts";
import type { AlleleOf, LocusId } from "../../core/loci.ts";
import { lociData } from "../lociData.ts";
import type { Message } from "./formatMessage.tsx";

/** The symbol of an allele of a locus; a defect when `loci.json` lacks it. */
function symbolOf<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): SymbolData {
  const alleles: readonly { id: string; symbol: SymbolData }[] =
    lociData()[locus].alleles;
  const found = alleles.find((data) => data.id === allele);
  if (found === undefined) {
    throw new Error(
      `cat_coat defect: loci.json has no allele ${allele} at ${locus}.`,
    );
  }
  return found.symbol;
}

/** What `AlleleSymbol` draws: one allele of one locus. */
export interface AlleleSymbolProps<L extends LocusId> {
  /** The locus. */
  readonly locus: L;
  /** The allele, by its id in the model. */
  readonly allele: AlleleOf[L];
}

/**
 * An allele in its notation: its letters, and its superscript as
 * `<sup>`. A screen reader reads the two run together, "cs".
 */
export function AlleleSymbol<L extends LocusId>({
  locus,
  allele,
}: AlleleSymbolProps<L>): ReactElement {
  const { base, sup } = symbolOf(locus, allele);
  return (
    <span>
      {base}
      {sup !== null && <sup>{sup}</sup>}
    </span>
  );
}

/** The plain text of an allele, its letters and superscript run together: "cs", "w+". */
function alleleText<L extends LocusId>(locus: L, allele: AlleleOf[L]): string {
  const { base, sup } = symbolOf(locus, allele);
  return base + (sup ?? "");
}

/** An allele, as a message for a placeholder. */
export function alleleMessage<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): Message {
  return {
    node: <AlleleSymbol locus={locus} allele={allele} />,
    text: alleleText(locus, allele),
  };
}

/** Alleles of one locus written with a slash between them: c<sup>s</sup>/c<sup>s</sup>, O/o, O/o/Y. */
export function genotypeMessage<L extends LocusId>(
  locus: L,
  alleles: readonly AlleleOf[L][],
  withY = false,
): Message {
  const parts = alleles.map((allele) => alleleMessage(locus, allele));
  const texts = parts.map((part) => part.text);
  if (withY) {
    texts.push("Y");
  }
  return {
    node: (
      <span>
        {parts.map((part, index) => (
          <Fragment key={index}>
            {index > 0 && "/"}
            {part.node}
          </Fragment>
        ))}
        {withY && "/Y"}
      </span>
    ),
    text: texts.join("/"),
  };
}

/**
 * An allele in its plain form with a caret, for where markup cannot go,
 * a file the page saves: "c^s", "w^+", "B" (i18n.md, "The notation").
 */
export function alleleCaret<L extends LocusId>(
  locus: L,
  allele: AlleleOf[L],
): string {
  const { base, sup } = symbolOf(locus, allele);
  return sup === null ? base : `${base}^${sup}`;
}

/** Alleles of one locus in the caret form, with a slash: "c^s/c", "O/Y". */
export function genotypeCaret<L extends LocusId>(
  locus: L,
  alleles: readonly AlleleOf[L][],
  withY = false,
): string {
  const parts = alleles.map((allele) => alleleCaret(locus, allele));
  if (withY) parts.push("Y");
  return parts.join("/");
}
