# Plan: the gene pages

This piece gives the site one page per locus, eleven in all, at
`/cat_coat/gene/<LOCUS>/`, and an index of them at `/cat_coat/genes/`,
in Spanish and in English. A page sets the molecular gene, a stretch of
DNA described in one cat, beside the Mendelian gene, the variation
between cats that segregates; it shows each allele's change in the DNA,
the cat of each genotype, why one allele dominates another, and how the
locus works with the others, every statement with how sure it is. The
builder's gene panel links to each page. It serves the cases G1, G2 and
G3 of [`docs/use-cases.md`](../use-cases.md). Written on 2 December
2026, on the branch `gene-pages`, in the worktree
`.claude/worktrees/gene-pages`.

The specs, approved by the owner on 2 December 2026:
- [`docs/specs/apps/genes/page.md`](../specs/apps/genes/page.md), the
  screen, with the design of the pages, the 404 and the lazy drawing;
- [`docs/specs/data/gene-pages.md`](../specs/data/gene-pages.md), every
  text and datum, with its sources and marks of certainty.

`docs/architecture.md` was revised for them on this branch, sections 5
to 9 and 11 to 14, approved the same day. No other change of the
architecture is planned, so this plan is not sent to the
architecture-reviewer.

## What it stands on

- **Used as they are**: the chain, `reactionNorm` and `phenotype` of
  `src/core`, with `LOCI` and `ALLELES` of `src/core/loci.ts`; `planCat`
  and `samePlan` of `src/render`; the `Cat` component of `src/ui/cat`;
  the shell of `src/ui/shell` (error bar, error boundary, page language,
  status region); the language store and `address.ts` of `src/ui`; the
  texts and the glossary of `src/ui/text` (`formatMessage`,
  `AlleleSymbol`, `glossary.tsx`); `TermPopover`, `ExternalLink`,
  `InfoIcon` and `ScreenReaderOnly` of `src/ui/widgets`.
- **Changed**: `describeCat.ts` and `eyeColourName` move from
  `src/apps/builder/` to `src/ui/cat/`, their texts from `builder.json`
  to a new `src/data/i18n/catDescription.json` (`page.md`, the design,
  invariant 2); `GeneSummary.tsx`, whose heading becomes a link;
  `HomeApp.tsx`; `vite.config.ts`, which gains the gene pages and
  `404.html`; `genetics.json` and `genes.json`, "sepia (burmés)";
  `genePages.json` and `glossary.json`, which gain the texts of the gene
  pages; `src/data/i18n/texts.test.ts`, whose check of the `eyes.*` keys
  reads the new file.
- **The research**: sections 10 and 11, and 1, 2, 4, 6, 9 and 12 where a
  text of `gene-pages.md` names them. The texts are taken from
  `gene-pages.md` as written; a text with no source there is not added.

## The design

The design is in `page.md`; what crosses between the layers is this.

- `src/apps/genes/` holds the application: `index.tsx`, the index's
  entry; `loci/<LOCUS>.tsx`, eleven entries of a few lines, each
  importing its locus's two data files and handing them to the shared
  page component; that component and its parts; and the 404's script.
- The data of a locus, typed as `LocusPage` and the interactions as
  `gene-pages.md`, section 1, gives them, are read by `src/apps/genes`
  alone. The builder imports none of them.
- `describeCat(phenotype, texts): string` and `eyeColourName` keep their
  signatures in `src/ui/cat/`.
- A link to a gene page is made by one function of `src/ui`,
  `genePageHref(locus, language)`, from `import.meta.env.BASE_URL` and an
  id of `LOCI`, so that no file writes `gene/C/` by hand (`page.md`,
  section 8).
- The 404's function that finds the page of a wrong address,
  `redirectFor(pathname, search): string | null`, is pure and tested
  alone; `404.html` imports it and `notFound.json` and nothing else.

## The phases

Phases 1 and 2 touch different files and run at once; phase 3 needs
both. Only phase 1 runs the build and Playwright while they run
together.

### Phase 1. The pages, their addresses, and the links to them

Builds `page.md`, sections 1 and 4, and the files, the case of the
address and the 404 of its design:
- `genes/index.html` and `gene/<LOCUS>/index.html` for the eleven ids,
  each with its English `<title>`, and their entries; `vite.config.ts`
  makes the list from `LOCI` and adds `404.html` at the base. A locus
  entry shows, for now, the page's header with the locus's label as its
  heading level 1, from `genes.json`; the index entry shows the list of
  the loci, as links. Phase 3 fills both.
- `404.html` and `redirectFor`: a wrong case, `/gene/kit/`, and
  `/genes/C/`, to the locus's page with the query kept; otherwise the
  page of `notFound.json`.
- `genePageHref`; the builder's summary heading as a link in a new tab,
  as `page.md`, section 4, says, with its test turned round; the home
  page's link to the index, `home.genes.*`.
- `describeCat` and `eyeColourName` moved, with their texts.
- "sepia (burmés)" in `genetics.json` and `genes.json`.
- The tests: the HTML files and the inputs; the case of the links; the
  `redirectFor` cases of `page.md`, section 8; and, in Playwright, the
  small static server that answers a missing file with `404.html` and
  status 404, and the 404 flows through it.
- **The download**, measured on the built site: the C, KIT and O
  stubs, and what the shared code of a gene page weighs; the builder's
  first load, which must not grow.

This phase does not edit `genePages.json`, `glossary.json`,
`sources.json`, `src/data/genePages/` or `src/data/i18n/genePages/`,
which are phase 2's.

Screens: the home page and the builder with the summary's link, in both
languages and both themes; the 404 page.

### Phase 2. The content

Builds `gene-pages.md`, sections 1 to 6, as data, and its section 7 as
tests:
- `src/data/genePages/<LOCUS>.json` and
  `src/data/i18n/genePages/<LOCUS>.json` for the eleven loci, and
  `src/data/genePages/interactions.json`, with the types of section 1;
- the texts of `page.md`, section 6, and of `gene-pages.md`, sections 3
  and 4, in `genePages.json`; the new glossary terms of section 2 in
  `glossary.json`, checked by the glossary's script;
- the data test of section 7, every check it lists, and the test of
  every caption against its cat of `page.md`, section 8, through the
  chain with each cat's seed.

A cat whose caption and phenotype disagree, or a text the research does
not support as `gene-pages.md` writes it, is a stop: the subagent
reports it and does not change the text.

### Phase 3. The page of a locus, and the index

Builds `page.md`, sections 2, 3, 5 and 7: the nine sections of a locus
page in their order, the allele table and its narrow form, the cats of
the typical variation and of the interactions with their captions,
drawn lazily one per frame, the marks of certainty and their legend, the
sources, the external links, the language and the title; the index in
its four blocks. Its tests are the jsdom and Playwright ones of
`page.md`, section 8, with axe. Then the timings of the design, on the
built site, in WebKit, in Chromium slowed ×4 and in Firefox, against
its trigger, and the download of the C, KIT and O pages against the
budget of 200 KB gzipped.

Screens: the C, I, KIT and O pages and the index, in both languages and
both themes, wide and at 320 px.

### Phase 4. The page of explanations, and what the review and the owner changed

Added on 2 December 2026, after the owner read the built pages and the
review began:
- the page of explanations of `page.md`, section 12, and the links to
  it from each locus page and the index;
- from the accessibility review: a placeholder's description hidden
  so that a screen reader does not read it twice; the strand written
  in words, "the minus (−) strand"; the new-tab words of the builder's
  summary heading moved from the link's name to its description, so the
  heading is announced by the locus's name alone, and the test that
  finds it by its exact name;
- from the spec review: tests that fail when the official name or the
  citations lose `lang="en"`, the location loses its number format, the
  builder link loses `?lang=`, the lines on what chance decided go, the
  line "hidden by white" appears on KIT or C, or the lazy drawing's
  margin of one screen changes; errors collected on the index; the
  looks `ticked`, `sepia`, `chocolatePoint`, `tabbyPoint` and
  `redPoint` checked for the colour and pattern their words name;
  `page.md`, sections 3, 5 and 6, brought to the index's line as built
  (`genePages.index.item` with "What is known", and `.itemPlace` for I
  and Sp, whose gene line already says what is known);
- from the React review: when the drawing's code fails to download,
  the next cat to come near tries again (the failed load is not kept),
  the preload after the page loads catches its own failure, and the
  failure is said once, as a download that failed with "reload the
  page", not as an error in the site's code;
- from the errors review: the data files read under the error
  boundary, not while the modules load, so a refused file shows the
  error bar and not a blank page; one boundary per section of a locus
  page and one per cat, so a failure loses that section or cat and the
  rest of the page stays, as section 5 of `page.md` says; the 404
  accepting `Gene`, `GENES`, a trailing `index.html` and a doubled
  slash, without a loop;
- from the ux review: a short list of links to the page's sections
  under the heading, since a locus page is 9,400 to 10,000 px tall on a
  wide screen and 18,500 to 19,600 at 320 px; each row of cats in an
  interaction says what its cats differ at, made from their genotypes
  ("These differ at O"), so two rows under one heading are read as two
  comparisons; the "these cats look the same" line kept with its own
  row; the sources a student reads: only the references, in the order
  of first citation, with no working notes of the research ("section
  10.13", "E-utilities"); numbers in the texts written as the language
  writes them, as `Intl.NumberFormat` writes the positions; the way back
  "Open the coat builder"; the 404 gaining the link to the builder; O's
  deletion in the table naming the assembly its coordinates are on;
  the sepia and mink cats of C checked against their captions;
- from the i18n review: a glossary term and the punctuation after it
  kept on one line, which in Spanish broke ": desde ahí…" onto the
  next line; the Spanish of `T.dominance.1` ("no llevaban ninguna
  copia… o llevaban una"); Ti's Spanish gene name not ending in a
  bracket before the official one, and "Dickkopf" marked as German or
  rephrased; "fase anágena" in `L.dominance.2`; "salmiak" no longer
  marked as English (it is Finnish); the English of
  `genes.C.allele.cb.dominance` and `.cs.dominance` made readable;
- the builder's own data files, read by `lociData.ts`,
  `catPalette.ts` and `phenotype.ts`, read under its error boundary as
  the gene pages' are, so a refused file shows the error bar and not a
  blank page; older than this piece, fixed in it at the owner's word of
  2 December 2026;
- from the render review: an address with a section's anchor,
  `/gene/O/#cats`, lands on that section once the page is drawn (today
  it stays at the top in Chromium and WebKit), which the links of the
  page of explanations and of the section list also need;
- C's row of cats drawn on a/a, with its own sentence above it and
  its looks without stripes (`gene-pages.md`, Decision 15);
- from the tests review: the test of a cat's description fails when
  the description's id points to nothing; the preload after the page
  loads has its test, with fake timers, and the test that a place far
  from the window loads nothing is renamed to what it checks; the
  timing script committed under `scripts/`, so the numbers can be
  measured again; a test that each tortoiseshell cat's visible patches
  hold both colours;
- from the browser review: a printed page, or one saved as a PDF,
  draws every cat still waiting before it prints (on `beforeprint`), so
  a teacher's handout has no empty boxes;
- the fixes of the code review that hold, among them the direction of
  the Ta<sup>as</sup> row, the marks of `genePages.interactions.hiddenBy`
  per locus, the mark of I's location, and the new mark `suggested` of
  `gene-pages.md`, Decision 14;
- `allelesInView` of `src/core` gains the three hidings the chain
  draws and the builder's panel did not say, decided by the owner on 2
  December 2026 (`docs/designs/gene-diagram.md` on the branch
  `gene-diagram`, section 1 and its Open 1): b in an orange male; A and
  a in a red cat without silver; T and Sp in a
  Ti<sup>A</sup>/Ti<sup>+</sup> cat. A cat with W and c/c is not a
  hiding: the owner decided on 2 December 2026, after reading research
  2.1, row 2, that both W and C are shown, and that the panel says the
  cat is "white for two reasons: no pigment cells (KIT) and no enzyme
  (TYR)", each enough alone for the white coat; C also sets the eyes.
  The owner had first chosen W hidden, before that row was shown to
  them. `GenotypeEditor`'s line under a row
  after a press reads the same function, and changes with it. Its spec, `docs/specs/core/genotype-and-reaction-norm.md`,
  changes first, with a test that each is hidden; the builder's panel
  is seen again.

Screens: the page of explanations; the C and KIT pages; the builder's
panel for the three cases; both languages and themes.

## What is left out

The builder's drawing of white spotting shows jagged edges, a hard dark
band across the chest and a stray dark mark on an O/o a/a S/w<sup>+</sup>
calico (seen by the ux review on the O and KIT pages); it is the
builder's drawing, older than this piece, and goes to the render review
and, if it holds, to its own fix.



What `page.md` and `gene-pages.md` leave out, in their last sections:
the "more genes" panel, Ensembl and UniProt links, the eye-colour page,
the breed presets, and the builder's link that holds its cat, after
which the new tab is decided again (`page.md`, Decision 2).

The index as a diagram is a piece of its own, after the builder's row of
four cats, decided by the owner on 2 December 2026: the loci drawn in
the order they act, a lane for the pigment and one for the pattern,
with KIT over both; the two-allele toggles of the builder and a small
cat beside it, so that a locus hidden in that cat is greyed, as the
builder's panel marks it "in this cat, hidden"; each locus a link to
its page; the list of this piece kept under the diagram, for a screen
reader, the keyboard and a narrow screen. That the order of action is
inferred (research 11.3) is said in a note at the foot of the page, not
on the diagram. It needs a short design, since a diagram is a kind of
module the site does not have, then its spec.

## What was done

**Phase 1**, 2 December 2026: 23807b5, 196b1a9, 134d2ba, b824015,
a3399b5, 6957cda. 807 tests; Playwright Chromium 118 passed, WebKit 114
passed and 4 skipped; Firefox does not launch on the owner's Mac
("Could not find profile folder") and runs in CI. Built site, gzipped:
a locus stub 94.67 KB, the 404 4.10 KB, the builder 178.97 KB (176.50
at 20fac54: 0.21 KB for the link and the moved code, 0.71 KB for code
now shared with the gene pages, 1.55 KB for phase 2's glossary terms),
under its 200 KB. `notFound.json` gained `notFound.heading`, `.home` and
`.index`, the 404's heading and links. The stubs use the words of
`home.json` and `shell.json` until phase 3.

**Phase 2**, 2 December 2026: 3586a5b, ea295c3, 2c9c7a1. 293 texts, 91
cats (32 of the typical variation, 59 of interactions), 24 interactions,
26 DNA variants, 15 glossary terms; every caption agrees with its cat
through the chain. `page.md` said 92 cats; the per-page counts give 91,
and it was corrected. Added to the types: `DrawnCat.eyes`, for the eyes
a white cat's drawing must show, and `withoutAlikeLine`, for
`tickedOnSolid`; `src/data/genePages/common.json` holds the marks of the
two shared intros. Every seed is 1; the patches of the nine
tortoiseshell cats are looked at in phase 3.

**Phase 3**, 2 December 2026: 82e75d0, ec169e0, c7afe4c, 89bf9d8, then
104b649, 4ffb7f2, 8b7bcab. The first build was over the budget, 213–215
KB gzipped a locus page and 211 KB the index, because the cat's drawing
and the genotype editor's code came in the first load; the drawing is
now loaded when the first cat comes near or once the page has loaded,
and the gene pages import nothing of the editor. Then: C 177.75 KB,
KIT 177.06, O 176.48, the index 136.84; the builder 180.67 (178.97
before the piece). 849 tests; Playwright Chromium 128 passed, WebKit
124 passed and 4 skipped. The timings are in `page.md`, the design: the
first screen at ×4 passes the trigger by the start of the page, as the
builder does, and was not sent back. The jump to O's interactions, which is cat drawing, took 32–58 ms at
×4, over 50 ms in two of three runs, and goes to the review. The
timings were measured by hand with a script the agent did not commit.
The ten tortoiseshell cats of the data (one on the O page, two each in
the interactions orangeAgouti, orangeHidesBrown, diluteBothPigments and
spottingPatches, one in whiteHidesAll) were looked at and show both
colours; no test checks it. Corrected after the tests review, which
counted ten where nine had been written. The formatter of the texts now reads a ">" that closes no
tag as text, for "G>A".

**Phase 4**, 2 December 2026: 89932a7, 93149f7, 72dce9a, ae0b54e (specs);
8aec7e9, 4b0bf5d, fc1ddc3, 583f188, 6d1e3f2, 2506c2a, 1d9d535, 7511170,
and the screens' commit after them. Every item of the phase, with the
owner's three changes of the day: no status on the index nor under a
locus page's heading, and no visible hint above the builder's editor
(its words kept as the group's description for screen readers); and the
architecture review's seven: `hiddenByWhite` dropped for `allelesInView`,
a test against `loci.json`, the types of section 1, `Seed` and `seedOf`,
one start-up in `src/ui/shell/mountPage.tsx`, `homeHref` and
`builderHref`, the background sentence from the data. 924 tests;
Playwright Chromium 135 passed, WebKit 131 passed and 4 skipped; Firefox
does not launch on the owner's Mac. First load, gzipped, the HTML and
every script and style sheet it names, measured the same way at a26f269
and now: the builder 180.35 → 181.06 KB, C 177.36 → 182.38, KIT 176.67 →
181.78, O 176.09 → 181.11, the index 136.55 → 116.38, the page of
explanations 161.26; under the 200 KB budget. The timings, `node
scripts/timings.ts`, three runs: WebKit, longest task of the opening
15–30 ms but one run of O's first screen, 70–74 ms, and 0–2 ms over a
frame once the drawing's code has come; Chromium ×4, 53–64 ms in every
case, all of them before the drawing's code comes (the page's own start,
React's first render), and no long task once it has: the cats are drawn
under 50 ms. Measured there, the long task after the load event was
React's first render, at 61–63 ms, before the drawing was fetched.
Ta^as is written `c.416=`, `g.94477515=`, `p.(N139=)`, the reading of
"as '=' like M4 and b" (gene-pages.md, section 5, T).
