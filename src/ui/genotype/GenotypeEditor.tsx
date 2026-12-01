/**
 * The genotype editor (`docs/specs/ui/genotype-editor.md`): the controls
 * with which a user chooses the sex chromosomes and the two alleles at
 * each locus of one cat. It holds no state: every radio group shows the
 * genotype the page gives, and every choice goes to `onChange` as the
 * whole new genotype, once per action. A change of the sex chromosomes
 * is made by the core's `withComplement`, which keeps the second X of a
 * male as the spare X the page holds.
 *
 * Two editors can share a page, the cross's mother and father: the
 * instance names each one and prefixes the names of its groups, and
 * React Aria gives each radio group a name and ids of its own.
 */
import { type ReactElement, type ReactNode, useId } from "react";
import genetics from "../../data/i18n/genetics.json";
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
import type { Status } from "../../core/lociData.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { LOCI_DATA } from "../lociData.ts";
import { alleleMessage } from "../text/AlleleSymbol.tsx";
import {
  formatMessage,
  joinMessages,
  type Message,
  type MessageValues,
} from "../text/formatMessage.tsx";
import { alleleNameEntry, locusLabelEntry } from "../text/texts.ts";
import { RadioGroup, type RadioOption } from "../widgets/RadioGroup.tsx";
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import styles from "./GenotypeEditor.module.css";

/** What the editor is drawn with (`genotype-editor.md`, section 2). */
export interface GenotypeEditorProps {
  /** The genotype shown. The page holds it; the editor holds no copy. */
  readonly value: Genotype;
  /** The second X kept while the complement is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /** Called once per action of the user, with the whole new genotype and spare X. */
  readonly onChange: (next: Genotype, spare: XChromosome | null) => void;
  /** The complements offered, in order; one means fixed, and no control is shown. */
  readonly complements: readonly [Complement, ...Complement[]];
  /** The instance, when there are several on a page; none when it is alone. */
  readonly instance?: {
    /** The editor's whole accessible name: "Genotipo de la madre" / "Mother's genotype". */
    readonly name: Message;
    /** The short prefix of its groups' names: "Madre" / "Mother". */
    readonly prefix: Message;
  };
  /** The language of the page. */
  readonly language: Language;
}

/** The editor of one cat's genotype. Throws a defect when `value`'s complement is not offered. */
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
  const say = (entry: { es: string; en: string }, values?: MessageValues) =>
    formatMessage(entry, language, values);

  /** The label of a group: its visible words, with the instance's prefix for a screen reader. */
  function groupLabel(visible: Message): Message {
    if (instance === undefined) {
      return visible;
    }
    // The prefixed template is "{prefix}: {name}" in both languages: what
    // comes before {name} is read and not shown, so the visible label
    // stays "B, first allele" and the accessible name gains "Mother: ".
    const template = ui["genotypeEditor.prefixed"][language];
    if (!template.endsWith("{name}")) {
      throw new Error(
        "cat_coat defect: genotypeEditor.prefixed must end with {name}.",
      );
    }
    const prefix = say(ui["genotypeEditor.prefixed"], {
      prefix: instance.prefix,
      name: "",
    });
    return {
      node: (
        <>
          <ScreenReaderOnly>{prefix.node}</ScreenReaderOnly>
          {visible.node}
        </>
      ),
      text: prefix.text + visible.text,
    };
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
  const complementOptions = complements.map(
    (offered): RadioOption<Complement> => ({
      value: offered,
      label: say(ui[`complement.${offered}`]),
    }),
  );
  const xs = value.sexChromosomes.x;
  const oOptions = alleleOptions("O", language);

  return (
    <div
      role="group"
      aria-label={editorName.text}
      className={classOf(styles, "editor")}
    >
      {complements.length > 1 ? (
        <RadioGroup
          label={groupLabel(say(ui["genotypeEditor.complement"]))}
          options={complementOptions}
          value={complement}
          onChange={changeComplement}
        />
      ) : (
        <p>{say(ui[`complement.${complement}`]).node}</p>
      )}
      <LocusGroup locus="O" language={language}>
        {xs.length === 1 ? (
          <RadioGroup
            label={groupLabel(say(ui["genotypeEditor.xOnly"]))}
            options={oOptions}
            value={xs[0].O}
            onChange={(allele) => {
              changeX(0, allele);
            }}
          />
        ) : (
          <>
            <RadioGroup
              label={groupLabel(say(ui["genotypeEditor.x1"]))}
              options={oOptions}
              value={xs[0].O}
              onChange={(allele) => {
                changeX(0, allele);
              }}
            />
            <RadioGroup
              label={groupLabel(say(ui["genotypeEditor.x2"]))}
              options={oOptions}
              value={xs[1].O}
              onChange={(allele) => {
                changeX(1, allele);
              }}
            />
          </>
        )}
        {complement !== "XX" && <p>{say(ui["genotypeEditor.y"]).node}</p>}
      </LocusGroup>
      {AUTOSOMAL_LOCI.map((locus) => (
        <AutosomalLocusGroup
          key={locus}
          locus={locus}
          pair={value.autosomes[locus]}
          language={language}
          groupLabel={groupLabel}
          onChange={changePair}
        />
      ))}
    </div>
  );
}

/** What the group of one autosomal locus is drawn with. */
interface AutosomalLocusGroupProps<L extends AutosomalLocus> {
  readonly locus: L;
  readonly pair: Pair<AlleleOf[L]>;
  readonly language: Language;
  readonly groupLabel: (visible: Message) => Message;
  readonly onChange: (locus: L, pair: Pair<AlleleOf[L]>) => void;
}

/** One autosomal locus: its heading, its badge, its lines of dominance and its two radio groups. */
function AutosomalLocusGroup<L extends AutosomalLocus>({
  locus,
  pair,
  language,
  groupLabel,
  onChange,
}: AutosomalLocusGroupProps<L>): ReactElement {
  const [first, second] = pair;
  const options = alleleOptions(locus, language);
  const locusName = { node: locus, text: locus };
  return (
    <LocusGroup locus={locus} language={language} pair={pair}>
      <RadioGroup
        label={groupLabel(
          formatMessage(ui["genotypeEditor.allele1"], language, {
            locus: locusName,
          }),
        )}
        options={options}
        value={first}
        onChange={(allele) => {
          onChange(locus, [allele, second]);
        }}
      />
      <RadioGroup
        label={groupLabel(
          formatMessage(ui["genotypeEditor.allele2"], language, {
            locus: locusName,
          }),
        )}
        options={options}
        value={second}
        onChange={(allele) => {
          onChange(locus, [first, allele]);
        }}
      />
    </LocusGroup>
  );
}

/** What the frame of a locus is drawn with. */
interface LocusGroupProps<L extends LocusId> {
  readonly locus: L;
  readonly language: Language;
  /** The pair chosen, for the line of a pair whose dominance is assumed. */
  readonly pair?: Pair<AlleleOf[L]>;
  /** The radio groups of the locus, and the line of the Y for O. */
  readonly children: ReactNode;
}

/**
 * The frame of one locus: a group named by its heading, with the badge
 * of what is known of it and the lines that say where its dominance is
 * assumed, read with the locus.
 */
function LocusGroup<L extends LocusId>({
  locus,
  language,
  pair,
  children,
}: LocusGroupProps<L>): ReactElement {
  const headingId = useId();
  const data = LOCI_DATA[locus];
  const lines = dominanceLines(locus, pair, language);
  return (
    <section
      role="group"
      aria-labelledby={headingId}
      className={classOf(styles, "locus")}
    >
      <div className={classOf(styles, "head")}>
        <h3 id={headingId} className={classOf(styles, "heading")}>
          {formatMessage(locusLabelEntry(locus), language).node}
        </h3>
        <p className={classOf(styles, BADGE_CLASS[data.status])}>
          {formatMessage(genetics[`badge.${data.status}`], language).node}
        </p>
      </div>
      {lines.map((line, index) => (
        <p key={index} className={classOf(styles, "assumed")}>
          {line.node}
        </p>
      ))}
      <div className={classOf(styles, "pair")}>{children}</div>
    </section>
  );
}

/** The class of the badge of each status. */
const BADGE_CLASS: Readonly<Record<Status, string>> = {
  geneAndVariant: "badgeGeneAndVariant",
  gene: "badgeGene",
  mappedOnly: "badgeMappedOnly",
  unknown: "badgeUnknown",
};

/**
 * The lines of dominance of a locus: for a locus whose whole order is
 * assumed, Sp, always; for a pair assumed, KIT's S over w^g, only while
 * the pair chosen is that one, in either order (`loci.json`, `dominance`).
 */
function dominanceLines<L extends LocusId>(
  locus: L,
  pair: Pair<AlleleOf[L]> | undefined,
  language: Language,
): Message[] {
  const { dominance } = LOCI_DATA[locus];
  if (dominance === "established") {
    return [];
  }
  if (dominance === "assumed") {
    return [formatMessage(ui["genotypeEditor.dominanceAssumed"], language)];
  }
  if (pair === undefined) {
    return [];
  }
  const lines: Message[] = [];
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
      lines.push(
        formatMessage(ui["genotypeEditor.pairAssumed"], language, {
          dominant: alleleMessage(locus, dominant),
          recessive: alleleMessage(locus, recessive),
        }),
      );
    }
  }
  return lines;
}

/** The options of a radio group of a locus: every allele, its symbol and its short name. */
function alleleOptions<L extends LocusId>(
  locus: L,
  language: Language,
): RadioOption<AlleleOf[L]>[] {
  return ALLELES[locus].map((allele) => ({
    value: allele,
    label: joinMessages(
      [
        alleleMessage(locus, allele),
        formatMessage(alleleNameEntry(locus, allele), language),
      ],
      " ",
    ),
  }));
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
