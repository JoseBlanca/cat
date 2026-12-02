/**
 * The index of the gene pages, at /cat_coat/genes/
 * (`docs/specs/apps/genes/page.md`, sections 3 and 12;
 * `docs/specs/apps/genes/diagram.md`, with its amendment of 2 December
 * 2026): the header, the heading and the line on how to change an
 * allele; the toggle of the sex chromosomes beside a small cat; the
 * diagram of the order in which the loci act, each locus a box with the
 * link to its page, its gene, the builder's toggles of its alleles and,
 * when that cat hides it, its state; and at the foot, that the order is
 * inferred, then the links to the meaning of the marks and to the page
 * of explanations.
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
import { phenotype } from "../../core/phenotype.ts";
import { type ReactionNorm, reactionNorm } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { classOf } from "../../ui/classOf.ts";
import {
  ComplementToggle,
  LocusToggles,
} from "../../ui/genotype/LocusToggles.tsx";
import type { Language } from "../../ui/language.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { guideHref } from "../../ui/siteLinks.ts";
import {
  joinMessages,
  type Message,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import { drawingFailed, onDrawingFailure } from "../../ui/cat/catLoader.ts";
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
import { LazyCat } from "../../ui/cat/LazyCat.tsx";
import { type HiddenLocus, hiddenLoci } from "./locusInView.ts";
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
  const complementLabel = useId();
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
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1}>{genePages["genePages.index.heading"][language]}</h1>
        {/* How to change an allele, for a mouse or for a touch screen;
            the other is not drawn, and so not read. */}
        <p className={classOf(pageStyles, "text")}>
          <span className={classOf(styles, "hintClick")}>
            {texts.say("geneDiagram.hint.click").node}
          </span>
          <span className={classOf(styles, "hintTap")}>
            {texts.say("geneDiagram.hint.tap").node}
          </span>
        </p>
        <div className={classOf(styles, "workbench")}>
          {/* The sex chromosomes have no locus box: their toggle is
              here, labelled as the builder's block is. */}
          <div
            role="group"
            aria-labelledby={complementLabel}
            className={classOf(styles, "complement")}
          >
            <span
              id={complementLabel}
              className={classOf(styles, "complementLabel")}
            >
              {ui["genotypeEditor.block.complement"][language]}
            </span>
            <ComplementToggle
              genotype={choice.genotype}
              spare={choice.spare}
              complements={COMPLEMENTS}
              language={language}
              onChange={change}
            />
          </div>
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
          <GeneDiagram
            norm={norm}
            texts={texts}
            toggles={(locus) => (
              <LocusToggles
                locus={locus}
                genotype={choice.genotype}
                spare={choice.spare}
                language={language}
                onChange={change}
              />
            )}
          />
          {diagramNotes(norm, texts).map((note) => (
            <p key={note.text} className={classOf(pageStyles, "text")}>
              {note.node}
            </p>
          ))}
        </div>
        <p className={classOf(styles, "footNote")}>
          {
            texts.say("geneDiagram.inferred", {
              mark: markWords(texts, "inferred"),
            }).node
          }
        </p>
        <p className={classOf(styles, "endLink")}>
          <a href={guideHref(language, "certainty")}>
            {texts.say("geneDiagram.toMarks").node}
          </a>
        </p>
        <p className={classOf(styles, "endLink")}>
          <a href={guideHref(language)}>
            {genePages["genePages.guide.link"][language]}
          </a>
        </p>
      </main>
    </>
  );
}
