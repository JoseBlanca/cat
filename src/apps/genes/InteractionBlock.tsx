/**
 * One interaction on a gene page (`docs/specs/apps/genes/page.md`,
 * section 2, item 7): a heading of level 3 that states it, its statements
 * with their marks, and its rows of cats, side by side on a wide screen;
 * under a row whose cats look alike, the line that says only their
 * kittens would tell them apart. A cat's caption writes its genotype at
 * the loci of the interaction and at every locus a cat of its row names,
 * since every other locus is the wild type.
 */
import type { ReactElement } from "react";
import { LOCI, type LocusId } from "../../core/loci.ts";
import { classOf } from "../../ui/classOf.ts";
import { CatFigure } from "./CatFigure.tsx";
import type { CatGenotype, Interaction, InteractionRow } from "./data.ts";
import styles from "./GenesPage.module.css";
import type { PageTexts } from "./pageTexts.tsx";
import { StatementText } from "./StatementText.tsx";

/** The loci a genotype of the data names. */
function lociNamed(genotype: CatGenotype): readonly LocusId[] {
  return LOCI.filter((locus) => Object.hasOwn(genotype, locus));
}

/** The loci the captions of a row write: the interaction's, and those its cats name. */
function rowLoci(
  interaction: Interaction,
  row: InteractionRow,
): readonly LocusId[] {
  const named = new Set<LocusId>([
    ...interaction.loci,
    ...row.cats.flatMap((cat) =>
      [cat.genotype, ...(cat.also ?? [])].flatMap(lociNamed),
    ),
  ]);
  return LOCI.filter((locus) => named.has(locus));
}

/** What an interaction is drawn with. */
export interface InteractionBlockProps {
  readonly interaction: Interaction;
  readonly texts: PageTexts;
}

/** An interaction, with its cats. */
export function InteractionBlock({
  interaction,
  texts,
}: InteractionBlockProps): ReactElement {
  const { say } = texts;
  // Each row with the place of its first cat among the interaction's, from 0.
  const placed = interaction.rows.reduce<
    { readonly row: InteractionRow; readonly start: number }[]
  >((list, row) => {
    const last = list.at(-1);
    const start = last === undefined ? 0 : last.start + last.row.cats.length;
    return [...list, { row, start }];
  }, []);
  const total = interaction.rows.reduce(
    (count, row) => count + row.cats.length,
    0,
  );
  return (
    <div className={classOf(styles, "interaction")}>
      <h3 id={`interaction-${interaction.id}`}>
        {say(interaction.heading).node}
      </h3>
      {interaction.text.map((statement) => (
        <StatementText
          key={statement.text}
          statement={statement}
          texts={texts}
        />
      ))}
      {placed.map(({ row, start }, rowIndex) => {
        const loci = rowLoci(interaction, row);
        return (
          <div key={rowIndex} className={classOf(styles, "catRow")}>
            <ul className={classOf(styles, "cats")}>
              {row.cats.map((cat, catIndex) => (
                <li key={catIndex} className={classOf(styles, "catItem")}>
                  <CatFigure
                    cat={cat}
                    loci={loci}
                    position={start + catIndex + 1}
                    total={total}
                    texts={texts}
                  />
                </li>
              ))}
            </ul>
            {row.alike && row.withoutAlikeLine !== true && (
              <p className={classOf(styles, "text")}>
                {say("genePages.interactions.alike").node}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
