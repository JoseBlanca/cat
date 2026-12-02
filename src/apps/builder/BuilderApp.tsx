/**
 * The coat builder's screen (`docs/specs/apps/builder/screen.md`): the
 * genotype editor, the cat drawn from it at once, the button that draws
 * another cat of the same genotype, the notes, and the gene panel beside
 * the editor. The seed is not shown: it is the state the button changes,
 * and what the link of piece 3 will carry.
 *
 * The page holds, once, what the user chose: the genotype with its
 * complement, the spare X, the seed (the environment), the entry of the
 * breed menu under the editor and the cat that menu replaced
 * (`choice.ts`). The builder
 * offers no choice of what its loci do not decide, so the eyes no locus
 * decides are a fixed gold. The reaction norm, the phenotype, the plan,
 * the description and the notes are made from them on each render and
 * never stored (`docs/architecture.md`, invariant 3). Each action changes
 * the state once and makes one announcement.
 */
import { type ReactElement, useEffect, useId, useRef, useState } from "react";
import breeds from "../../data/i18n/breeds.json";
import builder from "../../data/i18n/builder.json";
import genes from "../../data/i18n/genes.json";
import { wildType } from "../../core/genotype.ts";
import { type Phenotype, phenotype } from "../../core/phenotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import type { Preset } from "../../core/presets.ts";
import { type CatPlan, planCat, samePlan } from "../../render/planCat.ts";
import { Cat } from "../../ui/cat/Cat.tsx";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { CAT_PALETTE } from "../../ui/cat/catPalette.ts";
import { entryName, ratingMessage } from "../../ui/genotype/breedLine.ts";
import { BreedMenu } from "../../ui/genotype/BreedMenu.tsx";
import type { BreedData } from "../../ui/genotype/breedData.ts";
import { BREED_DATA_LOADER } from "../../ui/genotype/loadBreedData.ts";
import { classOf } from "../../ui/classOf.ts";
import { GenePanel } from "../../ui/genotype/GenePanel.tsx";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import type { Language } from "../../ui/language.ts";
import { randomSeed } from "../../ui/randomSeed.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { delayedAnnouncer } from "../../ui/shell/delayedAnnouncer.ts";
import { AnnouncerContext } from "../../ui/shell/announcerContext.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import { InfoIcon } from "../../ui/widgets/InfoIcon.tsx";
import { ScreenReaderOnly } from "../../ui/widgets/ScreenReaderOnly.tsx";
import styles from "./BuilderApp.module.css";
import { catNotes } from "./catNotes.ts";
import {
  type Choice,
  chooseEntry,
  chooseNone,
  edit,
  goBack,
  reroll as withSeed,
} from "./choice.ts";
import { BREED_LIST } from "./breedList.ts";

/** What the screen is drawn with. */
export interface BuilderAppProps {
  /** The language the page is shown in. */
  readonly language: Language;
  /** The page's status region, where each action is announced. */
  readonly announcer: Announcer;
}

/** What the gene panel shows. */
interface PanelState {
  /** The locus the user moved to last; null before any. */
  readonly locus: LocusId | null;
  /** The presses of an info button so far, each a request to focus the panel. */
  readonly focusRequests: number;
}

/**
 * The complements the builder offers, in the order its toggle goes
 * through them: the first cat is XY, so one press gives a female
 * (`genotype-editor.md`, amendment D).
 */
const COMPLEMENTS = ["XY", "XX", "XXY"] as const;

/** The cat of a choice: its phenotype and the plan of its drawing. */
function catOf(choice: Choice): { cat: Phenotype; plan: CatPlan } {
  const cat = phenotype(reactionNorm(choice.genotype), { seed: choice.seed });
  return { cat, plan: planCat(cat, CAT_PALETTE) };
}

/**
 * How long the announcement of a choice in the breed menu waits for the
 * next one, in milliseconds: on Windows and Linux an arrow key on a
 * closed select is a choice, and a run of them is said once, the last
 * (decided by the session after the browser review, 2 December 2026).
 */
const CHOICE_ANNOUNCE_MS = 500;

/** The first choice: the wild type, XY, a new seed, "No breed", and no cat before. */
function firstChoice(): Choice {
  return {
    genotype: wildType("XY"),
    spare: null,
    seed: randomSeed(),
    entry: null,
    before: null,
  };
}

/** The coat builder. */
export function BuilderApp({
  language,
  announcer,
}: BuilderAppProps): ReactElement {
  const [choice, setChoice] = useState(firstChoice);
  const [laterAnnouncer] = useState(() =>
    delayedAnnouncer(announcer, CHOICE_ANNOUNCE_MS),
  );
  // A pending announcement is dropped with the page.
  useEffect(
    () => () => {
      laterAnnouncer.cancel();
    },
    [laterAnnouncer],
  );
  // The breed data, loaded when the menu is first used; the entry chosen
  // while it loads, applied when it arrives; and whether the last download
  // failed (breed-menu.md, section 8). State of the screen, not of the cat.
  const [breedData, setBreedData] = useState<BreedData | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // The choice and the pending entry as last drawn, for the download's
  // callbacks, which run after the render that started them.
  const latest = useRef({ choice, pending });
  useEffect(() => {
    latest.current = { choice, pending };
  });
  // Whether a download runs, so that its callbacks are attached once.
  const loading = useRef(false);
  // The locus the gene panel shows is state of the screen: nothing else
  // needs it, and a reload may lose it (genotype-editor.md, section 7).
  const [panel, setPanel] = useState<PanelState>({
    locus: null,
    focusRequests: 0,
  });
  const catHeading = useId();
  const genotypeHeading = useId();
  const rerollAbout = useId();
  const rerollNothing = useId();
  const editorHint = useId();
  const { cat, plan } = catOf(choice);
  const say = formatMessageIn(language);

  /**
   * Makes one change of the choice, and announces whether the cat changed
   * or looks the same, by `samePlan`: a masked allele changed, or a press
   * of the button drew the same cat again. A press of a toggle of the
   * editor names its new value first, "B (brown), first allele: b,
   * chocolate. The cat looks the same.", in the same one announcement.
   */
  function change(next: Choice, pressed: Message | null): void {
    setChoice(next);
    const cat = catChange(next);
    // The first change of the editor after an entry was chosen says that
    // the genotype is no longer the breed's (breed-menu.md, section 5).
    const left =
      pressed !== null && choice.entry !== null && next.entry === null
        ? ` ${say(breeds["breeds.announce.left"]).text}`
        : "";
    laterAnnouncer.cancel();
    announcer.announce(
      pressed === null
        ? cat.text
        : say(builder["builder.announce.pressed"], { toggle: pressed, cat })
            .text + left,
    );
  }

  /** "The cat changed." or "The cat looks the same.", from this cat to the next. */
  function catChange(next: Choice): Message {
    return say(
      samePlan(plan, catOf(next).plan)
        ? builder["builder.announce.same"]
        : builder["builder.announce.changed"],
    );
  }

  /** The entry `id` applied to `from`, with its one announcement, said after a pause. */
  function applyEntry(preset: Preset, from: Choice): void {
    const next = chooseEntry(from, preset);
    setChoice(next);
    laterAnnouncer.announce(
      say(breeds["breeds.announce.chosen"], {
        entry: entryName(preset, language),
        rating: ratingMessage(preset.rating, language),
        cat: say(
          samePlan(catOf(from).plan, catOf(next).plan)
            ? builder["builder.announce.same"]
            : builder["builder.announce.changed"],
        ),
      }).text,
    );
  }

  /**
   * Starts the download of the breed data, once while it runs: on its
   * arrival, applies the entry chosen meanwhile; on a failure with a
   * choice waiting, drops the choice and says why. A failure is not kept,
   * so the next use of the menu tries again.
   */
  function warm(): void {
    if (breedData !== null || loading.current) return;
    loading.current = true;
    BREED_DATA_LOADER.load().then(
      (data) => {
        loading.current = false;
        setBreedData(data);
        const waiting = latest.current;
        if (waiting.pending === null) return;
        setPending(null);
        const preset = data.presets.get(waiting.pending);
        if (preset === undefined) {
          throw new Error(
            `cat_coat defect: no entry ${waiting.pending} in presets.json.`,
          );
        }
        applyEntry(preset, waiting.choice);
      },
      () => {
        loading.current = false;
        if (latest.current.pending === null) return;
        setPending(null);
        setLoadFailed(true);
        laterAnnouncer.cancel();
        announcer.announce(say(breeds["breeds.loadFailed"]).text);
      },
    );
  }

  /** An entry of the breed menu chosen by its id, or "No breed": one change, one announcement. */
  function choose(entry: string | null): void {
    setLoadFailed(false);
    if (entry === null) {
      // "No breed" changes nothing but the menu, and says so once.
      setPending(null);
      setChoice(chooseNone(choice));
      laterAnnouncer.announce(say(breeds["breeds.announce.none"]).text);
      return;
    }
    const preset = breedData?.presets.get(entry);
    if (preset === undefined) {
      // The data has not arrived: the selects show the choice, which is
      // applied when it does.
      setPending(entry);
      warm();
      return;
    }
    setPending(null);
    applyEntry(preset, choice);
  }

  /** "Back to the cat before": one change, one announcement. */
  function back(): void {
    const next = goBack(choice);
    setChoice(next);
    laterAnnouncer.cancel();
    announcer.announce(
      say(breeds["breeds.announce.back"], { cat: catChange(next) }).text,
    );
  }

  // The info buttons' icon, as the hint above the editor draws it, read
  // as the words that begin their names, "About locus…".
  const infoWords = say(genes["genes.editorHint.button"]);
  const infoIcon: Message = {
    node: (
      <>
        <InfoIcon size="inline" />
        <ScreenReaderOnly>{infoWords.node}</ScreenReaderOnly>
      </>
    ),
    text: infoWords.text,
  };
  const notes = catNotes(cat, language);
  const reroll = say(builder["builder.reroll"]);
  // When the genotype leaves nothing to chance, the button is inactive,
  // which is itself the lesson (use case B2).
  const nothingToChance = plan.seeded.length === 0;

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
            <div className={classOf(styles, "rerollRow")}>
              <Button
                label={reroll}
                inactive={nothingToChance}
                onPress={() => {
                  change(withSeed(choice, randomSeed()), null);
                }}
                describedBy={
                  nothingToChance
                    ? `${rerollNothing} ${rerollAbout}`
                    : rerollAbout
                }
              />
              {/* The reason is for screen readers: the owner chose colour
                  alone on the screen. */}
              <ScreenReaderOnly id={rerollNothing}>
                {say(builder["builder.reroll.nothing"]).node}
              </ScreenReaderOnly>
            </div>
            {/* What the button stands for, in one sentence that describes
                it, and the rest behind "Why?", the browser's own
                disclosure (screen.md, section 1). */}
            <div className={classOf(styles, "aside")}>
              <p id={rerollAbout}>
                {say(builder["builder.reroll.about"]).node}
              </p>
              <details className={classOf(styles, "why")}>
                <summary className={classOf(styles, "whySummary")}>
                  {say(builder["builder.reroll.why"]).node}
                </summary>
                <p>
                  {
                    say(builder["builder.reroll.whyText"], {
                      W: alleleMessage("KIT", "W"),
                    }).node
                  }
                </p>
              </details>
            </div>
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
            {/* How to change an allele, by the pointer the device has,
                and where the explanation is, by the width: the buttons'
                icon drawn in the line, read as the words of their names.
                Of each pair, the part the screen does not use is not
                drawn. The line describes the editor's group. */}
            <p id={editorHint} className={classOf(styles, "hint")}>
              {
                say(genes["genes.editorHint"], {
                  change: {
                    node: (
                      <>
                        <span className={classOf(styles, "hintClick")}>
                          {say(genes["genes.editorHint.click"]).node}
                        </span>
                        <span className={classOf(styles, "hintTap")}>
                          {say(genes["genes.editorHint.tap"]).node}
                        </span>
                      </>
                    ),
                    text: say(genes["genes.editorHint.click"]).text,
                  },
                  where: {
                    node: (
                      <>
                        <span className={classOf(styles, "hintWide")}>
                          {
                            say(genes["genes.editorHint.wide"], {
                              info: infoIcon,
                            }).node
                          }
                        </span>
                        <span className={classOf(styles, "hintNarrow")}>
                          {
                            say(genes["genes.editorHint.narrow"], {
                              info: infoIcon,
                            }).node
                          }
                        </span>
                      </>
                    ),
                    text: say(genes["genes.editorHint.wide"], {
                      info: infoIcon,
                    }).text,
                  },
                }).node
              }
            </p>
            <GenotypeEditor
              value={choice.genotype}
              spare={choice.spare}
              complements={COMPLEMENTS}
              language={language}
              onChange={(genotype, spare, pressed) => {
                change(edit(choice, genotype, spare), pressed);
              }}
              describedBy={editorHint}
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
            <BreedMenu
              breeds={BREED_LIST}
              shown={pending ?? choice.entry}
              applied={
                choice.entry === null
                  ? null
                  : (breedData?.presets.get(choice.entry) ?? null)
              }
              data={breedData}
              failed={loadFailed}
              canGoBack={choice.before !== null}
              onWarm={warm}
              onChoose={choose}
              onBack={back}
              language={language}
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
