# Screen spec: the index of the gene pages as a diagram of how the genes act

The index of the gene pages, at `jblanca.net/cat_coat/genes/`, gains a
diagram of the order in which the coat genes act: KIT first, over two
lanes, the pattern and the pigment, each locus a link to its page. Beside
it are the builder's genotype toggles and a small cat, and a locus that
is hidden in that cat is greyed, with words that say so, per kind of
patch on a tortoiseshell. A student changes an allele and sees which
loci the new cat no longer shows, and where they act. The list of the
eleven pages stays under the diagram.

Written on 2 December 2026, on the branch `gene-diagram`. State:
**revised, 2 December 2026, after an architecture-reviewer** of the
design; draft of the same day before it. Opens 1 to 4 decided by the
owner the same day (section 10); Open 4 came with this revision. Not
yet read by the spec-reviewer and the first-reader. No code. The argument for how it is built is the design,
[`docs/designs/gene-diagram.md`](../../../designs/gene-diagram.md),
revised the same day. It serves the case G1 of
[`docs/use-cases.md`](../../../use-cases.md), a student who reads about
a gene after using the builder, and adds to it: the student sees, on one
page, which genes a cat hides. The case is extended in `use-cases.md`
when this spec is approved.

This is a spec of its own, and not a new section of
[`page.md`](page.md), for two reasons: `page.md` is approved, and a
draft inside it would mix what the owner approved with what they have
not seen; and this piece has its own states, words, tests, and a change
to the core, which `page.md` does not touch. When it is approved,
`page.md`, section 3, gains one line that points here, and the heading
levels of its list change as section 1 below says.

It reads:
- [`docs/specs/ui/genotype-editor.md`](../../ui/genotype-editor.md): the
  editor, and `allelesInView` (section 7, "Shows or hidden"), which this
  piece changes (section 3 below);
- [`docs/specs/core/genotype-and-reaction-norm.md`](../../core/genotype-and-reaction-norm.md):
  the reaction norm, its steps and its areas;
- [`docs/specs/render/plan-cat.md`](../../render/plan-cat.md): the plan
  of the drawing, against which the greying is tested;
- [`docs/specs/data/gene-pages.md`](../../data/gene-pages.md): the
  interactions this diagram must agree with (section 6), and the marks
  of certainty (section 3);
- the research, [`docs/research/cat-coat-genetics-research.md`](../../../research/cat-coat-genetics-research.md),
  sections 2.1, 11.3 and 1.2.

**Terms**, as the design defines them: the **chain**, `allelesInView`,
an **area** of a coat (the **orange patches** and the **non-orange
patches** of a tortoiseshell; one area for every other coat), a
**stage** of the order of action, and **greyed**. A locus is **hidden
in this cat** when every allele the cat carries at it is hidden, and
**hidden in one kind of patch** when it shows in the other.

## 1. What the index shows, in order

1. The header, the heading level 1 and the two paragraphs of today
   (`page.md`, section 3).
2. **The diagram's section**, under a heading level 2, "How the genes
   act, in order", with a paragraph that says what to do and what the
   diagram shows, and the line that says how to change an allele. Then:
   - **the toggles**: the builder's genotype editor (`genotype-editor.md`),
     with the sex chromosomes XY → XX → XXY, as in the builder, and
     without its info buttons and the summaries under its rows, which
     the editor leaves out when the index asks (section 4). Its blocks'
     headings are level 3, as in the builder;
   - **the cat**, small, an image named "This cat" and described in
     words by `describeCat` of its phenotype. Under it, when the seed
     drew something in it, the line that says what chance decided, as on
     a gene page (`gene-pages.md`, section 4, `genePages.drawings.chance.*`);
   - **the diagram**, a figure captioned "The order in which the coat
     genes act" (section 2). Under it, only when the cat is a
     tortoiseshell with a coloured coat, the line that explains the two
     kinds of patch.
3. **The list of the pages**, as today, under a new heading level 2,
   "The eleven pages", its four blocks' headings becoming level 3, so
   that the outline stays without a skipped level.
4. **The note at the foot of the page**, after the list: that the order
   is inferred, with its mark (section 6).

The first cat is the builder's first: XY and the wild type at every
locus, o/Y, A/A, B/B, C/C, D/D, i/i, T<sup>M</sup>/T<sup>M</sup>,
Ti<sup>+</sup>/Ti<sup>+</sup>, sp<sup>+</sup>/sp<sup>+</sup>,
w<sup>+</sup>/w<sup>+</sup>, L/L, with the seed 1, the seed of the gene
pages' cats. There is no button for another cat with this genotype:
the index shows what the genes hide, which the seed does not change.

## 2. The diagram

### The placement of each locus

From research 11.3 ("The order of action in the cat fits these
interactions"): KIT acts first, deciding whether pigment cells reach the
skin; then the pattern genes, which mark the regions of fetal skin that
will make dark hair [R14]; then the switch of the kind of pigment, ASIP
on MC1R and ARHGAP36 below them [R2]; then the pigment enzymes, TYR and
TYRP1; then the transport of pigment, MLPH. I is not placed. FGF5 acts
on the hair follicle.

| stage | lane | loci, in this order | what fixes the order within the stage |
|---|---|---|---|
| 1. pigment cells reach the skin | both, drawn across the two lanes | KIT | — |
| 2. the pattern is laid down | pattern | Ti, T, Sp | none known; listed in the order the chain reads them, Ti over T, then Sp on mackerel (research 2.1, row 5) |
| 3. the kind of pigment is chosen | pigment | A, O | O after A: ARHGAP36 acts "biochemically downstream of Asip and Mc1r" (research 11.3, O; R2) |
| 4. the enzymes make the pigment | pigment | C, B | none known; listed as the research lists them |
| 5. the pigment is carried into the hair | pigment | D | — |
| outside this order | under the two lanes | I, L | I: no gene, so no place (research 10.7, 11.3); L: the hair follicle, not the pigment cells (research 11.3, L) |

A in the pigment lane is **Open 3**; I and L outside the order is
**Open 2**. The placement is a data file, `src/data/genePages/diagram.json`,
with its source:

```json
{
  "sources": ["research 11.3", "research 10.7", "R2", "R14"],
  "stages": [
    { "id": "cells", "lane": "both", "loci": ["KIT"] },
    { "id": "pattern", "lane": "pattern", "loci": ["Ti", "T", "Sp"] },
    { "id": "switch", "lane": "pigment", "loci": ["A", "O"] },
    { "id": "enzymes", "lane": "pigment", "loci": ["C", "B"] },
    { "id": "transport", "lane": "pigment", "loci": ["D"] }
  ],
  "outside": ["I", "L"]
}
```

### How it is laid out

The diagram is HTML placed by a CSS grid (the design, section 2).
The grid is laid out so that the order in which the stages are seen
is the order of the HTML, stage 1 to 5 (WCAG 1.3.2):

| | wide: time from left to right | narrow: time downward |
|---|---|---|
| the grid | five columns, one per stage; two rows, the lanes | two columns, the lanes; five rows, one per stage |
| KIT, stage 1 | column 1, across both rows | row 1, across both columns |
| the pattern lane, stage 2 | column 2 of the top row; its arrow runs on to the end of the row | row 2 of the left column |
| the pigment lane, stages 3 to 5 | columns 3, 4 and 5 of the bottom row | rows 3, 4 and 5 of the right column |
| "Outside this order" | a last row, across all five columns | a last row, across both columns |

The loci of one stage are stacked in its cell, in the order of section
2; an arrow runs along each lane and from KIT into both. The width at
which the grid turns is found in the running application.

Each **locus** is one box, the whole box a link to
`genePageHref(locus, language)`, `/cat_coat/gene/<LOCUS>/?lang=<language>`,
in the same tab, as the site's own links are (`page.md`, section 7).
The box shows, on three lines: the locus's label of `genetics.json`,
"B (brown)"; its gene in italics, *TYRP1*, or "gene unknown" for I and
Sp; and, when it is hidden, its state in words. A box hidden in this cat
has a dashed border and a hatching, a box hidden in one kind of patch
has them over half the box, and both keep the colour of their text at a
contrast of 4.5:1 or more against the darkest stripe of the hatching,
in the light and in the dark theme.

## 3. Which loci are hidden

### What the diagram reads

The state of a locus is gathered from `allelesInView(norm, locus)` for
this cat, in the diagram's code, by no rule of its own
(`docs/architecture.md`, invariant 10):

- **hidden in this cat**: no allele the cat carries at the locus shows;
- **hidden in the orange patches** (or **in the non-orange patches**):
  some allele shows, and every allele that shows is hidden in that kind
  of patch (`hiddenIn`, below);
- **shows**: otherwise.

```ts
/** A kind of patch of a tortoiseshell's coat. */
export type AreaKind = "orange" | "nonOrange";

/** Where a locus shows in one cat, gathered from `allelesInView`. */
export type LocusInView =
  | { readonly kind: "shows" }
  | { readonly kind: "hidden" }
  | { readonly kind: "hiddenIn"; readonly area: AreaKind };

/** The state of one locus in the cat of `norm`. */
export function locusInView(norm: ReactionNorm, locus: LocusId): LocusInView;
```

`AreaKind` is the core's, beside `Area`; `locusInView` is the diagram's,
in `src/apps/genes/`.

### What `allelesInView` gains

Before this piece, `allelesInView` marked as shown, in four cases,
alleles that the chain draws as making no difference (the design,
section 1), and answers for the whole cat on a
tortoiseshell It gains, on a coloured coat:

1. **In an orange area, B is hidden**: every allele of B. TYRP1 acts on
   eumelanin only, and orange cells hardly make it (research 11.3, O,
   "cat, inferred"; the gene pages' interaction `orangeHidesBrown`).
2. **In an orange area, A is hidden unless the cat carries I**: every
   allele of A, when the silver step gives `none`. Orange acts below
   the agouti signal (research 11.3, O, "shown in cats"); with I, A
   still decides silver against smoke in every area, orange ones
   included (research 2.1, row 7).
3. **Ti<sup>A</sup>/Ti<sup>+</sup> hides T and Sp**, as
   Ti<sup>A</sup>/Ti<sup>A</sup> does: the chain gives "Ti<sup>A</sup>/+ →
   residual bars; else T, then Sp" (research 2.1, row 5); T<sup>M</sup>/T<sup>M</sup>
   and t<sup>b</sup>/t<sup>b</sup>, Sp/Sp and sp<sup>+</sup>/sp<sup>+</sup>
   draw the same plan there. Before, only the class `ticked` hid them.
4. **a/a hides T, Ti and Sp in a non-orange area**, the rule of today,
   now per area: on a tortoiseshell it hides them in the non-orange
   patches, and they show in the orange ones (research 2.1, rows 4 and 6;
   11.3, A). On a coat with no orange area it hides them in the whole
   cat, as today.

And on any coat, as the owner decided (**Open 4**):

5. **c/c hides KIT under W too.** In a cat with W and c/c, no other
   pair at KIT changes the drawing, white by c/c, eyes the pale blue
   c/c forces; C shows. Today c/c hides KIT only without W.

Rules 1, 2, 3 and 5 are built on the branch `gene-pages`, with that
piece's review fixes, as the owner decided (Opens 1 and 4); rule 4 and
the field `hiddenIn` come with the diagram.

Every other rule of `genotype-editor.md`, section 7, stays: dominance,
W, c/c, and a blotched T class hiding Sp.

```ts
/** An allele the cat carries at a locus, and where it shows. */
export interface AlleleInView<L extends LocusId> {
  /** The allele, once even when the cat carries two copies. */
  readonly allele: AlleleOf[L];
  /** Whether the allele shows anywhere in the cat. */
  readonly shows: boolean;
  /**
   * On a tortoiseshell with a coloured coat, the kind of patch where the
   * allele is hidden while it shows in the other; null otherwise.
   */
  readonly hiddenIn: AreaKind | null;
}
```

Two parts of the builder read `shows` and do not change their code,
but their words change in the four cases: b in O/Y b/b; A or a in a red
cat without I; the alleles of T and of Sp under
Ti<sup>A</sup>/Ti<sup>+</sup>; and W in a cat with W and c/c (Open 4).
The gene panel then says "in this cat, hidden" for them; and the line
that, on a narrow screen, the editor writes under the row just pressed
(`pressedLine` in `GenotypeEditor.tsx`), with "(hidden)" after each
allele `allelesInView` hides, adds the mark to them. The index's editor
writes the same line.
On approval, this subsection is written into `genotype-editor.md`,
section 7, where `allelesInView` is specified, with its tests.

## 4. The toggles and the cat

- The editor gains an optional property, `infoButtons`, true unless
  the page says false: false leaves out the info buttons of the rows,
  the summaries under them, and the line of its hint that speaks of
  them. The index passes false and its own hint, through `describedBy`.
  The builder does not pass it and is unchanged. The editor imports
  the summaries' code statically, so false hides them without taking
  their code, with `genes.json` and the glossary, out of the index's
  download; the first version counts it (the design, sections 4 and 5).
- The page holds the genotype and the spare X, once, in its top
  component; the reaction norm, the phenotype, the plan, the states of
  the loci and the announcement are derived from them on each change.
- The cat is drawn by the gene pages' lazy cat (`LazyCat.tsx`), whose
  drawing code loads after the page is shown, about 36 KB off the
  index's first load (the design, section 5); its place is an image of
  the same size, named and described from the start. It is drawn from
  `phenotype` with the seed 1, and redrawn on its copy of the artwork at each change
  (`docs/architecture.md`, section 9).
- After a press, the page's status region says, once, the toggle's new
  name that the editor gives (`onChange`'s `pressed`), then which loci
  are hidden (section 6, `geneDiagram.status.*`). The focus stays on
  the toggle.

## 5. The states

The loci greyed in each cat follow from section 3, with its rules. The
column "before" says what `allelesInView` gave before the owner's
decisions of Opens 1 and 4, where it differs.

| state, else the first cat | the cat | greyed in the diagram | before |
|---|---|---|---|
| first open: XY, wild type | short-haired tabby with black stripes | none | |
| W/w<sup>+</sup> | all white; the line that chance drew its eyes | hidden in this cat: O, A, B, C, D, I, T, Ti, Sp; KIT and L show | |
| W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup> | all white, blue eyes | as above, but C shows: it sets the eyes | |
| c/c | albino: white, pale blue eyes | hidden in this cat: KIT, O, A, B, D, I, T, Ti, Sp; C and L show | |
| W/w<sup>+</sup> c/c | all white, pale blue eyes | hidden in this cat: KIT, O, A, B, D, I, T, Ti, Sp; C and L show (**Open 4**) | KIT shown |
| a/a | solid black | hidden in this cat: Ti, T, Sp | |
| O/Y | red tabby | hidden in this cat: A, B | none greyed |
| O/Y a/a | red tabby, the stripes still showing | hidden in this cat: A, B | none greyed |
| O/Y I/i | cameo | hidden in this cat: B; A shows, since it decides cameo against red smoke | none greyed |
| XX O/o | torbie; the line on the two kinds of patch; the line that chance placed the patches | hidden in the orange patches: A, B | none greyed |
| XX O/o a/a | tortoiseshell: solid black patches, striped red ones | hidden in the orange patches: A, B; hidden in the non-orange patches: Ti, T, Sp | A, B, Ti, T, Sp all shown |
| XXY O/o/Y | as XX O/o | as XX O/o | as XX O/o |
| XX O/o W/w<sup>+</sup> | all white; no line on the patches, since none shows | as W/w<sup>+</sup> | |
| c<sup>s</sup>/c<sup>s</sup>, pointed | tabby point: pale body, dark striped points, blue eyes | none: B shows on the points, the pattern on the points | |
| Ti<sup>A</sup>/Ti<sup>+</sup> | ticked with bars on the legs and tail | hidden in this cat: T, Sp | Sp and T shown |
| Ti<sup>A</sup>/Ti<sup>A</sup> | ticked | hidden in this cat: T, Sp | |
| t<sup>b</sup>/t<sup>b</sup> | blotched | hidden in this cat: Sp | |
| S/w<sup>+</sup> | white spotting; the line that the amount of white is illustrative | none | |
| narrow, 320 px | the editor, the cat and the diagram in one column, in that order; the diagram read downward, KIT on top, the two lanes as two columns, the row outside the order under them; nothing scrolls sideways | as wide | |
| the other language | every word in Spanish or English; the gene symbols and the allele symbols the same in both | | |
| an error of the code | the error bar every page has, at the top; the list of pages stays | | |

## 6. Its words

The diagram's words are in a file of their own,
`src/data/i18n/geneDiagram.json`, so that the index does not grow by
more than its own (the design, section 5). The Spanish speaks to the
reader with "tú". Sources: research 11.3 for the order and the stages,
R17 for KIT, R14 for the pattern, R2 for the switch; research 1.2 and
11.2, O, for the patches; the others state no fact of genetics.

| key | es | en |
|---|---|---|
| `geneDiagram.heading` | Cómo actúan los genes, en orden | How the genes act, in order |
| `geneDiagram.intro` | Cambia los alelos de este gato y mira en el esquema qué loci se ven en él. El esquema pone cada locus en la etapa en que actúa: primero KIT, que decide si las células de pigmento llegan a la piel; después, por un lado, los genes del dibujo y, por otro, los del pigmento. Un locus que no se ve en este gato queda en gris, con las palabras «oculto en este gato». Cada locus es un enlace a su página. | Change this cat's alleles and see in the diagram which loci show in it. The diagram puts each locus at the stage where it acts: first KIT, which decides whether pigment cells reach the skin; then the genes of the pattern on one side, and those of the pigment on the other. A locus that does not show in this cat is greyed, with the words "hidden in this cat". Each locus is a link to its page. |
| `geneDiagram.hint.click` | Pulsa un alelo, o usa las flechas del teclado, para cambiarlo. | Click an allele, or use the arrow keys, to change it. |
| `geneDiagram.hint.tap` | Toca o pulsa un alelo para cambiarlo. | Tap or click an allele to change it. |
| `geneDiagram.cat` | Este gato | This cat |
| `geneDiagram.caption` | El orden en que actúan los genes del pelaje | The order in which the coat genes act |
| `geneDiagram.lane.pattern` | Dibujo | Pattern |
| `geneDiagram.lane.pigment` | Pigmento | Pigment |
| `geneDiagram.stage.cells` | 1. Las células de pigmento llegan a la piel | 1. Pigment cells reach the skin |
| `geneDiagram.stage.pattern` | 2. Se traza el dibujo: qué zonas de la piel harán pelo oscuro | 2. The pattern is laid down: which regions of the skin will make dark hair |
| `geneDiagram.stage.switch` | 3. Se elige el tipo de pigmento, oscuro o rojo | 3. The kind of pigment is chosen, dark or red |
| `geneDiagram.stage.enzymes` | 4. Las enzimas fabrican el pigmento | 4. Enzymes make the pigment |
| `geneDiagram.stage.transport` | 5. El pigmento se lleva al pelo | 5. The pigment is carried into the hair |
| `geneDiagram.outside.heading` | Fuera de este orden | Outside this order |
| `geneDiagram.outside.I` | No se conoce su gen, ni su lugar en el orden. | Its gene is not known, nor its place in the order. |
| `geneDiagram.outside.L` | Actúa en el folículo del pelo, no en las células de pigmento. | It acts in the hair follicle, not in the pigment cells. |
| `geneDiagram.noGene` | gen desconocido | gene unknown |
| `geneDiagram.hidden` | oculto en este gato | hidden in this cat |
| `geneDiagram.hiddenIn.orange` | oculto en las manchas naranjas | hidden in the orange patches |
| `geneDiagram.hiddenIn.nonOrange` | oculto en las manchas no naranjas | hidden in the non-orange patches |
| `geneDiagram.tortie` | Este gato es una carey: en cada mancha, uno de sus dos cromosomas X se silenció al principio del desarrollo. Las manchas naranjas, rojas o crema, son aquellas en que sigue activo el X con O; las manchas no naranjas, aquellas en que sigue activo el X con o. Por eso un locus puede verse en unas manchas y no en las otras. | This cat is a tortoiseshell: in each patch, one of its two X chromosomes was silenced early in development. The orange patches, red or cream, are those where the X with O stayed active; the non-orange patches, those where the X with o did. So a locus can show in one kind of patch and not in the other. |
| `geneDiagram.status.none` | En este gato se ven todos los loci. | Every locus shows in this cat. |
| `geneDiagram.status.hidden` | Ocultos en este gato: {loci}. | Hidden in this cat: {loci}. |
| `geneDiagram.status.hiddenIn.orange` | Ocultos en las manchas naranjas: {loci}. | Hidden in the orange patches: {loci}. |
| `geneDiagram.status.hiddenIn.nonOrange` | Ocultos en las manchas no naranjas: {loci}. | Hidden in the non-orange patches: {loci}. |
| `geneDiagram.list.heading` | Las once páginas | The eleven pages |
| `geneDiagram.inferred` | El orden de este esquema encaja con lo que se sabe de cómo unos loci ocultan o cambian a otros, pero no se ha demostrado como una secuencia en el gato. {mark} Dentro de una etapa no se conoce el orden de los loci, salvo que O actúa después de A. | The order of this diagram fits what is known of how some loci hide or change others, but it has not been shown as a sequence in the cat. {mark} Within one stage the order of the loci is not known, except that O acts after A. |

`{loci}` is the labels of the loci, "B (brown)", joined as the language
joins a list, "A (agouti) and B (brown)" / "A (agutí) y B (marrón)", in
the order of the diagram. `{mark}` is the mark `inferred` in brackets,
"[deducido]" / "[inferred]", the words of `genePages.mark.inferred`
(`gene-pages.md`, section 3), whose sentence the gene pages' legend
gives. A locus's label and its gene's symbol are the existing texts
(`genetics.json`, `loci.json`); a box's name is its visible words in
order, "B (brown), TYRP1, hidden in this cat".

Every key above is new. The order and the stages say what the gene
pages' intro to the interactions already says, with the same mark
(`genePages.interactions.intro`, marked inferred); the lines of I and L,
what their pages say (research 10.7; the interaction `hairLength`).

## 7. Accessibility

What this page asks beyond React Aria and the rules of `page.md`,
section 7, at WCAG 2.2 AA:

- **The order of the keyboard** (2.4.3): the header; the toggles, as in
  the builder; the diagram's links in the order of action, KIT; Ti, T,
  Sp; A, O, C, B, D; I, L; then the list's links. The cat takes no
  focus.
- **What a screen reader hears** (1.3.1): the figure, named by its
  caption; KIT's stage and its link; a heading level 3, "Pattern", and
  a list of one stage with its three links; "Pigment", a list of three
  stages; "Outside this order", its two links each with its line. The
  stages are lists with their numbers in their words, and keep
  `role="list"`, since Safari drops the role of a list whose markers
  are hidden.
- **The greyed state** (1.4.1): the words in the box, its dashed border
  and its hatching; never the colour alone. Its text stays at 4.5:1 or
  more (1.4.3), since the link still works, measured against the darkest
  stripe of the hatching in both themes, also on a box hatched over half.
- **The order seen and the order read agree** (1.3.2): the grid of
  section 2 places the stages 1 to 5 in the order of the HTML, at every
  width. In forced colours the
  hatching goes, and the border and the words stay.
- **The name of a link** holds its visible words, in order (2.5.3), so
  that a user of speech control can say "B".
- **The announcement** after a press (4.1.3): one message in the status
  region, the toggle's new name and then the hidden loci; nothing is
  announced when only the focus moves.
- **The cat** (1.1.1): an image named "This cat", described by
  `describeCat`.
- **At 320 CSS pixels** (1.4.10): one column, the diagram read downward,
  nothing scrolled sideways, a Spanish state that wraps inside its box.
- **Targets** (2.5.8): every box is larger than 24 × 24 CSS pixels.

## 8. How it is verified

- **In Vitest, under node, at `allelesInView`**, the rows of
  `genotype-editor.md`, section 7, with these changed or added: O/Y
  b/b at B, b hidden; W/w<sup>+</sup> c/c at KIT, W and w<sup>+</sup>
  hidden, and at C, c shows (Open 4); O/Y at A, A hidden; O/Y a/a at A, a hidden; O/Y
  a/a I/i at A, a shows, `hiddenIn` null; XX O/o b/b at B, b shows,
  `hiddenIn` orange; XX O/o a/a at T, T<sup>M</sup> shows, `hiddenIn`
  non-orange, and at A, a shows, `hiddenIn` orange; XX O/o a/a I/i at A,
  `hiddenIn` null; XX O/o d/d at D, d shows, `hiddenIn` null;
  Ti<sup>A</sup>/Ti<sup>+</sup> at T and at Sp, hidden; the line under
  a row after a press, on a narrow screen, marks "(hidden)" in the same
  rows. Every row of
  today that is not one of these keeps its answer, with `hiddenIn` null.
- **In Vitest, under node, `allelesInView` against the plan**, the two
  properties of the design, section 6, over every pair of each locus on
  its fixed backgrounds and a sample from a fixed seed, every plan with
  seed 1: a locus that shows in an area changes that area of the plan
  with another pair; a locus hidden in an area leaves it unchanged with
  every other pair at which it is hidden too.
- **In Vitest, under node, `locusInView`**: each row of section 5, read
  from the reaction norm of its genotype.
- **In Vitest, under node, the data**: `diagram.json` names every id of
  `LOCI` exactly once; every stage has its key in `geneDiagram.json`;
  every key in both languages, with its sources.
- **Under jsdom**: the index shows, in order, the diagram's section, the
  list under "The eleven pages" and the note at the foot; the editor has
  no info button; the cat is an image named "This cat"; each box links
  to its gene page with `?lang=`; for W/w<sup>+</sup>, nine boxes say
  "hidden in this cat"; for XX O/o a/a, two say "hidden in the orange
  patches" and three "hidden in the non-orange patches", and the line on
  the patches shows, and it does not for XX O/o W/w<sup>+</sup>; the
  headings run 1, 2, 3 with no level skipped.
- **The builder**, under jsdom: with no `infoButtons`, its editor still
  has its info buttons and its hint.
- **In Playwright, on the built site**, in both languages, with axe, at
  1280 and at 320 px: the index loads with no error and no violation;
  the Tab key goes through the links in the order of section 7; a press
  of a toggle greys the boxes of its row in section 5 and the status
  region says them; at 320 px nothing scrolls sideways; with forced
  colours emulated, a greyed box still shows its words and its border;
  the contrast of a greyed box's text against the darkest stripe of its
  hatching, whole and half, is 4.5:1 or more in both themes.
- **The timing**, as the design, section 5, says: twenty presses through
  W, c/c, O/Y, S/S and XX O/o a/a, once with the pointer and once with
  the arrow keys, in WebKit, Chromium slowed ×4 and Firefox, none over
  50 ms from the `pointerdown` or the `keydown` to the second frame
  after it.
- **The download** of the index, gzipped, by Vite's count, against the
  budget of 200 KB.
- **Screenshots** of `npm run screens`: the index, first open, under
  W/w<sup>+</sup> and as XX O/o a/a, in both languages and both themes,
  at 1280 and at 320 px, which the session looks at before the report.

## 9. Left for the running application

The size of the cat; where the cat sits beside the toggles; the width
at which the diagram turns; the look of the arrows, of the hatching and
of the boxes; whether, on a window of 1280 × 800, the toggles, the cat
and the diagram are seen together once the section's heading is at the
top.

## 10. Decided

The four of the design, section 8. The owner accepted the first and
the fourth on 2 December 2026; the second and the third are taken as
recommended, the owner having said they would answer only to change
them.

**Open 1, decided. `allelesInView` gains the first three hidings of
section 3, and the builder's panel and the line under a row change with
it.** Decided by the owner on 2 December 2026, and built on the branch
`gene-pages` with that piece's review fixes; the diagram reads it from
there. The column "before" of section 5 shows what the builder said.

**Open 2, decided as recommended. I and L in a row "Outside this order".**

**Open 3, decided as recommended. A in the pigment lane, stage 3, before O.**

**Open 4, decided. KIT in a cat white by both W and c/c** (the design,
section 8). Decided by the owner on 2 December 2026: (a), KIT hidden by
c/c, so that the panel and the diagram agree with the drawing: W is
marked "in this cat, hidden" and C as showing. Not taken: (b), KIT
shown and C hidden, following the order of action, which disagrees with
the drawing. Built with the other three on the branch `gene-pages`.

## 11. Not in this spec

- Arrows for each interaction between two loci: a diagram of another
  kind, and a design of its own (the design, section 2).
- The cat of the index in the address, so that a teacher can send it:
  with the builder's link (`docs/architecture.md`, section 8).
- A link from the index's cat to the builder with its genotype: the
  same.
- The look of a locus page: `page.md`.
