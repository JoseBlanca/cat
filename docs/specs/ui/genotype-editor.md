# UI spec: the genotype editor

The genotype editor is the set of controls with which a user chooses the
sex chromosomes and the two alleles at each locus of one cat. It is a
part of `src/ui` shared by the applications: the coat builder uses one
now (`docs/specs/apps/builder/screen.md`), and the cross simulator will
use two, one per parent. Decided by the owner on 1 December 2026, so
that the cross does not build a second one.

Written on 1 December 2026. State: **revised, awaiting the owner's
approval**, 1 December 2026, for the additions of phase 6 of the
builder, decided by the owner the same day and revised after a
spec-reviewer and a first-reader: the rows grouped in blocks (section 1)
and the gene panel (section 7). The rest was approved by the owner on 1 December
2026, after the third to fifth revisions. History: approved on 1 December 2026 with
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

Words of the web used here: a **menu** here is a drop-down list, React
Aria's `Select`, a button that shows the value chosen and opens a list
of the options; a **screen reader** reads the page aloud, and announces
each control by its **accessible name**; **WCAG 2.2** is the W3C's
accessibility standard, met at level AA (`docs/architecture.md`).

## 1. What it shows

One row per locus, under a first row for the sex chromosomes, so that
the whole genotype fits on a screen and each row reads as the genotype
of its locus, "A/a".

**The first row, the sex chromosomes**, "Sex chromosomes", is a menu of
the complements the page offers, in the order XX, XY, XXY, each named
with its sex ("XX, female"). When the page offers one complement, there
is no menu: the complement is shown as text ("XY, male").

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
- the locus's name with a brief description, "Locus A (agouti)" (section
  4). For I and Sp the description says what is not known, "Locus I
  (silver; gene unknown)", so that the uncertainty stays in sight until
  the gene pages exist. In a later piece the name links to the gene page
  of the locus; for now it is text;
- two menus, one per allele, with a slash between them, so the row reads
  "A/a". Each menu shows its allele as its symbol in its notation
  (c<sup>s</sup>), drawn by `AlleleSymbol`, the one component that draws
  an allele (`i18n.md`). Its opened list holds every allele of the locus
  in order of dominance (`ALLELES`), each with its symbol and its name,
  "c<sup>s</sup> colourpoint (Siamese)", and the chosen one marked with a
  check mark, not by colour alone (WCAG 1.4.1);
- under a row whose order of dominance is assumed, a one-line note: for
  Sp always (`genotypeEditor.dominanceAssumed`; research, section 1.2,
  Sp); for KIT only while the chosen pair is S/w<sup>g</sup> or
  w<sup>g</sup>/S (`genotypeEditor.pairAssumed`; research, executive
  summary, item 12). The note describes its row's menus
  (`aria-describedby`), so a screen reader reads it with them.

**O follows the complement**: one menu and "/Y" for XY; two menus for
XX; two menus and "/Y" for XXY. Changing the complement changes the row.
The Y has accessible text, "Y: carries no allele of O"
(`genotypeEditor.y`).

**What moved off the editor.** The gene symbol and the status badge of
what is known of a locus go to the gene pages, a later piece
(`docs/use-cases.md`, Later). What the uncertainty of a locus changes
for a reader stays here meanwhile: "gene unknown" in the descriptions of
I and Sp, and the notes of an assumed dominance.

**Tabs were considered and rejected**, one tab per locus: they hide the
other loci, which a student needs in sight to see epistasis, and twelve
tabs overflow at 320 px.

**The order of a pair is the user's.** The first menu is the first
allele of the pair, and nothing is re-sorted under the user: choosing b
then B keeps b/B. A pair is ordered by parent of origin in the genotype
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
  /** Phase 6: the user moved to this locus: focus, change, or a mouse entering its row (section 7). */
  readonly onLocusActive?: (locus: LocusId) => void;
}
export function GenotypeEditor(props: GenotypeEditorProps): ReactElement;
```

- **One source of truth.** Every menu is controlled: its value comes
  from `value` and its change goes to `onChange`. The editor keeps no
  state (`docs/architecture.md`, invariant 3: what the user chose is
  held once, by the page).
- **The complements offered.** The builder passes `["XX", "XY", "XXY"]`.
  The cross will pass `["XX"]` for the mother and `["XY"]` for the
  father: an XXY cat is sterile and cannot be a parent (domain spec, Edge
  cases; research, section 4.2). A `value` whose complement is not
  offered is a defect, and the editor throws.
- **The instance** gives the editor its name and prefixes the name of
  each of its menus, so that two editors on a page share no name and no
  id. They are two texts, and not one label filling two templates.
- **The locus the user is on** (phase 6) is not the editor's state. The
  editor reports it through `onLocusActive`, and the page keeps it for
  the gene panel (section 7).

## 3. Accessibility

- **Names.** The editor is a group named "Genotype", or "Mother's
  genotype" with an instance; each block is a group named by its
  heading, "Pigment colour" (phase 6); each row is a group named by its
  locus's name. Each menu's accessible name starts with the visible label of its
  row, so that a user of speech control can say what they see (WCAG
  2.5.3, label in name): "Locus A (agouti), first allele", "Locus O
  (orange), second X", "Sex chromosomes", unique in the editor. With an
  instance it adds the prefix, "Mother: Locus A (agouti), first allele",
  so that a screen reader that lists the controls of a page lists no two
  alike.
- **The value of a menu** is read with its name: the menu shows the
  symbol, and holds the allele's name as text hidden from the eye but
  read by a screen reader, so the value reads "a, non-agouti" / "a, no
  agutí" and not "a" alone.
- **An allele's name in the list** is its visible text, the symbol's
  letters run together and the name, "cs colourpoint (Siamese)", "w+ no
  white", so that a user of speech control can say what they see (WCAG
  2.5.3, label in name). The slash between the menus is not read.
- **The keyboard.** The order is the rows' order, and in a row the first
  menu then the second. Each menu is one stop of the Tab key. On a closed
  menu, Enter, Space and the up and down arrows open its list; the left
  and right arrows choose the previous or next allele without opening
  it, and a typed letter chooses the allele that starts with it, also
  without opening it (React Aria's `useSelect`, read in `react-aria`
  3.52.1 on 1 December 2026). In an open list the arrows move, a letter
  jumps, Enter chooses, and Escape closes it without a change (ARIA
  Authoring Practices, Select-Only Combobox). Every change of an allele,
  from a closed menu or from a list, is one action of the user: one new
  cat and one announcement.
- **Announcements**: the editor announces one thing, the KIT note of an
  assumed dominance when it appears, because S/w<sup>g</sup> was chosen;
  it goes to the page's status region after the page's own announcement
  of the cat. Otherwise the menu says the allele chosen and the page
  says whether the cat changed (`react.md`, Announcements).
- **Target size** (WCAG 2.5.8): each menu's button and each option of
  its list at least 24 × 24 CSS pixels.
- **At 320 CSS pixels** a row's name may wrap above its menus, nothing
  has a fixed width, and nothing scrolls sideways (WCAG 1.4.10). The
  Spanish names of C and KIT in the opened lists, the longest, are
  checked there.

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
| `genotypeEditor.dominanceAssumed` | El orden de dominancia de este locus se supone; no está demostrado. | The order of dominance of this locus is assumed; it has not been demonstrated. |
| `genotypeEditor.pairAssumed` | Se supone que {dominant} domina sobre {recessive}; no está demostrado. | {dominant} is assumed to be dominant over {recessive}; it has not been demonstrated. |

`{locus}` is the row's label below. The two notes of an assumed
dominance are kept, under their rows, until the gene pages exist.

**The loci** (`locus.<id>.label`), with the names of the domain spec's
locus table:

| locus | es | en |
|---|---|---|
| O | Locus O (naranja) | Locus O (orange) |
| A | Locus A (agutí) | Locus A (agouti) |
| B | Locus B (marrón) | Locus B (brown) |
| C | Locus C (color) | Locus C (colour) |
| D | Locus D (diluido) | Locus D (dilute) |
| I | Locus I (plateado; gen desconocido) | Locus I (silver; gene unknown) |
| T | Locus T (atigrado) | Locus T (tabby) |
| Ti | Locus Ti (<en>ticked</en>) | Locus Ti (ticked) |
| Sp | Locus Sp (moteado; gen desconocido, quizá varios) | Locus Sp (spotted; gene unknown, possibly several) |
| KIT | Locus KIT (blanco) | Locus KIT (white) |
| L | Locus L (pelo largo) | Locus L (long hair) |

**The alleles** (`allele.<locus>.<id>.name`), after the symbol in the opened list:

| locus | es | en |
|---|---|---|
| O: O, o | naranja; no naranja | orange; non-orange |
| A: A, a | agutí; no agutí | agouti; non-agouti |
| B: B, b, b<sup>l</sup> | negro; chocolate; canela | black; chocolate; cinnamon |
| C: C, c<sup>b</sup>, c<sup>s</sup>, c | color completo; sepia (birmano); colorpoint (siamés); albino | full colour; sepia (Burmese); colourpoint (Siamese); albino |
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
  and the father, have no id in common and no two menus with the same
  accessible name. The options of the lists repeat by design and are not
  compared. A menu's value reads with the allele's name, "a, non-agouti";
  the Sp note, and the KIT note for S/w<sup>g</sup>, are attached to
  their row's menus by `aria-describedby`.
  Each block is a group named by its heading, and holds the rows of the
  table of section 1, in that order (phase 6).
  This is the second test of a component in jsdom, beside the cat's, and
  `testing.md` lists it.
- **In Playwright, in the builder**, in both languages, with axe, the
  automatic accessibility checker, on each state: every menu reached by
  the Tab key in the order of section 3, and an allele chosen with the
  keyboard alone; choosing b in the first menu and B in the second keeps
  b/B; a typed letter on a closed menu changes the allele and gives one
  announcement; O/o XX to XY to XX gives O/o again; the O row changes
  from two menus to one with the complement; the Sp note always shows,
  and the KIT note only for S/w<sup>g</sup>; at 320 px nothing scrolls
  sideways, with a list open too.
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
  the editor, which sets `value`;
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

For one locus, in this order:
- the locus's name as the editor writes it, "Locus A (agouti)";
- the gene line: "Gene *ASIP*, chromosome A3", from `loci.json`; for I,
  "Gene unknown; mapped to chromosome D2"; for Sp, "Gene unknown, and
  not mapped to any chromosome";
- what is known of the locus, in words, from its `status` in
  `loci.json`: "gene and variant known", "gene known", "mapped to a
  chromosome, gene unknown", "gene and location unknown";
- this cat's genotype at the locus, "This cat: A/a", drawn by
  `GenotypeText`; at O it follows the complement: "O/Y" for XY, two
  alleles for XX, two alleles and Y for XXY;
- one line on what the molecular gene does, or, where none is known, on
  what that means: a Mendelian gene, a factor known only by how it is
  inherited (research, section 10.1);
- for each allele the app offers, in order of dominance, its symbol
  drawn by `AlleleSymbol`, then a first line in plain words on what the
  cat looks like, ending with its dominance said the same way at every
  locus ("It is dominant over a." / "It shows only with two copies: it
  is recessive."; incomplete dominance for S and the doses of
  Ti<sup>A</sup>, as `genes.md` says); then, for an allele other than the wild type, a
  shorter second line on the change in its DNA. An allele this cat
  carries is marked in words, "in this cat", also when another locus
  hides it, W or c/c;
- the marks of uncertainty: the assumed dominance of Sp, and of S over
  w<sup>g</sup>, in the words of the editor's notes; for I, the
  dominance "described in the classical literature and by a commercial
  laboratory, not confirmed in a current paper"; for c<sup>b</sup> and
  c<sup>s</sup> over c, that the heterozygote looks like the homozygote
  is unchecked;
- a link, "More about this gene", to the gene's page. **It is not shown
  in phase 6**: the gene pages are a later piece, and the link appears
  with them.

A technical word, "stop codon", is glossed and linked where it first
appears in a summary, as `glossary.md` says.

### The panel, on a wide screen

The panel is a column of its own beside the editor, after it in the
order of the page. It stays in view while the editor scrolls (sticky in
its column), with a maximum height of the window and a scroll of its
own, and covers no control of the editor.

**Which locus it shows.** The last of these events wins:
- an allele of a locus changes; a change of the complement counts as a
  change at O;
- a mouse pointer enters a locus's row (`event.pointerType ===
  "mouse"`; a touch or a pen never moves the panel by hovering);
- a row's info button is pressed: the panel shows that locus and the
  focus moves to the panel's locus heading, so a keyboard or
  screen-reader user lands on what they asked for.

Keyboard focus alone does not change it: a keyboard user moving past
the rows with the Tab key does not make the panel jump at every menu,
which would also change what a screen-reader user finds when they reach
it. Nothing else changes it either: leaving a row, the block headings,
the gaps between rows, the menu of the sex chromosomes, and the pointer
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

The editor gains `onLocusActive?: (locus: LocusId) => void`, called on
each event of the list above, the info button's press included, and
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
- **A visible line** above the editor says where the explanation is:
  that each row's "About locus …" button explains its gene, beside the
  editor on a wide screen and under the row on a narrow one
  (`genes.editorHint.wide`, `.narrow`), in the words of the buttons'
  names, so that a user of speech control can say them (WCAG 2.5.3).
  It is text everyone sees, not a description only a screen reader
  reads.
- **Its changes are not announced.** A message on every move of the
  focus would talk over the menu's own name and value, and an action of
  the user already gives one announcement, the cat's (`react.md`,
  Announcements; WCAG 4.1.3 asks that status messages be announced, and
  a change of the panel is not one).
- **The info buttons** are 24 × 24 CSS pixels at least (WCAG 2.5.8),
  reached by the Tab key after the row's menus, and pressed with Enter
  or Space.
- **A Wikipedia link** opens in a new tab (`target="_blank"`, `rel="noopener
  noreferrer"`), so the cat on the page is kept, and says both where it
  goes and that it opens a tab: "stop codon, on Wikipedia, opens in a new
  tab" (decided on 1 December 2026, in place of the same tab). It is
  underlined, so that it is told from the text by more than its colour
  (WCAG 1.4.1), and reached by the Tab key.
- **Hover** changes content already on the page and adds nothing that
  appears or covers, so WCAG 1.4.13 (content on hover) does not apply.
- **At 320 CSS pixels**, one column, nothing scrolls sideways with a
  summary open.

### How it is verified

- **In Vitest**: `genes.json` and `glossary.json` as their specs say.
- **In Vitest, under jsdom**: the editor's blocks are groups named by
  their headings; `onLocusActive` is called on the focus of a menu, on a
  change of an allele, on a change of the complement (with O), and on a
  mouse pointer entering a row, and not for a touch pointer, the block
  headings, or the menu of the sex chromosomes; each info button has its
  locus's name, unique across two editors, and `aria-expanded`;
  `GeneSummary` shows "This cat: O/Y" for an XY cat with O, marks the
  carried alleles, and marks S under W/S, hidden by W; what a width does
  not use has `display: none`.
- **In Playwright, in the builder**, in both languages, with axe: at
  first the panel shows its introduction; the Tab key moving past the
  rows does not change it; a change of an allele shows its locus, a
  change of the complement shows O; with a mouse, it follows the row
  entered and keeps it when the pointer leaves the rows or enters the
  panel; a row's info button shows its locus and puts the focus on the
  panel's heading; the Wikipedia links are reached by the Tab key, have
  `target="_blank"`, and their text ends "opens in a new tab" / "se
  abre en una pestaña nueva"; an overflowing panel passes axe's
  `scrollable-region-focusable`; the status region gets nothing when
  only the focus moves; the panel stays in view while the editor
  scrolls; at 320 px the panel is gone, an info button opens the
  summary under its row, and nothing scrolls sideways; a summary opened
  narrow is hidden wide and shown again narrow.
