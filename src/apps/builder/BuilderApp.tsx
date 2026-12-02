/**
 * The coat builder's screen (`docs/specs/apps/builder/screen.md`): the
 * genotype editor, the cat drawn from it at once, the notes, the gene
 * panel beside the editor, and, when the genotype leaves something to
 * chance, a row of four small cats of the same genotype under the cat,
 * each made the main cat by a press (section 9). No seed is shown.
 *
 * The page holds, once, what the user chose (`choice.ts`): the genotype
 * with its complement, the spare X, five seeds, the environments of the
 * main cat and of the four small ones, the entry of the breed menu under
 * the editor and the cat that menu replaced. The builder offers no choice
 * of what its loci do not decide, so the eyes no locus decides are a
 * fixed gold. The reaction norms, the phenotypes, the plans, the
 * description, the names of the small cats and the notes are made from
 * them on each render and never stored (`docs/architecture.md`,
 * invariant 3). Each action changes the state once and makes one
 * announcement.
 */
import {
  type ReactElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import breeds from "../../data/i18n/breeds.json";
import builder from "../../data/i18n/builder.json";
import genes from "../../data/i18n/genes.json";
import { type Genotype, wildType } from "../../core/genotype.ts";
import { type Phenotype, phenotype } from "../../core/phenotype.ts";
import type { LocusId } from "../../core/loci.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import type { Preset } from "../../core/presets.ts";
import type { Seed } from "../../core/rng.ts";
import { type CatPlan, planCat, samePlan } from "../../render/planCat.ts";
import { Cat } from "../../ui/cat/Cat.tsx";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { entryName, ratingMessage } from "../../ui/genotype/breedLine.ts";
import { BreedMenu } from "../../ui/genotype/BreedMenu.tsx";
import type { BreedData } from "../../ui/genotype/breedData.ts";
import { BREED_DATA_LOADER } from "../../ui/genotype/loadBreedData.ts";
import { classOf } from "../../ui/classOf.ts";
import { GenePanel } from "../../ui/genotype/GenePanel.tsx";
import { GenotypeEditor } from "../../ui/genotype/GenotypeEditor.tsx";
import type { Language } from "../../ui/language.ts";
import { randomSeeds } from "../../ui/randomSeed.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { delayedAnnouncer } from "../../ui/shell/delayedAnnouncer.ts";
import { AnnouncerContext } from "../../ui/shell/announcerContext.ts";
import { alleleMessage } from "../../ui/text/AlleleSymbol.tsx";
import { formatMessage, type Message } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import { PictureButton } from "../../ui/widgets/PictureButton.tsx";
import { homeHref } from "../../ui/siteLinks.ts";
import styles from "./BuilderApp.module.css";
import { catNotes } from "./catNotes.ts";
import {
  type Choice,
  chooseEntry,
  chooseNone,
  firstChoice,
  goBack,
  OTHER_PLACES,
  type OtherPlace,
  swapped,
  withGenotype,
  withOthers,
} from "./choice.ts";
import { otherCatName } from "./otherCats.ts";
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

/** A cat of a genotype in an environment: its phenotype and the plan of its drawing. */
function catOf(
  genotype: Genotype,
  seed: Seed,
): { cat: Phenotype; plan: CatPlan } {
  const cat = phenotype(reactionNorm(genotype), { seed });
  return { cat, plan: planCat(cat, catPalette()) };
}

/** The plan of the main cat of a choice. */
function mainPlan(choice: Choice): CatPlan {
  return catOf(choice.genotype, choice.seed).plan;
}

/**
 * How long the announcement of a choice in the breed menu waits for the
 * next one, in milliseconds: on Windows and Linux an arrow key on a
 * closed select is a choice, and a run of them is said once, the last
 * (decided by the session after the browser review, 2 December 2026).
 */
const CHOICE_ANNOUNCE_MS = 500;

/**
 * The first choice: the wild type, XY, which leaves nothing to chance
 * (section 7), and five new seeds in one call, the main cat's first.
 */
function startingChoice(): Choice {
  return firstChoice(
    wildType("XY"),
    null,
    randomSeeds(1 + OTHER_PLACES.length),
  );
}

/** The coat builder. */
export function BuilderApp({
  language,
  announcer,
}: BuilderAppProps): ReactElement {
  const [choice, setChoice] = useState(startingChoice);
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
  const othersAbout = useId();
  const othersSwap = useId();
  const othersNewAbout = useId();
  const editorHint = useId();
  const { cat, plan } = catOf(choice.genotype, choice.seed);
  // The row shows when the drawing has something the seed decided, which
  // depends on the genotype alone (section 9).
  const showsOthers = plan.seeded.length > 0;
  const say = formatMessageIn(language);
  // The control the user pressed to change the genotype, and where it
  // was in the window then (below).
  const anchor = useRef<{ element: Element; top: number } | null>(null);

  // On one column the row and "Why?" with its notes are above the
  // editor, so a press of a toggle that makes the row appear, or adds a
  // note inside an open "Why?", pushes the toggle down, out of the window
  // on a phone; one that removes them pulls it up. Scroll anchoring did
  // not keep it in place, in WebKit for the row nor in Chromium for a
  // note (71 px at 320 × 568). So after every change of the choice the
  // page scrolls by what the control moved, before the browser paints;
  // where it did not move, that is nothing.
  useLayoutEffect(() => {
    const held = anchor.current;
    anchor.current = null;
    if (held?.element.isConnected !== true) {
      return;
    }
    const moved = held.element.getBoundingClientRect().top - held.top;
    if (moved !== 0) {
      window.scrollBy(0, moved);
    }
  }, [choice]);

  /** "The cat changed." or "The cat looks the same.", by `samePlan`. */
  function catChange(next: CatPlan): Message {
    return say(
      samePlan(plan, next)
        ? builder["builder.announce.same"]
        : builder["builder.announce.changed"],
    );
  }

  /** Keeps where the focused control is, so that the page scrolls by what it moves (above). */
  function holdFocused(): void {
    const active = document.activeElement;
    if (active !== null) {
      anchor.current = {
        element: active,
        top: active.getBoundingClientRect().top,
      };
    }
  }

  /**
   * "There are now four other cats with this genotype.", when the row
   * appears from `from` to `next`; nothing otherwise (section 9).
   */
  function othersShown(from: CatPlan, next: CatPlan): string[] {
    return from.seeded.length === 0 && next.seeded.length > 0
      ? [say(builder["builder.announce.othersShown"]).text]
      : [];
  }

  /**
   * A change of the genotype, from a toggle of the editor: one
   * announcement, the toggle's new value and whether the cat changed,
   * "B (brown), first allele: b, chocolate. The cat looks the same.";
   * the first change after an entry of the breed menu was chosen says
   * that the genotype is no longer the breed's (breed-menu.md, section
   * 5); and, when the row appears, that there are now four other cats.
   * All five seeds are kept.
   */
  function changeGenotype(next: Choice, pressed: Message): void {
    const nextPlan = mainPlan(next);
    holdFocused();
    setChoice(next);
    const said = [
      say(builder["builder.announce.pressed"], {
        toggle: pressed,
        cat: catChange(nextPlan),
      }).text,
      ...(choice.entry !== null && next.entry === null
        ? [say(breeds["breeds.announce.left"]).text]
        : []),
      ...othersShown(plan, nextPlan),
    ];
    laterAnnouncer.cancel();
    announcer.announce(said.join(" "));
  }

  /** The entry `preset` applied to `from`, with its one announcement, said after a pause. */
  function applyEntry(preset: Preset, from: Choice): void {
    const next = chooseEntry(from, preset);
    const fromPlan = mainPlan(from);
    const nextPlan = mainPlan(next);
    holdFocused();
    setChoice(next);
    laterAnnouncer.announce(
      [
        say(breeds["breeds.announce.chosen"], {
          entry: entryName(preset, language),
          rating: ratingMessage(preset.rating, language),
          cat: say(
            samePlan(fromPlan, nextPlan)
              ? builder["builder.announce.same"]
              : builder["builder.announce.changed"],
          ),
        }).text,
        ...othersShown(fromPlan, nextPlan),
      ].join(" "),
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
    const nextPlan = mainPlan(next);
    holdFocused();
    setChoice(next);
    laterAnnouncer.cancel();
    announcer.announce(
      [
        say(breeds["breeds.announce.back"], { cat: catChange(nextPlan) }).text,
        ...othersShown(plan, nextPlan),
      ].join(" "),
    );
  }

  /** A press of the small cat at `place`: it and the main cat swap. */
  function swap(place: OtherPlace): void {
    const next = swapped(choice, place);
    const nextPlan = mainPlan(next);
    setChoice(next);
    laterAnnouncer.cancel();
    announcer.announce(
      say(builder["builder.announce.swapped"], {
        n: new Intl.NumberFormat(language).format(place + 1),
        cat: catChange(nextPlan),
      }).text,
    );
  }

  /** "Four other cats": four new seeds in one call; the main cat stays. */
  function drawOthers(): void {
    setChoice(withOthers(choice, randomSeeds(OTHER_PLACES.length)));
    laterAnnouncer.cancel();
    announcer.announce(say(builder["builder.announce.newOthers"]).text);
  }

  // The description of the editor's group, for screen readers alone: how
  // to change an allele, and what the info buttons do, by the words that
  // begin their names, "About locus…" (genotype-editor.md, section 7; the
  // visible line was removed at the owner's word, 2 December 2026).
  const editorDescription = say(genes["genes.editorHint"], {
    change: say(genes["genes.editorHint.click"]),
    where: say(genes["genes.editorHint.where"], {
      info: say(genes["genes.editorHint.button"]),
    }),
  }).text;
  const notes = catNotes(cat, language);
  // The small cats are made only when the row shows: none is drawn
  // otherwise, and their seeds wait in the choice.
  const others = showsOthers
    ? OTHER_PLACES.map((place) => ({
        place,
        ...catOf(choice.genotype, choice.others[place]),
      }))
    : [];

  return (
    <AnnouncerContext value={announcer}>
      <header className={classOf(styles, "header")}>
        <nav className={classOf(styles, "nav")}>
          <a href={homeHref(language)}>{say(builder["builder.home"]).node}</a>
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
            {/* The row of four small cats, "Four other cats", the line
                that says what they stand for and "Why?", all shown only
                when the genotype leaves something to chance; no line
                says when it leaves nothing (section 9). */}
            {showsOthers && (
              <div className={classOf(styles, "chance")}>
                <div className={classOf(styles, "othersStage")}>
                  <div
                    role="group"
                    aria-label={say(builder["builder.others.label"]).text}
                    aria-describedby={othersAbout}
                    className={classOf(styles, "others")}
                  >
                    {others.map((other) => (
                      <PictureButton
                        key={other.place}
                        name={otherCatName(
                          other.place,
                          other.cat,
                          other.plan,
                          language,
                        )}
                        describedBy={othersSwap}
                        onPress={() => {
                          swap(other.place);
                        }}
                      >
                        <Cat plan={other.plan} inButton />
                      </PictureButton>
                    ))}
                  </div>
                </div>
                {/* Read only as the description of the buttons that
                    name it: hidden, so that a screen reader's reading mode
                    does not read it as loose text; aria-describedby
                    still reads it. */}
                <span id={othersSwap} hidden>
                  {say(builder["builder.others.swap"]).node}
                </span>
                <div className={classOf(styles, "othersNew")}>
                  <Button
                    label={say(builder["builder.others.new"])}
                    onPress={drawOthers}
                    describedBy={othersNewAbout}
                  />
                  <span id={othersNewAbout} hidden>
                    {say(builder["builder.others.newAbout"]).node}
                  </span>
                </div>
                <div className={classOf(styles, "aside")}>
                  <p id={othersAbout}>
                    {say(builder["builder.others.about"]).node}
                  </p>
                  <details className={classOf(styles, "why")}>
                    <summary className={classOf(styles, "whySummary")}>
                      {say(builder["builder.others.why"]).node}
                    </summary>
                    <div className={classOf(styles, "whyText")}>
                      <p>
                        {
                          say(builder["builder.others.whyText"], {
                            W: alleleMessage("KIT", "W"),
                          }).node
                        }
                      </p>
                      {/* With the row, the notes are here, after the text
                        of "Why?", each its own paragraph (section 9,
                        "The notes inside Why?"). */}
                      {notes.map((note) => (
                        <p key={note.key}>{note.message.node}</p>
                      ))}
                    </div>
                  </details>
                </div>
              </div>
            )}
            {!showsOthers && notes.length > 0 && (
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
            {/* Hidden from everyone: read only as the group's description. */}
            <span id={editorHint} hidden>
              {editorDescription}
            </span>
            <GenotypeEditor
              value={choice.genotype}
              spare={choice.spare}
              complements={COMPLEMENTS}
              language={language}
              onChange={(genotype, spare, pressed) => {
                changeGenotype(withGenotype(choice, genotype, spare), pressed);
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
