# Screen spec: the index of the gene pages as a diagram of how the genes act

The index of the gene pages, at `jblanca.net/cat/genes/`, gains a
diagram of the order in which the coat genes act: KIT first, over two
lanes, the pattern and the pigment, each locus a link to its page. Beside
it are the builder's genotype toggles and a small cat, and a locus that
is hidden in that cat is marked, with words that say so, per kind of
patch on a tortoiseshell. A student changes an allele and sees which
loci the new cat no longer shows, and where they act. Since the
amendment of 2 December 2026, the toggles of each locus are inside its
box, and the list of the eleven pages is gone.

Written on 2 December 2026, on the branch `gene-diagram`. State:
**approved by the owner on 2 December 2026**, and amended by the owner the same day after seeing it live (the toggles in the boxes; the section "Amendment of 2 December 2026", before section 1); revised after an accessibility review the same day (the arrows in
forced colours, the announcement of a diagram that does not change, the
diagram's heading); revised after a science review the same day (the foot note, the
eyes under W, the marks of T under Ti<sup>A</sup>/Ti<sup>A</sup> and of
L's line); revised for a first reader the same day; revised the same day
after a spec-reviewer and after an architecture-reviewer of the design,
and a draft before that. The four points it left to the owner were
decided the same day (section 10). No code. The argument for how it is built is the design,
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

**Terms.** The design defines them, and they are repeated here so that
this spec reads alone, in the order they are used:
- `allelesInView` is the function of the core, made for the builder's
  gene panel, that says, for each allele a cat carries at one locus,
  whether it shows in that cat or is hidden; the panel writes "in this
  cat" or "in this cat, hidden" from it;
- the **chain** is the code that turns a genotype into a cat:
  `reactionNorm` gives the **reaction norm**, what the genes give when
  they interact; `phenotype` makes one cat from it and a **seed**, the
  number from which the code draws what chance decides, the patches of
  a tortoiseshell, the amount of white, the eyes of a white cat; and
  `planCat` makes the **plan** of the drawing, which layers of the
  artwork show and in which colours;
- an **area** of a coat is a part made by one line of pigment cells: a
  tortoiseshell has the **orange patches**, where the X with O stayed
  active, and the **non-orange patches**, where the X with o did; every
  other coat is one area;
- a **stage** is one place in the order of action of research 11.3;
- a locus is **hidden in this cat** when every allele the cat carries
  at it is hidden; its box is **greyed**: a dashed border, a background
  of thin diagonal stripes, the **hatching**, and the words "hidden in
  this cat", its text not faded. It is **hidden in one kind of patch**
  when it shows in one kind of patch of a tortoiseshell and not in the
  other; the border and the hatching then cover half its box, and its
  words name the patches;
- a **mark** is the gene pages' word, in brackets, for how sure a
  statement is (`gene-pages.md`, section 3), explained to the reader on
  the page of explanations, at `/cat/guide/#certainty`. Eight are
  used here: [inferred], it fits the data on cats but nobody measured
  it; [classical breeding data], from breeding studies made before DNA;
  [not confirmed], no source shows it; [an assumption of this site],
  assumed so as to draw the cat; [proposed by the authors], put forward
  as an explanation, not shown; [stated by the source], stated without
  the count that shows it; [by analogy], the general explanation or
  another species' applied to the cat; [from the paper's abstract], a
  paper read in its abstract alone;
- `describeCat` writes what a cat looks like in words, for a screen
  reader; `LazyCat` is the gene pages' component that shows a place of
  the cat's size, with its name and description, and loads the
  drawing's code after the page is shown; the **status region** is a
  part of the page that a screen reader reads aloud when its text
  changes, without the focus moving;
- the tests run in Vitest, without a browser, sometimes in jsdom, an
  imitation of a page; Playwright opens the built site in the engines
  of Chrome, Firefox and Safari; axe checks a page for accessibility
  faults (`.claude/skills/coding/testing.md`). React Aria is the library
  of accessible controls the site uses.

## Amendment of 2 December 2026

Decided by the owner on 2 December 2026, after seeing the index live:
the toggles of each locus move into its box of the diagram, and the
index loses what the boxes make repeated. Where sections 1 to 8 below
say otherwise, this section holds; what it does not name stays as they
say.

**What the index shows, in order** (replaces section 1, items 1 to 4):
1. The header and the heading level 1, "The genes of the coat".
2. The line that says how to change an allele, reworded for the
   toggles in the boxes (`geneDiagram.hint.click` and
   `geneDiagram.hint.tap`, below).
3. The **sex chromosomes**, which have no locus box: beside the small
   cat, the visible label "Sex chromosomes" and the builder's toggle,
   XY → XX → XXY, named as in the builder, "Sex chromosomes: XY, male".
   Then the cat and the lines under it, as section 1 says.
4. **The diagram**, captioned by a heading level 2, "The order in which
   the coat genes act", its lanes' headings level 3, and the lines under
   it, as section 1 says.
5. **The note at the foot**, then the link "What the marks mean" to
   `/cat/guide/#certainty`, then the link to the page of
   explanations, "How to read this page: …" (`genePages.guide.link`).

Removed: the paragraph on what a page holds (`genePages.index.intro`);
the heading level 2 "How the genes act, in order" and the paragraph
under it (`geneDiagram.heading`, `geneDiagram.intro`); the builder's
editor as a block of its own, with its groups and block headings; the
list "The eleven pages" (`geneDiagram.list.heading`,
`genePages.index.item`), since the boxes link to every page; and the
link "what the marks mean" inside KIT's stage, whose mark stays. The
outline runs 1, 2, 3 with no level skipped.

**The lanes and their steps** (replaces the table of section 2, "The
placement of each locus", and the grid of "How it is laid out"; decided
by the owner later on 2 December 2026, in two changes). After KIT the
two lanes are parallel branches, not stages of one sequence, so the
steps lose their numbers. The pigment lane is the top row, the pattern
lane the row under it; KIT stays across both, and "Outside this order"
stays last. Each lane has a line under its name that says what it
decides.

| step | lane | loci, in this order | its words say | sources and marks |
|---|---|---|---|---|
| pigment cells reach the skin | both | KIT | as before, without "1." | research 11.2, KIT; R17; [proposed by the authors] |
| the kind of pigment is chosen | pigment, first | O | with O the hair makes orange pigment, so B, which changes only the dark pigment, is hidden in the orange areas; and there the pattern shows even with a/a | research 11.3, O ("biochemically downstream of Asip and Mc1r", shown in cats; O hides B, [inferred]); 11.3, A ("a/a does not hide the pattern in orange areas"); 2.1 |
| the enzymes make the pigment | pigment | C, B | as before | research 10.4, 10.5 |
| the pigment is carried into the hair | pigment | D | as before | research 11.3 |
| the pattern is laid down | pattern, first | Ti, T, Sp | as before | R14 |
| the pattern shows, or not | pattern, last | A | with A the hairs of the light regions are banded, yellow for part of their growth; with a/a every hair is dark and the pattern is hidden, a "ghost pattern" | research 9.1 (the band, R48, R13), 9.3 and 11.3, A (the ghost pattern, R13, shown in cats) |
| outside this order | under both | I, L | as before | as before |

A moves from the pigment lane to the pattern lane: ASIP switches the
pigment type, but what a student sees it do is show or hide the pattern
(research 11.3, A), and O, which acts below it, stands alone at the
switch. The placement file, `diagram.json`, gains the step `banding`
for A. The order read, of the Tab key and of the announcement, is the
order seen: KIT; O, C, B, D; Ti, T, Sp, A; I, L.

On a wide screen the grid has four columns: KIT, and the three steps of
a lane, the pattern lane's two in the first two. On a narrow one, one
column, as before.

| key | es | en |
|---|---|---|
| `geneDiagram.lane.pigment.about` | Qué pigmento se fabrica y cómo llega al pelo. | Which pigment is made, and how it reaches the hair. |
| `geneDiagram.lane.pattern.about` | Dónde irá el pelo oscuro, y si se ve. | Where the dark hair goes, and whether it shows. |
| `geneDiagram.stage.cells` | Las células de pigmento llegan a la piel {proposal} | Pigment cells reach the skin {proposal} |
| `geneDiagram.stage.switch` | Se elige el tipo de pigmento. Con {O}, el pelo fabrica pigmento naranja; por eso B, que solo cambia el pigmento oscuro, queda oculto en las zonas naranja {inferred}, y en ellas el dibujo se ve aunque el gato sea {a}/{a}. | The kind of pigment is chosen. With {O}, the hair makes orange pigment; so B, which changes only the dark pigment, is hidden in the orange areas {inferred}, and there the pattern shows even in an {a}/{a} cat. |
| `geneDiagram.stage.enzymes` | Las enzimas fabrican el pigmento | Enzymes make the pigment |
| `geneDiagram.stage.transport` | El pigmento se lleva al pelo | The pigment is carried into the hair |
| `geneDiagram.stage.pattern` | Se traza el dibujo: qué zonas de la piel harán pelo oscuro | The pattern is laid down: which regions of the skin will make dark hair |
| `geneDiagram.stage.banding` | El dibujo se ve, o no. Con {A}, los pelos de las zonas claras tienen bandas: son amarillos durante parte de su crecimiento. Con {a}/{a}, todos los pelos son oscuros y el dibujo queda oculto, un «dibujo fantasma». | The pattern shows, or not. With {A}, the hairs of the light regions are banded: yellow for part of their growth. With {a}/{a}, every hair is dark and the pattern is hidden, a "ghost pattern". |
| `geneDiagram.inferred` | El orden dentro de cada rama, Pigmento y Dibujo, se deduce de cómo unos loci ocultan a otros. {mark} Dentro de un paso no se conoce el orden de los loci, salvo que TYR actúa antes que TYRP1. | The order within each branch, Pigment and Pattern, is worked out from how some loci hide others. {mark} Within one step the order of the loci is not known, except that TYR acts before TYRP1. |

"O acts after A" leaves the foot note: O and A are no longer in one
lane, and the O step says what that order does to a cat. `{inferred}`
is the mark [inferred]; `{O}`, `{A}`, `{a}` are the alleles in their
notation.

**The groups** (replaces the steps of the table above inside the two
lanes; decided by the owner later on 2 December 2026, and refined the
same day). Inside each lane the loci are grouped in labelled boxes, the
**groups**, by what they act on, in the order of action, in place of
the steps' words. KIT stays alone across both lanes, with its sentence.
In the pigment lane each locus is a group of its own, since C, B and D
act in turn (TYR, then TYRP1, then the transport by MLPH); in the
pattern lane Ti, T and Sp share one. Each group has a heading level 4,
its label, and one sentence:

| group (`id`) | loci | label, es / en | sentence, es / en | sources, marks |
|---|---|---|---|---|
| `switch` | O | O: elige el pigmento naranja u oscuro / O: chooses orange or dark pigment | Con {O}, el pelo fabrica pigmento naranja; por eso B, que solo cambia el pigmento oscuro, queda oculto en las zonas naranja [deducido], y en ellas el dibujo se ve aunque el gato sea {a}/{a}. / With {O}, the hair makes orange pigment; so B, which changes only the dark pigment, is hidden in the orange areas [inferred], and there the pattern shows even in an {a}/{a} cat. | research 11.3, O and A; 2.1; R2, R28 |
| `make` | C | C: fabrica el pigmento; actúa sobre los dos pigmentos / C: makes the pigment; acts on both pigments | Con {cs}/{cs}, un gato naranja tiene las puntas naranja, porque la restricción actúa sobre los dos pigmentos [deducido]. / With {cs}/{cs}, an orange cat has orange points, since the restriction acts on both pigments [inferred]. | research 10.5; 11.3, C ("cat, inferred") |
| `dark` | B | B: actúa solo sobre el pigmento oscuro / B: acts only on the dark pigment | Con {b} o {bl}, el negro pasa a chocolate o a canela; el naranja no cambia. Por eso {O} lo oculta en las zonas naranja [deducido]. / With {b} or {bl}, black turns chocolate or cinnamon; orange does not change. That is why {O} hides it in the orange areas [inferred]. | research 10.4 (TYRP1 on the eumelanin branch, R7, R9); 11.3, O (the hiding, "cat, inferred") |
| `transport` | D | D: lleva el pigmento al pelo; actúa sobre los dos pigmentos / D: carries the pigment into the hair; acts on both pigments | Con {d}/{d}, el pigmento llega al pelo en grumos: el negro pasa a azul y el naranja a naranja claro. / With {d}/{d}, the pigment reaches the hair in clumps: black turns blue, and orange light orange. | 11.3, D, and the gene pages' interaction `diluteBothPigments` (R10, shown in cats) |
| `pattern` | Ti, T, Sp | Ti, T y Sp: trazan el dibujo / Ti, T and Sp: lay down the pattern | Marcan qué zonas de la piel harán pelo oscuro. / They mark which regions of the skin will make dark hair. | R14, research 11.3 |
| `banding` | A | A: decide si el dibujo se ve / A: decides whether the pattern shows | Con {A}, los pelos de las zonas claras tienen bandas: son amarillos durante parte de su crecimiento. Con {a}/{a}, todos los pelos son oscuros y el dibujo queda oculto, un «dibujo fantasma». / With {A}, the hairs of the light regions are banded: yellow for part of their growth. With {a}/{a}, every hair is dark and the pattern is hidden, a "ghost pattern". | research 9.1, 9.3, 11.3, A; R13, R48 |

The order read, of the Tab key and of the announcement, is KIT; O, C,
B, D; Ti, T, Sp, A; I, L. The foot note:

| key | es | en |
|---|---|---|
| `geneDiagram.inferred` | Dentro de cada rama, los recuadros agrupan los loci por aquello sobre lo que actúan, en el orden en que actúan. Ese orden se deduce de cómo unos loci ocultan a otros. {mark} No se conoce el orden de Ti, T y Sp entre sí; TYR actúa antes que TYRP1. | Within each branch, the boxes group the loci by what they act on, in the order they act. That order is worked out from how some loci hide others. {mark} The order of Ti, T and Sp among themselves is not known; TYR acts before TYRP1. |

The key of the step `enzymes` goes; the groups' labels are
`geneDiagram.stage.<id>.label`, their sentences `geneDiagram.stage.<id>`.
On a wide screen the pigment lane's four groups take four columns, and
the grid has five: KIT's and four.

**A box** (replaces the paragraph of section 2 that begins "Each
**locus** is one box"). The box is no longer a link. It holds, in this
order: the link to the gene page, `genePageHref(locus, language)`, whose
words are the locus's label, "B (brown)"; its gene, *TYRP1*, or "gene
unknown"; the two toggles of the locus with a slash between them, as a
row of the builder's editor has them (O: one toggle per X, and the Y of
a male, which carries no allele of O); and, when the locus is hidden,
its state. The dashed border and the hatching, whole or half, are the
box's. The toggles keep the builder's behaviour: a press, Enter or
Space moves to the next allele, the arrows forward and back; the same
accessible names, "B (brown), first allele: b, chocolate"; 44 CSS
pixels on one column and on a touch screen. The box has no info button,
no summary of the gene and no line under it after a press: its state
says what that line said of hiding, and the toggles' names say the
alleles' names.

**The link's name** (replaces section 6, "a box's name", and section
7, "The name of a link"): the link's name is its visible words, the
label, "B (brown)" (2.5.3); it is described by the gene and the state,
so that a user of the Tab key hears "B (brown), TYRP1, hidden in this
cat [inferred]".

**The keyboard order** (replaces section 7, "The order of the
keyboard"): the header; the sex chromosomes' toggle; then each box in
the order of action, KIT; Ti, T, Sp; A, O, C, B, D; I, L, its link and
then its toggles; then the link "What the marks mean" and the link to
the page of explanations. The cat takes no focus.

**The announcement** is as section 4 says: one message per press, the
toggle's new name and then the hidden loci, or "The diagram does not
change.". The focus stays on the toggle.

**At 320 CSS pixels** the boxes stack, each the full width, 288 pixels;
the toggles sit on one line under the gene, and nothing scrolls
sideways. At 1280 pixels the diagram takes the page's whole width, so
that the toggles fit in the stages' columns; a box may grow taller,
and no word is cut.

**Its words** (changes section 6):

| key | es | en |
|---|---|---|
| `geneDiagram.hint.click` | En cada recuadro, pulsa un alelo, o usa las flechas del teclado, para cambiarlo, y mira qué loci se ven en este gato. | In each box, click an allele, or use the arrow keys, to change it, and see which loci show in this cat. |
| `geneDiagram.hint.tap` | En cada recuadro, toca o pulsa un alelo para cambiarlo, y mira qué loci se ven en este gato. | In each box, tap or click an allele to change it, and see which loci show in this cat. |
| `geneDiagram.stage.cells` | 1. Las células de pigmento llegan a la piel {proposal} | 1. Pigment cells reach the skin {proposal} |
| `geneDiagram.toMarks` | Qué significan las marcas | What the marks mean |

Removed: `geneDiagram.heading`, `geneDiagram.intro`,
`geneDiagram.list.heading`, `genePages.index.intro`,
`genePages.index.item`. The editor's property `infoButtons` (section 4)
goes, since no page passes it any more; the builder's editor is
unchanged.

**How it is verified** (changes section 8): under jsdom, the headings
run 1, 2, 3; the sex chromosomes' toggle has its label; each box holds,
in order, its link, its gene, its toggles and its state; there is no
list of the pages and no paragraph on what a page holds; the last two
paragraphs are the links to the marks and to the page of explanations.
In Playwright, the Tab key goes through the sex chromosomes' toggle,
then each box's link and toggles in the order of action, then the two
links at the end; axe finds nothing; at 1280 pixels no toggle is cut
or overflows its box, in both languages; at 320 pixels nothing scrolls
sideways and every toggle is 44 pixels; the timing of a press and the
download of the index keep their budgets, 50 ms and 200 KB.

## 1. What the index shows, in order

1. The header, the heading level 1, and the index's opening as
   `page.md`, section 12, on the branch `gene-pages`, leaves it: the
   link to the page of explanations, `/cat/guide/`
   (`genePages.guide.link`), where the two meanings of "gene" were, and
   the paragraph on what a page holds (`genePages.index.intro`).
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
   - **the diagram**, a figure captioned by a heading level 3, "The
     order in which the coat genes act", its lanes' headings level 4,
     so that "Pattern" and "Pigment" are not read as more blocks of the
     editor (section 2). Under it, only when the cat is a
     tortoiseshell with a coloured coat, the line that explains the two
     kinds of patch; only when the coat is white by W, the line on the C
     locus under white (section 5, `geneDiagram.eyesUnderW`); only when
     the coat is white by both W and c/c, the line on its two reasons
     (`geneDiagram.twoReasons`), in place of that one; and, if the
     drawing's code fails to load, `geneDiagram.catFailed` in the cat's
     place.
3. **The list of the pages**, as today, under a new heading level 2,
   "The eleven pages", its four blocks' headings becoming level 3, so
   that the outline stays without a skipped level.
4. **The note at the foot of the page**, after the list: that the order
   is inferred, with its mark (section 6).

**The marks of certainty.** Where the diagram states a thing the
research holds uncertain, it writes the mark of the gene pages in words,
in brackets, after it (`gene-pages.md`, section 3): the stage of KIT,
whose mechanism is proposed; the foot note; and a locus hidden by a
hiding the research does not show in cats (section 3, "The marks of a
hiding"), in its box and in the announcement. The first mark on the
page, the one of KIT's stage, is followed by the link "what the marks
mean" (`genePages.guide.toMarks`) to `/cat/guide/#certainty`, as on
a locus page (`page.md`, section 12); no legend is on the index.

The first cat is the builder's first: XY and the wild type at every
locus: o/Y, A/A, B/B, C/C, D/D, i/i, T<sup>M</sup>/T<sup>M</sup>,
Ti<sup>+</sup>/Ti<sup>+</sup>, sp<sup>+</sup>/sp<sup>+</sup>,
w<sup>+</sup>/w<sup>+</sup>, L/L (o/Y is a male without orange, the
wild type at O), with the seed of the gene pages' cats, 7 since the
warmth of the coat was drawn, so that it has their middle warmth
(`gene-pages.md`, section 1, "The warmth of the coat"; it was 1 before,
changed when the branches were merged, 2 December 2026). There is no button for another cat with this genotype:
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
| 1. pigment cells reach the skin [proposed by the authors: that W and S act on the survival or migration of the pigment cells is the authors' suggestion, research 11.2, KIT; R17] | both, drawn across the two lanes | KIT | — |
| 2. the pattern is laid down | pattern | Ti, T, Sp | none known; listed in the order the chain reads them, Ti over T, then Sp on mackerel (research 2.1, row 5) |
| 3. the kind of pigment is chosen | pigment | A, O | O after A: ARHGAP36 acts "biochemically downstream of Asip and Mc1r" (research 11.3, O; R2) |
| 4. the enzymes make the pigment | pigment | C, B | none known; listed as the research lists them |
| 5. the pigment is carried into the hair | pigment | D | — |
| outside this order | under the two lanes | I, L | I: no gene, so no place (research 10.7, 11.3); L: the hair follicle, not the pigment cells (research 11.3, L) |

A in the pigment lane, and I and L outside the order, were decided by
the owner as recommended (section 10). The placement is a data file, `src/data/genePages/diagram.json`,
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
| the grid | five columns, one per stage; two rows, the lanes | one column, every box the full width |
| KIT, stage 1 | column 1, across both rows | first |
| the pattern lane, stage 2 | column 2 of the top row; its arrow runs on to the end of the row | next, under its lane's heading |
| the pigment lane, stages 3 to 5 | columns 3, 4 and 5 of the bottom row | next, under its lane's heading, stage 3, 4, then 5 |
| "Outside this order" | a last row, across all five columns | last |

On a narrow screen the lanes are stacked rather than set side by side,
so that no half of the width stays empty under the short pattern lane,
and each box has the whole width, 288 CSS pixels at 320 px with the
site's gutters of 16. The longest state a box writes, in Spanish, "oculto
en este gato [suposición de este sitio]", 46 characters, then takes two
lines at most.

The loci of one stage are stacked in its cell, in the order of section
2; on a wide screen an arrow runs along each lane and from KIT into
both, on a narrow one a single arrow runs down. The width at
which the grid turns is found in the running application.

Each **locus** is one box, the whole box a link to
`genePageHref(locus, language)`, `/cat/gene/<LOCUS>/?lang=<language>`,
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

The diagram's own function, `locusInView`, gathers the state of a locus from `allelesInView(norm, locus)` for
this cat, in the diagram's code, by no rule of its own
(`docs/architecture.md`, invariant 10):

- **hidden in this cat**: no allele the cat carries at the locus shows;
- **hidden in one kind of patch**, the orange or the non-orange ones:
  some allele shows, and every allele that shows is hidden in that kind
  of patch, as the new field `hiddenIn` of `allelesInView` says (below);
- **acts on the eyes**: no allele shows in the coat, and one acts on
  the eyes, as `actsOnEyes` of `allelesInView` says: C in a cat with W
  whose eyes TYR does not force. The box is drawn as one that shows,
  with no dashed border and no hatching, and its state reads "oculto en
  el pelaje; actúa sobre los ojos [demostrado en gatos]" / "hidden in
  the coat; it acts on the eyes [shown in cats]"
  (`geneDiagram.actsOnEyes`), the gene panel's words for the same
  answer (`docs/specs/ui/genotype-editor.md`, section 7, "C under W
  acts on the eyes"); the announcement does not name it among the
  hidden loci. Added on 2 December 2026, when the branches
  `gene-diagram` and `panel-marks` were merged, so that the diagram
  and the panel read the same answer; this spec did not say how the
  case shows. The partner of a single W, which changes the odds of
  blue eyes, needs no state of its own: W shows, so KIT's box shows;
- **shows**: otherwise.

```ts
/** A kind of patch of a tortoiseshell's coat. */
export type AreaKind = "orange" | "nonOrange";

/** Where a locus shows in one cat, gathered from `allelesInView`. */
export type LocusInView =
  | { readonly kind: "shows" }
  | { readonly kind: "actsOnEyes" }
  | { readonly kind: "hidden"; readonly marks: readonly HidingMark[] }
  | {
      readonly kind: "hiddenIn";
      readonly area: AreaKind;
      readonly marks: readonly HidingMark[];
    };

/** The state of one locus in the cat of `norm`. */
export function locusInView(norm: ReactionNorm, locus: LocusId): LocusInView;
```

`AreaKind` is the core's, beside `Area`; `locusInView` is the diagram's,
in `src/apps/genes/`.

### What `allelesInView` gains

`allelesInView` is specified in `docs/specs/ui/genotype-editor.md`,
section 7, "Shows or hidden", and its hidings rest on the chain of
`docs/specs/core/genotype-and-reaction-norm.md`, section 3. Before this
piece it marked as shown, in three cases, alleles that the chain draws
as making no difference (the design, section 1), and it answers for the
whole cat on a tortoiseshell. It gains, on a coloured coat:

1. **In an orange area, B is hidden**: every allele of B. TYRP1 acts on
   eumelanin only, and orange cells hardly make it (research 11.3, O,
   "cat, inferred"; 11.5; the gene pages' interaction `orangeHidesBrown`).
   On a tortoiseshell B still shows in the non-orange patches, and on
   the face: the nose, the line of the face and the whiskers take the
   colour of the eumelanin in the plan, and belong to the non-orange
   area.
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

And on any coat, as the owner decided (section 10, the cat white by W
and c/c):

5. **A cat with W and c/c is white for two reasons, and both show.**
   Neither KIT nor C is hidden: W because no pigment cells reach the
   skin, c/c because there is no working enzyme, each enough alone for
   the white coat (research 2.1, row 2: "white for two reasons … show
   both reasons in the UI chain"); C also sets the pale blue eyes. This
   is the one exception to the rule the test of section 8 checks, that
   an allele is hidden when putting any other pair in its place leaves
   the drawing the same: here the cause is doubled, not masked. The diagram writes the line
   `geneDiagram.twoReasons` under the cat. Before, `allelesInView`
   showed W and c too, so its answer does not change; what changes is
   that the exception is now a decision, written in the test.

Rules 1, 2 and 3, and the two reasons of rule 5 in the builder's panel,
are planned on the branch `gene-pages`, in the fourth phase of the gene
pages' plan, `docs/plans/gene-pages.md`, with that piece's review
fixes, as the owner decided (section 10), and change
`genotype-and-reaction-norm.md` first; rule 4, the field `hiddenIn` and
the marks below come with the diagram. Until `hiddenIn` exists, rules 1
and 2 change nothing on a tortoiseshell: `shows` answers for the whole
cat, and B and A show there in the non-orange patches, so both stay
"in this cat"; they act only on a coat that is orange all over, O/Y,
O/O or O/O/Y.

### The marks of a hiding

Most hidings are shown in cats, or follow from W or c/c, which are; a
locus hidden by them carries no mark. These carry the research's mark,
which the box and the announcement write after the locus's state, in
the gene pages' words (`gene-pages.md`, section 3):

| hiding | mark | source |
|---|---|---|
| B in an orange area (rule 1) | `inferred`, [deducido] / [inferred] | research 11.3, O; 11.5 |
| O under c/c | `inferred` | research 11.3, C: that c/c masks O "follows from the biochemistry" |
| Sp under Ti<sup>A</sup>/Ti<sup>A</sup> | `classical`, `unverified` | research 11.3, Ti; 11.4; 11.5 |
| T under Ti<sup>A</sup>/Ti<sup>A</sup> | `stated`, [lo afirma la fuente] / [stated by the source] | research 11.3, T: "cat, stated by [R14]… no cross was counted for it there"; the interaction of the gene pages carries the same mark |
| T and Sp under Ti<sup>A</sup>/Ti<sup>+</sup> (rule 3) | `assumed`, [suposición de este sitio] / [an assumption of this site] | the research states it for Ti<sup>A</sup>/Ti<sup>A</sup> [R14]; for the heterozygote it is the chain's model, research 2.1, row 5, "broadly right" |
| Sp under a blotched T class | `assumed` | research 11.4, Sp: on T<sup>M</sup> only, UNVERIFIED; the gene pages' `spottedNeedsMackerel` |

An allele hidden by more than one rule takes the marks of the surest:
a rule with no mark is surest, so Sp in a solid black a/a
Ti<sup>A</sup>/Ti<sup>A</sup> cat carries none. Where every rule in
force is marked, the first of this table wins. The marks are data of
the core, an id per mark and no word:

```ts
/** The research's mark of a hiding it does not show in cats. */
export type HidingMark =
  | "inferred"
  | "classical"
  | "unverified"
  | "stated"
  | "assumed";
```

`AlleleInView` gains `hiddenMarks: readonly HidingMark[]`, empty when
the allele shows or is hidden by a rule shown in cats; `LocusInView`
carries the marks of its hidden alleles, gathered the same way.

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
  /** The marks of the rule that hides it, as above; empty when none. */
  readonly hiddenMarks: readonly HidingMark[];
}
```

Two parts of the builder read `shows` and do not change their code,
but their words change in three cases: b in O/Y b/b; A or a in an orange
cat without I; and the alleles of T and of Sp under
Ti<sup>A</sup>/Ti<sup>+</sup>. A cat with W and c/c keeps both shown
(section 10), and the builder's panel says its two reasons, as planned
on the branch `gene-pages`. In the three cases the gene panel says "in
this cat, hidden"; and the line that, on a narrow screen, the editor
writes under the row just pressed, with "(hidden)" after each allele
`allelesInView` hides (the function `pressedLine` of
`GenotypeEditor.tsx`), adds "(hidden)" to them. The index's editor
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
- The cat is drawn by `LazyCat`, which takes the drawing's code, about
  36 KB, off the index's first load (the design, section 5); its place
  is an image of the same size, named and described from the start. It is drawn from
  `phenotype` with the seed of the gene pages' cats, and redrawn on its copy of the artwork at each change
  (`docs/architecture.md`, section 9). The index starts loading the
  drawing's code as soon as the page is shown, since its one cat is in
  the first screen.
- After a press, the status region says, once, the toggle's new name,
  which the editor gives the page with each change, then which loci
  are hidden (section 6, `geneDiagram.status.*`), in this order: the
  loci hidden in this cat; then those hidden in the orange patches; then
  those hidden in the non-orange patches; each part left out when it has
  no locus, and "Every locus shows in this cat" alone when none is
  hidden. Within a part the loci follow the order of the diagram, each
  with its marks. For XX O/o a/a it is "Hidden in the orange patches:
  A (agouti) and B (brown) [inferred]. Hidden in the non-orange patches:
  Ti (ticked), T (tabby) and Sp (spotted)." When the press leaves the
  loci hidden in each part as they were, the toggle's new name is
  followed by "The diagram does not change." (`geneDiagram.status.same`)
  instead of the list, which a screen reader would otherwise repeat at
  each press. The focus stays on the toggle.

## 5. The states

The loci greyed in each cat follow from section 3, with its rules; a
mark in brackets is written in the box and in the announcement
(section 3, "The marks of a hiding"). The column "before" says what
`allelesInView` gave before the owner's decisions of section 10, where
it differs.

| state, else the first cat | the cat | greyed in the diagram | before |
|---|---|---|---|
| first open: XY, wild type | short-haired tabby with black stripes | none | |
| W/w<sup>+</sup> | all white; the line that chance drew its eyes | hidden in this cat: O, A, B, D, I, T, Ti, Sp; KIT and L show; C hidden in the coat, acting on the eyes (section 3, added 2 December 2026) | C hidden in this cat |
| W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup> | all white, blue eyes | as above, but C shows: it sets the eyes | |
| W/w<sup>+</sup> c<sup>b</sup>/c<sup>b</sup> | all white; the line that chance drew its eyes; the line on C under white | as W/w<sup>+</sup>: C hidden, though it shows in W/w<sup>+</sup> c<sup>s</sup>/c<sup>s</sup>. Under W the coat is white whatever C carries, so C shows only through the eyes: c<sup>s</sup>/c<sup>s</sup> forces blue eyes, as c<sup>s</sup>/c does, which table 2.2 of the research draws as point, and c<sup>b</sup>/c<sup>s</sup> aqua (research 2.1, row 1), while for c<sup>b</sup>/c<sup>b</sup> and c<sup>b</sup>/c under W the research has no data, so the site draws the eyes by chance as for C/C (`genotype-and-reaction-norm.md`, section 5, point 4), and C changes nothing drawn. The line `geneDiagram.eyesUnderW` says so to the student | |
| c/c | albino: white, pale blue eyes | hidden in this cat: KIT, O [inferred], A, B, D, I, T, Ti, Sp; C and L show | |
| W/w<sup>+</sup> c/c | all white, pale blue eyes; the line on its two reasons, W (KIT) and c/c (TYR) | hidden in this cat: O, A, B, D, I, T, Ti, Sp; KIT, C and L show (section 10) | |
| a/a | solid black | hidden in this cat: Ti, T, Sp | |
| O/Y | orange tabby | hidden in this cat: A, B [inferred] | none greyed |
| XX O/O, an orange female | orange tabby | as O/Y | none greyed |
| O/Y a/a | orange tabby, the stripes still showing | hidden in this cat: A, B [inferred] | none greyed |
| O/Y I/i | cameo | hidden in this cat: B [inferred]; A shows, since it decides cameo against orange smoke | none greyed |
| XX O/o | torbie; the line on the two kinds of patch; the line that chance placed the patches | hidden in the orange patches: A, B [inferred]; B shows in the non-orange patches and on the face | none greyed |
| XX O/o a/a | tortoiseshell: solid black patches, striped orange ones | hidden in the orange patches: A, B [inferred]; hidden in the non-orange patches: Ti, T, Sp | A, B, Ti, T, Sp all shown |
| XXY O/o/Y | as XX O/o | as XX O/o | as XX O/o |
| XX O/o W/w<sup>+</sup> | all white; no line on the patches, since none shows | as W/w<sup>+</sup> | |
| c<sup>s</sup>/c<sup>s</sup>, pointed | tabby point: pale body, dark striped points, blue eyes | none: B shows on the points, the pattern on the points | |
| Ti<sup>A</sup>/Ti<sup>+</sup> | ticked with bars on the legs and tail | hidden in this cat: T [an assumption of this site], Sp [an assumption of this site] | Sp and T shown |
| Ti<sup>A</sup>/Ti<sup>A</sup> | ticked | hidden in this cat: T [stated by the source], Sp [classical breeding data, not confirmed] | |
| t<sup>b</sup>/t<sup>b</sup> | blotched | hidden in this cat: Sp [an assumption of this site] | |
| S/w<sup>+</sup> | white spotting; the line that the amount of white is illustrative | none | |
| narrow, 320 px | the editor, the cat and the diagram in one column, in that order; the diagram read downward, every box the full width: KIT, the pattern lane, the pigment lane, the row outside the order; a state takes two lines at most; nothing scrolls sideways | as wide | |
| the code of the drawing fails to load, a network cut after the page came | the cat's place stays, of its size, with its name and description, and the line "The drawing of the cat could not be loaded. Reload the page to see it." (`geneDiagram.catFailed`); the toggles, the diagram, its greying and the announcement keep working, since they do not need the drawing | change alleles; reload |
| the other language | every word in Spanish or English; the gene symbols and the allele symbols the same in both | | |
| an error of the code | the error bar every page has, at the top; the list of pages stays | | |

## 6. Its words

The diagram's words are in a file of their own,
`src/data/i18n/geneDiagram.json`, so that the index does not grow by
more than its own (the design, section 5). The Spanish speaks to the
reader with "tú". Sources: research 11.3 for the order and the stages, and
research 10.4 and 10.5 for TYR before TYRP1 (tyrosinase "catalyzes the
initial and rate limiting step"; TYRP1 acts later, on DHICA);
R17 for KIT, R14 for the pattern, R2 for the switch; research 1.2 and
11.2, O, for the patches; the others state no fact of genetics.

The colour words orange and light orange, naranja and naranja claro,
were changed by the owner on 4 December 2026: everyday colour words
for students, where the breeders, and the research, say red and cream.
In Spanish both are invariable: "las manchas naranja", "las zonas
naranja".

A word in braces, `{proposal}`, is a placeholder that the page fills;
each is explained under the table.

| key | es | en |
|---|---|---|
| `geneDiagram.heading` | Cómo actúan los genes, en orden | How the genes act, in order |
| `geneDiagram.intro` | Cambia los alelos de este gato y mira en el esquema qué loci se ven en él. El esquema pone cada locus en la etapa en que actúa: primero KIT, que decide si las células de pigmento llegan a la piel {proposal}; después, por un lado, los genes del dibujo y, por otro, los del pigmento. Un locus que no se ve en este gato aparece en un recuadro de borde discontinuo, con las palabras «oculto en este gato». Cada locus es un enlace a su página. | Change this cat's alleles and see in the diagram which loci show in it. The diagram puts each locus at the stage where it acts: first KIT, which decides whether pigment cells reach the skin {proposal}; then the genes of the pattern on one side, and those of the pigment on the other. A locus that does not show in this cat is drawn in a box with a dashed border, with the words "hidden in this cat". Each locus is a link to its page. |
| `geneDiagram.hint.click` | Pulsa un alelo, o usa las flechas del teclado, para cambiarlo. | Click an allele, or use the arrow keys, to change it. |
| `geneDiagram.hint.tap` | Toca o pulsa un alelo para cambiarlo. | Tap or click an allele to change it. |
| `geneDiagram.cat` | Este gato | This cat |
| `geneDiagram.caption` | El orden en que actúan los genes del pelaje | The order in which the coat genes act |
| `geneDiagram.lane.pattern` | Dibujo | Pattern |
| `geneDiagram.lane.pigment` | Pigmento | Pigment |
| `geneDiagram.stage.cells` | 1. Las células de pigmento llegan a la piel {proposal} {toMarks} | 1. Pigment cells reach the skin {proposal} {toMarks} |
| `geneDiagram.stage.pattern` | 2. Se traza el dibujo: qué zonas de la piel harán pelo oscuro | 2. The pattern is laid down: which regions of the skin will make dark hair |
| `geneDiagram.stage.switch` | 3. Se elige el tipo de pigmento, oscuro o naranja | 3. The kind of pigment is chosen, dark or orange |
| `geneDiagram.stage.enzymes` | 4. Las enzimas fabrican el pigmento | 4. Enzymes make the pigment |
| `geneDiagram.stage.transport` | 5. El pigmento se lleva al pelo | 5. The pigment is carried into the hair |
| `geneDiagram.outside.heading` | Fuera de este orden | Outside this order |
| `geneDiagram.outside.I` | No se conoce su gen, ni su lugar en el orden. | Its gene is not known, nor its place in the order. |
| `geneDiagram.outside.L` | Actúa en el folículo del pelo, no en las células de pigmento. {marks} | It acts in the hair follicle, not in the pigment cells. {marks} |
| `geneDiagram.noGene` | gen desconocido | gene unknown |
| `geneDiagram.hidden` | oculto en este gato | hidden in this cat |
| `geneDiagram.hiddenIn.orange` | oculto en las manchas naranja | hidden in the orange patches |
| `geneDiagram.hiddenIn.nonOrange` | oculto en las manchas no naranja | hidden in the non-orange patches |
| `geneDiagram.tortie` | Este gato es carey: en cada mancha, uno de sus dos cromosomas X se silenció al principio del desarrollo. Las manchas naranja o naranja claro son aquellas en que sigue activo el X con O; las manchas no naranja, aquellas en que sigue activo el X con o. Por eso un locus puede verse en unas manchas y no en las otras. | This cat is a tortoiseshell: in each patch, one of its two X chromosomes was silenced early in development. The orange or light orange patches are those where the X with O stayed active; the non-orange patches, those where the X with o did. So a locus can show in one kind of patch and not in the other. |
| `geneDiagram.eyesUnderW` | Este gato es blanco por {W}, sea cual sea su locus C. C solo se ve en sus ojos cuando los fija: {cs}/{cs} y {cs}/{c} los dan azules, y {cb}/{cs}, aguamarina. Con los demás genotipos, el azar y genes que no modelamos deciden los ojos; con {cb}/{cb} o {cb}/{c} bajo el blanco no hay datos, y este sitio no los fija. {assumed} | This cat is white because of {W}, whatever its C locus. C shows in its eyes only when it sets them: {cs}/{cs} and {cs}/{c} make them blue, and {cb}/{cs} aqua. With the other genotypes, chance and genes we don't model decide the eyes; for {cb}/{cb} or {cb}/{c} under white there are no data, and this site does not set them. {assumed} |
| `geneDiagram.twoReasons` | Este gato es blanco por dos razones, y cada una bastaría sola: no le llegan células de pigmento a la piel, por {W} (KIT) {proposal}, y no tiene una enzima que funcione, por {c}/{c} (TYR). TYR, además, le da los ojos azul pálido. | This cat is white for two reasons, each enough alone: no pigment cells reach its skin, because of {W} (KIT) {proposal}, and it has no working enzyme, because of {c}/{c} (TYR). TYR also gives it its pale blue eyes. |
| `geneDiagram.catFailed` | No se pudo cargar el dibujo del gato. Recarga la página para verlo. | The drawing of the cat could not be loaded. Reload the page to see it. |
| `geneDiagram.status.same` | El esquema no cambia. | The diagram does not change. |
| `geneDiagram.status.none` | En este gato se ven todos los loci. | Every locus shows in this cat. |
| `geneDiagram.status.hidden` | Ocultos en este gato: {loci}. | Hidden in this cat: {loci}. |
| `geneDiagram.status.hiddenIn.orange` | Ocultos en las manchas naranja: {loci}. | Hidden in the orange patches: {loci}. |
| `geneDiagram.status.hiddenIn.nonOrange` | Ocultos en las manchas no naranja: {loci}. | Hidden in the non-orange patches: {loci}. |
| `geneDiagram.list.heading` | Las once páginas | The eleven pages |
| `geneDiagram.inferred` | El orden de este esquema se deduce de cómo unos loci ocultan a otros. {mark} Dentro de una etapa no se conoce el orden de los loci, salvo que O actúa después de A, y TYR antes que TYRP1. | The order of this diagram is worked out from how some loci hide others. {mark} Within one stage the order of the loci is not known, except that O acts after A, and TYR before TYRP1. |

The placeholders in braces are filled when the page runs. `{loci}` is
the labels of the loci, "B (brown)", joined as the language
joins a list, "A (agouti) and B (brown)" / "A (agutí) y B (marrón)", in
the order of the diagram, each followed by its marks. `{marks}`, after L's line, is the marks of its statement on L's page,
"[by analogy, from the paper's abstract]" (research 11.3, L: a general
principle with mouse data, the abstract alone read). `{mark}` is the
mark [inferred], "[deducido]" / "[inferred]", the words of
`genePages.mark.inferred`; `{proposal}` is the mark [proposed by the
authors], "[propuesta de los autores]"; `{assumed}` the mark [an
assumption of this site], "[suposición de este sitio]" (`gene-pages.md`,
section 3). `{W}`, `{c}`, `{cs}`, `{cb}` are the alleles in their
notation. The meaning of
the marks is on the page of explanations, not on the index:
`{toMarks}` is the link "what the marks mean" / "qué significan las
marcas" (`genePages.guide.toMarks`) to `/cat/guide/#certainty`,
after the first mark of the page, KIT's stage. Sources: research 11.2,
KIT, for `{proposal}`; research 2.1, row 1, and
`genotype-and-reaction-norm.md`, section 5, point 4, for
`eyesUnderW`; research 2.1, row 2, and 10.5 for `twoReasons`. A locus's label and its gene's symbol are the existing texts
(`genetics.json`, `loci.json`); a box's name is its visible words in
order, "B (brown), TYRP1, hidden in this cat".

Every key above is new. The order and the stages say what the gene
pages' intro to the interactions already says, with the same mark
(`genePages.interactions.intro`, marked inferred); the lines of I and L,
what their pages say (research 10.7; the interaction `hairLength`).

## 7. Accessibility

What this page asks beyond React Aria's controls and the rules of `page.md`,
section 7, at WCAG 2.2 AA:

- **The order of the keyboard** (2.4.3): the header; the link to the
  page of explanations, `/cat/guide/`; the toggles, as in the
  builder; in the diagram, the link "what the marks mean" after KIT's
  stage, to `/cat/guide/#certainty`, then the loci's links in the
  order of action, KIT; Ti, T, Sp; A, O, C, B, D; I, L; then the list's
  links. The cat takes no focus.
- **What a screen reader hears** (1.3.1): the figure, named by its
  caption, a heading level 3; KIT's stage and its link; a heading level 4, "Pattern", and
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
  width. In forced colours the hatching goes, and the border and the
  words stay; the arrows and the lines of the lanes are drawn in the
  system's text colour, so that they stay too.
- **The name of a link** holds its visible words, in order (2.5.3), so
  that a user of speech control can say "B".
- **The announcement** after a press (4.1.3): one message in the status
  region, the toggle's new name and then the hidden loci, in the order
  of section 4, with their marks, or "The diagram does not change." when
  they are as before; nothing is
  announced when only the focus moves.
- **The cat** (1.1.1): an image named "This cat", described by
  `describeCat`.
- **At 320 CSS pixels** (1.4.10): one column, the diagram read downward,
  each box the full width, nothing scrolled sideways, the longest
  Spanish state on two lines at most.
- **Targets** (2.5.8): every box is larger than 24 × 24 CSS pixels.

## 8. How it is verified

- **In Vitest, under node, at `allelesInView`**, the rows of
  `genotype-editor.md`, section 7, with these changed or added: O/Y
  b/b at B, b hidden, marks `inferred`; W/w<sup>+</sup> c/c at KIT, W
  shows, and at C, c shows (section 10); O/Y at A, A hidden; O/Y a/a at A, a hidden; O/Y
  a/a I/i at A, a shows, `hiddenIn` null; XX O/o b/b at B, b shows,
  `hiddenIn` orange; XX O/o a/a at T, T<sup>M</sup> shows, `hiddenIn`
  non-orange, and at A, a shows, `hiddenIn` orange; XX O/o a/a I/i at A,
  `hiddenIn` null; XX O/o d/d at D, d shows, `hiddenIn` null;
  Ti<sup>A</sup>/Ti<sup>+</sup> at T and at Sp, hidden, marks `assumed`;
  Ti<sup>A</sup>/Ti<sup>A</sup> at Sp, marks `classical` and
  `unverified`, and at T, marks `stated`; a/a Ti<sup>A</sup>/Ti<sup>A</sup> at Sp,
  none; c/c at O, marks `inferred`; the line under
  a row after a press, on a narrow screen, marks "(hidden)" in the same
  rows. Every other row of that section keeps its answer, with
  `hiddenIn` null and no marks.
- **In Vitest, under node, `allelesInView` against the plan**, the two
  properties of the design, section 6, over every pair of each locus on
  its fixed backgrounds and a sample from a fixed seed, every plan with
  seed 1: a locus that shows in an area changes that area of the plan
  with another pair; a locus hidden in an area leaves that area
  unchanged when any other pair is put in its place, among the pairs
  that `allelesInView` would also call hidden in the new cat (a pair
  that would show may change the cat without this cat's alleles
  showing: a white C/C cat has C hidden, though
  c<sup>s</sup>/c<sup>s</sup> would make its eyes blue). An area
  includes the face details, nose, line of the face and whiskers, which
  belong to the non-orange area, so that B on a tortoiseshell shows
  there. The test names its one exception: in a cat with W and c/c, KIT
  shows, as the owner decided, although any other pair at KIT gives the
  same plan, since c/c keeps the coat white (section 10).
- **In Vitest, under node, `locusInView`**: each row of section 5, read
  from the reaction norm of its genotype.
- **In Vitest, under node, the data**: `diagram.json` names every id of
  `LOCI` exactly once; every stage has its key in `geneDiagram.json`;
  every key in both languages, with its sources.
- **Under jsdom**: the index shows, in order, the diagram's section, the
  list under "The eleven pages" and the note at the foot; the editor has
  no info button; the cat is an image named "This cat"; each box links
  to its gene page with `?lang=`; for W/w<sup>+</sup>, eight boxes say
  "hidden in this cat", and C's "hidden in the coat; it acts on the
  eyes [shown in cats]"; for XX O/o a/a, two say "hidden in the orange
  patches" and three "hidden in the non-orange patches", and the line on
  the patches shows, and it does not for XX O/o W/w<sup>+</sup>; the
  line on C under white shows for W/w<sup>+</sup> and
  W/w<sup>+</sup> c<sup>b</sup>/c<sup>b</sup> and not for c/c, and under
  W/w<sup>+</sup> c<sup>s</sup>/c the cat's eyes are blue and C shows; the line
  on the two reasons shows for W/w<sup>+</sup> c/c alone; the first
  mark, KIT's, is followed by the link to `/cat/guide/#certainty`,
  and the opening has the link to `/cat/guide/` and no paragraph on
  the two meanings of "gene"; B's box under O/Y says "[inferred]"; a
  failed load of the drawing's code leaves the cat's place with its
  name and the line `geneDiagram.catFailed`, and the diagram still
  greys at a press; the headings run 1, 2, 3 with no level skipped.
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

The four points of the design, section 8. The owner accepted the first,
and decided the fourth, on 2 December 2026; the second and the third
are taken as recommended, the owner having said they would answer only
to change them.

**The three hidings.** `allelesInView` gains rules 1 to 3 of section 3,
and the builder's panel and the line under a row change with them.
Decided by the owner on 2 December 2026, and planned on the branch
`gene-pages`, in the fourth phase of its plan, with that piece's review
fixes; the diagram reads it from there. The column "before" of section
5 shows what the builder said.

**I and L in a row "Outside this order".** As recommended.

**A in the pigment lane, stage 3, before O.** As recommended.

**The cat white by W and c/c** (the design, section 8). Decided by the
owner on 2 December 2026, after research
2.1, row 2, which asks for "white for two reasons: no pigment cells
(KIT) *and* no enzyme (TYR)… Show both reasons in the UI chain": (c),
both W and C are shown, neither greyed, and the diagram and the panel
say the cat is white for two reasons, each enough alone; C also sets
the eyes. It replaces the answer (a) of the same day, KIT hidden by
c/c. Not taken: (a); and (b), KIT shown and C hidden, by the order of
action. It is an exception, by name, to the test that an allele is
hidden when any other pair in its place leaves the drawing the same: a
doubled cause, not a masked one.

## 11. Not in this spec

- Arrows for each interaction between two loci: a diagram of another
  kind, and a design of its own (the design, section 2).
- The cat of the index in the address, so that a teacher can send it:
  with the builder's link (`docs/architecture.md`, section 8).
- A link from the index's cat to the builder with its genotype: the
  same.
- The look of a locus page: `page.md`.
