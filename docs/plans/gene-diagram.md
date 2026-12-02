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

On 2 December 2026, on the branch `gene-diagram`, in three phases.

**Commits**: `e9348fd` this plan; `02dc718` `allelesInView` per kind of
patch with its marks, and its test against the plan of the drawing;
`ff2eada` the index with the toggles, the cat and the diagram; `b7b7b4f`
the flows, the screens and the timing script; and the commit of the
documents with this section.

**Checks**, at the last commit: format and types clean, lint with no
warning; `npm test` 39 files, 1016 tests passed; the flows in Chromium
and WebKit, 324 passed and 4 skipped, on the owner's Mac. Firefox did
not launch there ("Failed to launch the browser process"): its flows
and its timing were not run, and the screen was not seen in it.

**The test against the plan** passed on its first run over fourteen
backgrounds and 300 sampled genotypes; with `hiddenIn` turned off it
fails on XX O/o and XX O/o a/a, where A and B, and Ti, T and Sp, are
called shown in an area no pair changes.

**Sizes**: the index's first load, its HTML and the scripts and style
sheets it names, each gzipped at level 6, is 173.81 KB, against the
budget of 200 KB and the design's estimate of 154 to 162 KB; the
builder's, by the same count on the same build, 182.51 KB. The
second remedy of the design, the editor's summaries split from it, was
not needed.

**Timings**, `node scripts/diagramTimings.ts 3`, twenty presses three
times each way, from the `pointerdown` or `keydown` to the second frame
after it: WebKit, by pointer median 31.0 ms, longest 34.0; by arrow key
median 30.0, longest 33.0. Chromium with the CPU slowed ×4, by arrow
key median 25.5, longest 40.5; by pointer median 31.7, longest 53.8,
and three of the sixty over 50 ms: the first press of each run, 53 to
54 ms, every later one under 35. Chromium reported no long task during
any press. The builder's editor, the same twenty presses on the same
build, gives by pointer seven of sixty over 50 ms, longest 62, the
first press of each run among them; so the cost is the first press of
the editor on a fresh page, not the diagram. The design's trigger, a
press over 50 ms, is passed by its letter in those three presses; the
design was not sent back, and the owner is asked (the report).

**Decided by the session**, where the spec did not say:
- a locus hidden in both kinds of patch by different rules carries the
  marks of each: T in XX O/o a/a Ti<sup>A</sup>/Ti<sup>+</sup> carries
  [an assumption of this site] (written into `genotype-editor.md`,
  section 7);
- the announcement joins its lists as British English does, "A, B and
  C", the spec's example, through `Intl.ListFormat` of `en-GB`; a key of
  its own, `geneDiagram.status.pressed`, "{toggle}. {status}", joins the
  toggle's name and the loci;
- a box hidden in one kind of patch has the hatching and the dashed
  border over its start half, whichever kind; its words say which;
- the hatching's darkest stripe is a new token, `--color-hatch`,
  #e6dfd5 light and #403b36 dark, with its pairs in the test of the
  tokens; the lanes take the editor's block colours;
- on a narrow window the cat is below the editor, more than a screen
  down, so its drawing waits until it nears the window, as on a gene
  page, and the code is loaded once the page has loaded;
- the flows may take `PREVIEW_PORT` and `PAGES_PORT`, so that a run does
  not need the ports another worktree holds.

**Screens** seen, in `screens/genes-index-<cat>-<width>-<language>-<theme>.png`:
the first open, a/a, a red male, a tortoiseshell a/a, W/w<sup>+</sup>
c/c and a pointed cat, in both languages and themes, at 1280 and 320
px, in Chromium. The first look showed the solid border of a half
hatched box crossing its text; it now stops at the hatching.

**Not done**: the code review of the `code-review` skill; VoiceOver was
not tried.

**After the science review**, 2 December 2026: the spec first, then the
texts, code and tests. The foot note says only that the order fits how
the loci hide one another, and that TYR acts before TYRP1 (research
10.4, 10.5); `HidingMark` gains `stated`, for T under
Ti<sup>A</sup>/Ti<sup>A</sup> (research 11.3, T); L's line carries
[by analogy, from the paper's abstract], as on L's page; the line on C
under white names c<sup>s</sup>/c, blue, and c<sup>b</sup>/c, the
site's assumption; a comment's citation of research 2.1 is rows 5 and 6.

**After the accessibility review**, 2 December 2026, spec first
(`60cacd0`): the diagram's caption is a heading level 3 and the lanes'
and "Outside this order" level 4; a press that leaves the hidden loci
as they were announces the toggle and "The diagram does not change." /
"El esquema no cambia." (`geneDiagram.status.same`); in forced colours
the arrows and the lanes' lines are drawn in the system's text colour,
`forced-color-adjust: none`, checked in Chromium's emulation, light and
dark (`screens/genes-index-tortie-aa-forced-colors-1280-en-*.png`).
WebKit emulates the media query but has no `forced-color-adjust`, so
the flow checks the arrows in Chromium alone. Checks after it: `npm
test` 1020 passed; the whole suite in Chromium and WebKit, 324 passed
and 4 skipped (the forced-colours flow re-run alone after its WebKit
guard); the 50 screens of the index taken again.
