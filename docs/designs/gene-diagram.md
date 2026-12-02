# Design: the index of the gene pages as a diagram of how the genes act

This design decides how the index of the gene pages, at
`jblanca.net/cat_coat/genes/`, becomes a diagram of the order in which
the coat genes act, with the builder's genotype toggles and a small cat
beside it, and each locus marked when it is hidden in that cat. It
decides two things: how the diagram is drawn, and where the answer to
"is this locus hidden in this cat" comes from. Written on 2 December
2026, on the branch `gene-diagram`, made from the branch `gene-pages`.
State: **approved by the owner on 2 December 2026**, and changed by the owner the same day (the toggles in the boxes, the list removed: section "What the owner decided"); revised for a first reader the same day; revised the
same day after a spec-reviewer and after an architecture-reviewer, and
a draft before that. The four points it left to the owner were decided
the same day (section 8). It touches sections 5, 6, 11 and 14 of
[`docs/architecture.md`](../architecture.md), and the function that
says which alleles show in a cat (section "Terms"), specified in
[`docs/specs/ui/genotype-editor.md`](../specs/ui/genotype-editor.md),
section 7, on the chain of
[`docs/specs/core/genotype-and-reaction-norm.md`](../specs/core/genotype-and-reaction-norm.md),
section 3. The screen is specified in
[`docs/specs/apps/genes/diagram.md`](../specs/apps/genes/diagram.md).

## Terms

From the genetics and the code, each said once, in the order they are
used:
- the **chain** is the code that turns a genotype into a cat, in three
  steps: `reactionNorm` gives the **reaction norm**, what the genes give
  when they interact; `phenotype` makes one cat from it and a **seed**,
  the number from which the code draws what chance decides, the patches
  of a tortoiseshell, the amount of white, the eyes of a white cat; and
  `planCat` makes the **plan** of the drawing, which layers of the
  artwork show and in which colours. Two cats with the same plan look
  the same;
- `allelesInView` is the function of the core, added with the builder's
  gene panel, that says, for each allele a cat carries at one locus,
  whether it shows in that cat or is hidden. It reads the reaction norm,
  never the genotype (architecture, invariant 10). The panel writes "in
  this cat" or "in this cat, hidden" from it;
- an **area** of a coat is a part made by one line of pigment cells. A
  tortoiseshell has two kinds: the **orange patches**, where the X
  chromosome that carries O stayed active, and the **non-orange
  patches**, where the one with o did. Every other coat is one area
  (research, section 1.2, O);
- a **stage** is one place in the order of action of research 11.3:
  pigment cells reach the skin (KIT); the pattern is laid down (Ti, T,
  Sp); the kind of pigment is chosen (A, then O); the enzymes make the
  pigment (C, B); the pigment is carried into the hair (D). The word
  "step" is kept for the steps of the chain;
- a locus is **greyed** in the diagram when every allele the cat
  carries at it is hidden: its box is drawn with a dashed border and a
  background of thin diagonal stripes, the **hatching**, and says
  "hidden in this cat"; its text is not faded. A locus is **hidden in
  one kind of patch** when it shows in one kind of patch of a
  tortoiseshell and not in the other: the dashed border and the
  hatching cover half its box, and it says in which patches;
- a **mark** is the gene pages' word, in brackets, for how sure a
  statement is (`gene-pages.md`, section 3; explained to the reader at
  `/cat_coat/guide/#certainty`). This design uses five: **[inferred]**,
  it fits the data on cats but nobody measured it; **[classical breeding
  data]**, from breeding studies made before DNA; **[not confirmed]**,
  no source shows it; **[an assumption of this site]**, assumed so as to
  draw the cat; and **[proposed by the authors]**, put forward as an
  explanation, not shown.

Words of the web:
- **SVG** is the format of the cat's drawing, shapes the browser draws
  at any size; a hand-made SVG places every box and every word at fixed
  coordinates;
- **CSS grid** is a way for the style sheet to place the boxes of a
  page in rows and columns; a rule that depends on the width of the
  window can place the same boxes in another arrangement, without
  changing the page itself;
- **reflow** is a page laid out again for a narrow window, so that
  nothing has to be scrolled sideways (WCAG 2.2, success criterion
  1.4.10, at 320 CSS pixels);
- the **focus order** is the order in which the Tab key moves through
  the links and controls, the order of the page's HTML;
- the **status region** is a part of the page that a screen reader
  reads aloud when its text changes, without the focus moving;
- a **long task** is work that keeps the browser from answering a click
  or a key for more than 50 ms, the browser's own measure;
- the tests run in **Vitest**, without a browser, sometimes in
  **jsdom**, an imitation of a page; **Playwright** opens the built site
  in the engines of Chrome, Firefox and Safari; **axe** checks a page for
  accessibility faults (`.claude/skills/coding/testing.md`).

## What the owner decided, 2 December 2026

- The index shows a diagram: the loci in the order they act, a lane for
  the pigment and a lane for the pattern, and KIT over both.
- Beside it, the builder's genotype toggles and a small cat; a locus
  hidden in that cat is greyed, as the builder's gene panel marks an
  allele "in this cat, hidden", from `allelesInView`, not from a new
  rule.
- Each locus in the diagram is a link to its gene page,
  `/cat_coat/gene/<LOCUS>/`.
- The list of the gene pages, which the index shows today, stays under
  the diagram, for screen readers, the keyboard and narrow screens.
  **Changed by the owner on 2 December 2026**, after seeing the index
  live: the list is removed, and the toggles of each locus move into its
  box (the spec, section "Amendment of 2 December 2026"). The list is no
  longer needed for any of the three: each box holds a link to its gene
  page, the locus's label, and the links come in the reading order and
  the order of the Tab key, KIT first and L last, each followed by its
  locus's toggles, so that a screen reader or the keyboard reaches every
  page by the diagram alone; and at 320 CSS pixels the boxes stack in
  one column, each the full width, 288 pixels, so that a narrow screen
  reads the diagram as a list of its own. Since a box now holds buttons,
  it is no longer one link: a link cannot hold a button. The builder's
  editor leaves the index, and with it the property `infoButtons` of
  section 3.
- That the order of action is inferred (research, section 11.3) is said
  in a note at the foot of the page, not on the diagram.
- Every greyed locus comes from what the chain computes and from the
  research's interactions. Orange, for example, hides B in the orange
  areas of a coat but not D, which turns red to cream; where a
  tortoiseshell has both kinds of area, the diagram says so per area.

## 1. The problem, and what forces it

A student changes an allele and sees, on one screen, the cat, and which
loci that cat no longer shows, placed in the order they act: under W
every locus after KIT greys, under c/c everything but C and L, under a/a
the pattern lane, in a red male B and A. Three things make this more
than a new screen in a slot of the architecture.

**A diagram is a kind of module the site does not have.** Its boxes are
links, so they need a focus order and names a screen reader can read;
its words exist in two languages, the Spanish ones often longer; and it
must read at 320 CSS pixels, where five stages side by side do not fit.

**`allelesInView` did not say what the chain draws in three cases, and
a fourth needed a decision.** In each row the chain gives the same plan
for the pairs named, so the cat looks the same, and the builder's panel
marked the allele that makes no difference as "in this cat", as if it
showed:

| genotype, else wild type | the cat drawn | what the panel said | what the chain and the research give |
|---|---|---|---|
| O/Y b/b | a red tabby, the same plan as O/Y B/B (the gene pages' interaction `orangeHidesBrown` draws the two side by side, alike) | b "in this cat" | B hidden: TYRP1 acts on eumelanin only (research 11.3, O, [inferred]) |
| O/Y a/a, no silver | a red tabby, the same plan as O/Y A/A | a "in this cat" | A hidden in an orange area unless I is there (research 11.3, O, shown in cats; 2.1, row 7, for silver) |
| Ti<sup>A</sup>/Ti<sup>+</sup> t<sup>b</sup>/t<sup>b</sup> | ticked with bars on the legs and tail, the same plan as Ti<sup>A</sup>/Ti<sup>+</sup> T<sup>M</sup>/T<sup>M</sup>; Sp/Sp and sp<sup>+</sup>/sp<sup>+</sup> give the same plan there too | t<sup>b</sup> "in this cat" | T and Sp hidden: "Ti<sup>A</sup>/+ → residual bars; else T, then Sp" (research 2.1, row 5) |
| W/w<sup>+</sup> c/c, and any W with c/c | all white, pale blue eyes; w<sup>+</sup>/w<sup>+</sup>, S/w<sup>+</sup> and w<sup>g</sup>/w<sup>g</sup> in KIT's place give the same plan; C changes it, through the pale blue eyes that c/c forces | W "in this cat" | the owner decided that both W and c show, since the cat is white for two reasons, each enough alone (research 2.1, row 2; section 8, the cat white by W and c/c) |

And `allelesInView` answers for the whole cat: in a tortoiseshell a/a,
the tabby pattern shows in the orange patches and not in the others,
and it can only say "shows". The owner's example, orange hiding B but
not D, needs the answer per area.

**The index today loads no chain and no cat.** The toggles and the cat
bring the builder's code to it, and its first load must stay under the
budget of 200 KB gzipped per page (architecture, section 14).

## 2. Drawing the diagram: the options

Four ways, the first the architecture as it stands.

- **No diagram**: the list of today, reordered into the five stages,
  with a heading per lane. It costs nothing, and does not give the
  owner's decision: there is nothing to look at beside the cat.
- **The SVG option**: one hand-made drawing, every box and word at
  fixed coordinates, its boxes links inside the SVG, the words of each
  language put in when the page runs.
- **The computed option**: the loci and their order as a graph, and a
  function, ours or a library's, that places the boxes and draws the
  arrows as SVG.
- **The grid option**: the stages as lists of real HTML links, which the
  style sheet places in columns, the lanes as rows and KIT over both;
  the lanes' arrows drawn by the style sheet; the placement of each
  locus in a small data file.

Each in the same units: what it adds to the index's first load, gzipped,
estimated from the size of comparable files of the site, since none is
built; what happens at 320 px and to a longer Spanish label; what the
keyboard and a screen reader get; what a locus moved costs.

| | the SVG option | the computed option | the grid option |
|---|---|---|---|
| added to the first load, estimated | about 2 KB of drawing, and the code that fills its words | our own layout, about 3 KB; or a graph library such as dagre or elkjs, a new dependency, tens of KB at least | about 2 KB of code and style, and 0.3 KB of data |
| at 320 px | the drawing shrinks to 288 px wide and its words with it, to about half their size; a second drawing, vertical, is needed, and each change made twice | a second layout, vertical, computed the same way | the same lists placed in one column, every box the full width |
| a Spanish label longer than the English | does not wrap: each box sized by hand for the longer language | wraps only if the code measures the text, which needs the page drawn first | wraps, as any text of the page |
| keyboard | an SVG link is reached by the Tab key in the three engines; its focus ring is drawn by hand | as the SVG option | links of the page, in the order of the HTML, with the site's focus ring |
| screen reader | links, with no list or grouping unless each is added by roles of ARIA, the attributes that tell a screen reader what a thing is, which engines expose unevenly in SVG | as the SVG option | lists of stages, each with its loci, under the heading of its lane |
| arrows it can draw | any | any | straight arrows along each lane and from KIT into both; an arrow between any two boxes would need an SVG laid over the grid, measured from it |
| a locus moved to another stage | the drawing redone, twice | one line of data | one line of data |

**The choice is the grid option.** It gives what the owner decided, the
lanes, KIT over both, the links, and a reading at 320 px, with the
text, the focus and the structure of an ordinary page, and no
dependency. Its limit is the arrows: only along the lanes. The owner's
diagram needs no other, since what one locus does to another is shown
by the greying, not by an arrow. **The computed option would win** if
the diagram had to draw an arrow for each of the 24 interactions of the
gene pages (`gene-pages.md`, section 6); that would be a diagram of
another kind, and a design of its own. **The SVG option would win** if
the diagram were a fixed picture with no words that change, which this
one is not: each box says whether it is hidden.

## 3. Where the greying comes from: the options

- **The function as it was**: a locus is greyed when every allele it
  carries is hidden, by `allelesInView` unchanged. Nothing new; and it
  shows the first three cases of section 1 as not hidden, and a
  tortoiseshell's pattern as shown, against the cat beside it.
- **The function per area, tied to the chain by a test**:
  `allelesInView` gains the hidings the chain already draws, and says,
  for a tortoiseshell, in which kind of patch an allele is hidden. A
  test checks it against the plan over many genotypes (section 6).
- **Trying each pair on the page**: for each locus, the page puts each
  other pair of alleles in its place, makes the plan, and greys the
  locus when no pair changes it.

| | the function as it was | the function per area | trying each pair |
|---|---|---|---|
| agrees with the cat beside it | no, in the first three cases of section 1 and in a tortoiseshell a/a | yes, checked by the test of section 6 | it answers another question, below |
| per area | no | yes | only by splitting the plan per area, in the page |
| where the rule lives | the core | the core, one function, read by the builder and the index | the page: a second copy of the chain's rules, which architecture invariant 10 forbids |
| work per change | 11 calls of `allelesInView` | the same | about 40 runs of the chain and of the plan, a count of the other pairs the eleven loci offer, 4 alleles at C and at KIT, 3 at B, 2 at the others |
| what it changes in the builder | nothing | the panel's marks, and the line the editor writes under a row after a press (section 4), in the first three cases of section 1, which become "hidden" | nothing |

Trying each pair asks whether another pair at the locus could change
the cat, which is not whether this cat's alleles show. A white cat
W/w<sup>+</sup> C/C has eyes drawn by chance, and C/C shows nothing in
it; but c<sup>s</sup>/c<sup>s</sup> in its place would make the eyes
blue, so the trial would mark C as showing. The panel's question, and
the owner's, is the first.

**The choice is the function per area.** It is the function the owner
named, so the panel and the diagram cannot disagree, and it agrees with
the cat drawn. It changes what the builder says in the first three
cases, from "in this cat" to "in this cat, hidden", which corrects it
and changes an approved spec: the owner accepted it on 2 December 2026
(section 8, the three hidings). In the fourth case the owner kept both
alleles shown, and the panel and the diagram say the two reasons
(section 8, the cat white by W and c/c). **The function as it was would
win** if the panel's answer were the one the site should teach; the cat
drawn beside it says it is not.

## 4. The invariants

Kept: 1 (the core draws nothing: `allelesInView` stays plain data), 2
(the diagram is in `src/apps/genes`, and reads `src/core`, `src/render`
and `src/ui`), 4 (the index's cat has the fixed seed 1, as the gene
pages' cats have), 5 (every word in the data, in both languages), 6
(each stage and each locus's place names research 11.3; the foot note
says the order is inferred), 7, 8, 9, and 10 (the greying reads
`allelesInView`, which reads the reaction norm; the diagram only
gathers its answers per locus).

Changed:
- **"A gene page holds no choice of the user"** (`page.md`, the design,
  invariant 3) no longer holds for the index. It holds the genotype and
  the spare X chosen with the toggles, once, in its top component, as
  the builder does (architecture, invariant 3); the reaction norm, the
  phenotype, the plan and the greying are derived on each change and
  never kept. The pages of the loci still hold none.
- **The contract of `allelesInView`** (`genotype-editor.md`, section 7,
  "Shows or hidden"). It gains: the three rules of section 1, which are
  the chain's own (research 2.1, rows 5 to 7; 11.3, O); a field,
  `hiddenIn`, that names the kind of patch in which an allele is hidden
  while it shows in the other; and a field with the mark of a hiding
  the research does not show in cats, which the diagram writes in words:
  B in orange areas [inferred]; Sp under Ti<sup>A</sup>/Ti<sup>A</sup>
  [classical breeding data] [not confirmed]; T and Sp under
  Ti<sup>A</sup>/Ti<sup>+</sup> [an assumption of this site] (the spec,
  section 3). A cat with W and c/c keeps W and c shown, as it did. The
  code that relies on it:
  - `src/core/reactionNorm.ts`: the rules, and the type `AlleleInView`
    with its new fields;
  - `src/ui/genotype/GeneSummary.tsx`, the summary in the builder's
    panel: no change of code; it reads whether an allele shows, whose
    answer changes in the first three cases;
  - `src/ui/genotype/GenotypeEditor.tsx`, the function `pressedLine`,
    which, on a narrow screen, writes under the row just pressed the
    locus's alleles with "(hidden)" after those `allelesInView` hides:
    no change of code; its line changes in the same cases, in the
    builder and in the index's editor;
  - the tests of `allelesInView` (`genotype-editor.md`, section 7, How
    it is verified): the rows of the first three cases change their
    answer, and rows for the areas and the marks are added.

  The three rules, and the words of the builder's panel for a cat white
  by W and c/c, are planned on the branch `gene-pages`, in the fourth
  phase of the gene pages' plan, `docs/plans/gene-pages.md`, with that
  piece's review fixes, since the builder's panel is published and
  wrong; the diagram reads the function as it will be built there.
  Until `hiddenIn` exists, the rules of orange change nothing on a
  tortoiseshell, whose B and A show in its non-orange patches; they act
  on a coat orange all over.
- **The genotype editor** (`src/ui/genotype/GenotypeEditor.tsx`) gains
  an optional property, `infoButtons`, that leaves out the info buttons
  and the summaries under the rows, which the index does not use; the
  builder, which does not pass it, is unchanged. The editor imports the
  summaries' code without condition, so the property hides the
  summaries but their code, with `genes.json` and the glossary, still
  reaches the index's download. The first version accepts that and
  counts it: it is inside the builder's chunk measured below. If the
  index needs the kilobytes, the summaries become a part the page hands
  to the editor, imported by the builder alone, a change of the editor's
  interface.

`docs/architecture.md` gains, on approval: in section 5, that
`src/apps/genes` holds the diagram; in section 6, the data file of the
placement and the file of the diagram's words; in section 14, the
index's first load as measured.

## 5. The costs of the web

**Download.** Measured on the branch `gene-pages` at commit `5c43ede`,
on the built site, each file gzipped at level 6: the index's first load
is 133.91 KB, the builder's 176.74 KB. The index with the diagram would
load what both load, each shared file counted once: 195.21 KB, of which
the component that draws the cat, with its artwork, is 36.04 KB, the
chain 10.92 KB, and the builder's chunk, which holds the editor with its
summaries, 12.10 KB. The diagram's own code, style and data are
estimated at 2 to 3 KB from the size of the site's components of the
same kind. So the index is **estimated at 190 to 198 KB, under the
budget of 200 KB by 2 to 10 KB**; the build measures it. That margin is
too thin to rely on, so the first remedy is part of the design: the
index's cat is drawn by `LazyCat`, the gene pages' component that shows
a place of the cat's size, with its name and description, and loads the
drawing's code after the page is shown (since commit `104b649`). That
takes about 36 KB off the first load, which then comes to about 154 to
162 KB. The second remedy, if needed: the editor's summaries split from
it, about 10 KB (section 4). The diagram's words are in a file of their
own, `src/data/i18n/geneDiagram.json`, so they add only themselves.

**The page frozen.** A press of a toggle runs the chain once, the plan
once, `allelesInView` eleven times, redraws the one cat by changing the
attributes of its copy of the artwork, and redraws eleven boxes. The
builder does the same but the eleven calls and the boxes. The nearest
measure: drawing one cat for the first time took 18 ms in WebKit 26 on
the owner's Mac (architecture, section 9); a redraw changes the same
copy, and the rest is small beside it. So a press is **estimated under
25 ms in WebKit**; the built site measures it. `LazyCat` changes only
the first drawing, not a redraw. **How it is measured**, on the built
site, with Playwright, in WebKit, in Chromium with the CPU slowed ×4
(Chrome's developer protocol, `Emulation.setCPUThrottlingRate`) and in
Firefox: twenty presses that pass through W, c/c, O/Y, S/S and a
tortoiseshell a/a, the costliest cats, those with white drawn by
filters, made once with the pointer and once with the arrow keys, which
also change an allele; each timed from the press's `pointerdown` or
`keydown` event to the second animation frame after it, the frame in
which the new cat and boxes are painted. **The trigger**: any press over
50 ms, a long task, sends this design back.

**The browsers.** CSS grid with named areas is in every engine of the
floor, Chrome and Edge 111, Firefox 115, Safari 16.4. Three features
are not, and the style sheet does not use them: `subgrid` (Chrome 117),
`:has()` (Firefox 121), and the nesting of CSS rules (Chrome 112,
Safari 16.5, Firefox 117) unless the build writes it out flat. The
hatching is a `repeating-linear-gradient`, in every engine of the
floor. Nothing else is new.

**What GitHub Pages does not allow**: the diagram needs nothing of the
server.

**Accessibility**, WCAG 2.2 AA:
- every box of the diagram is a link reached by the Tab key, in the
  order of action: KIT; Ti, T, Sp; A, O, C, B, D; then I and L, which
  stand outside the order (section 8, I and L); after the link to the
  gene pages' page of explanations, the toggles, the cat, and the link
  "what the marks mean" after KIT's stage; and before the list (2.1.1,
  2.4.3);
  since the amendment of 2 December 2026, the sex chromosomes' toggle,
  then each box's link followed by its toggles, in the same order, then
  the link "What the marks mean" and the link to the page of
  explanations, at the end of the page;
- the visual order and the reading order agree (1.3.2): on a wide
  screen the grid has five columns, one per stage, and two rows, the
  lanes; KIT takes column 1 across both rows; the pattern lane takes
  column 2, stage 2, in the top row; the pigment lane takes columns 3,
  4 and 5, stages 3 to 5, in the bottom row; so a reader going left to
  right meets the stages in the order of the HTML, 1 to 5, and the row
  outside the order comes last, under both. On a narrow screen the
  lanes are stacked in one column, every box the full width: KIT, the
  pattern lane, the pigment lane, the row outside the order, the order
  of the HTML again; no half of the width stays empty under the short
  pattern lane;
- a screen reader hears a figure, "The order in which the coat genes
  act", then KIT's stage, the two lanes under their headings with their
  lists of stages, then the loci outside the order; each link says its
  label, its gene and its state, "B (brown), TYRP1, hidden in this cat
  [inferred]" (1.3.1, 2.4.4, 2.5.3, since the name holds the visible
  words);
- a greyed box is told from the others by three things beside its
  colour: the dashed border, the hatching, and its words (1.4.1). Its
  text keeps a contrast of 4.5:1 against the darkest stripe of the
  hatching, in the light and the dark theme, since the link still works
  (1.4.3); the same holds for a box hatched over half. In the forced
  colours of Windows, which remove backgrounds, the border and the words
  remain;
- after a press, the status region says which loci are hidden in the
  new cat, once, after the toggle's own new name: those hidden in the
  cat, then in the orange patches, then in the non-orange patches, each
  with its marks (4.1.3); the focus stays on the toggle;
- at 320 px the diagram reflows into one column, and nothing scrolls
  sideways; the longest Spanish state, "oculto en este gato [suposición
  de este sitio]", takes two lines at most in a box 288 CSS pixels wide
  (1.4.10);
- a link is at least 24 × 24 CSS pixels (2.5.8); every box is larger.

**What is lost when the tab is closed**: the genotype chosen on the
index. The address does not hold it; the builder's link, which will,
is a piece of its own (architecture, section 8), and the index can
take it then.

## 6. How it is tested, and what would prove it wrong

- **`allelesInView` against the plan**, in Vitest, over every pair of
  each locus on a set of fixed backgrounds (wild type, O/Y, XX O/o,
  XX O/o a/a, a/a, W/w<sup>+</sup>, c/c, W/w<sup>+</sup> c/c,
  c<sup>s</sup>/c<sup>s</sup>, S/S, Ti<sup>A</sup>/Ti<sup>+</sup>,
  t<sup>b</sup>/t<sup>b</sup>, I/i with A/A and with a/a) and a sample
  from a fixed seed, every plan made with seed 1. Two properties, per
  locus and per area of the coat:
  - a locus that shows in an area changes that area of the plan with at
    least one other pair of alleles at it: nothing marked as shown is
    invisible;
  - a locus hidden in an area leaves that area of the plan unchanged
    with every other pair of alleles that `allelesInView` would also
    call hidden in the new cat: nothing greyed changes the cat. The
    pairs that would show are left out of the comparison because they
    may change the cat without this cat's alleles showing: a white cat
    C/C has its C hidden, though c<sup>s</sup>/c<sup>s</sup> in its
    place would force blue eyes.

  The test names its one exception. In a cat with W and c/c, KIT shows,
  as the owner decided, although replacing W/w<sup>+</sup> with any
  other pair at KIT gives the same plan: the coat stays white by c/c.
  Its white has two causes, each enough alone, and a doubled cause is
  not a masked one.

  An area of the plan is its own colours, the ground and the pattern of
  the non-orange patches, or of the only area, and those of the orange
  patches of a tortoiseshell, with the pattern each shows; together
  with what covers the whole coat: the smoke, the point, the white, the
  hair and the eyes. The details of the face, the nose, the line of the
  face and the whiskers, take the colour of the eumelanin in the plan,
  so they belong to the non-orange area: B on a tortoiseshell changes
  them, and shows there.
- The diagram's states, in Vitest under jsdom, and in Playwright on
  the built site with axe, at 1280 and 320 px, as the spec lists.
- The timing and the download of section 5.

**What would prove it wrong**: a hiding the chain draws that cannot be
written from the reaction norm, which would make `allelesInView` read
the genotype; a press over 50 ms; the index over 200 KB after its two
remedies; a screen reader that does not reach a box, or reads the
lanes in another order, in VoiceOver on Safari.

## 7. What is hard to undo

Nothing that leaves the site. The address of the index stays
`/cat_coat/genes/`; the placement of the loci is a data file read by
this page alone; the new fields of `allelesInView` are read by the
core's callers in this repository. The words that teach the order of
action are what a teacher may copy into a class, which is why the foot
note says it is inferred.

## 8. Decided points

The owner decided all four on 2 December 2026: the first by accepting
the change, the second and the third as recommended, the fourth twice.
The fourth came with the architecture review.

**The three hidings: `allelesInView` gains the first three cases of
section 1, and the builder's panel changes with it.** The panel says
"in this cat, hidden" for b in a red male, for a and A in a red male
without silver, and for the T and Sp alleles of a
Ti<sup>A</sup>/Ti<sup>+</sup> cat, where it said "in this cat", and so
does the line under a row after a press; the diagram greys B, A, T and
Sp in the same cats. The other option was to keep the panel as it was
and grey only what it said, which shows these loci as visible beside a
cat that does not show them. The hiding of B by O is [inferred] in
research 11.3; the others are shown in cats or are rules of the
research's chain. Recommended: the change, in the core, for both
screens. **Decided by the owner on 2 December 2026: the change.** It is
planned on the branch `gene-pages`, in the fourth phase of the gene
pages' plan, with that piece's review fixes, since the builder's panel
is published and wrong; the diagram reads it from there.

**I and L, which have no place in the order. Decided as recommended.**
Research 11.3 does not place I, whose gene is not known, and puts L in
the hair follicle, outside the pigment cells. Recommended: a row under
the two lanes, "Outside this order", with each locus and one line on
why; the other option, leaving them off the diagram and only in the
list, makes the diagram miss two of the eleven loci a student can
toggle.

**A in the pigment lane. Decided as recommended; changed by the
owner later on 2 December 2026:** A moves to the pattern lane, as its
last step, "the pattern shows, or not"; O stands alone at the switch of
the pigment type, first in the pigment lane, which is drawn on top; the
steps lose their numbers, since the lanes are parallel branches after
KIT. The placement is the spec's, section "Amendment of 2 December
2026", "The lanes and their steps".

Later the same day the owner replaced the steps inside each lane by
labelled groups of the loci, by what they act on: in the pigment lane
O alone, then C and D, which act on both pigments, then B, which acts
on the dark one only; in the pattern lane Ti, T and Sp, then A (the
spec, amendment, "The groups").

**The first decision on A:** Research 11.3
places ASIP with the pigment-type switch, after the pattern genes,
which is the pigment lane; the builder's editor puts A in its pattern
block, since it decides whether the pattern shows. Recommended: the
pigment lane, stage 3, before O, as the research orders them; the
greying of the pattern lane under a/a then shows what A does to the
pattern.

**The cat white by W and c/c. Decided: both shown.** In
W/w<sup>+</sup> c/c, and any cat with W and c/c, no other pair at KIT
changes the drawing: the coat is white by c/c anyway, and the eyes are
the pale blue that c/c forces. C does change it, through those eyes.
The options were (a) mark KIT hidden by c/c, so that the panel and the
diagram follow the drawing; (b) keep KIT shown and C hidden, following
the order of action, in which W stops the chain before c/c is read; and
(c) show both, since research 2.1, row 2, asks for this cat: "white for
two reasons: no pigment cells (KIT) *and* no enzyme (TYR)… Show both
reasons in the UI chain". The owner chose (a) first, then, the same day,
after seeing that row, **(c)**, which replaces it: W and C are both
shown, neither greyed, and the panel and the diagram say the cat is
white for two reasons, each enough alone; C also sets the eyes. It is
the one exception to the test of section 6: a doubled cause, not a
masked one. The panel's words are planned with the three hidings on the
branch `gene-pages`.
