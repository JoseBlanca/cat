/**
 * The cross simulator, at /cat_coat/cross/ (`docs/specs/apps/cross/screen.md`;
 * the design `docs/designs/cross-simulator.md`): a mother and a father,
 * each set with the genotype editor and a breed menu; the view of the
 * classes, by phenotype or by genotype, and what to show, the expected
 * proportions or a random sample; the table of the classes of kittens,
 * at the loci they can differ at, or past 16 classes their number; the
 * download of the table as a CSV file; the fixed loci, the notes, the
 * note on linkage and the help.
 *
 * The page holds, once (`docs/architecture.md`, invariant 3), the two
 * genotypes in the order that is their phase, each breed menu's entry,
 * the view, what to show, the last valid sample size and the sample's
 * seed. The offspring, the counts, the drawings and the file are made
 * from them by the core and never kept (screen spec, section 3).
 */
import {
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  type CrossError,
  MAX_SAMPLE,
  type Offspring,
  offspring,
  type Parents,
  phased,
  sampleCounts,
  sampler,
  type View,
} from "../../core/cross.ts";
import {
  type Genotype,
  wildType,
  withComplement,
} from "../../core/genotype.ts";
import type { Preset } from "../../core/presets.ts";
import type { Result } from "../../core/result.ts";
import type { Seed } from "../../core/rng.ts";
import { classOf } from "../../ui/classOf.ts";
import { drawingFailed, onDrawingFailure } from "../../ui/cat/catLoader.ts";
import { BREED_LIST } from "../../ui/genotype/breedList.ts";
import type { BreedData } from "../../ui/genotype/breedData.ts";
import { BREED_DATA_LOADER } from "../../ui/genotype/loadBreedData.ts";
import type { Language } from "../../ui/language.ts";
import { randomSeeds } from "../../ui/randomSeed.ts";
import type { Announcer } from "../../ui/shell/announcer.ts";
import { delayedAnnouncer } from "../../ui/shell/delayedAnnouncer.ts";
import { homeHref } from "../../ui/siteLinks.ts";
import { entryName } from "../../ui/genotype/breedLine.ts";
import {
  joinMessages,
  type Message,
  plainMessage,
} from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import { NumberField } from "../../ui/widgets/NumberField.tsx";
import { RadioGroup } from "../../ui/widgets/RadioGroup.tsx";
import styles from "./CrossApp.module.css";
import { saveFile } from "./saveFile.ts";
import { crossFile } from "./crossFile.ts";
import {
  type CrossWords,
  crossWords,
  fixedWords,
  sayCount,
  tableNotes,
  wholeNumber,
} from "./crossWords.tsx";
import { MAX_ROWS, OffspringTable, type Sample } from "./OffspringTable.tsx";
import {
  type ParentActions,
  ParentColumn,
  type ParentRole,
  phaseWords,
} from "./ParentColumn.tsx";

/** What the page is drawn with. */
export interface CrossAppProps {
  readonly language: Language;
  /** The page's status region. */
  readonly announcer: Announcer;
}

/** What is shown: the expected proportions, or a random sample. */
type Show = "expected" | "sample";

/** One parent: its genotype, in the order that is its phase, and its breed menu's entry. */
interface Parent {
  readonly genotype: Genotype;
  /** The entry applied; null when none, or once an allele changed. */
  readonly entry: string | null;
}

/** What the user chose, held once. */
interface CrossState {
  readonly mother: Parent;
  readonly father: Parent;
  /** The classes, by phenotype or by genotype. */
  readonly view: View;
  readonly show: Show;
  /** The last valid sample size. */
  readonly size: number;
  readonly seed: Seed;
}

/** How long after the last change the result is announced (screen spec, section 6). */
const ANNOUNCE_MS = 300;

/** The kittens of a large sample drawn in one frame. */
const SAMPLE_PIECE = 1000;

/** The sample size on first open (screen spec, section 1). */
const FIRST_SIZE = 100;

/**
 * The first cross: both parents a/a B/b D/d, wild type elsewhere, the
 * mother o/o and the father o/Y; by phenotype, the expected proportions:
 * 9/16, 3/16, 3/16, 1/16, solid black, blue, chocolate and lilac kittens
 * (screen spec, section 1, "First open").
 */
function firstState(seed: Seed): CrossState {
  const parent = (complement: "XX" | "XY"): Parent => {
    const wild = wildType(complement);
    return {
      genotype: {
        ...wild,
        autosomes: {
          ...wild.autosomes,
          A: ["a", "a"],
          B: ["B", "b"],
          D: ["D", "d"],
        },
      },
      entry: null,
    };
  };
  return {
    mother: parent("XX"),
    father: parent("XY"),
    view: "phenotype",
    show: "expected",
    size: FIRST_SIZE,
    seed,
  };
}

/**
 * A parent from a breed's entry, which the data gives as a male: the
 * mother made XX by the core's change of complement, which copies the X,
 * so that she is homozygous at O (screen spec, section 1).
 */
function presetParent(role: ParentRole, preset: Preset): Parent {
  return {
    genotype: withComplement(
      preset.genotype,
      role === "mother" ? "XX" : "XY",
      null,
    ).genotype,
    entry: preset.id,
  };
}

/** The id of the heading of the kittens, which the link after the controls leads to. */
const RESULTS_ID = "kittens";

/** A size not taken as typed: set to the nearest of 1 and 10,000, or kept for an empty field. */
interface SizeNote {
  readonly kind: "set" | "kept";
  readonly size: number;
}

/** A breed chosen while its data downloads, and the parent's genotype then. */
interface Pending {
  readonly entry: string;
  readonly from: Genotype;
}

/** The parents as the core takes them, the order of their pairs their phase. */
function parentsOf(state: CrossState): Parents {
  return {
    mother: phased(state.mother.genotype),
    father: phased(state.father.genotype),
  };
}

/** The last offspring made, by what it was made from. */
let lastOffspring: {
  readonly key: string;
  readonly result: Result<Offspring, CrossError>;
} | null = null;

/**
 * The offspring of `p` in `view`, made once for a change: the handler
 * that announces the result and the render that draws it ask for the
 * same, and a cross at the cap takes several milliseconds.
 */
function offspringOf(p: Parents, view: View): Result<Offspring, CrossError> {
  const key = `${view}${JSON.stringify(p)}`;
  if (lastOffspring?.key === key) return lastOffspring.result;
  const result = offspring(p, view);
  lastOffspring = { key, result };
  return result;
}

/**
 * What a sample is drawn from: the view and its classes, the size, the
 * seed and the parents. A sample counted is kept, and announced, only for
 * the key it was asked for.
 */
function sampleKeyOf(state: CrossState): string {
  const parents = parentsOf(state);
  const result = offspringOf(parents, state.view);
  const classesKey = result.ok
    ? result.value.classes.map((c) => c.key).join(",")
    : "";
  return `${state.view}|${classesKey}|${String(state.size)}|${String(state.seed)}|${JSON.stringify(parents)}`;
}

/** What the status region says of a state's result (screen spec, section 6). */
function resultWords(state: CrossState, words: CrossWords): Message {
  const result = offspringOf(parentsOf(state), state.view);
  if (!result.ok) {
    const count = wholeNumber(result.error.count, words.language);
    return state.view === "genotype"
      ? words.say("cross.announce.tooMany", { count })
      : words.say("cross.announce.tooMany.phenotype", { count });
  }
  const { length } = result.value.classes;
  const count = wholeNumber(length, words.language);
  if (length === 1) return words.say("cross.announce.one");
  return length > MAX_ROWS
    ? words.say("cross.announce.many", { count })
    : words.say("cross.announce.classes", { count });
}

/** The cross simulator. */
export function CrossApp({ language, announcer }: CrossAppProps): ReactElement {
  const [state, setState] = useState<CrossState>(() => {
    const [seed] = randomSeeds(1);
    return firstState(seed ?? 1);
  });
  const [breedData, setBreedData] = useState<BreedData | null>(null);
  const [breedFailed, setBreedFailed] = useState(false);
  // A breed chosen before the breed data arrived, with the genotype of the
  // parent when it was chosen: applied on arrival only if the parent is
  // still that genotype, so that an edit made meanwhile is kept.
  const [pending, setPending] = useState<
    Readonly<Record<ParentRole, Pending | null>>
  >({ mother: null, father: null });
  const [later] = useState(() => delayedAnnouncer(announcer, ANNOUNCE_MS));
  // What the page said of the last size typed, when it was not taken as it was.
  const [sizeNote, setSizeNote] = useState<SizeNote | null>(null);
  // Whether the browser refused to make the file at the last press.
  const [downloadRefused, setDownloadRefused] = useState(false);
  // Whether the code that draws the cats could not be downloaded.
  const drawingsFailed = useSyncExternalStore(onDrawingFailure, drawingFailed);
  // The last large sample drawn, by the key of what it was drawn from.
  const [sample, setSample] = useState<Sample | null>(null);
  // The state, the entries waiting for the breed data, the language and the
  // change of the last render, for the handlers of a download that ends
  // later: a language switched meanwhile names the breed in the new one.
  const latest = useRef({ state, pending, language, change });
  useEffect(() => {
    latest.current = { state, pending, language, change };
  });
  const loading = useRef(false);
  // The key of the large sample to announce when it has been counted; a
  // sample of another key, its counting abandoned for another change, is
  // never announced (screen spec, section 6).
  const announceKey = useRef<string | null>(null);
  const viewsAbout = useId();
  const notesId = useId();
  const downloadHint = useId();

  // One object per language: the rows of the table are memoized on it.
  const words = useMemo(() => crossWords(language), [language]);
  const { say } = words;

  /**
   * A change of what the result is made from: one update, and one
   * announcement after a pause, which starts with what the user did when
   * it is given: a toggle's new name, a phase, a breed (screen spec,
   * section 5).
   */
  function change(next: CrossState, action: Message | null = null): void {
    setState(next);
    const result = resultWords(next, words);
    later.announce(
      action === null
        ? result.text
        : say("cross.announce.after", {
            action: plainMessage(action.text.replace(/\.$/, "")),
            result,
          }).text,
    );
  }

  function setParent(
    role: ParentRole,
    parent: Parent,
    action: Message | null = null,
  ): void {
    change({ ...state, [role]: parent }, action);
  }

  function applyPreset(role: ParentRole, preset: Preset): void {
    setParent(role, presetParent(role, preset), entryName(preset, language));
  }

  /** Starts the download of the breed data, once while it runs. */
  function warm(): void {
    if (breedData !== null || loading.current) return;
    loading.current = true;
    BREED_DATA_LOADER.load().then(
      (data) => {
        loading.current = false;
        setBreedData(data);
        const {
          pending: chosen,
          state: before,
          language: now,
        } = latest.current;
        setPending({ mother: null, father: null });
        let next = before;
        const names: Message[] = [];
        for (const role of ["mother", "father"] as const) {
          const waiting = chosen[role];
          const preset =
            waiting === null ? undefined : data.presets.get(waiting.entry);
          if (
            waiting !== null &&
            preset !== undefined &&
            before[role].genotype === waiting.from
          ) {
            next = { ...next, [role]: presetParent(role, preset) };
            names.push(entryName(preset, now));
          }
        }
        if (next !== before) {
          latest.current.change(next, joinMessages(names, "; "));
        }
      },
      () => {
        loading.current = false;
        setPending({ mother: null, father: null });
        setBreedFailed(true);
      },
    );
  }

  function choose(role: ParentRole, entry: string | null): void {
    setBreedFailed(false);
    if (entry === null) {
      setPending((waiting) => ({ ...waiting, [role]: null }));
      setParent(role, { ...state[role], entry: null });
      return;
    }
    const preset = breedData?.presets.get(entry);
    if (preset === undefined) {
      setPending((waiting) => ({
        ...waiting,
        [role]: { entry, from: state[role].genotype },
      }));
      warm();
      return;
    }
    setPending((waiting) => ({ ...waiting, [role]: null }));
    applyPreset(role, preset);
  }

  /** The swap of the alleles of L between a parent's two chromosomes B1. */
  function swapPhase(role: ParentRole): void {
    const { genotype } = state[role];
    const [first, second] = genotype.autosomes.L;
    const next: Genotype = {
      ...genotype,
      autosomes: { ...genotype.autosomes, L: [second, first] },
    };
    setParent(role, { genotype: next, entry: null }, phaseWords(next, words));
  }

  /** A change of a parent's editor: it drops a breed still waiting for its data. */
  function setGenotype(
    role: ParentRole,
    genotype: Genotype,
    pressed: Message,
  ): void {
    setPending((waiting) => ({ ...waiting, [role]: null }));
    setParent(role, { genotype, entry: null }, pressed);
  }

  /**
   * A size typed in the field: a whole number from 1 to 10,000 is the new
   * size; one out of range is set to the nearest, and an empty field
   * keeps the last; each of the two is said under the field and in the
   * status region (screen spec, section 2).
   */
  function setSize(typed: number): void {
    if (Number.isNaN(typed)) {
      const note: SizeNote = { kind: "kept", size: state.size };
      setSizeNote(note);
      announcer.announce(sizeWords(note).text);
      return;
    }
    const size = Math.min(MAX_SAMPLE, Math.max(1, Math.round(typed)));
    const next = { ...state, size };
    setState(next);
    if (size === typed) {
      setSizeNote(null);
      if (size !== state.size) announceSample(next);
      return;
    }
    const note: SizeNote = { kind: "set", size };
    setSizeNote(note);
    announcer.announce(sizeWords(note).text);
  }

  function sizeWords(note: SizeNote): Message {
    const values = {
      max: wholeNumber(MAX_SAMPLE, language),
      size: wholeNumber(note.size, language),
    };
    return note.kind === "set"
      ? say("cross.sample.size.set", values)
      : sayCount(words, "cross.sample.size.kept", note.size, values);
  }

  // What the user can do to a parent, one object for the page's life, so
  // that the editors are not drawn again by a change elsewhere; it calls
  // the handlers of the last render.
  const handlers = useRef({ warm, choose, setGenotype, swapPhase });
  useEffect(() => {
    handlers.current = { warm, choose, setGenotype, swapPhase };
  });
  const [actions] = useState<ParentActions>(() => ({
    warm: () => {
      handlers.current.warm();
    },
    choose: (role, entry) => {
      handlers.current.choose(role, entry);
    },
    setGenotype: (role, genotype, pressed) => {
      handlers.current.setGenotype(role, genotype, pressed);
    },
    swap: (role) => {
      handlers.current.swapPhase(role);
    },
  }));

  /** "New sample of 10,000 kittens." */
  function sampleAnnouncement(size: number): string {
    return sayCount(words, "cross.announce.sample", size, {
      n: wholeNumber(size, language),
    }).text;
  }

  /**
   * The announcement of the sample of `next`, after an action that shows
   * a new one: "New sample", choosing the sample, a valid size. A small
   * sample is there at once, and said at once; a large one is said when
   * its last piece is counted, if it is still the one asked for.
   */
  function announceSample(next: CrossState): void {
    later.cancel();
    if (!offspringOf(parentsOf(next), next.view).ok) return;
    if (next.size <= SAMPLE_PIECE) {
      announceKey.current = null;
      announcer.announce(sampleAnnouncement(next.size));
    } else {
      announceKey.current = sampleKeyOf(next);
    }
  }

  /** A new seed, and its sample said. */
  function newSample(): void {
    const [seed] = randomSeeds(1);
    const next = { ...state, seed: seed ?? state.seed };
    setState(next);
    announceSample(next);
  }

  // Made again only when what they are made from changes: a new sample
  // or another thing to show keeps the same offspring.
  const { mother, father } = state;
  const parents = useMemo(
    () => ({
      mother: phased(mother.genotype),
      father: phased(father.genotype),
    }),
    [mother.genotype, father.genotype],
  );
  const result = useMemo(
    () => offspringOf(parents, state.view),
    [parents, state.view],
  );
  const grouped = result.ok ? result.value : null;
  const sampleKey = sampleKeyOf(state);
  const wantsSample = grouped !== null && state.show === "sample";
  // A small sample is drawn at once, once per what it is drawn from; a
  // large one in pieces, one per frame, by the effect below.
  const small = state.size <= SAMPLE_PIECE;
  const smallSample = useMemo(
    (): Sample | null =>
      grouped === null || !small || !wantsSample
        ? null
        : {
            counts: sampleCounts(parents, grouped, state.size, state.seed),
            size: state.size,
            key: sampleKey,
          },
    [grouped, small, wantsSample, parents, state.size, state.seed, sampleKey],
  );
  // The sample of what is chosen now, or null while it is being counted:
  // never the counts of another sample against these proportions.
  const current: Sample | null = !wantsSample
    ? null
    : small
      ? smallSample
      : sample?.key === sampleKey
        ? sample
        : null;
  const sampling = wantsSample && current === null;

  // The pieces of a large sample, each in a frame of its own: 1,000
  // kittens a frame kept each frame of a new sample of 10,000 under 50 ms
  // in Chromium slowed six times (phase 3 of the plan).
  useEffect(() => {
    if (!sampling) return undefined;
    const pieces = sampler(parents, grouped, state.seed);
    const size = state.size;
    // The first piece waits one frame, so that it never shares a frame
    // with the classes of a cross at the cap: together they took 49 to 54
    // ms in Chromium slowed six times (phase 4 of the plan).
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(step);
    });
    function step(): void {
      pieces.draw(Math.min(SAMPLE_PIECE, size - pieces.drawn()));
      if (pieces.drawn() < size) {
        frame = requestAnimationFrame(step);
      } else {
        setSample({ key: sampleKey, counts: pieces.counts(), size });
        if (announceKey.current === sampleKey) {
          announceKey.current = null;
          announcer.announce(
            sayCount(words, "cross.announce.sample", size, {
              n: wholeNumber(size, words.language),
            }).text,
          );
        }
      }
    }
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [
    sampling,
    sampleKey,
    parents,
    grouped,
    state.seed,
    state.size,
    announcer,
    words,
  ]);

  /**
   * The download: the file of the table as it is shown, made now from the
   * offspring and the sample the page has, and its name said in the
   * status region (screen spec, sections 5 and 6).
   */
  function download(): void {
    if (grouped === null) return;
    const file = crossFile({
      offspring: grouped,
      sample: current,
      mother: state.mother.genotype,
      father: state.father.genotype,
      words,
    });
    const saved = saveFile(file);
    later.cancel();
    setDownloadRefused(!saved.ok);
    announcer.announce(
      saved.ok
        ? say("cross.announce.download", { file: file.name }).text
        : say("cross.download.failed").text,
    );
  }

  const notes = grouped === null ? [] : tableNotes(grouped);
  // The lines in the disclosure under the table: on the drawings, when they
  // are shown and could be downloaded; on chance, by phenotype.
  const drawingNote =
    grouped !== null && grouped.classes.length <= MAX_ROWS && !drawingsFailed;
  const chanceNote = grouped !== null && state.view === "phenotype";
  const fixed = grouped === null ? null : fixedWords(grouped, words);

  return (
    <>
      <header className={classOf(styles, "header")}>
        <nav className={classOf(styles, "nav")}>
          <a href={homeHref(language)}>{say("cross.home").node}</a>
        </nav>
      </header>
      <main className={classOf(styles, "main")}>
        {/* Focusable, so that Close of the error bar can give it the focus. */}
        <h1 tabIndex={-1}>{say("cross.heading").node}</h1>
        <p className={classOf(styles, "intro")}>{say("cross.intro").node}</p>
        <details className={classOf(styles, "help")}>
          <summary className={classOf(styles, "helpSummary")}>
            {say("cross.help.heading").node}
          </summary>
          <p>{say("cross.help.body").node}</p>
          <p>{say("cross.help.views").node}</p>
        </details>

        <div className={classOf(styles, "parents")}>
          {(["mother", "father"] as const).map((role) => {
            const parent = state[role];
            const applied =
              parent.entry === null
                ? null
                : (breedData?.presets.get(parent.entry) ?? null);
            return (
              <ParentColumn
                key={role}
                role={role}
                genotype={parent.genotype}
                breeds={BREED_LIST}
                shown={pending[role]?.entry ?? parent.entry}
                applied={applied}
                breedData={breedData}
                breedFailed={breedFailed}
                actions={actions}
                words={words}
              />
            );
          })}
        </div>
        <p className={classOf(styles, "muted")}>
          {say("cross.parents.note").node}
        </p>

        <div className={classOf(styles, "choices")}>
          <div className={classOf(styles, "radios")}>
            <div className={classOf(styles, "view")}>
              <RadioGroup
                label={say("cross.view.classes")}
                options={[
                  { value: "phenotype", label: say("cross.view.phenotype") },
                  { value: "genotype", label: say("cross.view.genotype") },
                ]}
                value={state.view}
                onChange={(view) => {
                  change({ ...state, view });
                }}
                describedBy={viewsAbout}
              />
              <dl id={viewsAbout} className={classOf(styles, "viewsAbout")}>
                <dt>{say("cross.view.phenotype").node}</dt>
                <dd>{say("cross.view.phenotype.about").node}</dd>
                <dt>{say("cross.view.genotype").node}</dt>
                <dd>{say("cross.view.genotype.about").node}</dd>
              </dl>
            </div>
            <div className={classOf(styles, "view")}>
              <RadioGroup
                label={say("cross.view.heading")}
                options={[
                  { value: "expected", label: say("cross.view.expected") },
                  { value: "sample", label: say("cross.view.sample") },
                ]}
                value={state.show}
                onChange={(show) => {
                  const next = { ...state, show };
                  setState(next);
                  // Going back to the proportions says nothing: the
                  // classes have not changed (screen spec, section 6).
                  if (show === "sample") announceSample(next);
                }}
              />
              {state.show === "sample" && (
                <div className={classOf(styles, "sampleControls")}>
                  <NumberField
                    label={say("cross.sample.size")}
                    value={state.size}
                    language={language}
                    description={say("cross.sample.size.range", {
                      max: wholeNumber(MAX_SAMPLE, language),
                    })}
                    onChange={setSize}
                  />
                  {sizeNote !== null && (
                    <p className={classOf(styles, "muted")}>
                      {sizeWords(sizeNote).node}
                    </p>
                  )}
                  <Button
                    label={say("cross.sample.new")}
                    onPress={newSample}
                    inactive={sampling}
                  />

                  <p className={classOf(styles, "muted")}>
                    {say("cross.sample.note").node}
                  </p>
                </div>
              )}
            </div>
          </div>
          {/* On a phone the table lies far below the controls. */}
          <p>
            <a href={`#${RESULTS_ID}`}>{say("cross.results.link").node}</a>
          </p>
        </div>

        <section
          aria-labelledby={RESULTS_ID}
          className={classOf(styles, "results")}
        >
          <h2
            id={RESULTS_ID}
            tabIndex={-1}
            className={classOf(styles, "sectionHeading")}
          >
            {say("cross.results.heading").node}
          </h2>
          {grouped === null ? (
            <p className={classOf(styles, "warning")}>
              {
                say(
                  state.view === "genotype"
                    ? "cross.tooMany"
                    : "cross.tooMany.phenotype",
                  {
                    count: wholeNumber(
                      result.ok ? 0 : result.error.count,
                      language,
                    ),
                  },
                ).node
              }
            </p>
          ) : (
            <>
              {drawingsFailed && grouped.classes.length <= MAX_ROWS && (
                <p role="alert" className={classOf(styles, "failure")}>
                  {say("cross.drawing.failed").node}
                </p>
              )}
              {sampling && (
                <p className={classOf(styles, "counting")}>
                  {say("cross.sample.drawing").node}
                </p>
              )}
              {grouped.classes.length > MAX_ROWS ? (
                <p className={classOf(styles, "many")}>
                  {
                    say(
                      state.view === "genotype"
                        ? "cross.many.genotype"
                        : "cross.many",
                      {
                        count: wholeNumber(grouped.classes.length, language),
                      },
                    ).node
                  }
                </p>
              ) : (
                <OffspringTable
                  offspring={grouped}
                  sample={current}
                  busy={sampling}
                  notes={notes}
                  notesId={notesId}
                  words={words}
                />
              )}
              <div className={classOf(styles, "download")}>
                <Button
                  label={say("cross.download")}
                  onPress={download}
                  inactive={sampling}
                  describedBy={downloadHint}
                />
                <p id={downloadHint} className={classOf(styles, "muted")}>
                  {say("cross.download.hint").node}
                </p>
                {downloadRefused && (
                  <p className={classOf(styles, "warning")}>
                    {say("cross.download.failed").node}
                  </p>
                )}
              </div>
              {/* Under the table, what a student reads to understand the
                  rows first, what explains the drawings last (screen spec,
                  section 1, item 6). */}
              {fixed !== null && (
                <p className={classOf(styles, "fixed")}>{fixed.node}</p>
              )}
              {notes.length > 0 && (
                <ol className={classOf(styles, "notes")}>
                  {notes.map((note) => (
                    <li
                      key={note.id}
                      id={`${notesId}-${note.id}`}
                      tabIndex={-1}
                    >
                      {say(note.key).node}
                    </li>
                  ))}
                </ol>
              )}
              {grouped.independenceAssumed.length > 0 && (
                <p className={classOf(styles, "muted")}>
                  {say("cross.mark.independenceAssumed").node}
                </p>
              )}
              {grouped.linkageMatters && (
                <p className={classOf(styles, "linkage")}>
                  {say("cross.linkage.note").node}
                </p>
              )}
              {(drawingNote || chanceNote) && (
                <details className={classOf(styles, "help")}>
                  <summary className={classOf(styles, "helpSummary")}>
                    {
                      say(
                        drawingNote && chanceNote
                          ? "cross.about.both"
                          : drawingNote
                            ? "cross.about.drawings"
                            : "cross.about.classes",
                      ).node
                    }
                  </summary>
                  {drawingNote && (
                    <p className={classOf(styles, "muted")}>
                      {say("cross.drawing.note").node}
                    </p>
                  )}
                  {chanceNote && (
                    <p className={classOf(styles, "muted")}>
                      {say("cross.view.chance").node}
                    </p>
                  )}
                </details>
              )}
            </>
          )}
        </section>
      </main>
    </>
  );
}
