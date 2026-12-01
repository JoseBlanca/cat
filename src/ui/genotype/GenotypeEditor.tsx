/**
 * The genotype editor (`docs/specs/ui/genotype-editor.md`): the controls
 * with which a user chooses the sex chromosomes and the two alleles at
 * each locus of one cat. A row for the sex chromosomes, then one row per
 * locus, its name and two menus with a slash between them, so that the
 * row reads as the genotype, "A/a".
 *
 * It holds no state: every menu shows the genotype the page gives, and
 * every choice goes to `onChange` as the whole new genotype, once per
 * action. A change of the sex chromosomes is made by the core's
 * `withComplement`, which keeps the second X of a male as the spare X the
 * page holds. When a choice makes the note of an assumed dominance of
 * KIT appear, the editor adds it to the page's announcement of the cat.
 *
 * Two editors can share a page, the cross's mother and father: the
 * instance names each one and prefixes the names of its menus, and every
 * id is made by React, so that the two share no name and no id.
 */
import { type ReactElement, type ReactNode, use, useId } from "react";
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
  AUTOSOMAL_LOCI,
  type AutosomalLocus,
  type LocusId,
  type OAllele,
} from "../../core/loci.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { LOCI_DATA } from "../lociData.ts";
import type { Announcer } from "../shell/announcer.ts";
import { AnnouncerContext } from "../shell/announcerContext.ts";
import { alleleMessage } from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
} from "../text/formatMessage.tsx";
import { alleleNameEntry, locusLabelEntry } from "../text/texts.ts";
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import { Select, type SelectOption } from "../widgets/Select.tsx";
import styles from "./GenotypeEditor.module.css";

/** What the editor is drawn with (`genotype-editor.md`, section 2). */
export interface GenotypeEditorProps {
  /** The genotype shown. The page holds it; the editor holds no copy. */
  readonly value: Genotype;
  /** The second X kept while the complement is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /** Called once per action of the user, with the whole new genotype and spare X. */
  readonly onChange: (next: Genotype, spare: XChromosome | null) => void;
  /** The complements offered, in order; one means fixed, and no menu is shown. */
  readonly complements: readonly [Complement, ...Complement[]];
  /** The instance, when there are several on a page; none when it is alone. */
  readonly instance?: {
    /** The editor's whole accessible name: "Genotipo de la madre" / "Mother's genotype". */
    readonly name: Message;
    /** The short prefix of its menus' names: "Madre" / "Mother". */
    readonly prefix: Message;
  };
  /** The language of the page. */
  readonly language: Language;
}

/** The chromosome that carries no allele of O, as the notation writes it. */
const Y_CHROMOSOME = "Y";

/**
 * The editor of one cat's genotype. Throws a defect when `value`'s
 * complement is not offered, and when no screen above it provides the
 * page's announcer.
 */
export function GenotypeEditor({
  value,
  spare,
  onChange,
  complements,
  instance,
  language,
}: GenotypeEditorProps): ReactElement {
  const announcer = pageAnnouncer(use(AnnouncerContext));
  const { complement } = value.sexChromosomes;
  if (!complements.includes(complement)) {
    throw new Error(
      `cat_coat defect: the editor was given an ${complement} cat, and offers ${complements.join(", ")}.`,
    );
  }
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);

  /** The accessible name of a menu: its words, after the instance's prefix. */
  function menuName(words: Message): Message {
    return instance === undefined
      ? words
      : say(ui["genotypeEditor.prefixed"], {
          prefix: instance.prefix,
          name: words,
        });
  }

  function changeComplement(next: Complement): void {
    const changed = withComplement(value, next, spare);
    onChange(changed.genotype, changed.spare);
  }

  function changeX(index: 0 | 1, allele: OAllele): void {
    onChange(
      { ...value, sexChromosomes: withX(value.sexChromosomes, index, allele) },
      spare,
    );
  }

  function changePair<L extends AutosomalLocus>(
    locus: L,
    pair: Pair<AlleleOf[L]>,
  ): void {
    const before = dominanceNotes(locus, value.autosomes[locus], language);
    onChange(
      { ...value, autosomes: withPair(value.autosomes, locus, pair) },
      spare,
    );
    // The note that appears with this pair is said after the page's
    // announcement of the cat, as part of it (genotype-editor.md, section 3).
    const seen = new Set(before.map((note) => note.text));
    for (const note of dominanceNotes(locus, pair, language)) {
      if (!seen.has(note.text)) {
        announcer.append(note.text);
      }
    }
  }

  const editorName = instance?.name ?? say(ui["genotypeEditor.name"]);
  const xs = value.sexChromosomes.x;
  const oOptions = alleleOptions("O", language);
  const oLabel = say(locusLabelEntry("O"));

  return (
    <div
      role="group"
      aria-label={editorName.text}
      className={classOf(styles, "editor")}
    >
      <Row label={say(ui["genotypeEditor.complement"])} notes={[]}>
        {() =>
          complements.length > 1 ? (
            <Select
              label={menuName(say(ui["genotypeEditor.complement"]))}
              options={complements.map((offered): SelectOption<Complement> => {
                const words = say(ui[`complement.${offered}`]);
                return { value: offered, label: words, shown: words };
              })}
              value={complement}
              onChange={changeComplement}
              describedBy={null}
            />
          ) : (
            <span>{say(ui[`complement.${complement}`]).node}</span>
          )
        }
      </Row>
      <Row label={oLabel} notes={[]}>
        {() => (
          <>
            {xs.length === 1 ? (
              <Select
                label={menuName(
                  say(ui["genotypeEditor.xOnly"], { locus: oLabel }),
                )}
                options={oOptions}
                value={xs[0].O}
                onChange={(allele) => {
                  changeX(0, allele);
                }}
                describedBy={null}
              />
            ) : (
              <>
                <Select
                  label={menuName(
                    say(ui["genotypeEditor.x1"], { locus: oLabel }),
                  )}
                  options={oOptions}
                  value={xs[0].O}
                  onChange={(allele) => {
                    changeX(0, allele);
                  }}
                  describedBy={null}
                />
                <Slash />
                <Select
                  label={menuName(
                    say(ui["genotypeEditor.x2"], { locus: oLabel }),
                  )}
                  options={oOptions}
                  value={xs[1].O}
                  onChange={(allele) => {
                    changeX(1, allele);
                  }}
                  describedBy={null}
                />
              </>
            )}
            {complement !== "XX" && (
              <>
                <Slash />
                <span className={classOf(styles, "y")}>
                  <span aria-hidden="true">{Y_CHROMOSOME}</span>
                  <ScreenReaderOnly>
                    {say(ui["genotypeEditor.y"]).node}
                  </ScreenReaderOnly>
                </span>
              </>
            )}
          </>
        )}
      </Row>
      {AUTOSOMAL_LOCI.map((locus) => (
        <AutosomalRow
          key={locus}
          locus={locus}
          pair={value.autosomes[locus]}
          language={language}
          menuName={menuName}
          onChange={changePair}
        />
      ))}
    </div>
  );
}

/** The page's announcer; a defect when no screen above the editor provides it. */
function pageAnnouncer(announcer: Announcer | null): Announcer {
  if (announcer === null) {
    throw new Error(
      "cat_coat defect: the genotype editor is drawn with no announcer of the page.",
    );
  }
  return announcer;
}

/** What the row of one autosomal locus is drawn with. */
interface AutosomalRowProps<L extends AutosomalLocus> {
  readonly locus: L;
  readonly pair: Pair<AlleleOf[L]>;
  readonly language: Language;
  readonly menuName: (words: Message) => Message;
  readonly onChange: (locus: L, pair: Pair<AlleleOf[L]>) => void;
}

/** One autosomal locus: its name, its two menus, and its notes of an assumed dominance. */
function AutosomalRow<L extends AutosomalLocus>({
  locus,
  pair,
  language,
  menuName,
  onChange,
}: AutosomalRowProps<L>): ReactElement {
  const [first, second] = pair;
  const options = alleleOptions(locus, language);
  const label = formatMessage(locusLabelEntry(locus), language);
  return (
    <Row label={label} notes={dominanceNotes(locus, pair, language)}>
      {(describedBy) => (
        <>
          <Select
            label={menuName(
              formatMessage(ui["genotypeEditor.allele1"], language, {
                locus: label,
              }),
            )}
            options={options}
            value={first}
            onChange={(allele) => {
              onChange(locus, [allele, second]);
            }}
            describedBy={describedBy}
          />
          <Slash />
          <Select
            label={menuName(
              formatMessage(ui["genotypeEditor.allele2"], language, {
                locus: label,
              }),
            )}
            options={options}
            value={second}
            onChange={(allele) => {
              onChange(locus, [first, allele]);
            }}
            describedBy={describedBy}
          />
        </>
      )}
    </Row>
  );
}

/** What a row is drawn with. */
interface RowProps {
  /** The row's visible label, which names its group. */
  readonly label: Message;
  /** The notes under the row, which describe its menus. */
  readonly notes: readonly Message[];
  /** The row's controls, given the ids of its notes, or null when it has none. */
  readonly children: (describedBy: string | null) => ReactNode;
}

/** One row: a group named by its label, its controls, and the notes under it. */
function Row({ label, notes, children }: RowProps): ReactElement {
  const labelId = useId();
  const notesId = useId();
  const noteIds = notes.map((_, index) => `${notesId}-${String(index)}`);
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={classOf(styles, "row")}
    >
      <span id={labelId} className={classOf(styles, "label")}>
        {label.node}
      </span>
      <span className={classOf(styles, "controls")}>
        {children(noteIds.length === 0 ? null : noteIds.join(" "))}
      </span>
      {notes.map((note, index) => (
        <p
          key={note.text}
          id={noteIds[index]}
          className={classOf(styles, "note")}
        >
          {note.node}
        </p>
      ))}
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

/**
 * The notes of an assumed dominance of a locus: for a locus whose whole
 * order is assumed, Sp, always; for a pair assumed, KIT's S over w^g, only
 * while the pair chosen is that one, in either order (`loci.json`,
 * `dominance`).
 */
function dominanceNotes<L extends LocusId>(
  locus: L,
  pair: Pair<AlleleOf[L]>,
  language: Language,
): Message[] {
  const { dominance } = LOCI_DATA[locus];
  if (dominance === "established") {
    return [];
  }
  if (dominance === "assumed") {
    return [formatMessage(ui["genotypeEditor.dominanceAssumed"], language)];
  }
  const notes: Message[] = [];
  for (const assumed of dominance.assumedPairs) {
    const [dominant, recessive] = assumed
      .split("/")
      .map((id) => ALLELES[locus].find((allele) => allele === id));
    if (dominant === undefined || recessive === undefined) {
      throw new Error(
        `cat_coat defect: the assumed pair ${assumed} names no allele of ${locus}.`,
      );
    }
    const [a, b] = pair;
    if (
      (a === dominant && b === recessive) ||
      (a === recessive && b === dominant)
    ) {
      notes.push(
        formatMessage(ui["genotypeEditor.pairAssumed"], language, {
          dominant: alleleMessage(locus, dominant),
          recessive: alleleMessage(locus, recessive),
        }),
      );
    }
  }
  return notes;
}

/**
 * The options of a menu of a locus: every allele in order of dominance,
 * listed as its symbol and its name, "cs colourpoint (Siamese)", and shown
 * when chosen as its symbol, read as the symbol with its name,
 * "cs, colourpoint (Siamese)" (`genotypeEditor.value`). The words read are
 * one hidden element and the symbol seen is hidden from a screen reader,
 * since a browser puts a space between a visible and a hidden element.
 */
function alleleOptions<L extends LocusId>(
  locus: L,
  language: Language,
): SelectOption<AlleleOf[L]>[] {
  return ALLELES[locus].map((allele) => {
    const symbol = alleleMessage(locus, allele);
    const name = formatMessage(alleleNameEntry(locus, allele), language);
    const read = formatMessage(ui["genotypeEditor.value"], language, {
      symbol,
      name,
    });
    return {
      value: allele,
      label: joinMessages([symbol, name], " "),
      shown: {
        node: (
          <>
            <span aria-hidden="true">{symbol.node}</span>
            <ScreenReaderOnly>{read.node}</ScreenReaderOnly>
          </>
        ),
        text: read.text,
      },
    };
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
