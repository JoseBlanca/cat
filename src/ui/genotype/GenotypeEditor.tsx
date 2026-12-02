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
 * info button when the page listens for the locus the user is on (the
 * cross has no gene panel, and none), which on a wide screen shows the locus in the gene panel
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
import type { Complement, Genotype, XChromosome } from "../../core/genotype.ts";
import type { AlleleOf, LocusId } from "../../core/loci.ts";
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
import { type BlockId, LOCUS_BLOCKS } from "./blocks.ts";
import { GeneSummary } from "./GeneSummary.tsx";
import styles from "./GenotypeEditor.module.css";
import {
  ComplementToggle,
  type GenotypeChange,
  LocusToggles,
} from "./LocusToggles.tsx";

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
   * (section 7); never the focus alone. Without it the rows have no
   * info buttons.
   */
  readonly onLocusActive?: (locus: LocusId, by: LocusEvent) => void;
}

/** What moved the user to a locus, for the gene panel. */
export type LocusEvent = "change" | "pointer" | "info";

/** What every row of a locus shares: the cat, the words, and the gene summaries. */
interface RowShared {
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
  readonly language: Language;
  /** The accessible name of a control: its words, after the instance's prefix. */
  readonly prefixed: (words: Message) => Message;
  readonly onLocusActive: (locus: LocusId, by: LocusEvent) => void;
  /** Whether the rows have info buttons: only when the page listens for the locus. */
  readonly infoButtons: boolean;
  /** The number of changes made so far, which cancels a mouse's rest begun before one. */
  readonly changes: { readonly current: number };
  /** The loci whose summary is open under their row, on a narrow screen. */
  readonly open: ReadonlySet<LocusId>;
  /** The locus whose toggle was pressed last, whose line shows under its row on a narrow screen; null when none. */
  readonly pressed: LocusId | null;
  readonly toggle: (locus: LocusId) => void;
  /** A change made by a toggle of the locus. */
  readonly change: (locus: LocusId) => GenotypeChange;
}

/**
 * How long a mouse rests in a row before the gene panel shows its locus,
 * in milliseconds: long enough that a pointer crossing the rows on its
 * way to the panel moves it nowhere, short enough to feel immediate to a
 * user who stops on a row (decided by the session after the reviews of
 * the live builder, 1 December 2026; `genotype-editor.md`, section 7).
 */
const HOVER_REST_MS = 250;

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
  const changeComplement: GenotypeChange = (next, nextSpare, name) => {
    onChange(next, nextSpare, name);
    setPressed(null);
    moveTo("O", "change");
  };

  const shared: RowShared = {
    genotype: value,
    spare,
    language,
    prefixed,
    onLocusActive: moveTo,
    infoButtons: onLocusActive !== undefined,
    changes,
    open,
    pressed,
    change: (locus) => (next, nextSpare, name) => {
      onChange(next, nextSpare, name);
      setPressed(locus);
      moveTo(locus, "change");
    },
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
              <ComplementToggle
                genotype={value}
                spare={spare}
                complements={complements}
                language={language}
                onChange={changeComplement}
                prefixed={prefixed}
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
          {loci.map((locus) => (
            <LocusRow key={locus} locus={locus} shared={shared} />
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

/**
 * The row of one locus: its name and its toggles, and, after a press on a
 * narrow screen, the line that names its alleles.
 */
function LocusRow({
  locus,
  shared,
}: {
  readonly locus: LocusId;
  readonly shared: RowShared;
}): ReactElement {
  const { genotype, spare, language, prefixed } = shared;
  const label = formatMessage(locusLabelEntry(locus), language);
  const line = shared.pressed === locus ? lineOf(locus, shared) : null;
  return (
    <Row locus={locus} label={label} shared={shared} line={line}>
      <LocusToggles
        locus={locus}
        genotype={genotype}
        spare={spare}
        language={language}
        onChange={shared.change(locus)}
        prefixed={prefixed}
      />
    </Row>
  );
}

/** The line under the row of `locus` after a press: its alleles, at O one per X. */
function lineOf(locus: LocusId, shared: RowShared): Message {
  const { genotype } = shared;
  return locus === "O"
    ? pressedLine(
        "O",
        genotype.sexChromosomes.x.map((x) => x.O),
        shared,
      )
    : pressedLine(locus, genotype.autosomes[locus], shared);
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
    infoButtons,
    changes,
    open,
    toggle,
  } = shared;
  const isOpen = open.has(locus);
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
        {/* One info button per width; the other is not drawn (section 7).
            None at all when the page does not listen for the locus, as
            the cross's, which has no gene panel. */}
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
