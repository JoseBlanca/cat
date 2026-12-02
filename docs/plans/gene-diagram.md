# Plan: the index of the gene pages as a diagram of how the genes act

This piece turns the index of the gene pages, `/cat_coat/genes/`, into
a page where a student changes the alleles of a cat with the builder's
toggles, sees the cat, and sees, in a diagram of the order in which the
loci act, which loci that cat hides, per kind of patch on a
tortoiseshell. Each locus of the diagram is a link to its page; the list
of the eleven pages stays under it. It serves the case G1 of
[`docs/use-cases.md`](../use-cases.md), extended by this piece. Its
spec is [`docs/specs/apps/genes/diagram.md`](../specs/apps/genes/diagram.md),
and its design [`docs/designs/gene-diagram.md`](../designs/gene-diagram.md),
both approved by the owner on 2 December 2026. Written on 2 December
2026, on the branch `gene-diagram`, rebased on `main`, which has the
gene pages, the page of explanations at `/cat_coat/guide/`, the builder's
row of four cats, and the four hidings of the spec's section 3 that the
gene pages' plan built: orange hides B and A on a coat orange all over,
Ti<sup>A</sup>/Ti<sup>+</sup> hides T and Sp, and a cat with W and c/c
shows both.

## What it stands on

Read on `main` at `d6aecd8`:

- **Used as they are**: `reactionNorm`, `areas` and `phenotype` of
  `src/core`; `planCat` of `src/render`; `describeCat` and `catPalette`
  of `src/ui/cat`; `LazyCat`, `catLoader.ts`, `locusHeading`,
  `GenesHeader`, `marksText` and the list of the index of
  `src/apps/genes`; `genePageHref` and `guideHref` of `src/ui/siteLinks.ts`;
  the status region's announcer of `src/ui/shell`; the words of the marks,
  `genePages.mark.*`, and of the chance lines, `genePages.drawings.chance.*`.
- **Changed**: `allelesInView` and its type `AlleleInView` in
  `src/core/reactionNorm.ts` (the spec, section 3); `GenotypeEditor`, which
  gains `infoButtons`; `GenesIndex.tsx` and its styles.
- **Added**: `src/data/genePages/diagram.json`, the placement of the loci;
  `src/data/i18n/geneDiagram.json`, the diagram's words;
  `src/apps/genes/locusInView.ts`; the diagram's component and styles.
- **Checked against `main`**: the column "before" of the spec's section
  5 and the design's section 1. On `main` the function already greys
  B and A in O/Y, O/O and O/Y a/a, B alone in O/Y I/i, T and Sp under
  Ti<sup>A</sup>/Ti<sup>+</sup>, and shows KIT and C in W/w<sup>+</sup>
  c/c; on a tortoiseshell it greys nothing, since it answers for the
  whole cat. What is left for this piece is the spec's rule 4, a/a per
  area, the field `hiddenIn` and the marks.
- **The research**: sections 2.1 (rows 1, 2, 5 to 7), 11.3 (the order,
  O, A, C, Ti, Sp), 11.4, 11.5 and 1.2, which the spec's table "The marks
  of a hiding" names for each mark; each greying the diagram shows has
  its source there.

## The design

`allelesInView(norm, locus)` stays the one place that says whether an
allele shows, and reads the norm alone. For a coloured coat it now asks,
for each area of `areas(coat)`, which rules hide the locus there: a/a
hides Ti, T and Sp in a non-orange area; orange hides B, and A unless
the silver step gives `none`, in an orange area; Ti<sup>A</sup>, either
class, hides T and Sp, and a blotched class hides Sp, in every area. A
white coat keeps the rules of today, for the whole cat. A locus hidden
in every area is hidden; one hidden in one of a tortoiseshell's two
areas shows, with `hiddenIn` naming that area.

```ts
export type AreaKind = "orange" | "nonOrange";
export type HidingMark = "inferred" | "classical" | "unverified" | "assumed";
export interface AlleleInView<L extends LocusId> {
  readonly allele: AlleleOf[L];
  readonly shows: boolean;
  readonly hiddenIn: AreaKind | null;
  readonly hiddenMarks: readonly HidingMark[];
}
```

The marks follow the spec's table: of the rules in force in an area,
one with no mark wins; else the first of the table. An allele hidden by
dominance carries none. **Decided here, where the spec does not say**:
a locus hidden in both areas of a tortoiseshell by different rules,
T in XX O/o a/a Ti<sup>A</sup>/Ti<sup>+</sup>, hidden by a/a in the
non-orange patches and by Ti<sup>A</sup> in the orange ones, takes the
marks of each area together, here [an assumption of this site], since
its hiding in the orange patches rests on that rule alone.

`locusInView(norm, locus)` in `src/apps/genes/locusInView.ts` gathers
the answers per locus as the spec's section 3 says, by no rule of its
own. The page holds the genotype and the spare X in `useState`, once;
the norm, the phenotype with seed 1, the plan, the states and the
announcement are made on each render. The diagram is HTML on a CSS grid,
as the design's section 2 chose; the cat is a `LazyCat`.

## The phases

1. **The core.** `AreaKind`, `HidingMark`, the new fields, rule 4 per
   area and the marks, test first: the rows of the spec's section 8 at
   `allelesInView`; and the test of `allelesInView` against the plan,
   the two properties of the design's section 6 over every pair of each
   locus on the design's fixed backgrounds and a sample from a fixed
   seed, with its one exception named, in `src/render/` since it reads
   `planCat`. `docs/specs/ui/genotype-editor.md`, section 7, gains the
   spec's subsection "What `allelesInView` gains".
2. **The diagram.** The two data files and their tests; `locusInView`
   with each row of the spec's section 5; `infoButtons` of the editor;
   the index with the editor, the cat, the diagram, the lines under it,
   the list under "The eleven pages" and the note at the foot; the
   announcement; the jsdom tests of the spec's section 8; the flows in
   Playwright with axe at 1280 and 320 px, the Tab order, forced colours
   and the contrast of a greyed box; the screenshots.

   Screens: the wild type, a/a, O/Y, XX O/o a/a, W/w<sup>+</sup> c/c,
   c<sup>s</sup>/c<sup>s</sup>; es and en; light and dark; 1280 and 320 px.
3. **The measures and the documents.** The index's first load gzipped
   against 200 KB; the timing of twenty presses from `keydown` and from
   `pointerdown` to the second frame, in WebKit and in Chromium with the
   CPU slowed ×4, against 50 ms; `docs/architecture.md`, sections 5, 6
   and 14; `page.md`, section 3; `use-cases.md`, G1.

## What is left out

The cat of the index in the address, and a link from it to the builder
with its genotype: with the builder's link (`docs/architecture.md`,
section 8). Arrows for each interaction: a design of its own. Firefox:
Playwright 1.63.0 does not launch it on the owner's Mac, so its flows
and its timing run on GitHub alone.

## What was done
