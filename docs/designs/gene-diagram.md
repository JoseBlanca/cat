# Design: the index of the gene pages as a diagram of how the genes act

This design decides how the index of the gene pages, at
`jblanca.net/cat_coat/genes/`, becomes a diagram of the order in which
the coat genes act, with the builder's genotype toggles and a small cat
beside it, and each locus greyed when it is hidden in that cat. It
decides two things: how the diagram is drawn, and where the answer to
"is this locus hidden in this cat" comes from. Written on 2 December
2026, on the branch `gene-diagram`, made from the branch `gene-pages`,
which is not merged. State: **revised again, 2 December 2026, after a
spec-reviewer** of the spec; revised the same day after an
architecture-reviewer, and a draft before that. The owner answered
Opens 1 to 4 the same day (section 8), Open 4 twice. Not yet read by
the first-reader. It touches sections 5,
6, 11 and 14 of [`docs/architecture.md`](../architecture.md), and the
contract of `allelesInView`, specified in
[`docs/specs/ui/genotype-editor.md`](../specs/ui/genotype-editor.md),
section 7, on the chain of
[`docs/specs/core/genotype-and-reaction-norm.md`](../specs/core/genotype-and-reaction-norm.md),
section 7. The screen is specified in
[`docs/specs/apps/genes/diagram.md`](../specs/apps/genes/diagram.md).

## What the owner decided, 2 December 2026

- The index shows a diagram: the loci in the order they act, a lane for
  the pigment and a lane for the pattern, and KIT over both.
- Beside it, the builder's genotype toggles and a small cat; a locus
  hidden in that cat is greyed, as the builder's gene panel marks an
  allele "in this cat, hidden", from the same function, not from a new
  rule.
- Each locus in the diagram is a link to its gene page,
  `/cat_coat/gene/<LOCUS>/`.
- The list of the gene pages, which the index shows today, stays under
  the diagram, for screen readers, the keyboard and narrow screens.
- That the order of action is inferred (research, section 11.3) is said
  in a note at the foot of the page, not on the diagram.
- Every greyed locus comes from what the chain computes and from the
  research's interactions. Orange, for example, hides B in the orange
  areas of a coat but not D, which turns red to cream; where a
  tortoiseshell has both kinds of area, the diagram says so per area.

## Terms

From the genetics and the code, each said once:
- the **chain** is the code that turns a genotype into a cat: what the
  genes give when they interact, the reaction norm (`reactionNorm`); one
  cat, with what chance decides from a number called the seed
  (`phenotype`); and the plan of its drawing, which layers show and in
  which colours (`planCat`);
- `allelesInView(norm, locus)` is the function of the core, added with
  the builder's gene panel, that says for each allele a cat carries at
  one locus whether it shows in that cat or is hidden, read from the
  reaction norm and never from the genotype (architecture, invariant
  10). The panel writes "in this cat" or "in this cat, hidden" from it;
- an **area** of a coat is a part made by one line of pigment cells: a
  tortoiseshell has two kinds, the **orange patches**, where the X
  chromosome that carries O is active, and the **non-orange patches**,
  where the one with o is; every other coat is one area
  (`areas` of `reactionNorm.ts`; research, section 1.2, O);
- a **stage** is one place in the order of action of research 11.3:
  pigment cells reach the skin (KIT); the pattern is laid down (Ti, T,
  Sp); the kind of pigment is chosen (A, then O); the enzymes make the
  pigment (C, B); the pigment is carried into the hair (D). The word
  "step" is not used for it, since a step is a part of the explanation
  of the chain;
- a locus is **greyed** in the diagram when every allele the cat
  carries at it is hidden, and **greyed in one area** when it shows in
  one kind of patch of a tortoiseshell and not in the other.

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
- a **long task** is work that keeps the browser from answering a click
  for more than 50 ms, the browser's own measure.

## 1. The problem, and what forces it

A student changes an allele and sees, on one screen, the cat, and which
loci that cat no longer shows, placed in the order they act: under W
every locus after KIT greys, under c/c everything but C and L, under a/a
the pattern lane, in a red male B and A. Three things make this more
than a new screen in a slot of the architecture.

**A diagram is a kind of module the site does not have.** Its boxes are
links, so they need a focus order and names a screen reader can read;
its words exist in two languages, the Spanish ones often longer; and it must read at 320 CSS pixels, where five stages side by
side do not fit.

**`allelesInView` does not say what the chain draws in three cases, and
a fourth needed a decision.**
The chain draws these pairs of cats as the same cat, and the builder's
panel today marks the allele that makes no difference as "in this cat",
as if it showed:

| genotype, else wild type | the cat drawn | what the panel says today | what the chain and the research give |
|---|---|---|---|
| O/Y b/b | a red tabby, the same plan as O/Y B/B (the gene pages' interaction `orangeHidesBrown` draws the two side by side, alike) | b "in this cat" | B hidden: TYRP1 acts on eumelanin only (research 11.3, O, "cat, inferred") |
| O/Y a/a, no silver | a red tabby, the same plan as O/Y A/A | a "in this cat" | A hidden in an orange area unless I is there (research 11.3, O, "shown in cats"; 2.1, row 7, for silver) |
| Ti<sup>A</sup>/Ti<sup>+</sup> t<sup>b</sup>/t<sup>b</sup> | ticked with bars on the legs and tail, the same plan as Ti<sup>A</sup>/Ti<sup>+</sup> T<sup>M</sup>/T<sup>M</sup> | t<sup>b</sup> "in this cat" | T hidden, and Sp: "Ti<sup>A</sup>/+ → residual bars; else T, then Sp" (research 2.1, row 5); Sp/Sp and sp<sup>+</sup>/sp<sup>+</sup> draw the same plan there too |
| W/w<sup>+</sup> c/c, and any W with c/c | all white, pale blue eyes; w<sup>+</sup>/w<sup>+</sup>, S/w<sup>+</sup> and w<sup>g</sup>/w<sup>g</sup> in KIT's place give the same plan; C changes it, through the pale blue eyes that c/c forces | W "in this cat" | white for two reasons, each enough alone, so both W and c show (research 2.1, row 2; **Open 4**, decided): the one case where an allele that changes nothing drawn is not hidden, a doubled cause rather than a masked one |

And `allelesInView` answers for the whole cat: in a tortoiseshell a/a,
the tabby pattern shows in the orange patches and not in the others,
and it can only say "shows". The owner's example, orange hiding B but
not D, needs the answer per area.

**The index today loads no chain and no cat.** The toggles and the cat
bring the builder's code to it, and its first load must stay under the
budget of 200 KB gzipped per page (architecture, section 14).

## 2. Drawing the diagram: the options

Four ways, the first the architecture as it stands.

- **0. No diagram**: the list of today, reordered into the five stages,
  with a heading per lane. It costs nothing, and does not give the
  owner's decision: there is nothing to look at beside the cat.
- **A. A hand-made SVG, kept as data**: one drawing, every box and word
  at fixed coordinates, its boxes `<a>` links inside the SVG, the words
  of each language put in at run time.
- **B. The layout computed in code**: the loci and their order as a
  graph, and a function, ours or a library's, that places the boxes and
  draws the arrows as SVG.
- **C. HTML lists placed by CSS grid**: the stages as an ordered list of
  real HTML links, which the style sheet places in columns, the lanes as
  rows and KIT over both; the lanes' arrows drawn by the style sheet;
  the placement of each locus in a small data file.

Each in the same units: what it adds to the index's first load, gzipped,
estimated, since none is built; what happens at 320 px and to a longer
Spanish word; what the keyboard and a screen reader get; what a locus
moved costs.

| | A. hand-made SVG | B. layout in code | C. lists in a CSS grid |
|---|---|---|---|
| added to the first load | about 2 KB of drawing, and the code that fills its words | our own layout, about 3 KB; or a graph library such as dagre or elkjs, a new dependency, tens of KB at least, not measured | about 2 KB of code and style, and 0.3 KB of data |
| at 320 px | the drawing shrinks to 288 px wide and its words with it, to about half their size; a second drawing, vertical, is needed, for each change made twice | a second layout, vertical, computed the same way | the same lists placed in another arrangement: KIT on top, the two lanes as two columns, read downward |
| a Spanish label longer than the English | does not wrap: each box sized by hand for the longer language | wraps only if the code measures text, which needs the page drawn first | wraps, as any text of the page |
| keyboard | an SVG link is reached by the Tab key in the three engines; its focus ring is drawn by hand | as A | links of the page, in the order of the HTML, with the site's focus ring |
| screen reader | links, with no list or grouping unless each is added by ARIA roles, which engines expose unevenly in SVG | as A | an ordered list of five stages, each with its loci; the lane is in the stage's own words |
| arrows it can draw | any | any | straight arrows along each lane and from KIT into both; an arrow between any two boxes would need an SVG laid over the grid, measured from it |
| a locus moved to another stage | the drawing redone, twice | one line of data | one line of data |

**The choice is C.** It gives what the owner decided, the lanes, KIT
over both, the links, and a reading at 320 px, with the text, the focus
and the structure of an ordinary page, and no dependency. Its limit is
the arrows: only along the lanes. The owner's diagram needs no other,
since what one locus does to another is shown by the greying, not by an
arrow. **B would win** if the diagram had to draw an arrow for each of
the 24 interactions of the gene pages (`gene-pages.md`, section 6); that
would be a diagram of another kind, and a design of its own. **A would
win** if the diagram were a fixed picture with no words that change,
which this one is not: each box says whether it is hidden.

## 3. Where the greying comes from: the options

- **G1. `allelesInView` as it is.** A locus is greyed when every allele
  it carries is hidden. Nothing new; and it shows the first three cases of
  section 1 as not hidden, and a tortoiseshell's pattern as shown,
  against the cat beside it.
- **G2. `allelesInView` per area, tied to the chain by a test.** The
  function gains the hidings the chain already draws, and says,
  for a tortoiseshell, in which kind of patch an allele is hidden. A
  test checks it against the plan of the drawing over many genotypes
  (section 6).
- **G3. Tried on the page through the chain.** For each locus, the page
  puts each other pair of alleles in its place, makes the plan, and
  greys the locus when no pair changes the plan.

| | G1 | G2 | G3 |
|---|---|---|---|
| agrees with the cat beside it | no, in the first three cases of section 1 and in a tortoiseshell a/a | yes, checked by the test of section 6 | it answers another question, below |
| per area | no | yes | only by splitting the plan per area, in the page |
| where the rule lives | the core | the core, one function, read by the builder and the index | the page: a second copy of the chain's rules, which architecture invariant 10 forbids |
| work per change | 11 calls of `allelesInView` | the same | about 60 runs of the chain and of the plan (11 loci, up to 10 pairs each) |
| what it changes in the builder | nothing | the panel's marks, and the line under a row after a press, in the first three cases of section 1, which become "in this cat, hidden" | nothing |

G3 asks whether another pair at the locus could change the cat, which
is not whether this cat's alleles show. A white cat W/w<sup>+</sup>
C/C has eyes drawn by chance, and C/C shows nothing in it; but
c<sup>s</sup>/c<sup>s</sup> in its place would make the eyes blue, so G3
would mark C as showing. The panel's question, and the owner's, is the
first.

**The choice is G2.** It is the function the owner named, so the panel
and the diagram cannot disagree, and it agrees with the cat drawn. It
changes what the builder says in the first three cases, from "in this
cat" to "in this cat, hidden", which corrects it and changes an
approved spec: the owner accepted it on 2 December 2026 (**Open 1**).
In the fourth the owner kept both shown, and the panel and the diagram
say the two reasons (**Open 4**). **G1 would win** if
the panel's present answer were the one the site should teach; the cat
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
  "Shows or hidden"). It gains three rules, which are the chain's own
  (research 2.1, rows 5 to 7; 11.3, O); the decision that a cat with W
  and c/c shows both (Open 4); a field that names the kind of patch
  where an allele is hidden; and a field with the research's mark of a
  hiding it does not show in cats, B in orange areas "inferred", Sp
  under Ti<sup>A</sup> "classical" and "not confirmed", T and Sp under
  Ti<sup>A</sup>/Ti<sup>+</sup> "an assumption of this site", which the
  diagram writes in words (the spec, section 3). The code that relies on it:
  - `src/core/reactionNorm.ts`: the rules, and the type `AlleleInView`
    with its new field, `hiddenIn`;
  - `src/ui/genotype/GeneSummary.tsx`: no change of code; it reads
    `shows`, whose answer changes in the first three cases;
  - `src/ui/genotype/GenotypeEditor.tsx`, `pressedLine`: no change of
    code; on a narrow screen it writes, under the row just pressed, the
    locus's alleles with "(hidden)" after those `allelesInView` hides,
    so that line changes in the same cases, in the builder and in the
    index's editor;
  - the tests of `allelesInView` (`genotype-editor.md`, section 7, How
    it is verified): the rows of the first three cases change their answer,
    and rows for the areas are added.

  The first three rules, and the two reasons of a cat with W and c/c in
  the builder's panel, are planned on the branch `gene-pages`, in Phase
  4 of `docs/plans/gene-pages.md`, with that piece's review fixes, since
  the builder's panel is published and wrong today; the diagram reads
  the function as it will be built there. Until the field of the patch
  exists, the rules of orange change nothing on a tortoiseshell, whose
  B and A show in its non-orange patches; they act on a coat orange all
  over.
- **The genotype editor** (`src/ui/genotype/GenotypeEditor.tsx`) gains
  an optional property, `infoButtons`, that leaves out the info buttons
  and the summaries under the rows, which the index does not use; the
  builder, which does not pass it, is unchanged. The editor imports
  `GeneSummary` statically, so the property hides the summaries but
  their code, with `genes.json` and the glossary, still reaches the
  index's download. The first version accepts that and counts it: it is
  inside the builder's chunk measured below. If the index needs the
  kilobytes, the summaries become a part the page hands to the editor,
  imported by the builder alone, a change of the editor's interface.

`docs/architecture.md` gains, on approval: in section 5, that
`src/apps/genes` holds the diagram; in section 6, the data file of the
placement and the file of the diagram's words; in section 14, the
index's first load as measured.

## 5. The costs of the web

**Download.** Measured on the branch `gene-pages` at commit `5c43ede`,
on the built site, each file gzipped at level 6: the index's first load
is 133.91 KB, the builder's 176.74 KB. The index with the diagram loads
what both load, each shared file counted once: 195.21 KB, of which the
component that draws the cat with its artwork (`Cat-*.js`) is 36.04 KB,
the chain 10.92 KB, and the builder's chunk, which holds the editor with
its summaries unsplit, 12.10 KB. With the diagram's own code, style and
data, 2 to 3 KB, the estimate is **190 to 198 KB, under the budget of
200 KB by 2 to 10 KB**. That margin is too thin to rely on, so the
first remedy is part of the design: the index's cat is drawn by the
lazy cat the gene pages already use (`LazyCat.tsx`, since commit
`104b649`), whose drawing code loads after the page is shown, about
36 KB off the first load, which then comes to about 154 to 162 KB. The
second, if needed: the editor's summaries split from it, about 10 KB
(above, section 4). The diagram's words are in a file of their own,
`src/data/i18n/geneDiagram.json`, so they add only themselves.

**The page frozen.** A press of a toggle runs the chain once, the plan
once, `allelesInView` eleven times, redraws the one cat by changing the
attributes of its copy of the artwork, and redraws eleven boxes. The
builder does the same but the eleven calls and the boxes. The nearest
measure: drawing one cat for the first time took 18 ms in WebKit 26 on
the owner's Mac (architecture, section 9), and a redraw changes the
same copy. Estimated under 25 ms in WebKit; not measured. The lazy cat
changes only the first drawing, not a redraw. **How it is
measured**, on the built site, with Playwright, in WebKit, in Chromium
with the CPU slowed ×4 (Chrome's developer protocol,
`Emulation.setCPUThrottlingRate`) and in Firefox: twenty presses that
pass through W, c/c, O/Y, S/S and a tortoiseshell a/a, the costliest
cats, those with white drawn by filters, made once with the pointer and
once with the arrow keys, which also change an allele; each timed from
the press's `pointerdown` or `keydown` event to the second animation
frame after it, the frame in which the new cat and boxes are painted. **The trigger**: any press over
50 ms sends this design back.

**The browsers.** CSS grid with named areas is in every engine of the
floor, Chrome and Edge 111, Firefox 115, Safari 16.4. Three features
are not, and the style sheet does not use them: `subgrid` (Chrome 117),
`:has()` (Firefox 121), and the nesting of CSS rules (Chrome 112,
Safari 16.5, Firefox 117) unless the build writes it out flat. The
hatching of a greyed box is a `repeating-linear-gradient`, in every
engine of the floor. Nothing else is new.

**What GitHub Pages does not allow**: the diagram needs nothing of the
server.

**Accessibility**, WCAG 2.2 AA:
- every box of the diagram is a link reached by the Tab key, in the
  order of action: KIT; Ti, T, Sp; A, O, C, B, D; then I and L, which
  stand outside the order (**Open 2**); after the link to the page of
  explanations, the toggles, the cat and the link "what the marks mean"
  after KIT's stage, and before the list (2.1.1, 2.4.3);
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
  act", then an ordered list of five stages, each with its words and
  its loci, then the loci outside the order; each link says its label,
  its gene and its state, "B (brown), TYRP1, hidden in this cat"
  (1.3.1, 2.4.4, 2.5.3, since the name holds the visible words);
- a greyed box is told from the others by three things beside its
  colour: a dashed border, a hatching, and the words "hidden in this
  cat" (1.4.1). Its text keeps a contrast of 4.5:1, since the link
  still works (1.4.3), measured against the darkest stripe of the
  hatching, in the light and the dark theme; the same holds for a box
  hatched over half, hidden in one kind of patch. In the forced colours
  of Windows, which remove backgrounds, the border and the words remain;
- after a press, the page's status region says which loci are hidden
  in the new cat, once, after the toggle's own new name: those hidden in
  the cat, then in the orange patches, then in the non-orange patches,
  each with its marks (4.1.3); the focus stays on the toggle;
- at 320 px the diagram reflows into that one column, and nothing
  scrolls sideways; the longest Spanish state, "oculto en este gato
  [suposición de este sitio]", takes two lines at most in a box 288
  CSS pixels wide (1.4.10);
- a link is at least 24 × 24 CSS pixels (2.5.8); every box is larger.

**What is lost when the tab is closed**: the genotype chosen on the
index. The address does not hold it; the builder's link, which will,
is a piece of its own (architecture, section 8), and the index can
take it then.

## 6. How it is tested, and what would prove it wrong

- **`allelesInView` against the plan**, in Vitest, over every pair of
  each locus on a set of fixed backgrounds (wild type, O/Y, XX O/o,
  XX O/o a/a, a/a, W/w<sup>+</sup>, c/c, W/w<sup>+</sup> c/c, c<sup>s</sup>/c<sup>s</sup>,
  S/S, Ti<sup>A</sup>/Ti<sup>+</sup>, t<sup>b</sup>/t<sup>b</sup>, I/i
  with A/A and with a/a) and a sample from a fixed seed, every plan
  made with seed 1. Two properties, per locus and per area of the coat:
  - a locus that shows in an area changes that area of the plan with at
    least one other pair of alleles at it: nothing marked as shown is
    invisible;
  - a locus hidden in an area leaves that area of the plan unchanged
    with every other pair of alleles at which it is hidden too: nothing
    greyed changes the cat. The clause "hidden too" is what lets C/C be
    hidden under W, though c<sup>s</sup>/c<sup>s</sup> in its place
    would force blue eyes.

  The test names its one exception: in a cat with W and c/c, KIT shows
  though no other pair at it changes the plan, since its white has two
  causes and the owner decided both are shown (Open 4).

  An area of the plan is its own colours, the ground and the pattern of
  the non-orange patches, or of the only area, and those of the orange
  patches of a tortoiseshell, with the pattern each shows, together
  with what covers the whole coat: the smoke, the point, the white, the
  hair and the eyes. The details of the face, the nose, the line of the
  face and the whiskers, take the colour of the eumelanin (`planCat`), so
  they belong to the non-orange area: B on a tortoiseshell changes them,
  and shows there.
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
this page alone; the new field of `allelesInView` is read by the core's
callers in this repository. The words that teach the order of action
are what a teacher may copy into a class, which is why the foot note
says it is inferred.

## 8. Open points

All four were decided by the owner on 2 December 2026: the first by
accepting the change, the second and the third as recommended, the
fourth twice. Open 4 came with the architecture review.

**Open 1, decided. `allelesInView` gains the first three hidings of
section 1, and the builder's panel changes with it.** Under G2 the panel says "in this
cat, hidden" for b in a red male, for a and A in a red male without
silver, and for the T and Sp alleles of a Ti<sup>A</sup>/Ti<sup>+</sup>
cat, where it says "in this cat" today, and so does the line under a
row after a press; the diagram greys B, A, T and Sp in the same cats. The second option is to keep the panel as it is and grey
only what it says, which shows these loci as visible beside a cat that
does not show them. The hiding of B by O is marked "cat, inferred" in
research 11.3; the other two are shown in cats or are rules of the
research's chain. Recommended: the change, in the core, for both
screens. **Decided by the owner on 2 December 2026: the change.** It
is planned on the branch `gene-pages`, in Phase 4 of
`docs/plans/gene-pages.md`, with that piece's review fixes, since the
builder's panel is published and wrong today; the diagram reads it from
there.

**Open 2, decided as recommended. I and L, which have no place in the order.** Research 11.3
does not place I, whose gene is not known, and puts L in the hair
follicle, outside the pigment cells. Recommended: a row under the two
lanes, "Outside this order", with each locus and one line on why;
the other option, leaving them off the diagram and only in the list,
makes the diagram miss two of the eleven loci a student can toggle.

**Open 3, decided as recommended. A in the pigment lane.** Research 11.3 places ASIP with the
pigment-type switch, after the pattern genes, which is the pigment
lane; the builder's editor puts A in its pattern block, since it
decides whether the pattern shows. Recommended: the pigment lane,
stage 3, before O, as the research orders them; the greying of the
pattern lane under a/a then shows what A does to the pattern.

**Open 4, decided. A cat that is white by both W and c/c.** In
W/w<sup>+</sup> c/c, and any cat with W and c/c, no other pair at KIT
changes the drawing: the coat is white by c/c anyway, and the eyes are
the pale blue that c/c forces. C does change it, through those eyes.
The options were (a) mark KIT hidden by c/c, so that the panel and the
diagram follow the drawing; (b) keep KIT shown and C hidden, following
the order of action, in which W stops the chain before c/c is read; and
(c) show both, since research 2.1, row 2, asks for this cat: "white for
two reasons: no pigment cells (KIT) *and* no enzyme (TYR)… Show both
reasons in the UI chain". The owner chose (a) first, then, on 2
December 2026, after seeing that row, **(c)**, which replaces it: W and
C are both shown, neither greyed, and the panel and the diagram say the
cat is white for two reasons, each enough alone; C also sets the eyes.
It is the one exception to "an allele whose replacement changes nothing
drawn is hidden": a doubled cause, not a masked one; the test of
section 6 lists it by name. Planned with the other three on the branch
`gene-pages`.
