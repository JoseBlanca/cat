/**
 * The coat builder's screen (`docs/specs/apps/builder/screen.md`): the
 * genotype editor, the cat drawn from it at once, the seed with its
 * re-roll, the eye colour where no locus forces one, and the notes.
 *
 * The page holds, once, what the user chose: the genotype with its
 * complement, the spare X, the seed (the environment) and the eye colour
 * (the genetic background). The reaction norm, the phenotype, the plan,
 * the description and the notes are made from them on each render and
 * never stored (`docs/architecture.md`, invariant 3). Each action changes
 * the state once and makes one announcement.
 */
import { type ReactElement, useId, useState } from "react";
import builder from "../../data/i18n/builder.json";
import {
  type Genotype,
  wildType,
  type XChromosome,
} from "../../core/genotype.ts";
import {
  DEFAULT_BACKGROUND,
  FREE_EYE_COLOURS,
  type FreeEyeColour,
  type Phenotype,
  phenotype,
} from "../../core/phenotype.ts";
import { reactionNorm, stepOf } from "../../core/reactionNorm.ts";
import type { Seed } from "../../core/rng.ts";
import { type CatPlan, planCat, samePlan } from "../../render/planCat.ts";
import { Cat } from "../../ui/cat/Cat.tsx";
import { CAT_PALETTE } from "../../ui/cat/catPalette.ts";
import { classOf } from "../../ui/classOf.ts";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import { type Language, LOCALES } from "../../ui/language.ts";
import { randomSeed } from "../../ui/randomSeed.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { genotypeMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import { RadioGroup } from "../../ui/widgets/RadioGroup.tsx";
import styles from "./BuilderApp.module.css";
import { catNotes } from "./catNotes.ts";
import { describeCat, eyeColourName } from "./describeCat.ts";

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
  /** The colour of the eyes where no locus decides it: the genetic background. */
  readonly eyeColour: FreeEyeColour;
}

/** The complements the builder offers. */
const COMPLEMENTS = ["XX", "XY", "XXY"] as const;

/** The cat of a choice: its phenotype and the plan of its drawing. */
function catOf(choice: Choice): { cat: Phenotype; plan: CatPlan } {
  const cat = phenotype(
    reactionNorm(choice.genotype),
    { seed: choice.seed },
    { eyeColour: choice.eyeColour },
  );
  return { cat, plan: planCat(cat, CAT_PALETTE) };
}

/** The first choice: the wild type, XY, gold eyes, and a new seed. */
function firstChoice(): Choice {
  return {
    genotype: wildType("XY"),
    spare: null,
    seed: randomSeed(),
    eyeColour: DEFAULT_BACKGROUND.eyeColour,
  };
}

/** The coat builder. */
export function BuilderApp({
  language,
  announcer,
}: BuilderAppProps): ReactElement {
  const [choice, setChoice] = useState(firstChoice);
  const catHeading = useId();
  const genotypeHeading = useId();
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

  const { eyes } = cat.norm;
  const notes = catNotes(cat, language);
  const reroll = say(builder["builder.reroll"]);

  return (
    <>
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
              />
            </div>
            {plan.seeded.length === 0 && (
              <p className={classOf(styles, "aside")}>
                {say(builder["builder.nothingDrawn"]).node}
              </p>
            )}
            {eyes.kind === "forced" ? (
              <p>
                {
                  say(builder["builder.eyes.forced"], {
                    colour: eyeColourName(eyes.colour, language),
                    genotype: genotypeMessage(
                      "C",
                      stepOf(cat.norm, "eyes").alleles.C ?? [],
                    ),
                  }).node
                }
              </p>
            ) : (
              <RadioGroup
                label={say(builder["builder.eyes.label"])}
                options={FREE_EYE_COLOURS.map((colour) => ({
                  value: colour,
                  label: eyeColourName(colour, language),
                }))}
                value={choice.eyeColour}
                onChange={(eyeColour) => {
                  change({ ...choice, eyeColour }, false);
                }}
                description={say(builder["builder.eyes.background"])}
              />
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
            <GenotypeEditor
              value={choice.genotype}
              spare={choice.spare}
              complements={COMPLEMENTS}
              language={language}
              onChange={(genotype, spare) => {
                change({ ...choice, genotype, spare }, false);
              }}
            />
          </section>
        </div>
      </main>
    </>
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
