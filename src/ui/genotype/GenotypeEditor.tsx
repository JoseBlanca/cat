/**
 * The genotype editor (`docs/specs/ui/genotype-editor.md`): the controls
 * with which a user chooses the sex chromosomes and the two alleles at
 * each locus of one cat. A row for the sex chromosomes, then one row per
 * locus, its name and two toggles with a slash between them, so that the
 * row reads as the genotype, "A/a". A toggle shows one allele, and a
 * press moves it to the next allele of the locus in order of dominance,
 * the last going back to the first (amendment D). The rows are grouped in blocks, the
 * sex chromosomes, the colour of the pigment, the pattern, the white and
 * the hair, each a group named by its heading. Each locus's row has an
 * info button, which on a wide screen shows the locus in the gene panel
 * beside the editor and on a narrow one opens the same summary under the
 * row (section 7).
 *
 * It holds no state of the genotype: every toggle shows the genotype the
 * page gives, and every press goes to `onChange` as the whole new
 * genotype, once per action. A change of the sex chromosomes is made by
 * the core's `withComplement`, which keeps the second X of a male as the
 * spare X the page holds. What is uncertain of a locus is the gene
 * panel's to say, not the editor's (the owner's amendment A of 1 December
 * 2026).
 *
 * Two editors can share a page, the cross's mother and father: the
 * instance names each one and prefixes the names of its toggles, and every
 * id is made by React, so that the two share no name and no id.
 */
import {
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import genes from "../../data/i18n/genes.json";
import ui from "../../data/i18n/ui.json";
import {
  type Autosomes,
  type Complement,
  type Genotype,
  type Pair,
  type SexChromosomes,
  withComplement,
  type XChromosome,
} from "../../core/genotype.ts";
import {
  ALLELES,
  type AlleleOf,
  type AutosomalLocus,
  type LocusId,
  type OAllele,
} from "../../core/loci.ts";
import {
  type AlleleInView,
  allelesInView,
  reactionNorm,
} from "../../core/reactionNorm.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { alleleMessage } from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
} from "../text/formatMessage.tsx";
import { alleleNameEntry, locusLabelEntry } from "../text/texts.ts";
import { InfoButton } from "../widgets/InfoButton.tsx";
import { PopoverHostContext, usePopoverHost } from "../widgets/popoverHost.ts";
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import { CycleButton } from "../widgets/CycleButton.tsx";
import { autosomalLoci, type BlockId, LOCUS_BLOCKS } from "./blocks.ts";
import { GeneSummary } from "./GeneSummary.tsx";
import styles from "./GenotypeEditor.module.css";

/** What the editor is drawn with (`genotype-editor.md`, section 2). */
export interface GenotypeEditorProps {
  /** The genotype shown. The page holds it; the editor holds no copy. */
  readonly value: Genotype;
  /** The second X kept while the complement is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /**
   * Called once per action of the user, with the whole new genotype and
   * spare X, and the new name of the toggle that was pressed, "B (brown),
   * first allele: b, chocolate", for the page's one announcement.
   */
  readonly onChange: (
    next: Genotype,
    spare: XChromosome | null,
    pressed: Message,
  ) => void;
  /** The id of the text that says how to use the editor, which describes its group; none when there is none. */
  readonly describedBy?: string;
  /** The complements offered, in order; one means fixed, and no toggle is shown. */
  readonly complements: readonly [Complement, ...Complement[]];
  /** The instance, when there are several on a page; none when it is alone. */
  readonly instance?: {
    /** The editor's whole accessible name: "Genotipo de la madre" / "Mother's genotype". */
    readonly name: Message;
    /** The short prefix of its toggles' names: "Madre" / "Mother". */
    readonly prefix: Message;
  };
  /** The language of the page. */
  readonly language: Language;
  /**
   * The user moved to a locus: a change of one of its alleles (of the
   * complement, for O), a mouse entering its row, or its info button
   * (section 7); never the focus alone.
   */
  readonly onLocusActive?: (locus: LocusId, by: LocusEvent) => void;
  /**
   * Whether each row has its info buttons and the summary they open under
   * it; true unless the page says false, as the index of the gene pages
   * does (`docs/specs/apps/genes/diagram.md`, section 4).
   */
  readonly infoButtons?: boolean;
}

/** What moved the user to a locus, for the gene panel. */
export type LocusEvent = "change" | "pointer" | "info";

/** What every row of a locus shares: the cat, the words, and the gene summaries. */
interface RowShared {
  readonly genotype: Genotype;
  readonly language: Language;
  /** The accessible name of a control: its words, after the instance's prefix. */
  readonly prefixed: (words: Message) => Message;
  readonly onLocusActive: (locus: LocusId, by: LocusEvent) => void;
  /** The number of changes made so far, which cancels a mouse's rest begun before one. */
  readonly changes: { readonly current: number };
  /** The loci whose summary is open under their row, on a narrow screen. */
  readonly open: ReadonlySet<LocusId>;
  /** The locus whose toggle was pressed last, whose line shows under its row on a narrow screen; null when none. */
  readonly pressed: LocusId | null;
  readonly toggle: (locus: LocusId) => void;
  /** Whether the rows have their info buttons and summaries. */
  readonly infoButtons: boolean;
}

/**
 * How long a mouse rests in a row before the gene panel shows its locus,
 * in milliseconds: long enough that a pointer crossing the rows on its
 * way to the panel moves it nowhere, short enough to feel immediate to a
 * user who stops on a row (decided by the session after the reviews of
 * the live builder, 1 December 2026; `genotype-editor.md`, section 7).
 */
const HOVER_REST_MS = 250;

/** The chromosome that carries no allele of O, as the notation writes it. */
const Y_CHROMOSOME = "Y";

/**
 * The editor of one cat's genotype. Throws a defect when `value`'s
 * complement is not offered.
 */
export function GenotypeEditor({
  value,
  spare,
  onChange,
  complements,
  instance,
  language,
  onLocusActive,
  describedBy,
  infoButtons = true,
}: GenotypeEditorProps): ReactElement {
  // Which summaries are open under their rows, and the row pressed last,
  // are the screen's own state: nothing else needs them (react.md, "What
  // state goes where").
  const [open, setOpen] = useState<ReadonlySet<LocusId>>(new Set());
  const [pressed, setPressed] = useState<LocusId | null>(null);
  const { complement } = value.sexChromosomes;
  if (!complements.includes(complement)) {
    throw new Error(
      `cat_coat defect: the editor was given an ${complement} cat, and offers ${complements.join(", ")}.`,
    );
  }
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);
  const complementWords = say(ui["genotypeEditor.complement"]);
  const complementShown = say(ui[`complement.${complement}`]);

  /** The accessible name of a control: its words, after the instance's prefix. */
  function prefixed(words: Message): Message {
    return instance === undefined
      ? words
      : say(ui["genotypeEditor.prefixed"], {
          prefix: instance.prefix,
          name: words,
        });
  }

  // The number of changes made so far: a mouse's rest that began before
  // a change does not move the panel after it.
  const changes = useRef(0);

  function moveTo(locus: LocusId, by: LocusEvent): void {
    if (by === "change") {
      changes.current += 1;
    }
    onLocusActive?.(locus, by);
  }

  // A change of the complement is a change at O (section 7).
  function changeComplement(next: Complement): void {
    const changed = withComplement(value, next, spare);
    onChange(
      changed.genotype,
      changed.spare,
      say(ui["genotypeEditor.toggle"], {
        control: prefixed(complementWords),
        value: say(ui[`complement.${next}`]),
      }),
    );
    setPressed(null);
    moveTo("O", "change");
  }

  function changeX(index: 0 | 1, allele: OAllele, name: Message): void {
    onChange(
      { ...value, sexChromosomes: withX(value.sexChromosomes, index, allele) },
      spare,
      name,
    );
    setPressed("O");
    moveTo("O", "change");
  }

  function changePair<L extends AutosomalLocus>(
    locus: L,
    pair: Pair<AlleleOf[L]>,
    name: Message,
  ): void {
    onChange(
      { ...value, autosomes: withPair(value.autosomes, locus, pair) },
      spare,
      name,
    );
    setPressed(locus);
    moveTo(locus, "change");
  }

  const shared: RowShared = {
    genotype: value,
    language,
    prefixed,
    onLocusActive: moveTo,
    changes,
    open,
    pressed,
    infoButtons,
    toggle(locus) {
      const next = new Set(open);
      if (!next.delete(locus)) {
        next.add(locus);
        // The summary says what the line said, and more.
        if (pressed === locus) {
          setPressed(null);
        }
      }
      setOpen(next);
    },
  };

  const editorName = instance?.name ?? say(ui["genotypeEditor.name"]);

  return (
    <div
      role="group"
      aria-label={editorName.text}
      {...(describedBy === undefined
        ? {}
        : { "aria-describedby": describedBy })}
      className={classOf(styles, "editor")}
    >
      {/* The block of the sex chromosomes: its heading is its row's label. */}
      <Block
        block="complement"
        heading={say(ui["genotypeEditor.block.complement"])}
      >
        {complements.length > 1 ? (
          <div className={classOf(styles, "row")}>
            <span className={classOf(styles, "controls")}>
              <CycleButton
                name={say(ui["genotypeEditor.toggle"], {
                  control: prefixed(complementWords),
                  value: complementShown,
                })}
                shown={complementShown}
                values={complements}
                value={complement}
                onChange={changeComplement}
                wraps
              />
            </span>
          </div>
        ) : (
          <p className={classOf(styles, "row")}>{complementShown.node}</p>
        )}
      </Block>
      {LOCUS_BLOCKS.map(({ block, loci }) => (
        <Block
          key={block}
          block={block}
          heading={say(ui[`genotypeEditor.block.${block}`])}
        >
          {loci.includes("O") && (
            <ORow
              sex={value.sexChromosomes}
              shared={shared}
              onChange={changeX}
            />
          )}
          {autosomalLoci(loci).map((locus) => (
            <AutosomalRow
              key={locus}
              locus={locus}
              pair={value.autosomes[locus]}
              shared={shared}
              onChange={changePair}
            />
          ))}
        </Block>
      ))}
    </div>
  );
}

/** What a block is drawn with. */
interface BlockProps {
  /** Which block it is, which gives it its background. */
  readonly block: BlockId;
  /** Its heading, which names its group. */
  readonly heading: Message;
  readonly children: ReactNode;
}

/** A block of rows: a group named by its heading, on a background of its own. */
function Block({ block, heading, children }: BlockProps): ReactElement {
  const headingId = useId();
  return (
    <div
      role="group"
      aria-labelledby={headingId}
      className={`${classOf(styles, "block")} ${classOf(styles, block)}`}
    >
      <h3 id={headingId} className={classOf(styles, "blockHeading")}>
        {heading.node}
      </h3>
      {children}
    </div>
  );
}

/** What the row of O is drawn with. */
interface ORowProps {
  readonly sex: SexChromosomes;
  readonly shared: RowShared;
  readonly onChange: (index: 0 | 1, allele: OAllele, name: Message) => void;
}

/** The row of O: one toggle per X, and the Y of a male, which carries no allele of O. */
function ORow({ sex, shared, onChange }: ORowProps): ReactElement {
  const { language, prefixed } = shared;
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);
  const label = say(locusLabelEntry("O"));
  const xs = sex.x;
  const line =
    shared.pressed === "O"
      ? pressedLine(
          "O",
          xs.map((x) => x.O),
          shared,
        )
      : null;
  return (
    <Row locus="O" label={label} shared={shared} line={line}>
      {xs.length === 1 ? (
        <AlleleToggle
          locus="O"
          control={prefixed(say(ui["genotypeEditor.xOnly"], { locus: label }))}
          value={xs[0].O}
          language={language}
          onChange={(allele, name) => {
            onChange(0, allele, name);
          }}
        />
      ) : (
        <>
          <AlleleToggle
            locus="O"
            control={prefixed(say(ui["genotypeEditor.x1"], { locus: label }))}
            value={xs[0].O}
            language={language}
            onChange={(allele, name) => {
              onChange(0, allele, name);
            }}
          />
          <Slash />
          <AlleleToggle
            locus="O"
            control={prefixed(say(ui["genotypeEditor.x2"], { locus: label }))}
            value={xs[1].O}
            language={language}
            onChange={(allele, name) => {
              onChange(1, allele, name);
            }}
          />
        </>
      )}
      {sex.complement !== "XX" && (
        <>
          <Slash />
          {/* A male's one X: the Y takes the place of a second toggle, so
              that the toggle lines up with the first allele of every row. */}
          <span
            className={
              xs.length === 1
                ? `${classOf(styles, "y")} ${classOf(styles, "yInPlace")}`
                : classOf(styles, "y")
            }
          >
            <span aria-hidden="true">{Y_CHROMOSOME}</span>
            <ScreenReaderOnly>
              {say(ui["genotypeEditor.y"]).node}
            </ScreenReaderOnly>
          </span>
        </>
      )}
    </Row>
  );
}

/** What the row of one autosomal locus is drawn with. */
interface AutosomalRowProps<L extends AutosomalLocus> {
  readonly locus: L;
  readonly pair: Pair<AlleleOf[L]>;
  readonly shared: RowShared;
  readonly onChange: (locus: L, pair: Pair<AlleleOf[L]>, name: Message) => void;
}

/** One autosomal locus: its name and its two toggles. */
function AutosomalRow<L extends AutosomalLocus>({
  locus,
  pair,
  shared,
  onChange,
}: AutosomalRowProps<L>): ReactElement {
  const { language, prefixed } = shared;
  const [first, second] = pair;
  const label = formatMessage(locusLabelEntry(locus), language);
  const line =
    shared.pressed === locus ? pressedLine(locus, pair, shared) : null;
  return (
    <Row locus={locus} label={label} shared={shared} line={line}>
      <AlleleToggle
        locus={locus}
        control={prefixed(
          formatMessage(ui["genotypeEditor.allele1"], language, {
            locus: label,
          }),
        )}
        value={first}
        language={language}
        onChange={(allele, name) => {
          onChange(locus, [allele, second], name);
        }}
      />
      <Slash />
      <AlleleToggle
        locus={locus}
        control={prefixed(
          formatMessage(ui["genotypeEditor.allele2"], language, {
            locus: label,
          }),
        )}
        value={second}
        language={language}
        onChange={(allele, name) => {
          onChange(locus, [first, allele], name);
        }}
      />
    </Row>
  );
}

/** What a row is drawn with. */
interface RowProps {
  /** The row's locus. */
  readonly locus: LocusId;
  /** The row's visible label, which names its group. */
  readonly label: Message;
  readonly shared: RowShared;
  /** The line that names the row's alleles after a press of one, on a narrow screen; null when none. */
  readonly line: Message | null;
  /** The row's toggles. */
  readonly children: ReactNode;
}

/**
 * One row: a group named by its label, its toggles, and its info button,
 * then, on a narrow screen, the summary of its gene when it is open. A
 * mouse that rests in the row for `HOVER_REST_MS` moves the user to its
 * locus, so that a pointer crossing the rows toward the panel does not;
 * a touch or a pen never does (section 7). The rest starts with the
 * mouse moving in the row, not with `pointerenter`, which a browser also
 * sends when something that covered the row goes away under a still
 * pointer, as the open list of a menu did before the toggles. Leaving the
 * row cancels it, and so does a change of an allele, which shows its own
 * locus; a move over a popover drawn elsewhere in the page, which React
 * passes up to the row, does not start it.
 */
function Row({ locus, label, shared, line, children }: RowProps): ReactElement {
  const labelId = useId();
  const summaryId = useId();
  const {
    genotype,
    language,
    prefixed,
    onLocusActive,
    changes,
    open,
    toggle,
    infoButtons,
  } = shared;
  const isOpen = infoButtons && open.has(locus);
  // A popover open in the summary when it closes goes with it, and the
  // focus to the info button that closed it (section 7).
  const narrowInfo = useRef<HTMLButtonElement>(null);
  const host = usePopoverHost(narrowInfo, isOpen);
  const info = prefixed(
    formatMessage(genes["genes.info"], language, { locus: label }),
  );
  // The rest of the mouse in the row: the timer while it is pending, and
  // whether it has already reported, until the mouse leaves.
  const rest = useRef<{
    timer: ReturnType<typeof setTimeout> | null;
    reported: boolean;
  }>({ timer: null, reported: false });
  useEffect(() => {
    const current = rest.current;
    return () => {
      if (current.timer !== null) {
        clearTimeout(current.timer);
        current.timer = null;
      }
    };
  }, []);
  function move(event: PointerEvent): void {
    const current = rest.current;
    // A move over a popover, drawn elsewhere in the page, reaches the row
    // through React and is not a move in the row.
    const inRow =
      event.target instanceof Node &&
      event.currentTarget.contains(event.target);
    if (
      event.pointerType !== "mouse" ||
      !inRow ||
      current.reported ||
      current.timer !== null
    ) {
      return;
    }
    const before = changes.current;
    current.timer = setTimeout(() => {
      current.timer = null;
      if (changes.current !== before) {
        return;
      }
      current.reported = true;
      onLocusActive(locus, "pointer");
    }, HOVER_REST_MS);
  }
  function leave(): void {
    const current = rest.current;
    if (current.timer !== null) {
      clearTimeout(current.timer);
    }
    current.timer = null;
    current.reported = false;
  }
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={classOf(styles, "row")}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <span id={labelId} className={classOf(styles, "label")}>
        {label.node}
      </span>
      <span className={classOf(styles, "controls")}>
        {children}
        {/* One info button per width; the other is not drawn (section 7). */}
        {infoButtons && (
          <>
            <span className={classOf(styles, "wideOnly")}>
              <InfoButton
                label={info}
                onPress={() => {
                  onLocusActive(locus, "info");
                }}
              />
            </span>
            <span className={classOf(styles, "narrowOnly")}>
              <InfoButton
                label={info}
                onPress={() => {
                  toggle(locus);
                }}
                buttonRef={narrowInfo}
                disclosure={{ expanded: isOpen, controls: summaryId }}
              />
            </span>
          </>
        )}
      </span>
      {line !== null && !isOpen && (
        <p className={classOf(styles, "pressedLine")}>{line.node}</p>
      )}
      {isOpen && (
        <div id={summaryId} className={classOf(styles, "under")}>
          <PopoverHostContext value={host}>
            <GeneSummary
              locus={locus}
              genotype={genotype}
              language={language}
              headingLevel={4}
            />
          </PopoverHostContext>
        </div>
      )}
    </div>
  );
}

/** The slash between the two alleles of a pair, seen and not read. */
function Slash(): ReactElement {
  return (
    <span aria-hidden="true" className={classOf(styles, "slash")}>
      {"/"}
    </span>
  );
}

/** What the toggle of one allele is drawn with. */
interface AlleleToggleProps<L extends LocusId> {
  readonly locus: L;
  /** Its words, which allele of which row: "A (agouti), first allele". */
  readonly control: Message;
  readonly value: AlleleOf[L];
  readonly language: Language;
  /** Called with the new allele and the toggle's new name. */
  readonly onChange: (allele: AlleleOf[L], name: Message) => void;
}

/**
 * The toggle of one allele: it shows the allele's symbol, goes through
 * the alleles of the locus in order of dominance, and is named by its
 * words and the allele with its name, "A (agouti), first allele: a,
 * non-agouti" (`genotypeEditor.toggle`, `genotypeEditor.value`).
 */
function AlleleToggle<L extends LocusId>({
  locus,
  control,
  value,
  language,
  onChange,
}: AlleleToggleProps<L>): ReactElement {
  return (
    <CycleButton
      name={alleleToggleName(locus, control, value, language)}
      shown={alleleMessage(locus, value)}
      values={ALLELES[locus]}
      value={value}
      onChange={(allele) => {
        onChange(allele, alleleToggleName(locus, control, allele, language));
      }}
    />
  );
}

/** The name of an allele's toggle showing `allele`: "A (agouti), first allele: a, non-agouti". */
function alleleToggleName<L extends LocusId>(
  locus: L,
  control: Message,
  allele: AlleleOf[L],
  language: Language,
): Message {
  return formatMessage(ui["genotypeEditor.toggle"], language, {
    control,
    value: formatMessage(ui["genotypeEditor.value"], language, {
      symbol: alleleMessage(locus, allele),
      name: formatMessage(alleleNameEntry(locus, allele), language),
    }),
  });
}

/**
 * The line under a row after a press, on a narrow screen: the alleles of
 * the cat at the locus, in the order of the row, each with its name, and
 * the hidden ones marked, as `allelesInView` of the core decides: "C full
 * colour · cb sepia (Burmese) (hidden)" (amendment D); the partner of a
 * single W "(hidden in the coat; it changes the odds of blue eyes)", C
 * under W "(hidden in the coat; it acts on the eyes)", and the research's
 * mark after, "[inferred]", where the core gives one.
 */
function pressedLine<L extends LocusId>(
  locus: L,
  alleles: readonly AlleleOf[L][],
  { genotype, language }: RowShared,
): Message {
  const inView = new Map<string, AlleleInView<L>>(
    allelesInView(reactionNorm(genotype), locus).map((answer) => [
      answer.allele,
      answer,
    ]),
  );
  const parts = alleles.map((allele) => {
    const named = joinMessages(
      [
        alleleMessage(locus, allele),
        formatMessage(alleleNameEntry(locus, allele), language),
      ],
      " ",
    );
    const answer = inView.get(allele);
    if (answer === undefined || answer.shows) return named;
    const hidden = formatMessage(
      answer.changesEyeOdds
        ? ui["genotypeEditor.pressed.hiddenEyes"]
        : answer.actsOnEyes
          ? ui["genotypeEditor.pressed.hiddenActsOnEyes"]
          : ui["genotypeEditor.pressed.hidden"],
      language,
      { allele: named },
    );
    return answer.mark === null
      ? hidden
      : formatMessage(genes["genes.panel.marked"], language, {
          text: hidden,
          mark: formatMessage(
            genes[`genes.panel.mark.${answer.mark}`],
            language,
          ),
        });
  });
  const [first, second] = parts;
  if (first === undefined) {
    throw new Error(`cat_coat defect: no allele at ${locus}.`);
  }
  return second === undefined
    ? first
    : formatMessage(ui["genotypeEditor.pressed.pair"], language, {
        first,
        second,
      });
}

/** The sex chromosomes with the X at `index` carrying `allele` at O. */
function withX(
  sex: SexChromosomes,
  index: 0 | 1,
  allele: OAllele,
): SexChromosomes {
  const x: XChromosome = { O: allele };
  switch (sex.complement) {
    case "XY":
      return { complement: "XY", x: [x] };
    case "XX":
      return {
        complement: "XX",
        x: index === 0 ? [x, sex.x[1]] : [sex.x[0], x],
      };
    case "XXY":
      return {
        complement: "XXY",
        x: index === 0 ? [x, sex.x[1]] : [sex.x[0], x],
      };
  }
}

/** The autosomes with the pair of `locus` replaced, every other pair kept. */
function withPair<L extends AutosomalLocus>(
  autosomes: Autosomes,
  locus: L,
  pair: Pair<AlleleOf[L]>,
): Autosomes {
  const next: { -readonly [K in AutosomalLocus]: Autosomes[K] } = {
    ...autosomes,
  };
  const pairs: { [K in L]: Pair<AlleleOf[K]> } = next;
  pairs[locus] = pair;
  return next;
}
