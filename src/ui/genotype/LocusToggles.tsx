/**
 * The toggles of one cat's genotype, as the genotype editor draws them
 * (`docs/specs/ui/genotype-editor.md`), for a page that places them
 * itself: the toggle of the sex chromosomes, and the toggles of one
 * locus, two with a slash between them, or, at O, one per X and the Y of
 * a male. The editor puts them in its rows; the index of the gene pages
 * puts each locus's in its box of the diagram, and the sex chromosomes'
 * beside its cat (`docs/specs/apps/genes/diagram.md`, amendment of 2
 * December 2026).
 *
 * They hold no state: each shows the genotype it is given, and a press
 * goes to `onChange` as the whole new genotype, the spare X, and the
 * toggle's new name, which the page announces.
 */
import type { ReactElement } from "react";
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
} from "../../core/loci.ts";
import { classOf } from "../classOf.ts";
import type { Language } from "../language.ts";
import { alleleMessage } from "../text/AlleleSymbol.tsx";
import {
  type Entry,
  formatMessage,
  type Message,
  type MessageValues,
} from "../text/formatMessage.tsx";
import { alleleNameEntry, locusLabelEntry } from "../text/texts.ts";
import { CycleButton } from "../widgets/CycleButton.tsx";
import { ScreenReaderOnly } from "../widgets/ScreenReaderOnly.tsx";
import styles from "./LocusToggles.module.css";

/** A change made by a toggle: the whole new genotype, the spare X, and the toggle's new name. */
export type GenotypeChange = (
  next: Genotype,
  spare: XChromosome | null,
  pressed: Message,
) => void;

/** The chromosome that carries no allele of O, as the notation writes it. */
const Y_CHROMOSOME = "Y";

/** A control's words unchanged, when the page has one cat. */
function unprefixed(words: Message): Message {
  return words;
}

/** What the toggle of the sex chromosomes is drawn with. */
export interface ComplementToggleProps {
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
  /** The complements offered, in the order a press goes through them. */
  readonly complements: readonly Complement[];
  readonly language: Language;
  readonly onChange: GenotypeChange;
  /** The accessible name of the toggle from its words, after an instance's prefix; the words alone when none. */
  readonly prefixed?: (words: Message) => Message;
}

/**
 * The toggle of the sex chromosomes, named "Sex chromosomes: XY, male".
 * A change is made by the core's `withComplement`, which keeps the second
 * X of a male as the spare X.
 */
export function ComplementToggle({
  genotype,
  spare,
  complements,
  language,
  onChange,
  prefixed = unprefixed,
}: ComplementToggleProps): ReactElement {
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);
  const { complement } = genotype.sexChromosomes;
  const words = prefixed(say(ui["genotypeEditor.complement"]));
  const shown = say(ui[`complement.${complement}`]);
  return (
    <CycleButton
      name={say(ui["genotypeEditor.toggle"], { control: words, value: shown })}
      shown={shown}
      values={complements}
      value={complement}
      onChange={(next) => {
        const changed = withComplement(genotype, next, spare);
        onChange(
          changed.genotype,
          changed.spare,
          say(ui["genotypeEditor.toggle"], {
            control: words,
            value: say(ui[`complement.${next}`]),
          }),
        );
      }}
      wraps
    />
  );
}

/** What the toggles of one locus are drawn with. */
export interface LocusTogglesProps {
  readonly locus: LocusId;
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
  readonly language: Language;
  readonly onChange: GenotypeChange;
  /** The accessible name of a toggle from its words, after an instance's prefix; the words alone when none. */
  readonly prefixed?: (words: Message) => Message;
}

/**
 * The toggles of one locus, without a wrapper, so that the page sets
 * them in its own row: two with a slash between them, "A/a"; at O, one
 * per X, and the Y of a male.
 */
export function LocusToggles({
  locus,
  genotype,
  spare,
  language,
  onChange,
  prefixed = unprefixed,
}: LocusTogglesProps): ReactElement {
  if (locus === "O") {
    return (
      <OToggles
        genotype={genotype}
        spare={spare}
        language={language}
        onChange={onChange}
        prefixed={prefixed}
      />
    );
  }
  return (
    <PairToggles
      locus={locus}
      pair={genotype.autosomes[locus]}
      genotype={genotype}
      spare={spare}
      language={language}
      onChange={onChange}
      prefixed={prefixed}
    />
  );
}

/** What the toggles of O are drawn with. */
interface OTogglesProps {
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
  readonly language: Language;
  readonly onChange: GenotypeChange;
  readonly prefixed: (words: Message) => Message;
}

/** The toggles of O: one per X, and the Y of a male, which carries no allele of O. */
function OToggles({
  genotype,
  spare,
  language,
  onChange,
  prefixed,
}: OTogglesProps): ReactElement {
  const say = (entry: Entry, values?: MessageValues): Message =>
    formatMessage(entry, language, values);
  const label = say(locusLabelEntry("O"));
  const sex = genotype.sexChromosomes;
  const xs = sex.x;
  /** The toggle of the X at `index`, named by `key`. */
  const xToggle = (
    index: 0 | 1,
    key: "genotypeEditor.xOnly" | "genotypeEditor.x1" | "genotypeEditor.x2",
    x: XChromosome,
  ): ReactElement => (
    <AlleleToggle
      locus="O"
      control={prefixed(say(ui[key], { locus: label }))}
      value={x.O}
      language={language}
      onChange={(allele, name) => {
        onChange(
          {
            ...genotype,
            sexChromosomes: withX(sex, index, { O: allele }),
          },
          spare,
          name,
        );
      }}
    />
  );
  const [first, second] = xs;
  return (
    <>
      {second === undefined ? (
        xToggle(0, "genotypeEditor.xOnly", first)
      ) : (
        <>
          {xToggle(0, "genotypeEditor.x1", first)}
          <Slash />
          {xToggle(1, "genotypeEditor.x2", second)}
        </>
      )}
      {sex.complement !== "XX" && (
        <>
          <Slash />
          {/* A male's one X: the Y takes the place of a second toggle, so
              that the toggle lines up with the first allele of every row. */}
          <span
            className={
              second === undefined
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
    </>
  );
}

/** What the toggles of an autosomal locus are drawn with. */
interface PairTogglesProps<L extends AutosomalLocus> {
  readonly locus: L;
  readonly pair: Pair<AlleleOf[L]>;
  readonly genotype: Genotype;
  readonly spare: XChromosome | null;
  readonly language: Language;
  readonly onChange: GenotypeChange;
  readonly prefixed: (words: Message) => Message;
}

/** The two toggles of an autosomal locus, with a slash between them. */
function PairToggles<L extends AutosomalLocus>({
  locus,
  pair,
  genotype,
  spare,
  language,
  onChange,
  prefixed,
}: PairTogglesProps<L>): ReactElement {
  const [first, second] = pair;
  const label = formatMessage(locusLabelEntry(locus), language);
  const change = (next: Pair<AlleleOf[L]>, name: Message): void => {
    onChange(
      { ...genotype, autosomes: withPair(genotype.autosomes, locus, next) },
      spare,
      name,
    );
  };
  return (
    <>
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
          change([allele, second], name);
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
          change([first, allele], name);
        }}
      />
    </>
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
  /** Its words, which allele of which locus: "A (agouti), first allele". */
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

/** The sex chromosomes with the X at `index` replaced by `x`. */
function withX(
  sex: SexChromosomes,
  index: 0 | 1,
  x: XChromosome,
): SexChromosomes {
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
