/**
 * The allele table of a locus (`docs/specs/apps/genes/page.md`, section
 * 2, item 4, and section 7): one row per allele, the builder's in its
 * order of dominance, then those it does not offer, marked so; the
 * allele's cell is the row's header, so that a screen reader names the
 * allele with every cell. On a narrow screen the style sheet alone shows
 * each row as a block, the column's name written before each value, so
 * that nothing scrolls sideways; the explicit roles keep the table's
 * meaning for a screen reader when its display changes.
 */
import type { ReactElement, ReactNode } from "react";
import type { LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import { lociData } from "../../ui/lociData.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { alleleNameEntry, locusLabelEntry } from "../../ui/text/texts.ts";
import type { AlleleRow, ExtraAlleleRow, Variant } from "./data.ts";
import styles from "./AlleleTable.module.css";
import { marksText, type PageTexts, symbolMessage } from "./pageTexts.tsx";

/** What the table is drawn with. */
export interface AlleleTableProps<L extends LocusId> {
  readonly locus: L;
  readonly rows: readonly AlleleRow<L>[];
  readonly texts: PageTexts;
}

/** The columns after the allele's, by their key. */
const COLUMNS = ["dna", "protein", "looks"] as const;

/** The allele table. */
export function AlleleTable<L extends LocusId>({
  locus,
  rows,
  texts,
}: AlleleTableProps<L>): ReactElement {
  const { say } = texts;
  const label = formatMessage(locusLabelEntry(locus), texts.language).text;
  const heads = {
    allele: say("genePages.alleles.col.allele"),
    dna: say("genePages.alleles.col.dna"),
    protein: say("genePages.alleles.col.protein"),
    looks: say("genePages.alleles.col.looks"),
  };
  return (
    <table role="table" className={classOf(styles, "table")}>
      <caption className={classOf(styles, "caption")}>
        {say("genePages.alleles.caption", { locus: label }).node}
      </caption>
      <thead role="rowgroup" className={classOf(styles, "head")}>
        <tr role="row">
          <th
            role="columnheader"
            scope="col"
            className={classOf(styles, "columnHead")}
          >
            {heads.allele.node}
          </th>
          {COLUMNS.map((column) => (
            <th
              key={column}
              role="columnheader"
              scope="col"
              className={classOf(styles, "columnHead")}
            >
              {heads[column].node}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className={classOf(styles, "body")}>
        {rows.map((row) => {
          const cells = rowCells(locus, row, texts);
          return (
            <tr
              key={isExtraRow(row) ? row.key : row.allele}
              role="row"
              className={classOf(styles, "row")}
            >
              <th
                role="rowheader"
                scope="row"
                className={classOf(styles, "allele")}
              >
                {cells.allele}
              </th>
              {COLUMNS.map((column) => (
                <td
                  key={column}
                  role="cell"
                  className={classOf(styles, "cell")}
                >
                  {/* The column's name, shown on a narrow screen alone;
                      a screen reader has it from the column's header. */}
                  <span
                    aria-hidden="true"
                    className={classOf(styles, "cellLabel")}
                  >
                    {heads[column].node}
                  </span>
                  {cells[column]}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** The contents of the four cells of a row. */
interface Cells {
  readonly allele: ReactNode;
  readonly dna: ReactNode;
  readonly protein: ReactNode;
  readonly looks: ReactNode;
}

/** Whether a row is of an allele the builder does not offer. */
export function isExtraRow<L extends LocusId>(
  row: AlleleRow<L>,
): row is ExtraAlleleRow {
  return row.allele === null;
}

/** Whether an allele of the builder is its locus's wild type. */
function isWildType(locus: LocusId, allele: string): boolean {
  const alleles: readonly { id: string; wildType: boolean }[] =
    lociData()[locus].alleles;
  return alleles.some((data) => data.id === allele && data.wildType);
}

function rowCells<L extends LocusId>(
  locus: L,
  row: AlleleRow<L>,
  texts: PageTexts,
): Cells {
  const { say } = texts;
  const variants = variantList(row.variants, texts);
  if (isExtraRow(row)) {
    const prefix = `genePages.${locus}.extra.${row.key}`;
    const marks = marksText(texts, row.marks);
    return {
      allele: (
        <AlleleName
          symbol={symbolMessage(row.symbol)}
          name={say(`${prefix}.name`)}
          notInBuilder={say("genePages.alleles.notInBuilder")}
        />
      ),
      dna: (
        <>
          <p>{say(`${prefix}.dna`).node}</p>
          {variants}
        </>
      ),
      protein: proteinList(row.variants, texts),
      looks: (
        <p>
          {say(`${prefix}.looks`).node}
          {marks !== null && (
            <>
              {" "}
              <span className={classOf(styles, "marks")}>{marks.node}</span>
            </>
          )}
        </p>
      ),
    };
  }
  const allele = row.allele;
  const dnaKey = `genes.${locus}.allele.${allele}.dna`;
  const wild = isWildType(locus, allele);
  const known = row.variants.length > 0;
  return {
    allele: (
      <AlleleName
        symbol={alleleMessage(locus, allele)}
        name={formatMessage(alleleNameEntry(locus, allele), texts.language)}
        notInBuilder={null}
      />
    ),
    dna: (
      <>
        {texts.has(dnaKey) && <p>{say(dnaKey).node}</p>}
        {wild && !known && <p>{say("genePages.alleles.wildType").node}</p>}
        {!wild && !known && <p>{say("genePages.alleles.unknown").node}</p>}
        {variants}
      </>
    ),
    protein:
      !wild && !known ? (
        <p>{say("genePages.alleles.unknown").node}</p>
      ) : (
        proteinList(row.variants, texts)
      ),
    looks: <p>{say(`genes.${locus}.allele.${allele}.looks`).node}</p>,
  };
}

/** The allele's cell: its symbol and its name, and whether the builder lacks it. */
function AlleleName({
  symbol,
  name,
  notInBuilder,
}: {
  readonly symbol: Message;
  readonly name: Message;
  readonly notInBuilder: Message | null;
}): ReactElement {
  return (
    <>
      <span className={classOf(styles, "symbol")}>{symbol.node}</span>{" "}
      <span>{name.node}</span>
      {notInBuilder !== null && (
        <span className={classOf(styles, "notInBuilder")}>
          {notInBuilder.node}
        </span>
      )}
    </>
  );
}

/** The changes of the DNA of an allele, one per item; their names when several. */
function variantList(
  variants: readonly Variant[],
  texts: PageTexts,
): ReactNode {
  if (variants.length === 0) return null;
  const several = variants.length > 1;
  return (
    <ul className={classOf(styles, "variants")}>
      {variants.map((variant) => (
        <li key={variant.name} className={classOf(styles, "variant")}>
          {several && (
            <span className={classOf(styles, "variantName")}>
              {variant.name}
            </span>
          )}
          {variant.c !== null && (
            <code className={classOf(styles, "hgvs")}>{variant.c}</code>
          )}
          {variant.g !== null && (
            <code className={classOf(styles, "hgvs")}>{variant.g}</code>
          )}
          {variant.assembly !== undefined && (
            <span className={classOf(styles, "facts")}>
              {
                texts.say("genePages.alleles.assembly", {
                  assembly: variant.assembly,
                }).node
              }
            </span>
          )}
          <VariantFacts variant={variant} texts={texts} />
        </li>
      ))}
    </ul>
  );
}

/** What else is known of a change: its published name, its OMIA number, the reference genome, its marks. */
function VariantFacts({
  variant,
  texts,
}: {
  readonly variant: Variant;
  readonly texts: PageTexts;
}): ReactElement | null {
  const { say } = texts;
  const facts: Message[] = [];
  if (variant.published !== null) {
    facts.push(say("genePages.alleles.published", { name: variant.published }));
  }
  if (variant.omiaVariant !== null) {
    facts.push(
      say("genePages.alleles.omiaVariant", {
        number: String(variant.omiaVariant),
      }),
    );
  }
  if (variant.inReference === true) {
    facts.push(say("genePages.alleles.inReference"));
  }
  const marks = marksText(texts, variant.marks);
  if (facts.length === 0 && marks === null) return null;
  return (
    <span className={classOf(styles, "facts")}>
      {facts.map((fact, index) => (
        <span key={index}>
          {index > 0 && "; "}
          {fact.node}
        </span>
      ))}
      {marks !== null && (
        <>
          {facts.length > 0 && " "}
          <span className={classOf(styles, "marks")}>{marks.node}</span>
        </>
      )}
    </span>
  );
}

/** The effect of each change on the protein: its HGVS name and its kind in words. */
function proteinList(
  variants: readonly Variant[],
  texts: PageTexts,
): ReactNode {
  if (variants.length === 0) return null;
  const several = variants.length > 1;
  return (
    <ul className={classOf(styles, "variants")}>
      {variants.map((variant) => (
        <li key={variant.name} className={classOf(styles, "variant")}>
          {several && (
            <span className={classOf(styles, "variantName")}>
              {variant.name}
            </span>
          )}
          {variant.p !== null && (
            <code className={classOf(styles, "hgvs")}>{variant.p}</code>
          )}
          <span>{texts.say(`genePages.kind.${variant.kind}`).node}</span>
        </li>
      ))}
    </ul>
  );
}
