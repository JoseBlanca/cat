/**
 * The cross simulator, at /cat_coat/cross/ (`docs/specs/apps/cross/screen.md`;
 * the design `docs/designs/cross-simulator.md`): a mother and a father,
 * each set with the genotype editor and a breed menu; the loci to group
 * their kittens by, the grouping, and the view; and the table of the
 * classes of kittens, with their expected proportions or a random sample
 * counted beside the counts expected, the χ² test behind its button, the
 * other loci, the note on linkage and the help.
 *
 * The page holds, once (`docs/architecture.md`, invariant 3), the two
 * genotypes in the order that is their phase, each breed menu's entry,
 * the loci in focus, the grouping, the view, the last valid sample size,
 * the sample's seed and whether the test is open. The offspring, the
 * counts, the test and the drawings are made from them on each render by
 * the core, and never kept (screen spec, section 3).
 */
import {
  type ReactElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  classCount,
  type FocusItem,
  FOCUS_ITEMS,
  type Grouping,
  MAX_CLASSES,
  MAX_SAMPLE,
  offspring,
  type Parents,
  phased,
  sampleCounts,
  sampler,
} from "../../core/cross.ts";
import {
  type Genotype,
  wildType,
  withComplement,
} from "../../core/genotype.ts";
import type { Preset } from "../../core/presets.ts";
import type { Seed } from "../../core/rng.ts";
import { classOf } from "../../ui/classOf.ts";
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
import { Checkbox } from "../../ui/widgets/Checkbox.tsx";
import { NumberField } from "../../ui/widgets/NumberField.tsx";
import { RadioGroup } from "../../ui/widgets/RadioGroup.tsx";
import styles from "./CrossApp.module.css";
import {
  type CrossWords,
  crossWords,
  itemName,
  summaryWords,
  wholeNumber,
} from "./crossWords.tsx";
import { OffspringTable, type Sample } from "./OffspringTable.tsx";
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
type View = "expected" | "sample";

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
  readonly focus: ReadonlySet<FocusItem>;
  readonly grouping: Grouping;
  readonly view: View;
  /** The last valid sample size. */
  readonly size: number;
  readonly seed: Seed;
  readonly chiOpen: boolean;
}

/** How long after the last change the result is announced (screen spec, section 5). */
const ANNOUNCE_MS = 300;

/** The kittens of a large sample drawn in one frame. */
const SAMPLE_PIECE = 1000;

/** The sample size on first open (screen spec, section 1). */
const FIRST_SIZE = 100;

/**
 * The first cross: both parents a/a B/b D/d, wild type elsewhere, the
 * mother o/o and the father o/Y; B and D in focus, by dominance, the
 * expected proportions: 9/16, 3/16, 3/16, 1/16, solid black, blue,
 * chocolate and lilac kittens (screen spec, section 1, "First open").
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
    focus: new Set<FocusItem>(["B", "D"]),
    grouping: "dominance",
    view: "expected",
    size: FIRST_SIZE,
    seed,
    chiOpen: false,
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

/** What the status region says of a state's result (screen spec, section 5). */
function resultWords(state: CrossState, words: CrossWords): Message {
  const count = classCount(parentsOf(state), state.focus, state.grouping);
  const n = wholeNumber(count, words.language);
  if (count > MAX_CLASSES) {
    return words.say("cross.announce.tooMany", { count: n });
  }
  return count === 1
    ? words.say("cross.announce.one")
    : words.say("cross.announce.classes", { count: n });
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
  // The last large sample drawn, by the key of what it was drawn from.
  const [sample, setSample] = useState<Sample | null>(null);
  // The state and the entries waiting for the breed data, as of the last
  // render, for the handlers of a download that ends later.
  const latest = useRef({ state, pending });
  useEffect(() => {
    latest.current = { state, pending };
  });
  const loading = useRef(false);
  // Whether the large sample being counted was asked for by "New sample",
  // and is to be announced when it lands.
  const announceSample = useRef(false);
  const focusHeading = useId();
  const oHasSex = useId();
  const dashLine = useId();
  const othersHeading = useId();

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
        const chosen = latest.current.pending;
        setPending({ mother: null, father: null });
        const before = latest.current.state;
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
            names.push(entryName(preset, language));
          }
        }
        if (next !== before) change(next, joinMessages(names, "; "));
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
    setState({ ...state, size });
    if (size === typed) {
      setSizeNote(null);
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
      : say("cross.sample.size.kept", values);
  }

  function toggleFocus(item: FocusItem, checked: boolean): void {
    const focus = new Set(state.focus);
    if (checked) focus.add(item);
    else focus.delete(item);
    change({ ...state, focus });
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
    return say("cross.announce.sample", { n: wholeNumber(size, language) })
      .text;
  }

  /**
   * A new seed. A small sample is there at once, and said at once; a
   * large one is said when its last piece is counted.
   */
  function newSample(): void {
    const [seed] = randomSeeds(1);
    const next = { ...state, seed: seed ?? state.seed };
    setState(next);
    later.cancel();
    if (next.size <= SAMPLE_PIECE) {
      announcer.announce(sampleAnnouncement(next.size));
    } else {
      announceSample.current = true;
    }
  }

  // Made again only when what they are made from changes: a new sample
  // or another view keeps the same offspring, whose rows and drawings are
  // then not made again (measured, phase 3 of the plan: a table of 256
  // rows drawn again took 94 to 127 ms in Chromium slowed six times).
  const { mother, father } = state;
  const parents = useMemo(
    () => ({
      mother: phased(mother.genotype),
      father: phased(father.genotype),
    }),
    [mother.genotype, father.genotype],
  );
  const result = useMemo(
    () => offspring(parents, state.focus, state.grouping),
    [parents, state.focus, state.grouping],
  );
  const grouped = result.ok ? result.value : null;
  const classesKey =
    grouped === null ? "" : grouped.classes.map((c) => c.key).join(",");
  const sampleKey = `${classesKey}|${String(state.size)}|${String(state.seed)}|${JSON.stringify(parents)}`;
  const wantsSample = grouped !== null && state.view === "sample";
  // A small sample is drawn at once, once per what it is drawn from; a
  // large one in pieces, one per frame, by the effect below.
  const small = state.size <= SAMPLE_PIECE;
  const smallSample = useMemo(
    (): Sample | null =>
      grouped === null || !small
        ? null
        : {
            counts: sampleCounts(parents, grouped, state.size, state.seed),
            size: state.size,
            key: sampleKey,
            classesKey,
          },
    [grouped, small, parents, state.size, state.seed, sampleKey, classesKey],
  );
  // The sample of what is chosen now, or null while it is being counted:
  // never the counts of another sample against these proportions.
  const current: Sample | null = !wantsSample
    ? null
    : small
      ? smallSample
      : sample !== null &&
          sample.key === sampleKey &&
          sample.classesKey === classesKey
        ? sample
        : null;
  const sampling = wantsSample && current === null;

  // The pieces of a large sample, each in a frame of its own: 1,000
  // kittens a frame kept each frame of a new sample of 10,000 under 50 ms
  // in Chromium slowed six times with 48 rows (phase 3).
  useEffect(() => {
    if (!sampling) return undefined;
    const pieces = sampler(parents, grouped, state.seed);
    const size = state.size;
    let frame = requestAnimationFrame(function step() {
      pieces.draw(Math.min(SAMPLE_PIECE, size - pieces.drawn()));
      if (pieces.drawn() < size) {
        frame = requestAnimationFrame(step);
      } else {
        setSample({
          key: sampleKey,
          classesKey,
          counts: pieces.counts(),
          size,
        });
        if (announceSample.current) {
          announceSample.current = false;
          announcer.announce(
            words.say("cross.announce.sample", {
              n: wholeNumber(size, words.language),
            }).text,
          );
        }
      }
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [
    sampling,
    sampleKey,
    classesKey,
    parents,
    grouped,
    state.seed,
    state.size,
    announcer,
    words,
  ]);
  const oInFocus = state.focus.has("O");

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

        <section
          aria-labelledby={focusHeading}
          className={classOf(styles, "choices")}
        >
          <h2 id={focusHeading} className={classOf(styles, "sectionHeading")}>
            {say("cross.focus.heading").node}
          </h2>
          <div
            role="group"
            aria-labelledby={focusHeading}
            className={classOf(styles, "focus")}
          >
            {FOCUS_ITEMS.map((item) => {
              const sexWithO = item === "sex" && oInFocus;
              return (
                <Checkbox
                  key={item}
                  label={itemName(item, words)}
                  checked={sexWithO || state.focus.has(item)}
                  disabled={sexWithO}
                  onChange={(checked) => {
                    toggleFocus(item, checked);
                  }}
                  {...(sexWithO ? { describedBy: oHasSex } : {})}
                />
              );
            })}
          </div>
          {oInFocus && (
            <p id={oHasSex} className={classOf(styles, "muted")}>
              {say("cross.focus.oHasSex").node}
            </p>
          )}
          <div className={classOf(styles, "radios")}>
            <div>
              <RadioGroup
                label={say("cross.grouping.heading")}
                options={[
                  {
                    value: "dominance",
                    label: say("cross.grouping.dominance"),
                  },
                  { value: "genotype", label: say("cross.grouping.genotype") },
                ]}
                value={state.grouping}
                onChange={(grouping) => {
                  change({ ...state, grouping });
                }}
                describedBy={dashLine}
              />
              <p id={dashLine} className={classOf(styles, "muted")}>
                {say("cross.grouping.dash").node}
              </p>
            </div>
            <div className={classOf(styles, "view")}>
              <RadioGroup
                label={say("cross.view.heading")}
                options={[
                  { value: "expected", label: say("cross.view.expected") },
                  { value: "sample", label: say("cross.view.sample") },
                ]}
                value={state.view}
                onChange={(view) => {
                  setState({ ...state, view });
                }}
              />
              {state.view === "sample" && (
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
        </section>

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
          {state.focus.size === 0 && (
            <p className={classOf(styles, "muted")}>
              {say("cross.focus.none").node}
            </p>
          )}
          {result.ok ? (
            <OffspringTable
              offspring={result.value}
              sample={current}
              busy={sampling}
              chiOpen={state.chiOpen}
              onChiToggle={(chiOpen) => {
                if (chiOpen !== state.chiOpen) {
                  setState({ ...state, chiOpen });
                }
              }}
              words={words}
            />
          ) : (
            <p className={classOf(styles, "warning")}>
              {
                say(
                  state.grouping === "genotype"
                    ? "cross.tooManyGenotype"
                    : "cross.tooMany",
                  { count: wholeNumber(result.error.count, language) },
                ).node
              }
            </p>
          )}
          {result.ok && result.value.linkageMatters && (
            <p className={classOf(styles, "linkage")}>
              {say("cross.linkage.note").node}
            </p>
          )}
        </section>

        {result.ok && result.value.summaries.length > 0 && (
          <section
            aria-labelledby={othersHeading}
            className={classOf(styles, "others")}
          >
            <h2
              id={othersHeading}
              className={classOf(styles, "sectionHeading")}
            >
              {say("cross.others.heading").node}
            </h2>
            <ul className={classOf(styles, "othersList")}>
              {result.value.summaries.map((summary) => (
                <li key={summary.item}>{summaryWords(summary, words).node}</li>
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
