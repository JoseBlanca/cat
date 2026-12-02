# UI spec: the genotype editor

The genotype editor is the set of controls with which a user chooses the
sex chromosomes and the two alleles at each locus of one cat. It is a
part of `src/ui` shared by the applications: the coat builder uses one
now (`docs/specs/apps/builder/screen.md`), and the cross simulator will
use two, one per parent. Decided by the owner on 1 December 2026, so
that the cross does not build a second one.

Written on 1 December 2026. State: amendment D below written on 1
December 2026 from the owner's decision of that day, and not yet sent to
a spec-reviewer; **revised and approved by the owner**, 1 December 2026, for amendment C below; before it,
approved by the owner on 1 December 2026 for the additions of phase 6 of the
builder, decided by the owner the same day and revised after a
spec-reviewer and a first-reader: the rows grouped in blocks (section 1)
and the gene panel (section 7). The rest was approved by the owner on 1 December
2026, after the third to fifth revisions.

**Amended by the owner on 1 December 2026**, after seeing phase 5, and
written into the sections below:
- **A. The uncertainty marks leave the editor.** The row labels no
  longer say "gene unknown" or "possibly several", and no note of an
  assumed dominance shows under a row, nor is announced. The gene panel
  showed them until amendment C, which leaves them to the gene pages.
  The keys `genotypeEditor.dominanceAssumed` and `.pairAssumed` stay,
  for those pages.
- **B. The editor is smaller.** The row label drops the word "Locus",
  "O (orange)" / "O (naranja)", since the blocks' headings group the
  rows; the rows are as compact as the 24 px target size allows, with
  tighter spacing; the info button is a small icon button whose
  accessible name stays "About locus A (agouti)".

**Amended by the owner on 1 December 2026**, after seeing phase 6:
- **C. The gene panel is a summary.** A heading (the future link to the
  gene's page), this cat's genotype at the locus, one line on what the
  gene does, and one short line per allele on what the cat looks like,
  with "in this cat". The chromosome, the status, the marks of
  uncertainty, the dominance and the lines on the DNA go to the gene
  pages (section 7; `genes.md`, section 4). Glossary terms open a
  popover instead of a gloss in the text, and a link that opens a new
  tab says so by an icon and a text for screen readers only.

**Amended by the owner on 1 December 2026**, after the builder was
published, and written into the sections below; decided by the owner on
1 December 2026:
- **D. The menus become toggles.** Each allele is a button that shows
  its symbol, and a press moves it to the next allele of the locus in
  order of dominance, the last going back to the first: A → a → A;
  C → c<sup>b</sup> → c<sup>s</sup> → c → C. The arrow keys move it
  forward and back. The sex chromosomes stay one control, a toggle too,
  in the order the page offers them: the builder's XY → XX → XXY → XY,
  so that one press from the first cat gives a female (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles; it was XX →
  XY → XXY until then). No list opens any more, so the alleles a locus
  offers are read in the gene panel's list of alleles, which stays.
  React Aria's `Select` leaves the editor. The interface of section 2
  gains, by the same reviews, the new name of the toggle pressed, passed
  to `onChange` for the page's announcement, and `describedBy`, the line
  that says how to use the editor; both are additions, and a caller of
  the first interface still compiles.

Two places that disagreed with the rule of section 7 are made to agree
with it, in the same amendment: the interface's comment and the jsdom
test list said that the focus of a menu moves the panel, which section
7 says it does not. And `onLocusActive` says which event it was, so that
the page knows when to bring the focus to the panel.

History: approved on 1 December 2026 with
radio groups; rewritten the same day as a compact editor, one row per
locus with two menus, after the owner tried the first screen ("the
widget is huge"), and revised after a spec-reviewer and a first-reader.
On 1 December 2026 the owner renamed the karyotype the
**sex-chromosome complement**, the set of sex chromosomes a cat
carries, XX, XY or XXY: to them a karyotype is what is seen under the
microscope. It serves use
case B1 of [`docs/use-cases.md`](../../use-cases.md). It reads the types
of [`docs/specs/core/genotype-and-reaction-norm.md`](../core/genotype-and-reaction-norm.md)
(`Genotype`, `Complement`, `XChromosome`, `ALLELES`, and `withComplement`,
added by this piece in its section 7) and `src/data/loci.json` through
`readLociData`. Files: `src/ui/genotype/GenotypeEditor.tsx` with its CSS
Module; texts in `src/data/i18n/genetics.json` (loci, alleles)
and `src/data/i18n/ui.json` (the editor's own words).

Words of the web used here: a **toggle** here is a button that shows
one value, an allele or the sex chromosomes, and moves to the next value
of its list at each press, the last going back to the first (amendment
D; until then each was a **menu**, a drop-down list that opened the
options); a **screen reader** reads the page aloud, and announces
each control by its **accessible name**; **WCAG 2.2** is the W3C's
accessibility standard, met at level AA (`docs/architecture.md`).

## 1. What it shows

One row per locus, under a first row for the sex chromosomes, so that
the whole genotype fits on a screen and each row reads as the genotype
of its locus, "A/a".

**The first row, the sex chromosomes**, "Sex chromosomes", is a toggle
over the complements the page offers, in the order the page gives them,
the builder's XY, XX, XXY, then XY again (amendment D), showing the one chosen with its sex ("XX, female"). When the
page offers one complement, there is no toggle: the complement is shown
as text ("XY, male").

**The rows are grouped in blocks** (phase 6), each with a
background of its own and a small heading, so that the grouping is
said in words as well as by colour (WCAG 1.4.1):

| block | rows |
|---|---|
| Sex chromosomes | the complement |
| Pigment colour | O, B, C, D, I |
| Pattern | A, T, Ti, Sp |
| White | KIT |
| Hair | L |

The order of the rows follows the blocks. O leads the pigment block, the
row after the sex chromosomes it depends on. A sits with the pattern,
since it decides whether the pattern shows. This replaces the order of
the domain spec's locus table that the approved version used. A row
holds:
- the locus's name with a brief description, "A (agouti)" (section
  4), without the word "Locus", which the blocks' headings make
  unnecessary (amendment B). What is not known of I and Sp is said in
  the gene panel, not in the label (amendment A). In a later piece the
  name links to the gene page of the locus; for now it is text;
- two toggles, one per allele, with a slash between them, so the row
  reads "A/a". Each toggle shows its allele as its symbol in its
  notation (c<sup>s</sup>), drawn by `AlleleSymbol`, the one component
  that draws an allele (`i18n.md`). A press moves it to the next allele
  of the locus in order of dominance (`ALLELES`), the last going back to
  the first: A → a → A; B → b → b<sup>l</sup> → B; C → c<sup>b</sup> →
  c<sup>s</sup> → c → C; KIT: W → S → w<sup>+</sup> → w<sup>g</sup> → W
  (amendment D). The alleles a locus offers, with their names, are read
  in the gene panel's list (section 7);
- after the toggles, the row's info button (section 7), a small icon
  button, 24 × 24 CSS pixels, named "About locus A (agouti)".

The rows are as compact as the target size allows: a toggle is 24 CSS
pixels high on a wide screen, with little space between the rows
(amendment B). On a narrow screen, below the 52em of section 7, where
the user is most likely on a phone, it is 44 CSS pixels high and at
least as wide, the size Apple and WCAG's level AAA give for a finger
(amendment D).
No note shows under a row: the notes of an assumed dominance, for Sp
always and for KIT's S over w<sup>g</sup> (research, section 1.2, Sp;
executive summary, item 12), wait for the gene pages (amendments A and
C).

**O follows the complement**: one toggle and "/Y" for XY; two toggles
for XX; two toggles and "/Y" for XXY. Changing the complement changes
the row. For XY the Y stands where a second toggle stands in the other
rows, as wide as a toggle, so that the one toggle lines up with the
first-allele toggles of the rows below (decided by the session after the reviews of
the live builder, 1 December 2026).
The Y has accessible text, "Y: carries no allele of O"
(`genotypeEditor.y`).

**What moved off the editor.** The gene symbol and the status badge of
what is known of a locus go to the gene pages, a later piece
(`docs/use-cases.md`, Later), and so do the marks of what is not known
of a locus, "gene and location unknown" and an assumed dominance
(amendments A and C). The gene panel's summary does not show them.

**Tabs were considered and rejected**, one tab per locus: they hide the
other loci, which a student needs in sight to see epistasis, and twelve
tabs overflow at 320 px.

**The order of a pair is the user's.** The first toggle is the first
allele of the pair, and nothing is re-sorted under the user: b in the
first toggle and B in the second stay b/B. A pair is ordered by parent of origin in the genotype
(`docs/architecture.md`, section 2); the builder has no phase, and keeps
the order chosen.

**A change of complement** is made by `withComplement` of the core
(`genotype-and-reaction-norm.md`, section 7), so the rule is tested there
and not in the screen. A male keeps the second X he would lose as a
**spare X**, which the page holds with the genotype: an O/o female made
XY and then XX again is O/o again, not O/O.

## 2. The interface

```ts
export interface GenotypeEditorProps {
  /** The genotype shown. The page holds it; the editor holds no copy. */
  readonly value: Genotype;
  /** The second X kept while the complement is XY; null otherwise or when none. */
  readonly spare: XChromosome | null;
  /**
   * Called once per action of the user, with the whole new genotype and
   * spare X, and the new name of the toggle pressed, "B (brown), first
   * allele: b, chocolate", which the page's announcement says first.
   */
  readonly onChange: (
    next: Genotype,
    spare: XChromosome | null,
    pressed: Message,
  ) => void;
  /** The id of the line that says how to use the editor, which describes its group. */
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
   * Phase 6: the user moved to this locus: a change of an allele (of the
   * complement, for O), a mouse entering its row, or its info button
   * (section 7); never the focus alone.
   */
  readonly onLocusActive?: (locus: LocusId, by: "change" | "pointer" | "info") => void;
}
export function GenotypeEditor(props: GenotypeEditorProps): ReactElement;
```

- **One source of truth.** Every toggle is controlled: its value comes
  from `value` and its change goes to `onChange`. The editor keeps no
  state (`docs/architecture.md`, invariant 3: what the user chose is
  held once, by the page).
- **The complements offered.** The builder passes `["XY", "XX", "XXY"]`,
  the order its toggle goes through them (amendment D).
  The cross will pass `["XX"]` for the mother and `["XY"]` for the
  father: an XXY cat is sterile and cannot be a parent (domain spec, Edge
  cases; research, section 4.2). A `value` whose complement is not
  offered is a defect, and the editor throws.
- **The instance** gives the editor its name and prefixes the name of
  each of its toggles, so that two editors on a page share no name and no
  id. They are two texts, and not one label filling two templates.
- **The locus the user is on** (phase 6) is not the editor's state. The
  editor reports it through `onLocusActive`, and the page keeps it for
  the gene panel (section 7).

## 3. Accessibility

- **Names.** The editor is a group named "Genotype", or "Mother's
  genotype" with an instance; each block is a group named by its
  heading, "Pigment colour" (phase 6); each row is a group named by its
  locus's name. Each toggle's accessible name starts with the visible
  label of its row, so that a user of speech control can say what they
  see (WCAG 2.5.3, label in name), then says which allele it is and the
  allele it shows, with the allele's name: "A (agouti), first allele: a,
  non-agouti"; "O (orange), first X: o, non-orange"; "Sex chromosomes:
  XY, male" (`genotypeEditor.toggle`, amendment D). The part before the
  colon is unique in the editor. With an instance the name starts with
  the prefix, "Mother: A (agouti), first allele: a, non-agouti", so that
  a screen reader that lists the controls of a page lists no two alike.
  The symbol the toggle shows is in its name, as the letters a screen
  reader reads, "cs", "w+". The slash between the toggles is not read.
  The element that holds the name has the `hidden` attribute, which
  `aria-labelledby` still reads, so that a screen reader's reading mode
  does not read each name twice, once as text and once as the button
  (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).
- **The description.** The page's line on how to use the editor
  (section 7) describes the editor's group (`describedBy`), so a screen
  reader reads it once, on entering the editor, and not after each of
  its 22 toggles, as a description on every toggle would (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).
- **The keyboard.** The order is the rows' order, and in a row the first
  toggle, the second, then the info button (section 7). Each toggle is
  one stop of the Tab key. Enter and Space press it, as a click or a tap
  does, and move it to the next allele; the right and down arrows move
  it to the next allele too, and the left and up arrows to the one
  before, the first going back to the last, while the toggle has the
  focus; the arrows then do not scroll the page. Every press or arrow is
  one action of the user: one new cat and one announcement (amendment
  D).
- **Announcements**: the editor announces nothing of its own. It gives
  the page the toggle's new name with the change, and the page's one
  announcement says it first, then whether the cat changed: "B (brown),
  first allele: b, chocolate. The cat looks the same." / "B (marrón),
  primer alelo: b, chocolate. El gato se ve igual."; "Sex chromosomes:
  XX, female. The cat changed." (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles; until then the announcement said
  the cat alone, and a screen reader that does not read a focused
  button's new name said nothing of the allele).
- **After a press, on a narrow screen**, a line under the row names the
  row's alleles with their names, in the row's order, and marks the
  hidden ones, as `allelesInView` of the core decides: "C full colour ·
  c<sup>b</sup> sepia (Burmese) (hidden)" / "C color completo ·
  c<sup>b</sup> sepia (burmés) (oculto)" (`genotypeEditor.pressed.pair`,
  `.hidden`). It stays until a toggle of another row is pressed, or the
  row's summary opens, which says the same and more; a press of the sex
  chromosomes leaves none. It is not announced: the announcement already
  names the new allele (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles). It announced the KIT note of an assumed dominance until
  amendment A moved the note to the gene panel.
- **Target size** (WCAG 2.5.8): each toggle at least 24 × 24 CSS pixels;
  on a narrow screen 44 × 44 (section 1), and so is each row's info
  button there, its icon kept at 24 px (decided by the session within
  the owner's delegation, 1 December 2026). A touch screen of any width,
  `(pointer: coarse)`, gets the same 44 px (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).
- **At 320 CSS pixels** a row's name may wrap above its toggles, nothing
  has a fixed width, and nothing scrolls sideways (WCAG 1.4.10). The
  toggle of the sex chromosomes wraps its words, "XXY, macho con un
  cromosoma X de más", inside it; an allele's symbol never wraps (decided by the session within the owner's delegation, 1 December 2026, after the ux and accessibility reviews of the toggles).

## 4. Its words

The genetics in these words is the approved spec's, section 1, and the
research's, section 1.1. `<en>…</en>` is a term kept in English in a
Spanish text, a breeders' word with no Spanish one in use, drawn with
`lang="en"` so that a screen reader says it in English (`i18n.md`).
`{…}` is filled by the screen; an allele in a placeholder is drawn by
`AlleleSymbol`, never written by hand.

**The blocks** (phase 6):

| key | es | en |
|---|---|---|
| `genotypeEditor.block.complement` | Cromosomas sexuales | Sex chromosomes |
| `genotypeEditor.block.pigment` | Color del pigmento | Pigment colour |
| `genotypeEditor.block.pattern` | Dibujo | Pattern |
| `genotypeEditor.block.white` | Blanco | White |
| `genotypeEditor.block.hair` | Pelo | Hair |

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
| `genotypeEditor.xOnly` | {locus}, alelo en el X | {locus}, allele on the X |
| `genotypeEditor.x1` | {locus}, primer X | {locus}, first X |
| `genotypeEditor.x2` | {locus}, segundo X | {locus}, second X |
| `genotypeEditor.y` | Y: no lleva ningún alelo de O | Y: carries no allele of O |
| `genotypeEditor.value` | {symbol}, {name} | {symbol}, {name} |
| `genotypeEditor.toggle` | {control}: {value} | {control}: {value} |
| `genotypeEditor.pressed.pair` | {first} · {second} | {first} · {second} |
| `genotypeEditor.pressed.hidden` | {allele} (oculto) | {allele} (hidden) |
| `genotypeEditor.dominanceAssumed` | El orden de dominancia de este locus se supone; no está demostrado. | The order of dominance of this locus is assumed; it has not been demonstrated. |
| `genotypeEditor.pairAssumed` | Se supone que {dominant} domina sobre {recessive}; no está demostrado. | {dominant} is assumed to be dominant over {recessive}; it has not been demonstrated. |

`{locus}` is the row's label below. `genotypeEditor.toggle` is a
toggle's whole name: `{control}` is one of the five keys before the Y,
or the sex chromosomes', and `{value}` is `genotypeEditor.value`, or the
complement's words (amendment D). The two notes of an assumed
dominance are no longer shown under their rows, nor in the gene panel;
they wait for the gene pages (amendments A and C).

**The loci** (`locus.<id>.label`), with the names of the domain spec's
locus table, without the word "Locus" and without what is not known of
I and Sp (amendments A and B, 1 December 2026):

| locus | es | en |
|---|---|---|
| O | O (naranja) | O (orange) |
| A | A (agutí) | A (agouti) |
| B | B (marrón) | B (brown) |
| C | C (color) | C (colour) |
| D | D (diluido) | D (dilute) |
| I | I (plateado) | I (silver) |
| T | T (atigrado) | T (tabby) |
| Ti | Ti (<en>ticked</en>) | Ti (ticked) |
| Sp | Sp (moteado) | Sp (spotted) |
| KIT | KIT (blanco) | KIT (white) |
| L | L (pelo largo) | L (long hair) |

The gene panel's heading and the info button put "Locus" / "locus"
back, "Locus A (agouti)", "About locus A (agouti)" (`genes.md`).

**The alleles** (`allele.<locus>.<id>.name`), after the symbol in a toggle's name and in the gene panel's list:

| locus | es | en |
|---|---|---|
| O: O, o | naranja; no naranja | orange; non-orange |
| A: A, a | agutí; no agutí | agouti; non-agouti |
| B: B, b, b<sup>l</sup> | negro; chocolate; canela | black; chocolate; cinnamon |
| C: C, c<sup>b</sup>, c<sup>s</sup>, c | color completo; sepia (burmés); colorpoint (siamés); albino | full colour; sepia (Burmese); colourpoint (Siamese); albino |
| D: D, d | denso; diluido | dense; dilute |
| I: I, i | plateado; no plateado | silver; non-silver |
| T: T<sup>M</sup>, t<sup>b</sup> | rayado (<en>mackerel</en>); clásico (<en>blotched</en>) | mackerel; classic (blotched) |
| Ti: Ti<sup>A</sup>, Ti<sup>+</sup> | abisinio (<en>ticked</en>); sin <en>ticked</en> | ticked; not ticked |
| Sp: Sp, sp | moteado; sin moteado | spotted; not spotted |
| KIT: W, S, w<sup>+</sup>, w<sup>g</sup> | blanco dominante; manchas blancas; sin blanco; guantes | dominant white; white spotting; no white; gloves |
| L: L, l | pelo corto; pelo largo | short hair; long hair |

"Colorpoint" is the word Spanish breeders use, and is kept as Spanish.
The I locus is "silver" / "plateado" in its row and its alleles, where
the domain spec says "Inhibitor": one word for what the student sees,
decided on 1 December 2026 for clarity.
Sources: research, sections 1.1 and 1.2; approved spec, section 1.

Changed on 1 December 2026, after the code review of the builder:
T<sup>M</sup> is "rayado" in Spanish, no longer "atigrado", so that
"atigrado", the word of the T locus, stays the name of every tabby, the
classic among them.

## 5. How it is verified

- **In Vitest, under jsdom**: two editors on one page, for the mother
  and the father, have no id in common and no two toggles with the same
  accessible name. A toggle's name reads with the allele's name, "A
  (agouti), first allele: a, non-agouti"; no row has a note, and no
  toggle a description (amendment A). A press, Enter, Space and the
  right and down arrows move a toggle forward through the alleles in
  order of dominance, the last going back to the first, C → c<sup>b</sup>
  → c<sup>s</sup> → c → C; the left and up arrows move it back, C → c;
  the toggle of the sex chromosomes goes, in the builder's order, XY →
  XX → XXY → XY (amendment D); `onChange` gets the toggle's new name;
  after a press the line under the row names its alleles and marks the
  hidden one, and goes when another row is pressed or the row's summary
  opens; the element that names a toggle is `hidden`; the editor's group
  is described by `describedBy`. Each block is a group named by its heading, and holds the rows of
  the table of section 1, in that order (phase 6).
  This is the second test of a component in jsdom, beside the cat's, and
  `testing.md` lists it.
- **In Playwright, in the builder**, in both languages, with axe, the
  automatic accessibility checker, on each state: every toggle reached
  by the Tab key in the order of section 3, and an allele chosen with
  the keyboard alone; b in the first toggle and B in the second keeps
  b/B; a press, Enter, Space and an arrow each change the allele and
  give one announcement, the toggle's new name first; one press of the
  sex chromosomes gives "XX, female"; O/o XX to XY to XX gives O/o again; the O row
  changes from two toggles to one with the complement; no note of an
  assumed dominance shows in the editor, and choosing S/w<sup>g</sup>
  announces the toggle and the cat alone (amendment A); at 320 px
  nothing scrolls sideways, at XXY too, and the toggles and info buttons
  are 44 px high; on a touch screen at 1280 px they are 44 px too, in
  Chromium (Playwright's WebKit reports no coarse pointer); each
  toggle's name is once in the reading order.
- **The texts**: every locus and allele has its entry in both languages
  (`i18n.md`).

## 6. Not in this spec

- **The gene pages**, where the locus's name and the gene panel will
  link: the gene in full, the molecular gene against the Mendelian gene,
  with a drawing of each class of the locus's genotypes. A later piece.

What the cross will need, which this interface leaves room for without
building:
- **a partial genotype**, "black, carrier of chocolate", or an unknown
  allele, which needs a type other than `Genotype`, and so a new prop,
  not a change of `value`;
- **presets**, a breed or a named cat to start from: a control beside
  the editor, which sets `value`; the breed menu under the builder's
  editor is specified in [`breed-menu.md`](breed-menu.md);
- **the phase** of a parent for linkage (approved spec, section 6): a
  marked genotype type of the cross spec;
- **extra controls per locus**, help buttons or a "more genes" panel.

The steps of the explanation are piece 2.

## 7. The gene panel (phase 6)

The gene panel says, in a few lines, what the gene of one locus does
and what each of its alleles gives the cat, so that a student can choose
an allele knowing what it is, and which of them the cat on the screen
carries. Its texts are in `src/data/i18n/genes.json`
([`docs/specs/data/genes.md`](../data/genes.md)), and the technical
words in them are glossed and linked to Wikipedia from
`src/data/i18n/glossary.json` ([`docs/specs/data/glossary.md`](../data/glossary.md)).
Both are written once, for the gene pages and the help to reuse.

The summary of one locus is a component, `GeneSummary`, in
`src/ui/genotype/`. It appears in two places, by the width of the
screen: in the **panel** beside the editor on a wide screen, and under
a row on a narrow one. **Wide** is a window at least 52em wide, the
breakpoint at which the builder's page goes to columns
(`BuilderApp.module.css`); **narrow** is below it. The choice is made in
CSS, and what a width does not use is `display: none`, so that it
leaves the accessibility tree too.

Every locus's row has an **info button**, at every width: "About locus
A (agouti)" / "Sobre el locus A (agutí)", with the instance's prefix
when there are two editors.

### What a summary shows

A summary, decided by the owner on 1 December 2026 after seeing phase 6:
enough to choose an allele, and no more. For one locus, in this order:
- a heading, the locus's name with the word "Locus" before the editor's
  label, "Locus A (agouti)" (`genes.panel.locus`). When the gene pages
  exist, the heading is the link to the locus's page; until then it is
  plain text;
- this cat's genotype at the locus, "This cat: A/a", drawn by
  `GenotypeText`; at O it follows the complement: "O/Y" for XY, two
  alleles for XX, two alleles and Y for XXY;
- one line on what the gene does; where no molecular gene is known, I
  and Sp, the line says so in a few words;
- for each allele the app offers, in order of dominance, its symbol
  drawn by `AlleleSymbol` and one short line on what the cat looks like.
  Since amendment D this list is where a student sees every allele a
  locus offers, which the toggles show one at a time.
  An allele this cat carries is marked in words: "in this cat" when it
  shows, "in this cat, hidden" / "en este gato, oculto" when it does not
  (`genes.panel.carried`, `genes.panel.carriedHidden`). Three cases say
  more, below: the partner of a single W, "hidden in the coat; it
  changes the odds of blue eyes"; C under W, "hidden in the coat; it
  acts on the eyes"; and B hidden by an orange coat, with the
  research's mark "[inferred]".

**Shows or hidden.** Whether a carried allele shows is decided in the
core, by a function added to `src/core/reactionNorm.ts` with this
piece, `allelesInView(norm, locus)`, which reads the reaction norm and
its steps and never the genotype (`docs/architecture.md`, invariant 10).
It gives, for the alleles of the cat at that locus, which show and
which are hidden, for five causes:
- **dominance**: in a pair x/y, x is hidden when the class of x/y in the
  locus's class table (`loci.ts`) equals the class of y/y, or when x is
  not the wild type and the class of x/y equals the class of y with the
  wild type; so a in A/a, c in c<sup>s</sup>/c, b<sup>l</sup> in
  b/b<sup>l</sup>, w<sup>+</sup> in W/w<sup>+</sup>, and w<sup>g</sup>
  in S/w<sup>g</sup>, which has the class of S/w<sup>+</sup>; both show
  in c<sup>b</sup>/c<sup>s</sup> (mink), Ti<sup>A</sup>/Ti<sup>+</sup>,
  S/w<sup>+</sup> and O/o. The second clause was added on 1 December
  2026, during phase 7, when the first alone was found to show
  w<sup>g</sup> in S/w<sup>g</sup>;
- **W**: when the KIT step stops the coat, every allele of a locus whose
  steps are hidden (O, B, D, Ti, T, Sp, A, I) is hidden, and so is C's
  in the coat unless the eyes step says TYR forces the eyes; C itself
  still acts on the eyes, below;
- **c/c**: the same, when the albino step stops the coat; c itself
  shows. Under c/c alone, without W, KIT's alleles are hidden too, since
  an albino coat shows no white spotting and its eyes are forced by TYR;
  so S and w<sup>+</sup> are both hidden in a c/c S/w<sup>+</sup> cat;
- **epistasis within the pattern**, read from the steps of the pattern
  and of its visibility: on a coat with no orange area, a/a hides every
  allele of T, Ti and Sp; Ti<sup>A</sup>/Ti<sup>A</sup> hides T and Sp;
  and Sp is hidden when the T class is blotched, since Sp acts on
  mackerel alone (research, section 2.1, rows 5 and 6). Where the coat
  has an orange area, a red cat or a tortoiseshell, the pattern shows
  there whatever A holds, and a/a hides none of them.
  Ti<sup>A</sup>/Ti<sup>+</sup> hides T and Sp too: the chain draws
  "Ti<sup>A</sup>/+ → residual bars; else T, then Sp" (research,
  section 2.1, row 5), so T<sup>M</sup>/T<sup>M</sup> and
  t<sup>b</sup>/t<sup>b</sup>, Sp/Sp and sp<sup>+</sup>/sp<sup>+</sup>,
  give the same plan in a Ti<sup>A</sup>/Ti<sup>+</sup> cat;
- **orange**, read from the step of orange and of silver: in a coat that
  is orange all over, a red male or an O/O female, B is hidden, since
  TYRP1 acts on eumelanin alone (research, section 11.3, O, inferred);
  and A is hidden unless the cat has I, since orange acts after the
  agouti signal (research, section 11.3, O, shown in cats), while silver
  on an orange coat gives the cameo tabby with A and the red smoke with
  a/a (research, section 2.1, row 7). A tortoiseshell has areas that are
  not orange, and its B and A show.

**White for two reasons.** A cat with W and c/c is white because no
pigment cells reach its skin (KIT) and because it has no working enzyme
(TYR), each enough alone for the white coat (research, section 2.1, row
2); C also sets its eyes, pale blue. Neither hides the other: W and c
both show, and the summaries of KIT and of C say so under "This cat", in
`genes.panel.twoReasons`: "Blanco por dos razones: sin células de
pigmento (KIT) y sin enzima (TYR)." / "White for two reasons: no pigment
cells (KIT) and no enzyme (TYR)." The line is shown when the reaction
norm's white coat names both causes, `kit` and `albino`. Decided by the
owner on 2 December 2026, after reading research 2.1, row 2; the three
hidings of Ti<sup>A</sup>/Ti<sup>+</sup> and of orange were decided the
same day (`docs/designs/gene-diagram.md`, on the branch `gene-diagram`,
section 1). The line under a row after a press, on a narrow screen,
reads the same function, and changes with it.

**Per kind of patch, and the marks.** Added on 2 December 2026 with
the diagram of the gene pages' index
([`docs/specs/apps/genes/diagram.md`](../apps/genes/diagram.md), section
3, approved by the owner that day). On a coloured coat the rules of
epistasis and of orange are asked per area of the coat, the orange
patches of a tortoiseshell, where the X with O stayed active, and the
non-orange ones, where the X with o did; every other coat is one area.
a/a hides T, Ti and Sp in a non-orange area only; orange hides B, and A
without I, in an orange area only; the rules of Ti<sup>A</sup> and of a
blotched T class act in every area. A locus hidden in every area is
hidden, as before. On a tortoiseshell, a locus hidden in one kind of
patch alone shows, and the new field `hiddenIn` names that kind: in XX
O/o a/a, T, Ti and Sp show with `hiddenIn` `nonOrange`, A and B with
`hiddenIn` `orange`. The panel's words read `shows` alone and do not
change.

A hiding the research does not show in cats carries its marks, in the
new field `hiddenMarks`, which the diagram writes: B in an orange area,
`inferred` (research 11.3, O; 11.5); O under c/c, `inferred` (research
11.3, C); Sp under Ti<sup>A</sup>/Ti<sup>A</sup>, `classical` and
`unverified` (research 11.3, Ti; 11.4); T and Sp under
Ti<sup>A</sup>/Ti<sup>+</sup>, and Sp under a blotched T class,
`assumed` (research 2.1, row 5; 11.4, Sp). Of the rules in force in an
area, one with no mark wins, so Sp in a/a Ti<sup>A</sup>/Ti<sup>A</sup>
carries none; else the first of that list. A locus hidden in both kinds
of patch by different rules takes the marks of each: T in XX O/o a/a
Ti<sup>A</sup>/Ti<sup>+</sup> is hidden by a/a in the non-orange
patches and by Ti<sup>A</sup> alone in the orange ones, and carries
`assumed` (decided by the session on 2 December 2026, where the diagram's
spec did not say). An allele hidden by dominance carries none.

Why an allele is hidden, beyond these marks, is what the steps of the
explanation say, in piece 2.

**Hidden in the coat, not in the eyes.** In a cat with one W,
W/w<sup>+</sup>, W/S or W/w<sup>g</sup>, the partner of W is hidden in
the coat, which W makes white whatever the partner is, but it changes
the odds of blue eyes: in the builder a W/W cat has both eyes blue 70
times in 100, and a cat with one W 18 times in 100
(`src/data/phenotype.json`, `eyesUnderW.byPartner`, illustrative;
research, section 4.1). That two copies of W give blue eyes more often
than one is suggested by the data, not shown (research, section 11.2,
KIT; `docs/specs/data/gene-pages.md`, Decision 14). So the partner is
marked "en este gato, oculto en el pelaje; cambia la probabilidad de
ojos azules [sugerido por los datos]" / "in this cat, hidden in the
coat; it changes the odds of blue eyes [suggested by the data]"
(`genes.panel.carriedEyes`, `genes.panel.mark.suggested`), and the
line under a row on a narrow screen says the same, "w<sup>+</sup> sin
blanco (oculto en el pelaje; cambia la probabilidad de ojos azules)
[sugerido por los datos]" (`genotypeEditor.pressed.hiddenEyes`). The core
says it: `allelesInView` gives the partner `shows: false`,
`changesEyeOdds: true` and the mark `suggested`
(`docs/specs/core/genotype-and-reaction-norm.md`), when the eyes step
leaves the eyes to the KIT pair. Where TYR forces the eyes, in a
W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup> cat, the partner changes
nothing and is marked "in this cat, hidden" as before. In W/W, W shows,
and the cat carries nothing else at KIT. Decided by the owner on 2
December 2026.

**C under W acts on the eyes.** W hides every locus of the coat, but
not what TYR does to the eyes (research, section 11.3, KIT and C; section
2.3, "white because of *KIT* … but eyes blue because of *TYR*"). In a
cat with W whose eyes TYR does not force, C is what keeps them from the
blue of c<sup>s</sup>/c<sup>s</sup>, the aqua of c<sup>b</sup>/c<sup>s</sup>
and the pale blue of c/c: in W/w<sup>+</sup> C/c<sup>s</sup>, replacing
C by c<sup>s</sup> gives a cat with both eyes blue. So C is marked "en
este gato, oculto en el pelaje; actúa sobre los ojos [demostrado en
gatos]" / "in this cat, hidden in the coat; it acts on the eyes [shown
in cats]" (`genes.panel.carriedActsOnEyes`, `genes.panel.mark.shown`),
and the line under a row on a narrow screen says "C color completo
(oculto en el pelaje; actúa sobre los ojos) [demostrado en gatos]" /
"C full colour (hidden in the coat; it acts on the eyes) [shown in
cats]" (`genotypeEditor.pressed.hiddenActsOnEyes`). The mark is the gene
pages' "shown in cats" (`gene-pages.md`, section 3): that a
c<sup>s</sup>/c<sup>s</sup> cat has blue eyes with or without W, and
that W does not hide it, is the research's. The core says it:
`allelesInView` gives C `shows: false`, `actsOnEyes: true` and the mark
`shown`, when the cat has W and the eyes step leaves the eyes to the KIT
pair (`docs/specs/core/genotype-and-reaction-norm.md`). The recessive
partner of C, c<sup>s</sup> in C/c<sup>s</sup>, stays "in this cat,
hidden": C's dominance hides it in the eyes as in the coat, and
replacing it by C changes nothing. Where TYR forces the eyes, in
W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup>, C's alleles show, as
before. A white sepia, W/w<sup>+</sup> c<sup>b</sup>/c<sup>b</sup>,
keeps "in this cat, hidden": its eyes are left to KIT because the
research has no data on sepia under W (core spec, section 5, point 4),
and the builder does not say what c<sup>b</sup> does there. Decided by
the owner on 2 December 2026.

**B under orange is inferred.** That a coat orange all over hides B is
inferred, not measured: no study read compared red b/b with red B/B
cats (research, section 11.3, O, "Cat, inferred"). So the alleles of B
that orange hides carry the research's mark after their words, "en este
gato, oculto [deducido]" / "in this cat, hidden [inferred]"
(`genes.panel.mark.inferred`), and so does the line under a row on a
narrow screen, "b chocolate (oculto) [deducido]" / "b chocolate
(hidden) [inferred]". The words of both marks are those of the gene
pages (`gene-pages.md`, section 3). B hidden by W or by c/c, and A
hidden by orange, are shown in cats and carry no mark; where W or c/c
and orange both hide B, the white coat's reason holds. Decided by the
owner on 2 December 2026.

The c/c rule for KIT and the epistasis within the pattern were decided
by the session after the reviews of the live builder, 1 December 2026,
when an all-white albino was found marking S "in this cat", and a solid
a/a cat its tabby alleles; until then other epistasis was not marked
here.

Left out of the summary, for the gene pages (`genes.md`, section 4):
the chromosome and the location of the gene, the status of what is
known of it ("gene and variant known", "gene unknown"), the marks of
uncertainty (assumed dominance, the unconfirmed dominance of I, the
unchecked c<sup>b</sup>/c and c<sup>s</sup>/c), the wording of the
dominance of each allele and its explanation, and the lines on the
changes in the DNA. Amendment A had moved the marks of uncertainty from
the editor to the panel; they now wait for the gene pages, where they
are stated in full. The builder keeps the uncertainty it draws, the
grade of white, the eyes under W and the patch size, in its notes under
the cat (`screen.md`, the uncertain state).

A technical word in a summary, "tyrosinase", is a glossary term: shown
in colour and with a dotted underline, it opens a popover with its
definition and a link to Wikipedia (`glossary.md`).

### The panel, on a wide screen

The panel is a column of its own beside the editor, after it in the
order of the page. It stays in view while the editor scrolls (sticky in
its column), with a maximum height of the window and a scroll of its
own, and covers no control of the editor.

**Which locus it shows.** The last of these events wins:
- an allele of a locus changes; a change of the complement counts as a
  change at O;
- a mouse pointer rests in a locus's row for 250 ms
  (`event.pointerType === "mouse"`; a touch or a pen never moves the
  panel by hovering). The rest starts with the mouse moving in the row,
  and leaving the row or a change of an allele cancels it, so that a
  pointer crossing the rows on its way to the panel, a diagonal from
  the changed row, leaves the panel on the locus of the change. Changes
  and info buttons stay immediate. Decided by the session after the
  reviews of the live builder, 1 December 2026, when a pointer that
  crossed rows toward the panel was found to replace the locus just
  changed;
- a row's info button is pressed: the panel shows that locus and the
  focus moves to the panel's locus heading, so a keyboard or
  screen-reader user lands on what they asked for.

Keyboard focus alone does not change it: a keyboard user moving past
the rows with the Tab key does not make the panel jump at every toggle,
which would also change what a screen-reader user finds when they reach
it. Nothing else changes it either: leaving a row, the block headings,
the gaps between rows, the row of the sex chromosomes, and the pointer
moving into the panel to read it. Before any of these events, the panel
shows the two meanings of "gene" and how to fill it
(`genes.panel.intro`, `genes.panel.howTo`).

### Under a row, on a narrow screen

On one column, the panel is not shown. The info button of a row is a
disclosure that opens the same summary directly under the row, so that
a student on a phone reads it while choosing; it says whether it is open
(`aria-expanded`). Several can be open at once, and each closes with its
button. A summary left open stays open when the window widens and
narrows again, and is shown only in the narrow layout.

### The interface

```ts
export interface GeneSummaryProps {
  readonly locus: LocusId;
  /** The cat's genotype, for "This cat" and the marks of the alleles it carries. */
  readonly genotype: Genotype;
  readonly language: Language;
}
export function GeneSummary(props: GeneSummaryProps): ReactElement;

export interface GenePanelProps {
  /** The locus to show; null before any event of the list above. */
  readonly locus: LocusId | null;
  readonly genotype: Genotype;
  readonly language: Language;
}
export function GenePanel(props: GenePanelProps): ReactElement;
```

The editor gains `onLocusActive?: (locus: LocusId, by: "change" |
"pointer" | "info") => void`, called on each event of the list above,
the info button's press included, with the event that it was, and
renders the info buttons and the narrow summaries itself from its
`value`; which summaries are open is the editor's own state of the
screen. The panel takes a request to focus its heading from the page
when the locus came from an info button. The page keeps the panel's locus as
state of the screen (`react.md`, "What state goes where": nothing else
needs it, and a reload may lose it) and passes the same genotype it
gives the editor.

### Accessibility

- **The panel is a region** named by its heading, "About the gene" /
  "Sobre el gen", level 2, with the locus's name a level below; it comes
  after the editor in the order of the page, so a screen-reader user
  reaches it by moving on from the editor, by heading or landmark, or
  by a row's info button, which brings the focus to it.
- **When its text is taller than the window**, the panel's scrolling
  area takes the focus (`tabIndex` 0) and scrolls with the arrow keys,
  so a keyboard user can read all of it (axe's rule
  `scrollable-region-focusable`).
- **No visible line** above the editor: the owner removed it on 2
  December 2026, since the ⓘ button of each row is clear enough. Until
  then a line said how to change an allele and where the explanation is,
  by the width and the pointer. What it told a keyboard user stays, for
  screen readers alone, as the description of the editor's group, an
  element hidden from everyone that `aria-describedby` points to: "Click
  an allele, or use the arrow keys, to change it; the “About locus…”
  button explains its gene." / «Pulsa un alelo, o usa las flechas del
  teclado, para cambiarlo; el botón «Sobre el locus…» explica su gen.»
  (`genes.editorHint`, `.click`, `.where`, `.button`), so that a
  screen-reader user still learns the arrows, and the words that begin
  the buttons' names, for speech control (WCAG 2.5.3).
- **Its changes are not announced.** A message on every move of the
  focus would talk over the toggle's own name and value, and an action of
  the user already gives one announcement, the cat's (`react.md`,
  Announcements; WCAG 4.1.3 asks that status messages be announced, and
  a change of the panel is not one).
- **The info buttons** are 24 × 24 CSS pixels at least (WCAG 2.5.8),
  44 × 44 on a narrow screen (amendment D),
  reached by the Tab key after the row's toggles, and pressed with Enter
  or Space.
- **A glossary term** is a button, named by the term, that opens a
  popover dialog labelled by the term; when the summary that holds it
  changes locus or closes, an open popover closes with it and the focus
  goes to the panel's heading, or on a narrow screen to the row's info
  button; Escape closes it and the focus
  returns to the term (`glossary.md`). Found in phase 7, 1 December
  2026: React Aria's popover lays an invisible layer over the page, so a
  click or a tap outside it closes it before anything under it is
  reached, and its dialog keeps the focus of the keyboard; the case of a
  summary that changes or closes under an open popover cannot then be
  reached by a pointer or the keyboard. The code that handles it is
  kept, against a later change of React Aria or of the page.
- **A link that opens a new tab**, the Wikipedia link of a popover, and
  any such link of the gene pages, has `target="_blank"` and
  `rel="noopener noreferrer"`, so the cat on the page is kept. No
  visible text says it opens a tab: a small external-link icon follows
  its text, and a text for screen readers only, "(opens in a new tab)"
  / "(se abre en una pestaña nueva)", says it (decided by the owner on 1
  December 2026). The link is underlined, so that it is told from the
  text by more than its colour (WCAG 1.4.1). Whether the heading's link
  to a gene page opens a new tab is decided with the gene pages; if it
  does, it follows this rule.
- **Hover** changes content already on the page and adds nothing that
  appears or covers, so WCAG 1.4.13 (content on hover) does not apply.
- **At 320 CSS pixels**, one column, nothing scrolls sideways with a
  summary open.

### How it is verified

- **In Vitest**: `genes.json` and `glossary.json` as their specs say.
- **In Vitest, at `allelesInView`**: A/a: A shows, a hidden; W/w<sup>+</sup>
  with B/b: at B both hidden, at KIT W shows and w<sup>+</sup> hidden;
  c<sup>s</sup>/c: c hidden; c<sup>b</sup>/c<sup>s</sup>: both show;
  c/c with A/a: at A both hidden; W/w<sup>+</sup> with
  c<sup>s</sup>/c<sup>s</sup>: at C c<sup>s</sup> shows (it forces the
  eyes); XX O/o: both show; S/w<sup>g</sup>: w<sup>g</sup> hidden (added
  1 December 2026); c/c S/w<sup>+</sup>: at KIT both hidden; a/a on a
  non-orange coat: T, Ti and Sp hidden, and a/a Sp/sp both hidden; an
  orange a/a male: T shows; Ti<sup>A</sup>/Ti<sup>A</sup>
  t<sup>b</sup>/t<sup>b</sup>: t<sup>b</sup> hidden; a blotched T class:
  Sp hidden (added after the reviews of the live builder, 1 December
  2026); an orange male O/Y with b/b: b hidden, and with a/a and no
  silver: a hidden, but with I/i: a shows; an O/O female with A/a: both
  hidden; an O/o tortoiseshell with b/b and a/a: both show;
  Ti<sup>A</sup>/Ti<sup>+</sup> t<sup>b</sup>/t<sup>b</sup> Sp/sp: T
  and Sp hidden; W/w<sup>+</sup> c/c: at KIT W shows, at C c shows
  (added 2 December 2026); W/w<sup>+</sup>, W/S and W/w<sup>g</sup>:
  the partner hidden, changing the odds of blue eyes, marked
  `suggested`; W/W: W shows, with no mark; W/w<sup>+</sup>
  c<sup>s</sup>/c<sup>s</sup>: w<sup>+</sup> hidden, changing nothing;
  O/Y b/b and O/Y B/b: B and b hidden, marked `inferred`; W/w<sup>+</sup>
  O/Y b/b: b hidden, with no mark; O/Y a/a: a hidden, with no mark
  (added 2 December 2026); W/w<sup>+</sup> C/c<sup>s</sup>,
  W/w<sup>+</sup> C/c, W/W C/C and W/w<sup>+</sup> C/c<sup>b</sup>: C
  hidden, acting on the eyes, marked `shown`, its partner hidden;
  W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup>: c<sup>s</sup> shows;
  W/w<sup>+</sup> c<sup>b</sup>/c<sup>b</sup>: c<sup>b</sup> hidden,
  with no mark; S/w<sup>+</sup> C/c<sup>s</sup>: C shows (added 2
  December 2026, C under W).
- **In Vitest, at `allelesInView`, per area and with its marks** (added
  2 December 2026, `diagram.md`, section 8): the rows of that section,
  and, in `src/render/allelesInView.test.ts`, the function against the
  plan of the drawing over every pair of each locus on fixed backgrounds
  and a sample, every plan with the seed 1.
- **In Vitest, the property**: an allele marked hidden does not change
  the plan of the cat, for any seed: replacing that copy by the other
  allele of its pair, or by the wild type, gives the same plan
  (`samePlan`). The exceptions are named in the test, the two alleles
  the core says act on the eyes under W: the partner of a single W,
  which changes the odds of blue eyes, and C, which keeps TYR from
  forcing them. The second was found by the test, left open, and
  decided by the owner on 2 December 2026 ("C under W acts on the
  eyes", above).
- **In Vitest, under jsdom**: in the panel, the partner of W in
  W/w<sup>+</sup> reads "in this cat, hidden in the coat; it changes
  the odds of blue eyes [suggested by the data]", and b in O/Y b/b "in
  this cat, hidden [inferred]", and the line under the row of B "b
  chocolate (hidden) [inferred]", in both languages; and C in
  W/w<sup>+</sup> C/c<sup>s</sup> "in this cat, hidden in the coat; it
  acts on the eyes [shown in cats]", and the line under the row of C
  "C full colour (hidden in the coat; it acts on the eyes) [shown in
  cats] · c<sup>b</sup> sepia (Burmese) (hidden)" in W/w<sup>+</sup>
  C/c<sup>b</sup>, in both languages.
- **In Vitest, under jsdom**: the summary of KIT and of C of a
  W/w<sup>+</sup> c/c cat shows `genes.panel.twoReasons`, and that of a
  c/c cat without W does not.
- **In Vitest, under jsdom**: the editor's blocks are groups named by
  their headings; `onLocusActive` is called on a change of an allele, on
  a change of the complement (with O), on a mouse pointer resting
  250 ms in a row and on an info button, and not on a mouse crossing
  rows without resting, and not on the focus of a toggle, for a touch
  pointer, the block headings, or the row of the sex chromosomes; each
  info button has its locus's name, unique across two editors, and the
  narrow one `aria-expanded`; `GeneSummary` shows "This cat: O/Y" for an
  XY cat with O, and marks the carried alleles, shown or hidden; it shows no chromosome, no status, no mark of
  uncertainty, no dominance and no line on the DNA; its heading is
  plain text, not a link. That what a width does not use has `display: none` is
  checked in Playwright, where the CSS is the built site's (jsdom does
  not apply the CSS Modules).
- **In Playwright, in the builder**, in both languages, with axe: at
  first the panel shows its introduction; the Tab key moving past the
  rows does not change it; a change of an allele shows its locus, a
  change of the complement shows O; with a mouse, it follows the row
  rested in and keeps it when the pointer leaves the rows or enters the
  panel, and a diagonal move across the rows to the panel keeps the
  locus of the last change; a row's info button shows its locus and puts the focus on the
  panel's heading; a glossary term opens its popover by a click and by
  Enter or Space, and Escape closes it and returns the focus to the
  term; the popover's Wikipedia link has `target="_blank"`, an icon,
  and an accessible name ending "(opens in a new tab)" / "(se abre en
  una pestaña nueva)" that no visible text repeats; an overflowing panel passes axe's
  `scrollable-region-focusable`; the status region gets nothing when
  only the focus moves; the panel stays in view while the editor
  scrolls; at 320 px the panel is gone, an info button opens the
  summary under its row, and nothing scrolls sideways; a summary opened
  narrow is hidden wide and shown again narrow; with a popover open,
  a change of the panel's locus closes it and puts the focus on the
  panel's heading, and closing a summary under a row closes it and puts
  the focus on the row's info button, both driven by events sent to the
  row and to the info button by the test, since the popover's layer
  stops a real pointer (above).
