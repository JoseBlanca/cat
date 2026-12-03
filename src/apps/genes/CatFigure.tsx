/**
 * A cat of a gene page (`docs/specs/apps/genes/page.md`, section 2, "The
 * cats"): a figure whose caption is the genotypes it stands for and what
 * the cat looks like, "C/C, C/c<sup>b</sup>: tabby with black stripes",
 * with its notes and, where the seed drew something, what chance decided.
 * The drawing inside is one image, named "Drawing 2 of 5", not the
 * caption again, and described by `describeCat` of its phenotype. The cat
 * is drawn from its genotype through the chain with the seed of the
 * data, 1 where the data gives none (`seedOf`, `gene-pages.md`, section
 * 1); a look with marks, the W/W cat's, is followed by them.
 */
import type { ReactElement } from "react";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { planCat, type SeededPart } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { classOf } from "../../ui/classOf.ts";
import { genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import {
  joinMessages,
  type Message,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import type { LocusId } from "../../core/loci.ts";
import { type CatGenotype, type DrawnCat, genotypeOf, seedOf } from "./data.ts";
import styles from "./GenesPage.module.css";
import { LazyCat } from "../../ui/cat/LazyCat.tsx";
import { marksText, type PageTexts } from "./pageTexts.tsx";
import { StatementText } from "./StatementText.tsx";

/**
 * The line under a cat for each kind of part its seed drew. The warmth
 * has none: every cat of the gene pages draws the same, middle warmth
 * (`gene-pages.md`, section 1, "The warmth of the coat").
 */
export const CHANCE_LINES: Readonly<Record<SeededPart, string | null>> = {
  whiteGrade: "genePages.drawings.chance.white",
  whiteEdge: "genePages.drawings.chance.white",
  eyes: "genePages.drawings.chance.eyes",
  tortiePatches: "genePages.drawings.chance.patches",
  warmth: null,
};

/**
 * A genotype of the data at `loci`, as the notation writes it, the loci
 * one after the other: "O/Y a/a"; at O, an allele per X and the Y of a
 * male, "O/o/Y".
 */
export function genotypeAt(
  genotype: CatGenotype,
  loci: readonly LocusId[],
): Message {
  const full = genotypeOf(genotype);
  return joinMessages(
    loci.map((locus) => {
      if (locus === "O") {
        const { complement, x } = full.sexChromosomes;
        return genotypeMessage(
          "O",
          x.map((chromosome) => chromosome.O),
          complement !== "XX",
        );
      }
      return genotypeMessage(locus, full.autosomes[locus]);
    }),
    " ",
  );
}

/** What a figure is drawn with. */
export interface CatFigureProps {
  readonly cat: DrawnCat;
  /** The loci its caption writes. */
  readonly loci: readonly LocusId[];
  /** Its place among the cats of its group, from 1, and how many they are. */
  readonly position: number;
  readonly total: number;
  readonly texts: PageTexts;
}

/** A drawn cat with its caption. */
export function CatFigure({
  cat,
  loci,
  position,
  total,
  texts,
}: CatFigureProps): ReactElement {
  const { say } = texts;
  const drawn = phenotype(reactionNorm(genotypeOf(cat.genotype)), {
    seed: seedOf(cat),
  });
  const plan = planCat(drawn, catPalette());
  const genotypes = joinMessages(
    [cat.genotype, ...(cat.also ?? [])].map((genotype) =>
      genotypeAt(genotype, loci),
    ),
    ", ",
  );
  const chance = [
    ...new Set(
      plan.seeded.flatMap((part) => {
        const line = CHANCE_LINES[part];
        return line === null ? [] : [line];
      }),
    ),
  ];
  const lookMarks = marksText(texts, cat.lookMarks ?? []);
  return (
    <figure className={classOf(styles, "figure")}>
      <div className={classOf(styles, "stage")}>
        <LazyCat
          plan={plan}
          name={
            say("genePages.drawings.image", {
              n: plainMessage(texts.number(position)),
              total: plainMessage(texts.number(total)),
            }).text
          }
          description={describeCat(drawn, texts.language)}
        />
      </div>
      <figcaption className={classOf(styles, "caption")}>
        <p>
          {
            say("genePages.drawings.cat", { genotypes, look: say(cat.look) })
              .node
          }
          {lookMarks !== null && (
            <>
              {" "}
              <span className={classOf(styles, "marks")}>{lookMarks.node}</span>
            </>
          )}
        </p>
        {(cat.notes ?? []).map((note) => (
          <StatementText key={note.text} statement={note} texts={texts} />
        ))}
        {chance.map((key) => (
          <p key={key} className={classOf(styles, "chance")}>
            {say(key).node}
          </p>
        ))}
      </figcaption>
    </figure>
  );
}
