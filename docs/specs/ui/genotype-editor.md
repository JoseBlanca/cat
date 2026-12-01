# UI spec: the genotype editor

The genotype editor is the set of controls with which a user chooses the
sex chromosomes and the two alleles at each locus of one cat. It is a
part of `src/ui` shared by the applications: the coat builder uses one
now (`docs/specs/apps/builder/screen.md`), and the cross simulator will
use two, one per parent. Decided by the owner on 1 December 2026, so
that the cross does not build a second one.

Written on 1 December 2026. State: **draft, awaiting review**, 1
December 2026, for the additions of phase 6 of the builder, decided by
the owner the same day: the rows grouped in blocks (section 1) and the
gene panel (section 7). The rest was approved by the owner on 1 December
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

**The rows are grouped in blocks** (phase 6, draft), each with a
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
  /** Phase 6: a menu of this locus got the focus or changed its allele. */
  readonly onLocusActive?: (locus: LocusId) => void;
  /** Phase 6: the pointer entered a locus's row, or left the editor's rows (null). */
  readonly onLocusHover?: (locus: LocusId | null) => void;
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
  editor reports it through `onLocusActive` and `onLocusHover`, and the
  page keeps it for the gene panel (section 7). The menu of the sex
  chromosomes reports nothing: it is not a locus.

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

## 7. The gene panel (phase 6, draft)

The gene panel sits beside the editor and says, in a few lines, what
the gene of one locus does and what each of its alleles gives, so that a
student can choose an allele knowing what it is. It shows the locus the
user is on: the one whose menu last had the focus or last changed, and,
on a device with a pointer that can hover, the one under the pointer
while it is there. Hovering is never the only way: the keyboard and a
touch reach every locus through the menus. It is a component of
`src/ui/genotype/`, `GenePanel.tsx`, so that the cross can put one
beside each parent's editor. Its texts are in `src/data/i18n/genes.json`,
whose format and words are in [`docs/specs/data/genes.md`](../data/genes.md),
and which the gene pages will reuse.

### What it shows

For one locus:
- a heading, the locus's name as the editor writes it, "Locus A
  (agouti)";
- the gene line: "Gene *ASIP*, chromosome A3", from `loci.json`, or,
  for I and Sp, "Gene unknown", with where the locus has been mapped, if
  anywhere;
- what is known of the locus, in words: "gene and variant known", "gene
  known", "mapped to a chromosome, gene unknown", "gene and location
  unknown", from the locus's `status` in `loci.json`;
- one line on what the molecular gene does, the protein and its work in
  the pigment cell or the hair follicle; where the locus has no known
  gene, a line on what that means: a Mendelian gene known only by how it
  is inherited (research, section 10.1);
- one line per allele the app offers, in order of dominance, its symbol
  drawn by `AlleleSymbol` and the phenotype it gives, with the DNA change
  in plain words where it helps to choose; where one allele of the app
  stands for several DNA changes (t<sup>b</sup>, Ti<sup>A</sup>, l), the
  line says so, which is the owner's frame of the molecular gene against
  the Mendelian gene;
- the marks of uncertainty: the assumed dominance of Sp, and of S over
  w<sup>g</sup> under KIT, in the words of the editor's notes;
- a link, "More about this gene", to the gene's page. **It is not shown
  in phase 6**: the gene pages are a later piece, and the link appears
  with them.

Before the user has been on any locus, the panel shows a short text on
the two meanings of "gene", from research section 10.1, and says how to
fill it (`genes.panel.intro`, `genes.panel.howTo`).

### The interface

```ts
export interface GenePanelProps {
  /** The locus to show; null before the user has been on one. */
  readonly locus: LocusId | null;
  /** The language of the page. */
  readonly language: Language;
}
export function GenePanel(props: GenePanelProps): ReactElement;
```

The page keeps two values of the screen's own state (`react.md`, "What
state goes where": nothing else needs them, and a reload may lose them):
the active locus, from `onLocusActive`, and the hovered locus, from
`onLocusHover`. It passes `hovered ?? active`. When the pointer leaves
the rows, the panel goes back to the active locus. The panel reads no
genotype: it describes the locus, not the cat.

### Accessibility

- **A region after the editor.** The panel is a landmark region named
  by its heading level 2, "About the gene" / "Sobre el gen", followed by
  the locus's heading, level 3. In the order of the page it comes after
  the editor, so a screen-reader user reaches it by moving on from the
  editor, or by heading or landmark. Because it shows the last locus
  focused, it still shows the locus the user just left.
- **Its changes are not announced.** A message on every move of the
  focus between menus would talk over the menu's own name and value,
  and an action of the user already gives one announcement, the cat's
  (`react.md`, Announcements; WCAG 4.1.3 asks only that status messages
  be announced, and a change of the panel is not one).
- **One line tells a screen-reader user it is there**: the editor's
  group is described (`aria-describedby`) by "The gene of the locus you
  are on is explained after the editor" / "El gen del locus en el que
  estás se explica después del editor", read once on entering the
  editor, not on every menu, where 22 menus would repeat it.
- **Focus does not move** into the panel by itself; it holds nothing
  focusable until the link of the gene pages exists.
- **Hover** changes content already on the page and adds nothing that
  appears or covers, so WCAG 1.4.13 (content on hover) does not apply;
  the pointer's locus is shown only under `(hover: hover)` and `(pointer:
  fine)`, so a tap on a phone never leaves the panel on a locus the user
  did not choose.
- **At 320 CSS pixels** the panel is below the editor, the whole width,
  and nothing scrolls sideways.

### How it is verified

- **In Vitest**: `genes.json` has, for every locus and every allele the
  app offers, its texts in both languages with their sources (the data
  test, `docs/specs/data/genes.md`).
- **In Vitest, under jsdom**: the editor's blocks are groups named by
  their headings; the editor calls `onLocusActive` on the focus of a
  menu and on a change, and not for the menu of the sex chromosomes.
- **In Playwright, in the builder**, in both languages, with axe: the
  panel shows the introduction at first; it shows the locus of the menu
  that gets the focus by the Tab key, and of the menu whose allele
  changes; with a mouse, it follows the row under the pointer and goes
  back to the active locus when the pointer leaves; the status region
  gets nothing when only the focus moves; at 320 px it is below the
  editor and nothing scrolls sideways.
