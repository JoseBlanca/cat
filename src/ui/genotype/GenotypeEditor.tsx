/**
 * The genotype editor (`docs/specs/ui/genotype-editor.md`): the controls
 * with which a user chooses the sex chromosomes and the two alleles at
 * each locus of one cat. A row for the sex chromosomes, then one row per
 * locus, its name and two menus with a slash between them, so that the
 * row reads as the genotype, "A/a". The rows are grouped in blocks, the
 * sex chromosomes, the colour of the pigment, the pattern, the white and
 * the hair, each a group named by its heading.
 *
 * It holds no state of the genotype: every menu shows the genotype the
 * page gives, and every choice goes to `onChange` as the whole new
 * genotype, once per action. A change of the sex chromosomes is made by
 * the core's `withComplement`, which keeps the second X of a male as the
 * spare X the page holds. What is uncertain of a locus is the gene
 * panel's to say, not the editor's (the owner's amendment A of 1 December
 * 2026).
 *
 * Two editors can share a page, the cross's mother and father: the
 * instance names each one and prefixes the names of its menus, and every
 * id is made by React, so that the two share no name and no id.
 */
import { type ReactElement, type ReactNode, useId } from "react";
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
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import { Select, type SelectOption } from "../widgets/Select.tsx";
import { autosomalLoci, type BlockId, LOCUS_BLOCKS } from "./blocks.ts";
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
 * complement is not offered.
 */
export function GenotypeEditor({
  value,
  spare,
  onChange,
  complements,
  instance,
  language,
}: GenotypeEditorProps): ReactElement {
  const { complement } = value.sexChromosomes;
  if (!complements.includes(complement)) {
    throw new Error(
      `cat_coat defect: the editor was given an ${complement} cat, and offers ${complements.join(", ")}.`,
    );
  }
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);

  /** The accessible name of a control: its words, after the instance's prefix. */
  function prefixed(words: Message): Message {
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
    onChange(
      { ...value, autosomes: withPair(value.autosomes, locus, pair) },
      spare,
    );
  }

  const editorName = instance?.name ?? say(ui["genotypeEditor.name"]);
  const complementWords = say(ui["genotypeEditor.complement"]);

  return (
    <div
      role="group"
      aria-label={editorName.text}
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
              <Select
                label={prefixed(complementWords)}
                options={complements.map(
                  (offered): SelectOption<Complement> => {
                    const words = say(ui[`complement.${offered}`]);
                    return { value: offered, label: words, shown: words };
                  },
                )}
                value={complement}
                onChange={changeComplement}
                describedBy={null}
              />
            </span>
          </div>
        ) : (
          <p className={classOf(styles, "row")}>
            {say(ui[`complement.${complement}`]).node}
          </p>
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
              language={language}
              prefixed={prefixed}
              onChange={changeX}
            />
          )}
          {autosomalLoci(loci).map((locus) => (
            <AutosomalRow
              key={locus}
              locus={locus}
              pair={value.autosomes[locus]}
              language={language}
              prefixed={prefixed}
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
  readonly language: Language;
  readonly prefixed: (words: Message) => Message;
  readonly onChange: (index: 0 | 1, allele: OAllele) => void;
}

/** The row of O: one menu per X, and the Y of a male, which carries no allele of O. */
function ORow({ sex, language, prefixed, onChange }: ORowProps): ReactElement {
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);
  const options = alleleOptions("O", language);
  const label = say(locusLabelEntry("O"));
  const xs = sex.x;
  return (
    <Row label={label}>
      {xs.length === 1 ? (
        <Select
          label={prefixed(say(ui["genotypeEditor.xOnly"], { locus: label }))}
          options={options}
          value={xs[0].O}
          onChange={(allele) => {
            onChange(0, allele);
          }}
          describedBy={null}
        />
      ) : (
        <>
          <Select
            label={prefixed(say(ui["genotypeEditor.x1"], { locus: label }))}
            options={options}
            value={xs[0].O}
            onChange={(allele) => {
              onChange(0, allele);
            }}
            describedBy={null}
          />
          <Slash />
          <Select
            label={prefixed(say(ui["genotypeEditor.x2"], { locus: label }))}
            options={options}
            value={xs[1].O}
            onChange={(allele) => {
              onChange(1, allele);
            }}
            describedBy={null}
          />
        </>
      )}
      {sex.complement !== "XX" && (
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
    </Row>
  );
}

/** What the row of one autosomal locus is drawn with. */
interface AutosomalRowProps<L extends AutosomalLocus> {
  readonly locus: L;
  readonly pair: Pair<AlleleOf[L]>;
  readonly language: Language;
  readonly prefixed: (words: Message) => Message;
  readonly onChange: (locus: L, pair: Pair<AlleleOf[L]>) => void;
}

/** One autosomal locus: its name and its two menus. */
function AutosomalRow<L extends AutosomalLocus>({
  locus,
  pair,
  language,
  prefixed,
  onChange,
}: AutosomalRowProps<L>): ReactElement {
  const [first, second] = pair;
  const options = alleleOptions(locus, language);
  const label = formatMessage(locusLabelEntry(locus), language);
  return (
    <Row label={label}>
      <Select
        label={prefixed(
          formatMessage(ui["genotypeEditor.allele1"], language, {
            locus: label,
          }),
        )}
        options={options}
        value={first}
        onChange={(allele) => {
          onChange(locus, [allele, second]);
        }}
        describedBy={null}
      />
      <Slash />
      <Select
        label={prefixed(
          formatMessage(ui["genotypeEditor.allele2"], language, {
            locus: label,
          }),
        )}
        options={options}
        value={second}
        onChange={(allele) => {
          onChange(locus, [first, allele]);
        }}
        describedBy={null}
      />
    </Row>
  );
}

/** What a row is drawn with. */
interface RowProps {
  /** The row's visible label, which names its group. */
  readonly label: Message;
  /** The row's controls. */
  readonly children: ReactNode;
}

/** One row: a group named by its label, and its controls. */
function Row({ label, children }: RowProps): ReactElement {
  const labelId = useId();
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      className={classOf(styles, "row")}
    >
      <span id={labelId} className={classOf(styles, "label")}>
        {label.node}
      </span>
      <span className={classOf(styles, "controls")}>{children}</span>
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
