/**
 * The coat builder's screen (`docs/specs/apps/builder/screen.md`): the
 * genotype editor, the cat drawn from it at once, the seed with its
 * re-roll, the notes, and the gene panel beside the editor.
 *
 * The page holds, once, what the user chose: the genotype with its
 * complement, the spare X and the seed (the environment). The builder
 * offers no choice of what its loci do not decide, so the eyes no locus
 * decides are a fixed gold. The reaction norm, the phenotype, the plan,
 * the description and the notes are made from them on each render and
 * never stored (`docs/architecture.md`, invariant 3). Each action changes
 * the state once and makes one announcement.
 */
import { type ReactElement, useId, useState } from "react";
import builder from "../../data/i18n/builder.json";
import genes from "../../data/i18n/genes.json";
import {
  type Genotype,
  wildType,
  type XChromosome,
} from "../../core/genotype.ts";
import { type Phenotype, phenotype } from "../../core/phenotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { type CatPlan, planCat, samePlan } from "../../render/planCat.ts";
import { Cat } from "../../ui/cat/Cat.tsx";
import { CAT_PALETTE } from "../../ui/cat/catPalette.ts";
import { classOf } from "../../ui/classOf.ts";
import { GenePanel } from "../../ui/genotype/GenePanel.tsx";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import { type Language, LOCALES } from "../../ui/language.ts";
import { randomSeed } from "../../ui/randomSeed.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { AnnouncerContext } from "../../ui/shell/announcerContext.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import styles from "./BuilderApp.module.css";
import { catNotes } from "./catNotes.ts";
import { describeCat } from "./describeCat.ts";

/** What the screen is drawn with. */
export interface BuilderAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
  /** The page's status region, where each action is announced. */
  readonly announcer: Announcer;
}

/** What the user chose, held once by the page. */
interface Choice {
  /** The genotype, with its sex-chromosome complement. */
  readonly genotype: Genotype;
  /** The second X kept while the cat is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /** The seed: the environment. */
  readonly seed: Seed;
}

/** What the gene panel shows. */
interface PanelState {
  /** The locus the user moved to last; null before any. */
  readonly locus: LocusId | null;
  /** The presses of an info button so far, each a request to focus the panel. */
  readonly focusRequests: number;
}

/** The complements the builder offers. */
const COMPLEMENTS = ["XX", "XY", "XXY"] as const;

/** The cat of a choice: its phenotype and the plan of its drawing. */
function catOf(choice: Choice): { cat: Phenotype; plan: CatPlan } {
  const cat = phenotype(reactionNorm(choice.genotype), { seed: choice.seed });
  return { cat, plan: planCat(cat, CAT_PALETTE) };
}

/** The first choice: the wild type, XY, and a new seed. */
function firstChoice(): Choice {
  return { genotype: wildType("XY"), spare: null, seed: randomSeed() };
}

/** The coat builder. */
export function BuilderApp({
  language,
  announcer,
}: BuilderAppProps): ReactElement {
  const [choice, setChoice] = useState(firstChoice);
  // The locus the gene panel shows is state of the screen: nothing else
  // needs it, and a reload may lose it (genotype-editor.md, section 7).
  const [panel, setPanel] = useState<PanelState>({
    locus: null,
    focusRequests: 0,
  });
  const catHeading = useId();
  const genotypeHeading = useId();
  const seedAbout = useId();
  const { cat, plan } = catOf(choice);
  const say = formatMessageIn(language);
  const seedText = new Intl.NumberFormat(LOCALES[language], {
    useGrouping: false,
  }).format(choice.seed);

  /** Makes one change of the choice, and announces whether the cat changed. */
  function change(next: Choice, withSeed: boolean): void {
    const same = samePlan(plan, catOf(next).plan);
    setChoice(next);
    const seed = new Intl.NumberFormat(LOCALES[language], {
      useGrouping: false,
    }).format(next.seed);
    const words = [
      ...(withSeed
        ? [say(builder["builder.announce.seed"], { seed }).text]
        : []),
      say(
        same
          ? builder["builder.announce.same"]
          : builder["builder.announce.changed"],
      ).text,
    ];
    announcer.announce(words.join(" "));
  }

  const notes = catNotes(cat, language);
  const reroll = say(builder["builder.reroll"]);

  return (
    <AnnouncerContext value={announcer}>
      <header className={classOf(styles, "header")}>
        <nav className={classOf(styles, "nav")}>
          <a href={`${import.meta.env.BASE_URL}?lang=${language}`}>
            {say(builder["builder.home"]).node}
          </a>
        </nav>
      </header>
      <main className={classOf(styles, "main")}>
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1} className={classOf(styles, "title")}>
          {say(builder["builder.heading"]).node}
        </h1>
        <div className={classOf(styles, "layout")}>
          <section
            aria-labelledby={catHeading}
            className={classOf(styles, "catColumn")}
          >
            <h2 id={catHeading} className={classOf(styles, "sectionHeading")}>
              {say(builder["builder.cat.heading"]).node}
            </h2>
            <div className={classOf(styles, "stage")}>
              <Cat
                plan={plan}
                name={say(builder["builder.cat.name"]).text}
                description={describeCat(cat, language)}
              />
            </div>
            <div className={classOf(styles, "seedRow")}>
              <p>{say(builder["builder.seed"], { seed: seedText }).node}</p>
              <Button
                label={reroll}
                onPress={() => {
                  change({ ...choice, seed: randomSeed() }, true);
                }}
                describedBy={seedAbout}
              />
            </div>
            <p id={seedAbout} className={classOf(styles, "aside")}>
              {
                say(builder["builder.seed.about"], {
                  W: alleleMessage("KIT", "W"),
                }).node
              }
            </p>
            {plan.seeded.length === 0 && (
              <p className={classOf(styles, "aside")}>
                {say(builder["builder.nothingDrawn"]).node}
              </p>
            )}
            {notes.length > 0 && (
              <div className={classOf(styles, "notes")}>
                {notes.map((note) => (
                  <p key={note.key}>{note.message.node}</p>
                ))}
              </div>
            )}
          </section>
          <section
            aria-labelledby={genotypeHeading}
            className={classOf(styles, "genotypeColumn")}
          >
            <h2
              id={genotypeHeading}
              className={classOf(styles, "sectionHeading")}
            >
              {say(builder["builder.genotype.heading"]).node}
            </h2>
            {/* Where the explanation is, in the words of the buttons' names;
                one line per width, the other not drawn. */}
            <p className={classOf(styles, "hintWide")}>
              {say(genes["genes.editorHint.wide"]).node}
            </p>
            <p className={classOf(styles, "hintNarrow")}>
              {say(genes["genes.editorHint.narrow"]).node}
            </p>
            <GenotypeEditor
              value={choice.genotype}
              spare={choice.spare}
              complements={COMPLEMENTS}
              language={language}
              onChange={(genotype, spare) => {
                change({ ...choice, genotype, spare }, false);
              }}
              onLocusActive={(locus, by) => {
                // The mouse moving in a row repeats its locus: the same
                // state, and no new drawing.
                setPanel((shown) =>
                  shown.locus === locus && by !== "info"
                    ? shown
                    : {
                        locus,
                        focusRequests:
                          shown.focusRequests + (by === "info" ? 1 : 0),
                      },
                );
              }}
            />
          </section>
          <div className={classOf(styles, "panelColumn")}>
            <GenePanel
              locus={panel.locus}
              genotype={choice.genotype}
              language={language}
              focusRequests={panel.focusRequests}
            />
          </div>
        </div>
      </main>
    </AnnouncerContext>
  );
}

/** The formatter bound to a language. */
function formatMessageIn(
  language: Language,
): (
  entry: { readonly es: string; readonly en: string },
  values?: Parameters<typeof formatMessage>[2],
) => ReturnType<typeof formatMessage> {
  return (entry, values) => formatMessage(entry, language, values);
}
