/**
 * The index of the gene pages, at /cat_coat/genes/
 * (`docs/specs/apps/genes/page.md`, sections 3 and 12;
 * `docs/specs/apps/genes/diagram.md`): the header, the heading, the link
 * to the page of explanations and what a page holds; then the diagram's
 * section, the builder's genotype toggles, a small cat and the diagram
 * of the order in which the loci act, each locus marked when that cat
 * hides it; then the list of the eleven pages, in the blocks of the
 * builder's editor, each a link named by the locus with its gene and
 * chromosome; and at the foot, that the order is inferred.
 *
 * The page holds the genotype and the spare X, once (`docs/architecture.md`,
 * invariant 3); the reaction norm, the cat with the seed of the gene pages, its plan, the
 * states of the loci and the announcement are made from them on each
 * change and never kept. There is no other cat of the same genotype: the
 * index shows what the genes hide, which the seed does not change.
 */
import {
  type ReactElement,
  useId,
  useState,
  useSyncExternalStore,
} from "react";
import geneDiagramTexts from "../../data/i18n/geneDiagram.json";
import genePages from "../../data/i18n/genePages.json";
import ui from "../../data/i18n/ui.json";
import {
  type Genotype,
  wildType,
  type XChromosome,
} from "../../core/genotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { phenotype } from "../../core/phenotype.ts";
import { type ReactionNorm, reactionNorm } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { classOf } from "../../ui/classOf.ts";
import { LOCUS_BLOCKS } from "../../ui/genotype/blocks.ts";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import type { Language } from "../../ui/language.ts";
import { lociData } from "../../ui/lociData.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { genePageHref, guideHref } from "../../ui/siteLinks.ts";
import {
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import { drawingFailed, onDrawingFailure } from "./catLoader.ts";
import { CHANCE_LINES } from "./CatFigure.tsx";
import { DEFAULT_SEED } from "./data.ts";
import {
  GeneDiagram,
  locusLabel,
  markWords,
  withMarks,
} from "./GeneDiagram.tsx";
import styles from "./GenesIndex.module.css";
import pageStyles from "./GenesPage.module.css";
import { GenesHeader } from "./GenesHeader.tsx";
import { LazyCat } from "./LazyCat.tsx";
import { type HiddenLocus, hiddenLoci } from "./locusInView.ts";
import { locusHeading } from "./locusHeading.ts";
import { type PageTexts, pageTexts } from "./pageTexts.tsx";

/** What the index is drawn with. */
export interface GenesIndexProps {
  readonly language: Language;
  /** The page's status region, where each press is announced. */
  readonly announcer: Announcer;
}

/** The complements the toggles offer, in the builder's order (diagram.md, section 1). */
const COMPLEMENTS = ["XY", "XX", "XXY"] as const;

/**
 * The seed of the index's cat, the seed of the gene pages' cats
 * (diagram.md, section 1): 7 since the warmth of the coat was drawn, so
 * that the index's cat has the middle warmth of every cat of the gene
 * pages (`gene-pages.md`, section 1, "The warmth of the coat").
 */
const SEED: Seed = DEFAULT_SEED;

/**
 * The locale whose lists the announcement follows: the site writes
 * British English, which joins "A, B and C" with no comma before "and".
 */
const LIST_LOCALES: Readonly<Record<Language, string>> = {
  es: "es",
  en: "en-GB",
};

/** The genotype the page holds, and the spare X of a male. */
interface Choice {
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
}

/** A gene's symbol, which the `<gene>` of the line draws in italics. */
function geneName(symbol: string): Message {
  return { node: symbol, text: symbol };
}

/**
 * The line of a locus in the list: its gene and chromosome, "Gene TYR,
 * chromosome D1.", or, for a locus whose gene is not known, where it is,
 * "Gene unknown; mapped to chromosome D2."; what is known of it is not
 * on the index (the owner, 2 December 2026).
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

/**
 * The loci of one part of the announcement, each with its marks, joined
 * as the language joins a list: "A (agouti) and B (brown) [inferred]".
 */
function lociList(loci: readonly HiddenLocus[], texts: PageTexts): string {
  const list = new Intl.ListFormat(LIST_LOCALES[texts.language], {
    type: "conjunction",
  });
  return list.format(
    loci.map(
      ({ locus, marks }) =>
        withMarks(locusLabel(locus, texts), marks, texts).text,
    ),
  );
}

/**
 * What the status region says of a cat: the loci hidden in it, then in
 * the orange patches, then in the non-orange ones, each part left out
 * when it has none, or that every locus shows (diagram.md, section 4).
 */
export function hiddenStatus(norm: ReactionNorm, texts: PageTexts): string {
  const { hidden, orange, nonOrange } = hiddenLoci(norm);
  const parts = [
    ["geneDiagram.status.hidden", hidden],
    ["geneDiagram.status.hiddenIn.orange", orange],
    ["geneDiagram.status.hiddenIn.nonOrange", nonOrange],
  ] as const;
  const said = parts
    .filter(([, loci]) => loci.length > 0)
    .map(([key, loci]) =>
      texts.say(key, {
        loci: plainMessage(lociList(loci, texts)),
      }),
    );
  return said.length === 0
    ? texts.say("geneDiagram.status.none").text
    : joinMessages(said, " ").text;
}

/** The lines under the diagram for this cat (diagram.md, section 1). */
function diagramNotes(norm: ReactionNorm, texts: PageTexts): Message[] {
  const { coat } = norm;
  if (coat.kind === "coloured") {
    return coat.orange.kind === "tortie"
      ? [texts.say("geneDiagram.tortie")]
      : [];
  }
  if (coat.causes.length === 2) {
    return [
      texts.say("geneDiagram.twoReasons", {
        proposal: markWords(texts, "proposal"),
      }),
    ];
  }
  if (coat.causes[0] === "kit") {
    return [
      texts.say("geneDiagram.eyesUnderW", {
        assumed: markWords(texts, "assumed"),
      }),
    ];
  }
  return [];
}

/** The index of the gene pages. */
export function GenesIndex({
  language,
  announcer,
}: GenesIndexProps): ReactElement {
  const [choice, setChoice] = useState<Choice>(() => ({
    genotype: wildType("XY"),
    spare: null,
  }));
  const failed = useSyncExternalStore(onDrawingFailure, drawingFailed);
  const diagramHeading = useId();
  const listHeading = useId();
  const hint = useId();
  const texts = pageTexts(language, geneDiagramTexts, []);
  const norm = reactionNorm(choice.genotype);
  const cat = phenotype(norm, { seed: SEED });
  const plan = planCat(cat, catPalette());
  const chance = [
    ...new Set(
      plan.seeded.flatMap((part) => {
        const line = CHANCE_LINES[part];
        return line === null ? [] : [line];
      }),
    ),
  ];

  /** A press of a toggle: the new genotype, and one announcement. */
  function change(
    genotype: Genotype,
    spare: XChromosome | null,
    pressed: Message,
  ): void {
    setChoice({ genotype, spare });
    // A press that leaves the hidden loci as they were says so, rather
    // than the whole list again (diagram.md, section 4).
    const before = hiddenStatus(norm, texts);
    const after = hiddenStatus(reactionNorm(genotype), texts);
    announcer.announce(
      texts.say("geneDiagram.status.pressed", {
        toggle: pressed,
        status:
          after === before
            ? texts.say("geneDiagram.status.same")
            : plainMessage(after),
      }).text,
    );
  }

  return (
    <>
      <GenesHeader language={language} onIndex />
      <main className={classOf(styles, "main")}>
        <div className={classOf(pageStyles, "intro")}>
          {/* Focusable, so that Close of the error bar can give it the focus. */}
          <h1 tabIndex={-1}>
            {genePages["genePages.index.heading"][language]}
          </h1>
          <p className={classOf(pageStyles, "text")}>
            <a href={guideHref(language)}>
              {genePages["genePages.guide.link"][language]}
            </a>
          </p>
          <p className={classOf(pageStyles, "text")}>
            {genePages["genePages.index.intro"][language]}
          </p>
        </div>
        <section
          aria-labelledby={diagramHeading}
          className={classOf(styles, "diagramSection")}
        >
          <h2 id={diagramHeading}>{texts.say("geneDiagram.heading").node}</h2>
          <p className={classOf(pageStyles, "text")}>
            {
              texts.say("geneDiagram.intro", {
                proposal: markWords(texts, "proposal"),
              }).node
            }
          </p>
          {/* How to change an allele, for a mouse or for a touch screen;
              the other is not drawn, so the editor's description, this
              paragraph, reads only the one shown. */}
          <p id={hint} className={classOf(pageStyles, "text")}>
            <span className={classOf(styles, "hintClick")}>
              {texts.say("geneDiagram.hint.click").node}
            </span>
            <span className={classOf(styles, "hintTap")}>
              {texts.say("geneDiagram.hint.tap").node}
            </span>
          </p>
          <div className={classOf(styles, "workbench")}>
            <div className={classOf(styles, "editor")}>
              <GenotypeEditor
                value={choice.genotype}
                spare={choice.spare}
                complements={COMPLEMENTS}
                language={language}
                onChange={change}
                describedBy={hint}
                infoButtons={false}
              />
            </div>
            <div className={classOf(styles, "cat")}>
              <div className={classOf(styles, "stage")}>
                <LazyCat
                  plan={plan}
                  name={texts.say("geneDiagram.cat").text}
                  description={describeCat(cat, language)}
                />
              </div>
              <div className={classOf(styles, "catLines")}>
                {failed && (
                  <p className={classOf(pageStyles, "failure")}>
                    {texts.say("geneDiagram.catFailed").node}
                  </p>
                )}
                {chance.map((key) => (
                  <p key={key} className={classOf(pageStyles, "chance")}>
                    {texts.say(key).node}
                  </p>
                ))}
              </div>
            </div>
            <div className={classOf(styles, "diagram")}>
              <GeneDiagram norm={norm} texts={texts} />
              {diagramNotes(norm, texts).map((note) => (
                <p key={note.text} className={classOf(pageStyles, "text")}>
                  {note.node}
                </p>
              ))}
            </div>
          </div>
        </section>
        <section
          aria-labelledby={listHeading}
          className={classOf(pageStyles, "section")}
        >
          <h2 id={listHeading}>{texts.say("geneDiagram.list.heading").node}</h2>
          {LOCUS_BLOCKS.map(({ block, loci }) => (
            <section key={block} className={classOf(pageStyles, "section")}>
              <h3>{ui[`genotypeEditor.block.${block}`][language]}</h3>
              <ul className={classOf(pageStyles, "loci")}>
                {loci.map((locus) => (
                  <li key={locus} className={classOf(pageStyles, "locusItem")}>
                    <a href={genePageHref(locus, language)}>
                      {locusHeading(locus, language).node}
                    </a>
                    <span>{locusLine(locus, language).node}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
        <p className={classOf(styles, "footNote")}>
          {
            texts.say("geneDiagram.inferred", {
              mark: markWords(texts, "inferred"),
            }).node
          }
        </p>
      </main>
    </>
  );
}
