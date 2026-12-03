# Plan: the cross simulator

This piece builds the cross simulator, the site's second application, at
`/cat_coat/cross/`: the student sets the genotype of a mother and of a
father with the builder's editor and breed menu, chooses the loci to
group the kittens by, and sees the classes of kittens, each drawn once,
with their exact proportions, or a random sample of up to 10,000
kittens counted beside the counts expected, with the χ² test behind a
button. KIT and L are linked, r = 27/100, and the phase of a parent
heterozygous at both is shown and can be swapped. It serves the use
cases C1 to C4 of [`docs/use-cases.md`](../use-cases.md). Its specs are
the module spec [`docs/specs/core/cross.md`](../specs/core/cross.md) and
the screen spec
[`docs/specs/apps/cross/screen.md`](../specs/apps/cross/screen.md), and
its design
[`docs/designs/cross-simulator.md`](../designs/cross-simulator.md), all
approved by the owner on 2 December 2026 with the revisions of
`docs/architecture.md` they call for. Written on 2 December 2026, on the
branch `crosses`, in the worktree `.claude/worktrees/crosses`, rebased on
`main` at `88927e7`, which has the gene diagram with its toggles, the
shared `LocusToggles` module and the breed menu without its way back.

The building skill calls a piece large when a mistake in it would give a
wrong ratio in many cases no screen shows, and the cross of all the loci
is its example. The plan keeps three phases all the same, as the short
plan allows, because the first phase is the whole of that risk and is
built and reviewed alone, against every cross the module spec works by
hand, before any screen rests on it.

## What it stands on

Read on `crosses` at `9069290`:

- **Used as they are**: in `src/core`, `Genotype`, `canonical`,
  `withComplement` and `sexOf` of `genotype.ts`; `ALLELES`, `WILD_TYPE`,
  `classOf`, `dominanceRank` and `inDominanceOrder` of `loci.ts`;
  `stream` and `nextBelow` of `rng.ts`, whose purpose `"litter"` already
  exists; `Result` of `result.ts`; `reactionNorm` and `phenotype` for the
  drawings. In `src/render`, `planCat`. In `src/ui`, the genotype editor
  and its `LocusToggles`, the breed menu and its loader, `LazyCat` and
  the loader of the code that draws a cat, `describeCat`, the status
  region's announcer, `AlleleSymbol` and the texts, `randomSeeds`, the
  shell of a page and its 404.
- **Changed**: `src/data/loci.json` and its reader `src/core/lociData.ts`,
  which gain I's `dosage: "unshown"` (module spec, Marks); the genotype
  editor, whose info buttons show only when the page opens a gene panel,
  and the breed menu, which gains a name per instance and the line for
  the mother (screen spec, section 8); `src/data/i18n/glossary.json`,
  seven entries; the home page, a link; `vite.config.ts`, the page;
  `.claude/skills/coding/core.md`, whose section "The cross" still
  describes the domain spec's cross of 10⁵ classes.
- **Added**: `src/core/fraction.ts` and `src/core/cross.ts`;
  `cross/index.html` and `src/apps/cross/`; `src/data/i18n/cross.json`.
- **The research**: section 6 (KIT and *FGF5* on B1, r ≈ 0.27, the range
  of the map; *DKK4* far from both), section 7 (problems 1 to 4, and
  Cochran's rule, R94), sections 1.2 (Sp, I) and the executive summary,
  item 12 (S over w<sup>g</sup>), sections 2.1 and 4.2 (XXY sterile).

## The design

The design and the module spec hold it; what this plan adds is where
they leave a choice to the code.

- **The marks come from `loci.json`**, read once in `cross.ts` as
  `phenotype.ts` reads `phenotype.json`: `dominanceAssumed` for a class
  holding a heterozygote at a locus whose dominance is `"assumed"` (Sp);
  `pairAssumed` for a class holding a pair named in `assumedPairs`
  (KIT's S/w<sup>g</sup>); `dosageUnshown` for a class holding a
  heterozygote at a locus with `dosage: "unshown"` (I); and
  `independenceAssumed` for every label of a locus whose chromosome is
  `null` (Sp). So a mark follows the data, and a locus that gains a
  chromosome loses its mark without a change of code. `dosage` is an
  optional field of a locus, present on I alone.
- **O in focus stands for the sex.** `offspring` drops `"sex"` from its
  focus when O is in it: no label "female" beside O/o, no summary of the
  sex; `Offspring.focus` holds O alone.
- **The units in the order of the items**, the sex with O first, then B,
  C, D, I, A, T, Ti, Sp, and KIT with L last, so the product of each
  unit's sorted classes comes out in the order of the classes, and the
  sample finds a kitten's class by arithmetic on its units' indices.
- **The labels are typed by locus**: a `pair` label of B holds two
  `BAllele`, with the mapped type `{ [K in L]: … }[L]`, which TypeScript
  lets generic code build without a type assertion; a dash label of D
  holding b does not compile.

The types that cross into `src/apps` are those of the module spec,
section 2. The screen holds the two genotypes, each breed menu's entry,
the focus, the grouping, the view, the last valid sample size, the seed
and whether the test is open, once (invariant 3).

## The phases

1. **The core.** `fraction.ts` and `cross.ts`, test first, with every
   case of the module spec's section 4 as literals: the exact fractions
   of the first table; the linked unit, the test cross at 73/200 and
   27/200, its other phase, the double heterozygote at 5,329/40,000; the
   X-linked crosses and their reciprocals; the classes by dominance and
   by genotype, with the labels B/–, c<sup>s</sup>/–, c<sup>b</sup>/c<sup>b</sup>
   or c<sup>b</sup>/c, S/w⁺ or S/w<sup>g</sup>, and their marks;
   `linkageMatters`, true and false in each row of its table; the
   representatives; `wholePercent` on its eight values; `chiSquare` on its
   four cases; the sample, its 22 draws per kitten from the stream
   `"litter"` checked against draws made by hand in the test, its counts
   fixed for one seed, a smaller sample the start of a larger one, the
   test cross within four standard deviations; the properties of the
   module spec with fast-check. `loci.json` and its reader gain I's
   `dosage`; `core.md`'s section on the cross is rewritten from the
   module spec. Timed in node: the largest allowed cross, 256 classes,
   and a sample of 10,000 kittens.
2. **The screen.** The page `cross/index.html` and `src/apps/cross/`:
   the two parents, each with the editor, fixed to XX or XY, and its
   breed menu, the mother's line, the phase lines and their buttons;
   the focus, with O checking and disabling the sex; the grouping; the
   expected proportions or the sample, its size and "New sample"; the
   table with its caption, its named box that takes the focus, its
   bars, its note marks and notes; the drawings, one per class with one
   seed, made near the window one per frame; the other loci; the note on
   linkage; χ² behind its button with the warning of small counts; the
   help; the announcements; the texts of `cross.json` and the glossary's
   seven entries; the changes to the editor and the breed menu; the
   link from the home page; the 404's knowledge of `/cross/`. The flows
   of the screen spec's section 6 in Playwright, with axe.

   Screens: the first open; by genotype; O in focus with a red father
   and its reciprocal; the test cross by genotype and its phase swapped;
   w⁺/w<sup>g</sup> L/l by dominance; Sp in focus; a sample of 200 with
   the test open; a sample of 8; too many classes; nothing in focus; at
   1280 and 320 px; in both languages and both themes.
3. **The measures and the documents.** On the built site: the page's
   first load gzipped against 200 KB and the design's estimate of 155 to
   185 KB; 10,000 kittens with four loci in focus, a table of 256 rows
   before its drawings, and that table scrolled from end to end, in
   WebKit and in Chromium slowed six times, against 50 ms (design,
   section 4); `docs/architecture.md`, section 14, with the measured
   download; the use cases C1 to C4 marked built.

## What is left out

A cross in a link, which comes with the builder's link (design, section
8, decision 8). The teaching crosses as a menu, a kitten used as a
parent, linkage switched off, and a gene panel beside the editors
(screen spec, section 10). Firefox: on the owner's Mac Playwright has
not launched it (`docs/plans/gene-diagram.md`), so its flows may run on
GitHub alone.

## What was done

On 2 December 2026, on the branch `crosses`.

**Phase 1, the core.** Commits: `4196c2c` I's `dosage: "unshown"` in
`loci.json` and its reader; `f468c6c` `fraction.ts`; `45c8661`
`cross.ts`; and the commit of this section, with `core.md`'s section on
the cross rewritten from the module spec. Every cross of the module
spec's section 4 is a literal test, and the stub of each module was seen
failing them before the code. Checks at the last commit: format clean;
`tsc -b` and the lint with no error and no warning; `npm test` 50 files,
1284 tests passed. `npm run test:full` was not run: the genotype code
did not change.

**Timings**, in Vitest 5.0.1 on Node 26.13.1, on the owner's Mac, an
Apple M5 Pro, three runs: the largest allowed cross, 256 classes, O/o ×
O/Y, B/b × b/b<sup>l</sup>, C/c<sup>b</sup> × c<sup>s</sup>/c and W/S ×
w⁺/w<sup>g</sup> by genotype, 3.2 to 3.4 ms on the first call, which
reads `loci.json`, and 0.4 to 1.0 ms on each of the next nineteen; a
sample of 10,000 kittens of that cross, four loci in focus, 5.8 to 10.5
ms over thirty samples, most between 5.8 and 6.9. The design measured
5.4 to 7.4 ms for its throwaway script (D5). Slowed six times, as phase 3
measures on the built site, the median would be about 38 ms and the
slowest sample here 63 ms, over the design's 50 ms.

**Decided in phase 1**, where the specs leave it:
- with O in focus the sex leaves the focus: no label "female" beside
  O/o, and no summary of the sex (`Offspring.focus` holds O alone);
- a class key is the labels in the ids of the alleles, joined by "|",
  "B:B/–|D:d/d", "KIT:S/wwt+S/wg" for a class listed with "or", and
  "all" when nothing is in focus;
- `dosage` in `loci.json` may be absent, or `"unshown"`; a `null`
  written out is refused;
- the test of the module spec's "six loci of three classes" also counts
  them by dominance: 96, not 64, since Ti is semidominant and keeps three
  classes;
- the sample's counts for one seed are pinned in the test from the code,
  B/b D/d × B/b D/d, seed 12345, 200 kittens: 120, 40, 31 and 9; the draws
  themselves are checked against draws made in the test, for D, for the
  sex and O, and for KIT and L;
- `CrossError` is an interface, as the lint asks, where the module spec
  writes a type.

**After the review of phase 1**, 2 December 2026 (science; tests, api,
architecture), which found no wrong ratio, label, χ² or sample. Each fix
was seen failing first, as a failing test or by a mutation of the code
that the new test catches:
- the sample pinned kitten by kitten, every one of the 22 draws, for
  parents heterozygous at every locus, with seed 3, which draws exactly
  27 for a recombination of the mother (kittens 11, 51, 108) and of the
  father (110); a father heterozygous at KIT and L pinned draw by draw;
  10,000 kittens of S L | w⁺ l × S L | w⁺ l within four standard
  deviations. Caught: the father's KIT chromosome or recombination read
  from the mother's draws, `<= 27`, I and T swapped, Ti and Sp swapped;
- the labels tied to their locus, as above, with a `@ts-expect-error`
  test (an unused directive under the old types);
- an expected count of exactly 5 is not small; the tie of the
  representative, B/b × b/b<sup>l</sup> by B drawing B/b and b/b; the
  p-value at 10 and 100 degrees of freedom against the closed form for
  even degrees, computed apart to 50 digits, which a continued fraction
  cut to three terms fails; `logGamma`'s reflection branch, never
  reached, removed with the core's one `Math.sin`;
- `fraction(0, -7)` is 0/1;
- `core.md`: a whole percentage is made by `wholePercent`;
- the mark of Sp now says it is modelled as one locus inherited
  independently, though spotting may depend on more than one (research
  1.2, Sp; executive summary, item 9): the module spec and the screen
  spec's text first;
- r by Haldane at 32.55 cM is 0.24, not 0.25: the research's section 6,
  its executive summary, the design, the screen spec and the comment of
  `KIT_L_RECOMBINATION`.

Checks: format clean, types and lint clean, `npm test` 50 files, 1294
tests passed.

**Phase 2, the screen.** Commits: `e6cb72d` the shared parts (`LazyCat`,
its loader and scheduler moved to `src/ui/cat`, the breed list to
`src/ui/genotype`; the editor's info buttons only when the page listens
for the locus; a heading, a hint and a note per breed menu; Checkbox,
RadioGroup and NumberField; seven terms of the glossary, their Wikipedia
articles checked by `scripts/check-wikipedia.ts`); `c086c00` the page,
its texts, its flows and its screens; and the commit of this section.
Checks: format clean, types and lint clean, `npm test` 51 files, 1302
tests; Playwright in Chromium and WebKit, 394 passed and 6 skipped, on
the owner's Mac. Firefox was not run.

**Sizes**, the HTML and the scripts and style sheets it names, each
gzipped at level 6: the cross's first load 184.67 KB, against the budget
of 200 and the design's estimate of 155 to 185. The builder's 197.21 KB,
2.82 KB more than at `f1262f7` (194.39), from the seven terms of the
glossary, which every page loads, and the shared chunks split anew.

**Timings**, the built site on the owner's Mac (M5 Pro), from a click
made in the page to the second frame after it, five presses each, with
the cross O/o × O/Y, B/b × b/b<sup>l</sup>, C/c<sup>b</sup> ×
c<sup>s</sup>/c, W/S × w⁺/w<sup>g</sup>:
- New sample of 10,000 kittens, four loci in focus by dominance (48
  rows): WebKit 9 to 30 ms; Chromium slowed six times 75 to 87 ms;
- the same with 256 rows: WebKit 17 to 33 ms; Chromium ×6 94 to 127 ms;
- the table of 256 rows made from the grouping by dominance: WebKit 60
  to 61 ms; Chromium ×6 194 to 197 ms;
- scrolling those 256 rows from end to end, 83 frames: longest WebKit
  27 ms; Chromium ×6 46 and 52 ms, one frame over 50 ms in one run of
  two.

Three of the design's triggers (section 4) are passed in Chromium slowed
six times, and the table of 256 rows in WebKit too. The core's sample
takes about 6 ms of it in node: most of the time is the page drawing the
table again. The design says the cap goes down to 5,000 first, then a
worker; neither is done, and the owner is asked.

**Decided in phase 2**, where the specs leave it: the χ² term moved out
of the button that opens the test into `cross.chi.meaning` (axe refuses
a control inside a control); `cross.breed.hint`, since the breed menu's
own line says a breed changes the sex chromosomes; the table's box
scrolls itself with the arrow keys, which WebKit does not do for a
focused box; each drawing sits on the stage colour; a bar is never
thinner than 4 px; the kittens of the table and the number formatters
are made once.

**Phase 3, the measures and the documents**, after the coordinator's
decisions of 2 December 2026: no worker; the table and the sample in
pieces; the cross's terms of the glossary out of the builder's download.
Commits: `c5e28c6` the terms in `i18n/glossary/cross.json`; `ac33266`
the sampler of the core (`sampler`, test first: pieces of any sizes give
the counts of `sampleCounts`), the sample drawn 1,000 kittens a frame,
the rows 16 at once then 24 a frame, a new sample reaching them the same
way, the rows memoized and the parents' handlers one stable object; and
the commit of this section, with `docs/architecture.md` (sections 6 and
14), `docs/use-cases.md` (C1 to C4 built), the glossary's data spec and
the screen spec's states "counting" and "filling".

Checks: format clean, types and lint clean, `npm test` 51 files, 1304
tests; Playwright in Chromium and WebKit, 398 passed and 6 skipped.
Firefox was not run.

**Sizes**, as in phase 2: the cross 185.38 KB; the builder 196.42 KB, 0.79
KB less than in phase 2. It was 194.39 before the cross: the editor and
the breed menu, now shared by two pages, are a chunk of their own, which
compresses less well than the same code inside the builder's chunk, about
1.5 KB; the rest is the shell's small growth.

**Timings**, the built site on the owner's Mac (M5 Pro), from a click
made in the page to the end of the work, five times each, two runs, with
the longest gap between two frames meanwhile, which bounds the longest
task (the script, `crossTimings.spec.ts`, was a throwaway in the
session's scratchpad):

| | WebKit | Chromium ×4 | Chromium ×6 |
|---|---|---|---|
| new sample of 10,000, 4 loci (48 rows): longest frame | 17–27 ms | 22–27 ms | 25–32 ms |
| the same, done | 202–213 ms | 192–218 ms | 225–248 ms |
| new sample of 10,000, 256 rows: longest frame | 18–27 ms | 31–42 ms | 41–47 ms |
| the 256-row table from the grouping by dominance: longest frame | 18–26 ms | 32–60 ms | 47–95 ms |
| scrolling the 256 rows, longest of 83 frames | 24–26 ms | 33–89 ms | 50–78 ms |

Before the pieces, Chromium ×6 gave 75 to 111 ms for a new sample and
99 to 135 ms for the table. A frame over 50 ms is now one in five or
fewer tries of the table at ×6, and on scrolling, a frame that draws a
cat; the cap of the sample stays 10,000, since no piece of it passes 50
ms at ×4.

## Changes after the owner tried the page, 2 December 2026

The owner tried the built page, not deployed, and decided four changes
before it is: the loci in the table found by the core, the views by
phenotype and by genotype, no χ² test on the page, and a download of the
table, which replaces the table past 16 rows (design, section 9; module
spec and screen spec, amended the same day). The amended specs were
approved by the owner on 3 December 2026, who decided the three rules
of the phenotype classes the module spec had left open (its section
6): a white kitten with c/c is albino, a red silver and a red smoke are
one class, and S/S and S/w⁺ are two classes, marked as overlapping.
The work, as phase 4:

- **The core.** `src/core/phenotypeClass.ts`, new, test first: the
  table of parts of the module spec, section 1, with its properties.
  `cross.ts`: the loci in the table and the fixed loci; `offspring(p,
  view)` in place of the focus and the grouping; the classes by
  phenotype from the combinations of the units' classes, with their
  order, representative, sample and marks of a hiding;
  `independenceAssumed` and the class of each combination for the offspring; `MAX_CLASSES` 1,024, lowered to 512 by the measures below. Every
  cross of the module spec's section 4 as a literal test; the tests of
  the focus and of the grouping by dominance go, those of `chiSquare`
  stay. `core.md`'s section on the cross rewritten.
- **The screen.** The checkboxes and the radio buttons "By dominance /
  By genotype" out, "By phenotype / By genotype" in; the χ² button, its
  texts and its warning out; the descriptions of the phenotype classes;
  the notes of a hiding; the sentence of the fixed loci; past 16 rows,
  `cross.many` instead of the table; the download, its file and its
  announcement; the glossary's χ² and p out, phenotype and genotype in;
  the texts of `cross.json` as the screen spec's section 4. The flows of
  the screen spec's section 7 in Playwright, with axe, and the file
  opened by hand in Excel and in LibreOffice Calc in both languages.
- **The measures.** On the built site, in WebKit and in Chromium slowed
  six times, cold and with a sample, from the click to the screen
  painted: a cross at the cap in each view, 1,024 classes by genotype
  and 1,024 combinations by phenotype, and its file, against 50 ms; the
  cap goes down if it passes. It did: 512, kept by the owner for both
  views on 3 December 2026. The download tried on an iPad, in Safari
  and in the browser inside another app. The first load gzipped
  against 200 KB. `docs/architecture.md`, sections 1, 2, 5, 10, 12 and
  14, and the design's section 4, as the design's section 9 lists.

Then the code review of the building skill, and the screen seen in a
browser in both languages and both themes, before the owner is asked
again to deploy.

**Phase 4, done on 3 December 2026.** Commits: `c0f5353` the specs,
the design, the use cases and this plan marked approved, with the
owner's decisions 5 to 7 of the module spec (W c/c albino and white
kittens one class whatever their eyes; red silver and red smoke one
class; S/S and S/w⁺ two classes, marked as overlapping); `2b8e6d8`
`phenotypeClass.ts`, test first (the stub failed 19 of 24 tests);
`6131a00` `cross.ts`, the screen, the texts, the flows and the
screens; and the commit of this section, with `docs/architecture.md`
(sections 1, 2, 5, 10, 12 and 14), the design's section 4 and
`core.md`'s section on the cross.

Checks at the last commit: format clean; `tsc -b` and the lint with no
error and no warning; `npm test` 53 files, 1361 tests passed; `npm run
test:full` 10,497,600 genotypes, all properties hold, 204 s;
Playwright in Chromium and WebKit, 426 passed and 6 skipped. Firefox
was not run.

**The cap is 512.** Measured on the built site on the owner's Mac (M5
Pro), ten runs of each, cold, from the click that makes a cross at the
cap to the second frame after it, with and without a sample of 10,000,
and the press of the download (the script, `zzMeasure.spec.ts`, was a
throwaway in the session's scratchpad):

| | WebKit | Chromium ×6 |
|---|---|---|
| 1,024 by genotype (many-classes sentence) | 14–33 ms | 14–25 ms |
| 1,024 combinations by phenotype, no sample | 18–37 ms | 30–52 ms |
| the same, with a sample of 10,000 | 16–38 ms | 38–58 ms, 6 of 10 at 50 or more |
| 512 by genotype, with or without a sample | 17–33 ms | 17–47 ms |
| 512 combinations by phenotype, with or without a sample | 17–36 ms | 15–30 ms |
| the file at 512, either view | 4–36 ms | 11–32 ms |

The longest frame at 512 was 34 ms in WebKit and 33 ms in Chromium ×6.
512 refuses six loci heterozygous in both parents by genotype (729
classes), which 1,024 took, and nine loci of two classes by phenotype
is now the largest phenotype cross.

**Decided in phase 4**, where the specs leave it:
- the cap lowered to 512, as the module spec says when a cross at the
  cap passes 50 ms, rather than splitting the computation over frames,
  which would add a state "computing";
- three savings in the phenotype loop before lowering it, which brought
  1,024 by phenotype from 53–69 ms to 34–58 ms in Chromium ×6: each
  unit class's commonest genotype found once; `allelesInView` asked only
  of loci a marked rule can hide, checked over 200,000 random genotypes;
  representatives compared in floating point unless within 1e-9 of each
  other; and the first piece of a large sample one frame after the
  classes;
- `FixedLocus` typed by locus, as the labels are, where the spec writes
  `[string, string]`;
- the terms of the glossary sit where a word of the texts has them:
  "genotypes" in `cross.view.phenotype.about` and "phenotype" in
  `cross.help.views` (the spec places both terms in the two `about`
  lines, whose words hold no "phenotype"); `homozygous` gains its plural
  for "homocigotos";
- `cross.fixed` split into `cross.fixed` and `cross.fixed.list`, so the
  list can be left out when only O is fixed; keys of the file's columns
  and rows, `cross.csv.*`, with the words of the screen spec, and a row
  per parent's phase, "Fase de la madre";
- in the file, the note on Sp and the note on linkage are numbered after
  the notes of the table; O fixed is a row of its own, labelled "O";
- with more than 16 classes the line on the drawings is not shown, since
  no drawing is;
- with no locus in the table both views write "All kittens";
- the two `about` lines of the views are a list under the radio buttons
  that describes the group.

**Not done**: the file was not opened in Excel nor in LibreOffice Calc
(Calc is not installed; Excel is, but the session did not drive the
owner's desktop), so its bytes, separators, decimal mark, header,
columns and the parse back against the table are checked by Vitest and
Playwright only; the download was not tried on an iPad.

**Sizes**, as in phase 2: the cross's first load 187.46 KB, the builder
196.46 KB, against 200.

## Fixes after the code review of phase 4, 3 December 2026

The code review of phase 4 sent one reviewer per category; the findings
that held, 43 of them, were fixed on 3 December 2026 with the owner's
two decisions of that day: the cap is 512 in both views, and a table
writes its exact proportions over one common denominator, 12/16, 3/16,
1/16. The specs were amended first (`42d583b`); then the code, one
finding or a tight group per commit, each with its checks:

- `88437f2` the proportions over one common denominator,
  `overCommonDenominator` of `fraction.ts`, in the table and the file;
- `7dc564d` `LOCUS_ORDER` in `loci.ts`, the editor's order written once,
  and `hasPhase` moved to `cross.ts`;
- `dda9658` the class of a coat orange all over with I is
  `silverOrSmoke`, so the screen holds no rule of decision 6;
- `eb77b4f` the offspring keeps its parents, and the sampler refuses the
  offspring of others;
- `2695ad5` the cap as literals, 512 accepted and 1,024 refused; the
  marks of a hiding checked against `allelesInView` over every kitten;
  the notes of a hiding typed over every locus and mark;
- `7474c27` the formatters of numbers kept by their options;
- `e8eac62` the words: feminine Spanish in rows of daughters; seal,
  sable and natural under TYR; "de pelo largo", "with a lot of white";
  fixed O alone; the caption with no locus; the white row's eyes; the
  note on white and the file's notes; too many classes pointing to "By
  phenotype"; the plurals; superscript plus;
- `a4fddf0` a sample said by the key it was asked for, and said when
  chosen or resized; the small sample not counted under the
  proportions; a late breed named in the page's language;
- `d41940b` the line when the drawings cannot be downloaded, and the
  line when the browser refuses to make the file;
- `3f5dc7f` the two choices one above the other; the order under the
  table with the notes on drawings and chance in a disclosure; a space
  before a note mark;
- `aaab0be` the flows of the white and linked crosses in both languages,
  axe in the dark theme, 16 rows against 18, a proportion of twelve
  places, and the timing script;
- `2098303` the proportion whole beside the class at 320 pixels; two
  new screens.

**Not fixed, as the review found them**: the note on overlapping white
in the view by genotype (finding 35), since the module spec makes
`whiteOverlaps` a mark of the phenotype view alone and the screen spec
now says why.

**The timings**, now a script: after `npm run build`, `npx playwright
test -c scripts/crossTimings.config.ts`, with `PREVIEW_PORT` and
`PAGES_PORT` when another worktree holds 4173 and 4174, and `RUNS` for
the runs of each case, 10 by default. Run on 3 December 2026 at the cap
of 512, after the fixes, on the owner's Mac (M5 Pro), five runs each,
from the click to the second frame after it:

| at the cap of 512 | WebKit | Chromium ×6 |
|---|---|---|
| by genotype, no sample | 17–28 ms | 25–29 ms |
| by genotype, with a sample of 10,000 | 12–33 ms | 19–36 ms |
| by phenotype, no sample | 23–35 ms | 17–19 ms |
| by phenotype, with a sample of 10,000 | 14–24 ms | 17–35 ms |
| the file, either view | 4–33 ms | 13–32 ms |

Every case under the 50 ms of the design, as in phase 4.

**Checks** at `2098303`: format clean; `tsc -b` and the lint with no
error and no warning; `npm test` 54 files, 1380 tests passed; `npm run
test:full` 10,497,600 genotypes, all properties hold, 219 s;
Playwright in Chromium and WebKit, 442 passed and 6 skipped. Firefox
was not run: it does not launch on this Mac.

**Sizes**, the HTML and the scripts and style sheets it names, each
gzipped at level 6: the cross's first load 189.14 KB, the builder
196.48 KB, against 200.

**Seen** in Chromium, through the screenshots of `npm run screens`, in
both languages and both themes: the first open at 1280 and 320, by
genotype, a sample of 200, the download past 16 rows, too many classes,
the red father by sex (the feminine forms), the linked test cross, T
hidden by Ti, 12/16, and the drawing that failed. Not seen in WebKit
but through its flows. The file was still not opened in a spreadsheet,
and the download not tried on an iPad.
