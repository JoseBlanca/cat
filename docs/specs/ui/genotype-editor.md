# UI spec: the genotype editor

The genotype editor is the set of controls with which a user chooses the
sex chromosomes and the two alleles at each locus of one cat. It is a
part of `src/ui` shared by the applications: the coat builder uses one
now (`docs/specs/apps/builder/screen.md`), and the cross simulator will
use two, one per parent. Decided by the owner on 1 December 2026, after
the draft of the builder's screen, so that the cross does not build a
second one.

Written on 1 December 2026. State: **draft**. No code yet. It serves use
case B1 of [`docs/use-cases.md`](../../use-cases.md). It reads the types
of [`docs/specs/core/genotype-and-resolve.md`](../core/genotype-and-resolve.md)
(`Genotype`, `Karyotype`, `ALLELES`) and `src/data/loci.json` through
`readLociData`. Files: `src/ui/genotype/GenotypeEditor.tsx` with its CSS
Module; texts in `src/data/i18n/genetics.json` (loci, alleles, badges)
and `src/data/i18n/ui.json` (the editor's own words).

## 1. What it shows

**The sex chromosomes**, first, as a radio group of the karyotypes the
page offers, in the order XX, XY, XXY. When the page offers one
karyotype, there is no control: the karyotype is shown as text ("XY,
male").

**Then one group per locus**, in the order of the domain spec's locus
table: O, A, B, C, D, I, T, Ti, Sp, KIT, L. O comes first, beside the sex
chromosomes it depends on. Each group shows:
- its heading: the locus symbol, the gene in italics, or "gene unknown",
  and what the locus does (section 4);
- the status badge, in words, from the locus's `status` in `loci.json`;
  and, when the order of dominance is assumed for the locus (Sp) or for
  a pair (S/w<sup>g</sup>), a line that says so (the approved spec,
  section 1, Notes on the table, Sp);
- two radio groups, one per allele, each listing every allele of the
  locus in order of dominance (`ALLELES`), each allele as its symbol in
  its notation, drawn by `AlleleSymbol` (c<sup>s</sup>), and its short
  name. Every allele in sight teaches that a locus has several
  (`react.md`, Widgets).

**O follows the karyotype**: one radio group, "Allele on the X", for XY;
two, "First X" and "Second X", for XX and XXY. The Y is shown as text,
"Y: carries no allele of O".

**The order of a pair is the user's.** The first radio group is the
first allele of the pair and the second the second, and nothing is
re-sorted under the user: choosing b then B keeps b/B. A pair is ordered
by parent of origin in the genotype (`docs/architecture.md`, section 2);
the builder has no phase, and keeps the order chosen.

**A change of karyotype** is one change of the genotype, made in the
handler of the control:
- from XY to XX or XXY: the second X gets the allele of the first, so a
  red male becomes a red female and not a tortoiseshell;
- between XX and XXY: both X are kept;
- from XX or XXY to XY: the first X is kept.

## 2. The interface

```ts
export interface GenotypeEditorProps {
  /** The genotype shown. The page holds it; the editor holds no copy. */
  readonly value: Genotype;
  /** Called once per action of the user with the whole new genotype. */
  readonly onChange: (next: Genotype) => void;
  /** The karyotypes offered, in order; one means fixed, and no control is shown. */
  readonly karyotypes: readonly [Karyotype, ...Karyotype[]];
  /** The name of this editor among several on a page, "Mother"; none when it is alone. */
  readonly label?: Message;
  /** The language of the page. */
  readonly language: Language;
}
export function GenotypeEditor(props: GenotypeEditorProps): ReactElement;
```

- **One source of truth.** Every radio group is controlled, its value
  from `value` and its change sent to `onChange`; the editor keeps no
  state (`docs/architecture.md`, invariant 3).
- **The karyotypes offered.** The builder passes `["XX", "XY", "XXY"]`.
  The cross will pass `["XX"]` for the mother and `["XY"]` for the
  father: an XXY cat is sterile and cannot be a parent (domain spec,
  Edge cases). A `value` whose karyotype is not offered is a defect, and
  the editor throws.
- **The label** of an instance names its outer group, "Mother's
  genotype", so that two editors on one page have distinct names for a
  screen reader. React Aria gives each radio group its own ids, so two
  editors share none.

## 3. Accessibility

- **The keyboard order** is the order of section 1: the sex chromosomes,
  then each locus, its first allele then its second. Each radio group is
  one stop of the Tab key, and the arrow keys move between its alleles
  (ARIA Authoring Practices, Radio Group).
- **Groups.** The editor is a group named by its label, or "Genotype"
  when alone. Each locus is a group named by its heading, so that a
  screen reader says "B locus, TYRP1, colour of the eumelanin; first
  allele; b, chocolate, 2 of 3" on entering. Each allele's accessible
  name is its symbol in plain letters and its short name, "b l,
  cinnamon", since a superscript alone is read inconsistently; its
  visible text is the notation and the short name.
- **The badge** is text, read with the locus, never a colour alone (WCAG
  1.4.1).
- **Announcements**: the editor announces nothing. The selected allele
  is said by the radio group itself; the page announces the new cat, so
  one action gives one announcement (`react.md`, Announcements).
- **At 320 CSS pixels** the alleles of a radio group wrap onto as many
  lines as they need, nothing has a fixed width, and nothing scrolls
  sideways (WCAG 1.4.10). The four alleles of C and KIT with their
  Spanish names, the longest case, are checked there.

## 4. Its words

The genetics in these words is the approved spec's, section 1, and the
research's, section 1.1. A gene symbol is in italics, written
`<gene>…</gene>`.

**The editor:**

| key | es | en |
|---|---|---|
| `genotypeEditor.name` | Genotipo | Genotype |
| `genotypeEditor.named` | Genotipo de {label} | {label}'s genotype |
| `genotypeEditor.karyotype` | Cromosomas sexuales | Sex chromosomes |
| `karyotype.XX` | XX, hembra | XX, female |
| `karyotype.XY` | XY, macho | XY, male |
| `karyotype.XXY` | XXY, macho con un cromosoma X de más | XXY, male with an extra X chromosome |
| `genotypeEditor.allele1` | Primer alelo | First allele |
| `genotypeEditor.allele2` | Segundo alelo | Second allele |
| `genotypeEditor.xOnly` | Alelo en el X | Allele on the X |
| `genotypeEditor.x1` | Primer X | First X |
| `genotypeEditor.x2` | Segundo X | Second X |
| `genotypeEditor.y` | Y: no lleva ningún alelo de O | Y: carries no allele of O |
| `genotypeEditor.dominanceAssumed` | El orden de dominancia de este locus se supone; no está demostrado. | The order of dominance of this locus is assumed, not shown. |
| `genotypeEditor.pairAssumed` | Se supone que {dominant} domina sobre {recessive}; no está demostrado. | {dominant} is assumed to be dominant over {recessive}; it has not been shown. |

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
| Ti | Locus Ti (<gene>DKK4</gene>): ticked | Ti locus (<gene>DKK4</gene>): ticked |
| Sp | Locus Sp (gen desconocido): manchas | Sp locus (gene unknown): spots |
| KIT | Locus KIT (<gene>KIT</gene>): blanco y manchas blancas | KIT locus (<gene>KIT</gene>): white and white spotting |
| L | Locus L (<gene>FGF5</gene>): longitud del pelo | L locus (<gene>FGF5</gene>): hair length |

**The alleles** (`allele.<locus>.<id>.name`), after the symbol:

| allele | es | en |
|---|---|---|
| O, o | naranja; no naranja | orange; non-orange |
| A, a | agutí; no agutí | agouti; non-agouti |
| B, b, b<sup>l</sup> | negro; chocolate; canela | black; chocolate; cinnamon |
| C, c<sup>b</sup>, c<sup>s</sup>, c | color completo; sepia (birmano); colorpoint (siamés); albino | full colour; sepia (Burmese); colourpoint (Siamese); albino |
| D, d | denso; diluido | dense; dilute |
| I, i | inhibidor; sin inhibidor | inhibitor; no inhibitor |
| T<sup>M</sup>, t<sup>b</sup> | atigrado (mackerel); clásico (blotched) | mackerel; classic (blotched) |
| Ti<sup>A</sup>, Ti<sup>+</sup> | ticked; sin ticked | ticked; not ticked |
| Sp, sp | moteado; sin moteado | spotted; not spotted |
| W, S, w<sup>+</sup>, w<sup>g</sup> | blanco dominante; manchas blancas; sin blanco; guantes | dominant white; white spotting; no white; gloves |
| L, l | pelo corto; pelo largo | short hair; long hair |

Sources: research, sections 1.1 and 1.2; approved spec, section 1.

## 5. How it is verified

In Playwright, in the builder, in both languages, with axe on each
state: every control reached by the Tab key in the order of section 3;
choosing b in the first allele and B in the second keeps b/B; XY to XX
with O gives O/O and a red female; XX to XY keeps the first X; the O
controls change from one to two with the karyotype; no allele group lacks
a name. A test of the texts checks that every locus, allele and status
has its entry in both languages (`i18n.md`).

## 6. Not in this spec

What the cross will need, which this interface leaves room for without
building:
- **a partial genotype**, "black, carrier of chocolate", or an unknown
  allele, which would need a type other than `Genotype` for `value`, so
  a new prop, not a change of this one;
- **presets**, a breed or a phenotype to start from: a control beside the
  editor, which sets `value`;
- **the phase** of a parent for linkage (approved spec, section 6): a
  marked genotype type of the cross spec;
- **extra controls per locus**, help buttons or a "more genes" panel.

The help of each locus and the steps of the explanation are piece 2.
