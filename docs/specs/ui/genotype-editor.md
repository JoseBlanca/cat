# UI spec: the genotype editor

The genotype editor is the set of controls with which a user chooses the
sex chromosomes and the two alleles at each locus of one cat. It is a
part of `src/ui` shared by the applications: the coat builder uses one
now (`docs/specs/apps/builder/screen.md`), and the cross simulator will
use two, one per parent. Decided by the owner on 1 December 2026, so
that the cross does not build a second one.

Written on 1 December 2026. State: **revised** on 1 December 2026, after
the spec-reviewer and first-reader passes, and **approved** by the owner on 1
December 2026. On 1 December 2026 the owner renamed the karyotype the
**sex-chromosome complement**, the set of sex chromosomes a cat
carries, XX, XY or XXY: to them a karyotype is what is seen under the
microscope. No code yet. It serves use
case B1 of [`docs/use-cases.md`](../../use-cases.md). It reads the types
of [`docs/specs/core/genotype-and-reaction-norm.md`](../core/genotype-and-reaction-norm.md)
(`Genotype`, `Complement`, `XChromosome`, `ALLELES`, and `withComplement`,
added by this piece in its section 7) and `src/data/loci.json` through
`readLociData`. Files: `src/ui/genotype/GenotypeEditor.tsx` with its CSS
Module; texts in `src/data/i18n/genetics.json` (loci, alleles, badges)
and `src/data/i18n/ui.json` (the editor's own words).

Words of the web used here: a **radio group** is a set of options of
which one is chosen, moved through with the arrow keys; a **screen
reader** reads the page aloud, and announces each control by its
**accessible name**; **WCAG 2.2** is the W3C's accessibility standard,
met at level AA (`docs/architecture.md`).

## 1. What it shows

**The sex chromosomes**, first, as a radio group of the complements the
page offers, in the order XX, XY, XXY, labelled "Sex chromosomes". When
the page offers one complement, there is no control: the complement is
shown as text ("XY, male").

**Then one group per locus**, in the order of the domain spec's locus
table: O, A, B, C, D, I, T, Ti, Sp, KIT, L. O comes first, beside the
sex chromosomes it depends on. Each group shows:
- its heading: the locus, its gene in italics, or "gene unknown", and
  what the locus does (section 4);
- the status badge, in words, from the locus's `status` in `loci.json`;
- for Sp, whose dominance is assumed for the whole locus, a line that
  says so, always; for KIT, whose S over w<sup>g</sup> is assumed
  (approved spec, section 1, Notes), the line for that pair only while
  the chosen pair is S/w<sup>g</sup> or w<sup>g</sup>/S;
- two radio groups, one per allele, each listing every allele of the
  locus in order of dominance (`ALLELES`), each allele as its symbol in
  its notation (c<sup>s</sup>, drawn by `AlleleSymbol`, the one
  component that draws an allele, `i18n.md`) followed by its short name.
  Every allele in sight teaches that a locus has several (`react.md`,
  Widgets).

**O follows the complement**: one radio group, "O, allele on the X", for
XY; two, "O, first X" and "O, second X", for XX and XXY. The Y is shown
as text: "Y: carries no allele of O".

**The order of a pair is the user's.** The first radio group is the
first allele of the pair, and nothing is re-sorted under the user:
choosing b then B keeps b/B. A pair is ordered by parent of origin in the
genotype (`docs/architecture.md`, section 2); the builder has no phase,
and keeps the order chosen.

**A change of complement** is made by `withComplement` of the core
(`genotype-and-reaction-norm.md`, section 7), so the rule is tested there and
not in the screen. A male keeps the second X he would lose as a **spare
X**, which the page holds with the genotype: an O/o female made XY and
then XX again is O/o again, not O/O.

## 2. The interface

```ts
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
export function GenotypeEditor(props: GenotypeEditorProps): ReactElement;
```

- **One source of truth.** Every radio group is controlled: its value
  comes from `value` and its change goes to `onChange`. The editor keeps
  no state (`docs/architecture.md`, invariant 3: what the user chose is
  held once, by the page).
- **The complements offered.** The builder passes `["XX", "XY", "XXY"]`.
  The cross will pass `["XX"]` for the mother and `["XY"]` for the
  father: an XXY cat is sterile and cannot be a parent (domain spec, Edge
  cases; research, section 4.2). A `value` whose complement is not
  offered is a defect, and the editor throws.
- **The instance** gives the editor its name and prefixes the name of
  each of its groups, so that two editors on a page share no name and no
  id. They are two texts, and not one label filling two templates,
  because Spanish cannot make "Genotipo de la madre" from "Madre" by a
  template.

## 3. Accessibility

- **The keyboard order** is the order of section 1: the sex
  chromosomes, then each locus, its first allele then its second. Each
  radio group is one stop of the Tab key; the arrow keys move between its
  alleles (ARIA Authoring Practices, Radio Group).
- **Names.** The editor is a group named "Genotype", or "Mother's
  genotype" with an instance. Each locus is a group named by its heading.
  Each radio group has a visible label that names its locus, "B, first
  allele", unique in the editor; with an instance, its accessible name
  adds the prefix, "Mother: B, first allele", so that a screen reader that
  lists the controls of a page lists no two alike.
- **Label in name** (WCAG 2.5.3). An allele's accessible name is its
  visible text as the page holds it, the symbol's letters run together
  and the short name: "cs colourpoint (Siamese)", "w+ no white". A user
  of speech control says what they see; no `aria-label` replaces it.
- **The badge and the dominance lines** are text, read with the locus,
  never a colour alone (WCAG 1.4.1).
- **Announcements**: the editor announces nothing. The radio group says
  the allele chosen; the page says whether the cat changed, so one action
  gives one announcement (`react.md`, Announcements).
- **Target size** (WCAG 2.5.8): each allele's whole label, symbol and
  name, is the target of its option, at least 24 × 24 CSS pixels.
- **At 320 CSS pixels** the options of a radio group wrap onto as many
  lines as they need, nothing has a fixed width, and nothing scrolls
  sideways (WCAG 1.4.10). C and KIT, four alleles with their Spanish
  names, the longest case, are checked there.

## 4. Its words

The genetics in these words is the approved spec's, section 1, and the
research's, section 1.1. `<gene>…</gene>` is a gene in italics;
`<en>…</en>` is a term kept in English in a Spanish text, a breeders'
word with no Spanish one in use, drawn with `lang="en"` so that a screen
reader says it in English. This tag is new; `i18n.md`'s list of tags is
updated with it in the same branch. `{…}` is filled by the screen; an
allele in a placeholder is drawn by `AlleleSymbol`, never written by
hand.

**The editor:**

| key | es | en |
|---|---|---|
| `genotypeEditor.name` | Genotipo | Genotype |
| `genotypeEditor.prefixed` | {prefix}: {name} | {prefix}: {name} |
| `genotypeEditor.complement` | Cromosomas sexuales | Sex chromosomes |
| `complement.XX` | XX, hembra | XX, female |
| `complement.XY` | XY, macho | XY, male |
| `complement.XXY` | XXY, macho con un cromosoma X de más | XXY, male with an extra X chromosome |
| `genotypeEditor.allele1` | {locus}, primer alelo | {locus}, first allele |
| `genotypeEditor.allele2` | {locus}, segundo alelo | {locus}, second allele |
| `genotypeEditor.xOnly` | O, alelo en el X | O, allele on the X |
| `genotypeEditor.x1` | O, primer X | O, first X |
| `genotypeEditor.x2` | O, segundo X | O, second X |
| `genotypeEditor.y` | Y: no lleva ningún alelo de O | Y: carries no allele of O |
| `genotypeEditor.dominanceAssumed` | El orden de dominancia de este locus se supone; no está demostrado. | The order of dominance of this locus is assumed; it has not been demonstrated. |
| `genotypeEditor.pairAssumed` | Se supone que {dominant} domina sobre {recessive}; no está demostrado. | {dominant} is assumed to be dominant over {recessive}; it has not been demonstrated. |

**The badges** (`status` of `loci.json`):

| status | es | en |
|---|---|---|
| `geneAndVariant` | gen y variante conocidos | gene and variant known |
| `gene` | gen conocido | gene known |
| `mappedOnly` | situado en un cromosoma, gen desconocido | mapped to a chromosome, gene unknown |
| `unknown` | gen y posición desconocidos | gene and location unknown |

**The loci** (`locus.<id>.label`):

| locus | es | en |
|---|---|---|
| O | Locus O (<gene>ARHGAP36</gene>), en el cromosoma X: naranja | O locus (<gene>ARHGAP36</gene>), on the X chromosome: orange |
| A | Locus A (<gene>ASIP</gene>): agutí, pelos con bandas | A locus (<gene>ASIP</gene>): agouti, banded hairs |
| B | Locus B (<gene>TYRP1</gene>): color de la eumelanina | B locus (<gene>TYRP1</gene>): colour of the eumelanin |
| C | Locus C (<gene>TYR</gene>): restricción del color y albinismo | C locus (<gene>TYR</gene>): colour restriction and albinism |
| D | Locus D (<gene>MLPH</gene>): dilución | D locus (<gene>MLPH</gene>): dilution |
| I | Locus I (gen desconocido): inhibidor, plateado | I locus (gene unknown): inhibitor, silver |
| T | Locus T (<gene>LVRN</gene>): dibujo atigrado | T locus (<gene>LVRN</gene>): tabby pattern |
| Ti | Locus Ti (<gene>DKK4</gene>): agutí abisinio (<en>ticked</en>) | Ti locus (<gene>DKK4</gene>): ticked |
| Sp | Locus Sp (gen desconocido, quizá varios): manchas | Sp locus (gene unknown, possibly several): spots |
| KIT | Locus KIT (<gene>KIT</gene>): blanco y manchas blancas | KIT locus (<gene>KIT</gene>): white and white spotting |
| L | Locus L (<gene>FGF5</gene>): longitud del pelo | L locus (<gene>FGF5</gene>): hair length |

The Sp label follows the research, section 1.1: "unknown gene, possibly
several".

**The alleles** (`allele.<locus>.<id>.name`), after the symbol:

| locus | es | en |
|---|---|---|
| O: O, o | naranja; no naranja | orange; non-orange |
| A: A, a | agutí; no agutí | agouti; non-agouti |
| B: B, b, b<sup>l</sup> | negro; chocolate; canela | black; chocolate; cinnamon |
| C: C, c<sup>b</sup>, c<sup>s</sup>, c | color completo; sepia (birmano); colorpoint (siamés); albino | full colour; sepia (Burmese); colourpoint (Siamese); albino |
| D: D, d | denso; diluido | dense; dilute |
| I: I, i | inhibidor; sin inhibidor | inhibitor; no inhibitor |
| T: T<sup>M</sup>, t<sup>b</sup> | rayado (<en>mackerel</en>); clásico (<en>blotched</en>) | mackerel; classic (blotched) |
| Ti: Ti<sup>A</sup>, Ti<sup>+</sup> | abisinio (<en>ticked</en>); sin <en>ticked</en> | ticked; not ticked |
| Sp: Sp, sp | moteado; sin moteado | spotted; not spotted |
| KIT: W, S, w<sup>+</sup>, w<sup>g</sup> | blanco dominante; manchas blancas; sin blanco; guantes | dominant white; white spotting; no white; gloves |
| L: L, l | pelo corto; pelo largo | short hair; long hair |

"Colorpoint" is the word Spanish breeders use, and is kept as Spanish.
Sources: research, sections 1.1 and 1.2; approved spec, section 1.

Changed on 1 December 2026, after the code review of the builder:
T<sup>M</sup> is "rayado" in Spanish, no longer "atigrado", so that
"atigrado", the word of the T locus, stays the name of every tabby, the
classic among them; and the two notes of an assumed dominance end "it
has not been demonstrated", since "not shown" could be read as not
displayed on the screen.

## 5. How it is verified

- **In Vitest, under jsdom**: two editors on one page, for the mother
  and the father, have no id in common and no two radio groups with the
  same accessible name. The radios of the alleles repeat by design and
  are not compared. This is the second test of a component in jsdom,
  beside the cat's, and `testing.md` lists it.
- **In Playwright, in the builder**, in both languages, with axe, the
  automatic accessibility checker, on each state: every control reached
  by the Tab key in the order of section 3; choosing b in the first
  allele and B in the second keeps b/B; O/o XX to XY to XX gives O/o
  again; the O controls change from two to one with the complement; the
  S/w<sup>g</sup> line shows only for that pair; at 320 px nothing
  scrolls sideways.
- **The texts**: every locus, allele and status has its entry in both
  languages (`i18n.md`).

## 6. Not in this spec

What the cross will need, which this interface leaves room for without
building:
- **a partial genotype**, "black, carrier of chocolate", or an unknown
  allele, which needs a type other than `Genotype`, and so a new prop,
  not a change of `value`;
- **presets**, a breed or a named cat to start from: a control beside
  the editor, which sets `value`;
- **the phase** of a parent for linkage (approved spec, section 6): a
  marked genotype type of the cross spec;
- **extra controls per locus**, help buttons or a "more genes" panel.

The help of each locus and the steps of the explanation are piece 2.
