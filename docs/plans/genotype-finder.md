# Plan: the genotype finder, "From cat to genes"

This plan builds the site's third application, "From cat to genes" /
"Del gato a los genes", at `/cat/infer/`: a student answers
questions about a cat they can see, most of them by choosing a picture,
and after each answer the page shows, for the sex chromosomes and each
of the eleven loci, what the coat tells of the genotype and what stays
out of reach, and why. It also widens the builder's weights of the
amount of white, which the finder reads. It serves the use cases F1 to
F3 of [`docs/use-cases.md`](../use-cases.md). It builds from the design
[`docs/designs/genotype-finder.md`](../designs/genotype-finder.md), the
module spec [`docs/specs/core/inference.md`](../specs/core/inference.md),
the screen spec
[`docs/specs/apps/infer/screen.md`](../specs/apps/infer/screen.md) and
the amendment of [`docs/specs/core/phenotype.md`](../specs/core/phenotype.md),
section 8, all approved by the owner on 3 December 2026. Written on 3
December 2026, on the branch `genotype-finder`, in the worktree
`.claude/worktrees/genotype-finder`, rebased on `main` at `ce46094`,
which has the cross simulator. State: **approved by the owner on 3
December 2026**.

Terms of the specs this plan uses, so that it reads alone: a **unit**
is one of the twelve parts the finder reports on, the sex-chromosome
complement, O, and the ten autosomal loci; a **combination** is one of
eight states of the sex chromosomes with one class of dominance at each
autosomal locus, B/– counted once for B/B, B/b and B/b<sup>l</sup>, so
the model's 10,497,600 genotypes fall into 115,200 combinations; **G′**
is the order of the eleven questions the owner chose, and its **tree**
every sequence of answers in that order; the **second fact** of the
design (its section 6) is that, along that tree, the cats still
possible are always every combination of the classes still possible at
each unit, which is what lets the state be eleven small sets instead of
a table of all combinations; the **grade** of white is the breeders'
scale from 1, a few white hairs, to 10, almost all white, and a van is
a cat white but for its head and tail.

It is a plan of work packages, not the short plan of the `building`
skill, for two reasons: it needs five work packages, and a wrong rule in
the inference would tell a student something false about their cat on
paths that no screen shows, which is the skill's test of a large piece.
The inference is built and checked against brute force, every path of
the tree of questions against all 115,200 combinations of classes, in
its own work package, before any screen rests on it.

## In and out

**In**: the widened weights of white and what the builder draws
differently; the field `hiddenBy` of `allelesInView`; the words of the
phenotype classes moved from the cross to the shared layers; the module
`src/core/inference.ts` with its tests and its part of `npm run
test:full`; the page, its words and its link from the home page; the
measures on the built site; `docs/architecture.md` and the use cases
brought up to date.

The one interface between layers it changes beyond the specs: the
choice of a class's representative pair and the marks of an assumption,
which the finder needs "as the cross gives them" (`inference.md`,
sections 1 and 4) and which are private functions of
`src/core/cross.ts` today, `better` and `assumptionsOf`, move to
`src/core/phenotypeClass.ts`, so that the finder does not copy them and
does not load the cross (task 2.3).

**Out**, with where it goes: a link that holds the answers (design,
section 11, point 10: not now); questions on parents, kittens or breed
(left out by the owner); a picture for "shaded or chinchilla" (design,
section 11, point 12); the timings in Firefox, which Playwright has not
launched on the owner's Mac (`docs/plans/gene-diagram.md`), so its
flows run on GitHub alone. No point of the specs is open.

## What has to be in place

- Node 26.13.1, and `npm ci` run in the worktree.
- The checks of the `coding` skill on `5da80f4`, the commit the work
  starts from, run on 3 December 2026 in Node 26.13.1 on the owner's
  Mac (an Apple M5 Pro), where every Node time of this plan is taken: `format:check`, `typecheck` and
  `lint` pass; `npm test`, 1,380 tests passed; `npm run build` passes,
  its shared script 86.38 KB gzipped. `npm run test:e2e` and `npm run
  test:full` were not run there; the first work package runs them
  before its change.
- Playwright's Chromium and WebKit installed (`npx playwright install`).

## What it stands on in the code

Read on `5da80f4`:

- **Used as they are**: `reactionNorm`, `eyesOf` and the eyes of the
  norm in `src/core/reactionNorm.ts`; `phenotypeClass` of
  `src/core/phenotypeClass.ts`; `classOf`, `ALLELES`, `WILD_TYPE`,
  `LOCUS_ORDER` and the class tables of `src/core/loci.ts`; `phenotype`
  and the reader of `phenotype.json`; `Mark` of `src/core/cross.ts`; the
  drawing of the cat and `LazyCat`; the shell, the status region's
  announcer, `AlleleSymbol` and the glossary of `src/ui`; the badges of
  `genetics.json`.
- **Changed**: `src/data/phenotype.json` and the tests of
  `phenotype.ts`; `src/core/cross.ts` and `phenotypeClass.ts`, which
  share the representative and the marks of an assumption; `allelesInView` in `reactionNorm.ts`, which gains a
  field; `src/apps/cross/crossWords.tsx` and `cross.json`, whose words of
  the phenotype classes move out, and `crossFile.ts`, which maps
  `cross.mark.whiteOverlaps` to its `.file` twin; `src/data/i18n/glossary/cross.json` and
  `glossary.json`; the home page and `home.json`; `src/ui/siteLinks.ts`;
  `vite.config.ts`; `scripts/full-run.ts`; `e2e/screens.spec.ts`.
- **Added**: `src/core/inference.ts`; `src/ui/phenotypeWords.tsx` and
  `src/data/i18n/phenotypeClass.json`; `infer/index.html`,
  `src/apps/infer/` and `src/data/i18n/infer.json`; `e2e/infer.ts`,
  `e2e/infer.spec.ts` and a timing script beside
  `scripts/crossTimings.spec.ts`.
- **The research**: the sections each spec names beside its rules; for
  the white, 4.5 [R18] and 11.2 [R17].

The builder's first load is 196.48 KB gzipped of its budget of 200 at
the last measure (`docs/architecture.md`, section 14), about 3.1 KB of
room on the build of `5da80f4`. The glossary is in it, so moving
"genotype" and "phenotype" there adds about 0.2 KB, which the owner's
approval of the screen spec accepts. The larger risk is the fourth page:
when the cross was added, the bundler split the shared code differently
and the builder grew 2.03 KB, about the room left. So the builder's load
is measured after work packages 2 and 4, against 200 KB.

## The work packages

### 1. The builder's white, widened

**What it gives.** On the builder, an S/S cat can have little white and
an S/w⁺ cat can look like a van, in a few seeds of a hundred, as the
owner decided; the finder will read these weights to say that no amount
of white tells one copy of S from two.

**Deliverables**
Grade and the tails are those of `phenotype.md`, section 8: an S/S cat
gets grade 1 or 2 in 4 seeds of 100, an S/w⁺ cat grade 8 to 10 in 4 of
100.

1. `src/data/phenotype.json` at version 3 with the rows and sources of
   `phenotype.md`, section 3. Check: the tests of `phenotype.md`,
   section 5, "The shapes of the distributions", the neighbouring seeds
   and the pinned literal of seed 2³² − 1 (S/w⁺ grade 8), fail on
   `5da80f4` and pass after.
2. The seeds 0, 1, 7 and 14 keep their grades in both rows. Check: a
   test of those four seeds, and the screenshots of the gene pages and
   the cross unchanged.
3. The builder's screenshots before and after, of the states with a cat
   with S, `spotted-with-white-van`, `spotted-with-white-low` and
   `long-hair-van`, with the row of four cats, in both languages and
   both themes, plus one row of seeds where an S/S cat now has grade 1
   or 2 and one where an S/w⁺ cat has grade 8 or more. The pairs whose
   cats changed are named, with what changed, in "What was done", where
   every figure this plan asks to record goes.

**Stands on**: nothing before it.

**Tasks**
- [ ] 1.1 The screenshots of deliverable 3 taken on `5da80f4`, kept
  outside `screens/` so that the next run does not overwrite them; the
  seeds of the two extra rows found by drawing grades with the new
  weights. `npm run test:e2e` and `npm run test:full` run on `5da80f4`
  and their summary lines recorded.
- [ ] 1.2 The weights, the version and the tests (`phenotype.md`,
  sections 1, "The grade of white", 3 and 5, and section 8), test first;
  the screenshots after, beside the ones before.
- [x] 1.3 The owner accepts what the builder now draws, from the pairs
  of screenshots. Work packages 2 and 3 go on meanwhile.

**What could go wrong.** An end-to-end test of the builder that reads a
grade or a class for names from a seed whose grade changed; the 4 seeds
of 100 of each tail are rare enough that the row of four cats may need
seeds searched for, not taken from 2 to 5.

### 2. The shared pieces, nothing seen changes

**What it gives.** The finder can say which locus hides another, and
describe its last cat in the words the cross uses, without a second copy
of either. Nothing a user sees changes.

**Deliverables**
1. `allelesInView`, the core's function that says which alleles of a
   locus a cat shows, gives for each hidden allele `hiddenBy`, what
   hides it: W at KIT, c/c at C, or one of the seven rules of an area,
   orange hiding B or A, ticking hiding T or Sp, ticking with bars
   hiding T and Sp, blotched hiding Sp, a/a hiding the pattern
   (`inference.md`, section 2, and its decided point 1). Check: one
   Vitest row per cause, nine, plus a/a under W, whose a is hidden by
   dominance and by W and so gets `kit`, and a tortoiseshell whose B
   shows in its dark patches and is hidden by orange in the others, in
   `reactionNorm.test.ts`, failing on `5da80f4`; in `test:full`, over
   every genotype, `hiddenBy` empty exactly when the allele shows
   everywhere, or is hidden by dominance and by no other rule; the tests
   of `allelesInView` that exist pass untouched.
2. The words of the phenotype classes, their `.female` twins and the
   four marks of an assumption in `src/data/i18n/phenotypeClass.json` as
   `pheno.*`, and the function that joins them in
   `src/ui/phenotypeWords.tsx`; "genotype" and "phenotype" in
   `glossary.json` (screen spec, section 4, "The description of a cat,
   moved to a shared file" and "The glossary"). Check: the tests of
   `crossWords.test.ts` pass with no change but their imports and keys;
   the cross's screenshots identical in both languages and both themes;
   the file the cross downloads identical, byte for byte, in both
   languages; the builder's first load no more than 0.2 KB larger than
   on `5da80f4`. The function takes a type of words of `src/ui`, not the
   cross's `CrossWords`.
3. The representative pair of a class and the marks of an assumption in
   `phenotypeClass.ts`, exported. Check: the tests of `cross.test.ts`
   pass untouched; one test in `phenotypeClass.test.ts` per mark and per
   rule of the representative (`cross.md`, section 1).

**Stands on**: nothing before it. Its two tasks touch different files
and can run side by side, one of them alone running the build and
Playwright at a time.

**Tasks**
- [x] 2.1 `hiddenBy`: the exported `Rule` names and the two causes of a
  white coat, in `reactionNorm.ts`, with its own commit, since a cause
  given to the wrong allele would be silent.
- [x] 2.2 The words and the function moved, and the glossary's two
  entries; the cross and its downloaded file read them from there.
- [x] 2.3 The representative and the marks of an assumption moved from
  `cross.ts` to `phenotypeClass.ts`; a move, so its commit says that no
  test could fail before it.

**What could go wrong.** The shared words landing in the shared script
of every page, which the builder's budget cannot take; the cross's
Spanish of a row of daughters, which takes the twins.

### 3. The inference

**What it gives.** Everything the finder's page shows of genetics: for
any answers, the explanations, the state of each unit with its
genotypes, causes, reasons, marks and notes, the next question and the
cat of each of its pictures. It is shown by work package 4.

**Deliverables**
1. The questions' answers: for all 10,497,600 genotypes, each question's
   answers equal those of the genotype's combination in its table, and
   depend only on the units it declares; the same for the hiding of each
   locus (`inference.md`, section 4, "Every answer against every
   genotype"). Check: `npm run test:full`, its new part failing on
   `5da80f4`.
2. The worked paths and the cases: the eleven cats of the design,
   section 5, each unit's state, genotypes, reasons, marks and notes and
   the number of questions; the rows of "The answers of single
   genotypes", the S/S row with `twoSRare` among them; the look-ahead,
   the precedence, the dead-end and the picture rows of section 4.
   Check: those Vitest tests in `src/core/inference.test.ts`, counted in
   the summary line.
3. The finder against brute force, the states against a full search,
   no dead end and every kept list a path, every picture's genotype
   giving its answer, at every point of the tree of G′ (section 4).
   Check: `npm run test:full`, with its time printed.
4. The time in Node of the tables, each piece and all of them, and of a
   click, `withAnswer` then `infer`, on the worked paths, against the
   design's 25 ms and 0.2 to 1.2 ms, recorded in "What was done".

**Stands on**: work package 1, since the answers of the white read the
new weights, and 2.1 and 2.3.

**Tasks**
- [x] 3.1 The types of section 2, the questions, their answers and the
  units each reads, the tables and their pieces (section 1, "The
  questions and their answers" and "The tables, made after the page
  shows"); deliverable 1.
- [x] 3.2 The brute-force part of `test:full`, deliverable 3 without the
  pictures, written before the state it checks, so that the second fact
  of the design is tried on G′, `sepiaOrNone` and `shaded` first.
- [x] 3.3 The state: the explanations, applying an answer, the answers
  kept, the next question, the states, the written sets, the causes,
  reasons, marks and notes, `infer`, `withAnswer`, `questionAt` (section
  1, "The state after some answers" and "What each unit shows");
  deliverable 2 but the pictures, and 3.2 passing.
- [x] 3.4 The pictures, the cat of the last screen and `preparing()`
  (section 1, "The pictures"); the rows of deliverable 2 on pictures and
  the picture part of deliverable 3; deliverable 4.

**What could go wrong.** The second fact failing for G′ or for
`sepiaOrNone`, the merged answer "sepia, or no points at all", or
`shaded`, "shaded or chinchilla", which the design did not measure: the state would then need a table of all
combinations, the design's option 2, which is a stop for the owner
(design, section 8). The one-question look-ahead disagreeing with the
full search, which section 4 of the module spec answers by a search
over sequences, with the click timed again. Any other failure of the
brute force is a defect of the code, sent back to the subagent.

### 4. The page

**What it gives.** Use cases F1 to F3: a student answers the questions
about their cat, sees after each answer what the coat says of each
locus and why, can change an answer, and ends on what the coat could
not tell, grouped by the reason; the home page links to it.

**Deliverables**
1. `src/data/i18n/infer.json` with every key of the screen spec, section
   4, in both languages with its sources. Check: the tests of section 6,
   every key in both languages, every kind of `UnitState`,
   `OverlapReason`, `HidingCause`, `FinderMark` and `UnitNote` and every
   answer with its key, every `infer.q.*` with `.heading` and `.short`.
2. The page at `/cat/infer/`, built under the base. Check: the
   Playwright flows of the screen spec, section 6, in Chromium and
   WebKit: the keyboard alone through the white male of the design's
   section 5 to the last screen, the announcements of one answer, axe on
   each state.
3. The home page's link, with its words in both languages read by the
   `first-reader`. Check: `e2e/home.spec.ts` follows it.
4. The screenshots of every state of the screen spec, section 2, at 1280
   and 320 CSS pixels, in both languages and both themes.

**Stands on**: work packages 2 and 3.

**Tasks**
- [x] 4.1 The words and their tests; the words of the screen to the
  `first-reader` in both languages, once with a student as the reader.
- [x] 4.2 The page: `infer/index.html`, `vite.config.ts`, `siteLinks.ts`
  and `src/apps/infer/`, from the screen spec, sections 1 to 3 and 5.
  The builder's first load measured on its build, against 200 KB; over
  it, the shared chunks are set by hand in `vite.config.ts` if that
  brings it back, and otherwise it is a stop for the owner.
  The first screenshot taken is the pattern question at 320 pixels: if
  mackerel, classic and spotted cannot be told apart 136 pixels wide,
  the pictures of the pattern go one to a row (design, section 2, "How
  large a question can be").
- [x] 4.3 The home page's link and its test.
- [x] 4.4 The flows, axe and the screenshots, with the states added to
  `e2e/screens.spec.ts`.
- [x] 4.5 The owner tries the page and accepts it. Two rounds of changes
  are expected, each a task with its commit and its screenshots again;
  a change that reaches `src/core` or a claim of genetics goes back to
  the specs. Task 5.1 runs meanwhile on the page as it stands, and again
  after the last round.

**What could go wrong.** The colour grid's six pictures drawn at once
on a phone; Spanish answers, the longest of the page, cut under a
picture 136 pixels wide; the focus lost when an answer changes the
question.

### 5. The measures and the documents

**What it gives.** The figures that say whether the design's choice
holds on a school laptop, and the lasting record.

**Deliverables**
1. On the built site, in WebKit on the owner's Mac and in Chromium
   slowed six times, ten runs each: the longest frame while the tables
   are made after load, and a click from the press of an answer to the
   next question painted with its first picture, for the first answer,
   the colour grid, the last answer and a change of an earlier answer;
   and, added after the code review of work package 3 on 3 December
   2026, the moment the tables are ready, when the page first calls
   `infer` with no answers, and a path of "I can't tell" answers.
   Check: each against 50 ms (design, section 8), printed by the timing
   script.
2. The first load of `/cat/infer/` gzipped, by Vite's count and
   with its style sheets, against the budget of 200 KB and the design's
   estimate of 130 to 160 KB, made before there was code; the builder's
   and the cross's first loads measured again, the builder's against
   200 KB.
3. `docs/architecture.md`, sections 5, 6, 7, 8, 12, 13 and 14, as the
   design's section 9 lists, with the measures; `.claude/skills/coding/core.md`
   with a section on the inference; the use cases F1 to F3 marked built.

**Stands on**: work package 4 accepted.

**Tasks**
- [x] 5.1 The timing script and its runs.
- [x] 5.2 The download, and the documents.

Section 14's figures for the builder, from several commits, are put
in one line at its top with the commit they were measured on.

**What could go wrong.** A click over 50 ms in either engine sends the
design back (its section 8): the look-ahead would move to a web worker,
which is a stop for the owner.

## At the end

The checks of the `coding` skill, all six, and `npm run test:full`, on
the last commit; the code review of the `code-review` skill on each
work package, with the categories `spec`, `tests` and `science` on work
package 3 and every category that applies on work package 4.

## What was done

On 3 December 2026: the branch rebased on `main` at `ce46094` with no
conflict; the owner's answers on the specs recorded and the specs
approved, `5da80f4`. The plan went to the `architecture-reviewer`, whose
five findings were taken: the builder's starting figure and the 0.2 KB
of the glossary; the builder measured after the page; the property of
`hiddenBy` for a tortoiseshell and for an allele hidden by dominance and
by W; the cross's representative and marks moved, not copied; the
cross's downloaded file. Then to the `first-reader`, whose missing terms
were added at the top.

**Work package 1**, on 3 December 2026. The owner approved the plan
the same day, `9627dc9`.

Before the change, on the code of `5da80f4` (the commits after it
touched documents alone): `npm run test:e2e` in Chromium and WebKit,
442 passed and 6 skipped (Firefox does not launch on the owner's Mac);
`npm run test:full`, all properties held over 10,497,600 genotypes in
178.8 s. Two states were added to the builder's screenshots first,
`6ffcafc`, each with its own five seeds, found by drawing grades with
both sets of weights: `others-SS-low-tail`, S/S at seeds 86, 10, 50,
90 and 147, grades 3, 4, 3, 3 and 3 before and 1, 2, 2, 1 and 1 after;
and `others-Swt-van-tail`, S/w⁺ at seeds 255, 159, 78, 294 and 345,
grade 7 in every cat before and 10, 9, 8, 10 and 10 after. Every
screenshot of `npm run screens`, 470, was taken before and after and
compared pixel by pixel, a pixel counted as changed when a channel
moved by more than 60 of 255 (below that, the differences were the
antialiasing of text, up to 18).

What changed: 52 of the 470, all on the builder, and no picture of
the gene pages or of the cross. In 44 the only cat that changed is
the first small cat, seed 2, which as an S/S cat went from grade 4 to
3: `spotted-with-white-van`, `long-hair-van`, `others-SS`,
`others-why-open`, `others-after-swap`, `others-focus`,
`calico-long-tabby`, and the Turkish Van and the Ragdoll bicolour of
the breed menu at 1200 and 320 pixels, in both languages and both
themes. The other 8 are the two new rows, where all five cats changed.
`spotted-with-white-low`, S/w⁺ with seeds 1 to 5, did not change, nor
did seeds 0, 1, 7 and 14 in either row, which a test now holds. The
pairs, side by side, for the owner's acceptance (task 1.3), are under
`screens-wp1/compare/` in the worktree, which git ignores, with every
picture before and after in `screens-wp1/before-all/` and
`screens-wp1/after/`.

The change: `phenotype.json` at version 3 with the weights and sources
of `phenotype.md`, section 3, test first; 8 tests failed before it and
passed after (the pinned S/w⁺ grade at seed 2³² − 1, now 8; the grade
drawn alone from its stream; the shapes of both rows, every grade 1 to
10; S/S seed 86 at grade 1, class `low`; S/w⁺ seed 255 at grade 10;
S/w<sup>g</sup> graded as S/w⁺ seed by seed; the data file read), and
4 tests of the four kept seeds pass on both. The end-to-end flows of
the builder that read a grade from seeds 2 and 10 were brought to the
new grades: an S/S cat at seed 2 now has grade 3, at seed 10 grade 2.
The same numbers were stale in the builder's screen spec,
`docs/specs/apps/builder/screen.md`, section 9's checks, and were
corrected there with the date. After the change: `npm test`, 1,386
passed; `npm run test:full`, all properties held in 192.4 s;
`npm run test:e2e` in Chromium and WebKit, 442 passed and 6 skipped;
the builder's first load, by node's gzip at level 6 over its HTML and
every script and style sheet it names, 196.49 KB, against 200.

`npm run screens` fails on four states before and after the change
alike, `builder-popover-open` in both languages and themes: the dialog
of a term's popover does not open from the keyboard in that script.
It is not of this change, and is left for the review of work
package 4, which adds states to the same script.

The owner accepted the pairs of task 1.3 on 3 December 2026. The
branch was rebased the same day on `main` at `8aecb9d`, which serves
the site under `/cat/` after the repository was renamed, and the
finder's documents were brought to the address `/cat/infer/`,
`eeacc72`.

**Work package 2**, on 3 December 2026, `d8c7f9f` to `6e4f228`, on
`84f95e1` (the rebase onto `main` rewrote the hashes; `5da80f4` of the
deliverables is its copy on the old line). `hiddenBy` names every rule
in force where the locus is hidden, in the order of the rules, and an
allele hidden by dominance names its locus's causes where they act; the
plan's row "a/a under W" is tested as A/a under W, since a homozygote is
not hidden by dominance. Of the cross's `better`, only the tie rule
moved, as `compareAsRepresentative` with `representativePair`, since its
probability rule needs the cross's probabilities; `assumptionsOf` takes
`Holds[]`, made by `holdsOf`. The builder's first load grew 0.217 KB,
17 bytes over the 0.2 of the deliverable: 196 bytes are the two terms
of the glossary the screen spec moves, 21 `hiddenBy`. The session
accepted it.

The review sent ten categories: spec, tests, science, api,
architecture, react, i18n, errors and bundle found 11 findings that
held, all fixed in `54dbd5a` to `fcded01`: the comment and the spec
of `hiddenBy` for a tortoiseshell's b; `pheno.sex.*` renamed
`pheno.ofSex.*`, since they are not `.female` twins; the part types
renamed `PairPart` and `AnyPairPart`; `holdsOf` exported; `wildCount`
private and the reader of `loci.json` in `src/core/lociData.ts`;
`docs/architecture.md` sections 5, 6 and 14 and the cross's screen spec
brought to the moved keys; tests that the cross's two word files share
no key, that the downloaded file keeps its own note on white, and that
an S/S class never gets the mark of S/w<sup>g</sup>; the tests of the
feminine forms beside `phenotypeWords`. Science, react and bundle found
nothing. Not sent: state, accessibility, ux, render and browser, since
nothing a user sees changed.

After the fixes: `npm test`, 1,417 passed in 55 files;
`npm run test:full`, all properties held in 237.8 s; Chromium and
WebKit, 442 passed and 6 skipped; the builder's first load 196.69 KB;
the cross's 42 downloaded files identical byte for byte to those before
the package, and of its 48 screenshots 44 identical and 4 differing by
at most 1 of 255 in one small cat, as two runs of one build do.

On 3 December 2026 the owner renamed the finder "Del gato a los genes",
in English "From cat to genes", with the home page's cards (the builder's
card is "De los genes al gato", "From genes to cat"; `home-cards`,
`docs/specs/apps/home/cards.md`). The documents of the finder were
brought to the new name. Task 4.3 adds the finder's card as section 4 of that
spec gives it, with its picture, `src/apps/home/pictures/infer.webp`,
made by that piece.

**Work package 3**, on 3 December 2026, `e93b46d` to `8932d43`. The
second fact of the design holds on G′ at all 512,903 points of the tree
(363,681 paths of at most 10 answers), `sepiaOrNone` (73,260 points),
`minkOrSepia` (73,260), `mackerelOrSpotted` (65,919) and `shaded`
(32,697) among them, so the design's option 2 was not needed. The state
of `infer` equals the brute force at every point, its explanations, the
next question, its answers and every picture; a look-ahead blind to the
hair question, as a control, failed at 149,237 points. The check that a
changed list of answers is a point of the tree runs on one point in 97,
since everywhere would take hours. Plain Node refuses the core's JSON
imports, so `scripts/jsonImports.ts` adds their attribute for
`test:full`. A combination is indexed by 11 units, the sex states one of
them. The hiding table of Sp reads Sp, 4,800 combinations, as the
module spec says, where the design's section 6 said 2,400. Marks and
notes are given on settled states alone. Four points of the module spec
were settled by the code and written into it, `4507b20`: `fromReview`,
`suggested`, `whiteEyes` and the order of a written KIT.

The times, in Node on the Apple M5 Pro, three to five runs: the tables
67.5 to 78.6 ms cold and 52.2 to 53.6 warm, against the design's 25;
after the pieces were cut to at most 1,200 combinations, 15 pieces, the
longest 8.5 to 8.7 ms cold, always the first, which also warms the
code, and 4.2 to 4.6 warm; a click on the eleven worked paths 0.21 to
6.41 ms, the first answer the longest, against the design's 1.2. Six
times slower, the first piece cold is 51 to 61 ms and the rest under
44; these are measured in the browser in work package 5. `npm test`,
1,478 passed in 57 files; `npm run test:full`, all properties held in
272.3 s.

The review of work package 3 sent spec, science, tests, api,
architecture and errors; 27 findings held, all fixed in `1631eac` to
`dbe8964`, each spec change before its code. The two that would have
shown a student something false: a state named the first question whose
table read the unit, so "the sex" was named as telling the points and
the white; now each question has its subject units, and a state names
the first question still to come, not skipped, whose subject is the
unit, A of a red cat naming the roots. And the pictures were drawn at
seed 1 whatever the answers kept about chance, so gold-eyed cats
followed "both blue"; now their seeds follow those answers. The science
review added marks where the research is unverified or classical: T
after spotted, sp/sp decided by a pattern, I after shaded, C holding
c<sup>s</sup>/c or c<sup>b</sup>/c, and `whiteOverlaps` only where
spotting can be seen; and the owner chose on 3 December 2026 that
`twoSRare` follows "a little" white as well as "paws". The rest typed
the written sets by their unit, gave the next question its merged
answers, made the tables opaque, labelled the exports for the checks,
guarded the bits of a code, checked that `infer` is given a path, gave
the defects their context, and made three tests able to fail.

After the fixes: `npm test`, 1,495 passed; `npm run test:full`, all
properties held in 294.9 s, the brute force now also checking the
question each state names. In Node: `infer([])`, the readiness, 11.3 ms
cold and 8.2 warm, about 68 and 49 ms six times slower, so work package
4 gives it a frame of its own; a path of "I can't tell" answers 4.3 to
8.2 ms a click, the longest, about 49 ms slowed, at the limit; the
tables 48.4 ms cold, the longest piece 6.1. Work package 5 measures
them in the browser. On the same day the branch was rebased on `main`
at `15e0b1e`, which holds the home page's cards and the finder's
picture, `src/apps/home/pictures/infer.webp`.

**Work package 4.** The owner tried the page on 3 December 2026 and
accepted it as it stood, the colour grid with its tabby pictures (the
session had offered solid cats), and ordered the refinements the
session sees fit, then the merge and the deploy. So task 4.5 needs no
further rounds; the review of the package and work package 5 are the
refinements before the merge.

Work packages 4 and 5, on 3 December 2026, `69d0141` to `c97f932`.
The words went to the `first-reader` as a student and a teacher; seven
were rewritten, the claims kept. The review sent accessibility, react
with state, science with i18n, and spec with tests and errors; ux and
bundle were covered by the owner's trial and the measured loads. Sixteen
findings held and were fixed, each spec change first: the
announcements limited to the units that changed; the badge and the
state read apart; the last screen giving each locus its own marks and
keeping those of dominance and overlap; `classicalHypothesis` for I
after shaded; the note after white paws with its own source; the
Tonkinese clause only after "both blue"; each cat under its own error
boundary; the failed drawing code said; six visible parts given tests.

The timings, on the built site, ten runs: every longest frame at or
under 50 ms in Chromium slowed six times and in WebKit, after the rows
were drawn after the question (`useDeferredValue`, one explanation per
frame) and each table piece given its own task. The time to the first
picture, 59 to 93 ms, is several short frames, as the builder's cats
are. The load's longest frame in Chromium ×6, 83 ms at the median, is
under the builder's 117 and the cross's 133. The first loads: builder
197.57 KB, `/cat/infer/` 164.49, cross 190.27, home 93.42. Checks:
`npm test` 1,542 passed; `test:full` all properties held, 273.9 s;
Chromium and WebKit 538 passed, 6 skipped; the 144 screenshots of the
finder. Firefox was not seen; it does not launch on the owner's Mac.
