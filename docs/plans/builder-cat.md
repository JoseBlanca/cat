# Plan: the builder's first piece, the cat drawn from its genotype

This piece gives the coat builder its page, at `/cat_coat/builder/`, in
Spanish and in English. A user chooses the sex-chromosome complement and
the two alleles of every v1 locus, and sees the cat drawn at once. It
was started on 1 December 2026, on the branch `builder-cat`, in the
worktree `.claude/worktrees/builder-cat`, and merged into `main` the
same day, at `261b169`, when the owner asked for it to be published.

## What it gives

The builder as merged shows:
- **the genotype editor**, one compact row per locus, its name and two
  menus that read as the genotype, "A/a", under a row for the sex
  chromosomes, XX, XY or XXY. The rows are grouped in five blocks, sex
  chromosomes, pigment colour, pattern, white and hair, each with a
  background and a heading;
- **the cat**, redrawn on every change, with a description in words for
  a screen reader and one short announcement per action, "The cat
  changed." or "The cat looks the same.";
- **the re-roll button**, "Another cat with this genotype", which stands
  for chance and the genes the builder does not model: the patches of a
  tortoiseshell, the grade of white and the eyes of a cat white by W. No
  seed is printed. When the genotype leaves nothing to chance the button
  is inactive, shown by its colour, with its reason read to a screen
  reader;
- **no choice of eye colour**: where no locus decides the eyes, they are
  gold, with a note that iris colour depends on genes the builder does
  not model; where TYR forces them, a note names the colour and the
  locus;
- **the notes** under the cat, each when it applies: why a white cat is
  white, what sets the eyes, and what is illustrative;
- **the gene panel**, beside the editor on a wide screen, or under a row
  on a narrow one: for the locus the user last changed, hovered with a
  mouse or asked about with the row's info button, a heading, this cat's
  genotype there, one line on the gene and one short line per allele,
  marked "in this cat" or "in this cat, hidden";
- **glossary terms** in the panel's texts, buttons that open a popover
  with a definition and a Wikipedia link in a new tab.

The cases are B1 to B3 and B7 of [`docs/use-cases.md`](../use-cases.md).

Specs, approved by the owner on 1 December 2026, and revised the same
day after phases 4, 5 and 6 as the phases below say:
- [`docs/specs/apps/builder/screen.md`](../specs/apps/builder/screen.md)
- [`docs/specs/ui/genotype-editor.md`](../specs/ui/genotype-editor.md)
- [`docs/specs/core/phenotype.md`](../specs/core/phenotype.md)
- [`docs/specs/render/plan-cat.md`](../specs/render/plan-cat.md)
- [`docs/specs/data/genes.md`](../specs/data/genes.md) and
  [`docs/specs/data/glossary.md`](../specs/data/glossary.md), from
  phase 6;
- section 7 of
  [`docs/specs/core/genotype-and-reaction-norm.md`](../specs/core/genotype-and-reaction-norm.md),
  `withComplement`.

Names, the explanation's words, the link and the language switch are
pieces 2 and 3.

Phases 1 to 4 below were written against the first specs, which showed
the seed and offered an eye colour; phases 5 to 7 were added after the
owner tried each screen, and record what changed.

## What it stands on

The code on `main` at `327d23f`:
- `src/core`: `loci.ts`, `genotype.ts`, `resolve.ts`, `lociData.ts`,
  `result.ts` and `testSupport.ts`, with `loci.json` and `sources.json`;
- `src/ui`: the language store, the address and the error shell;
- `src/apps/home`, the home page;
- `assets/cat/cat.svg`, the three-quarter kawaii cat, and its generator,
  `tools/cat-art/`.

The documents and the specs were renamed on 1 December 2026, and the
code still uses the old names: `resolve` and its `Phenotype` are now
the reaction norm, and the karyotype is now the sex-chromosome
complement. Phase 1 renames the code.

## The phases

### Phase 1: the code follows the new names

A rename only, with no change of behaviour:
- `resolve.ts` becomes `reactionNorm.ts`;
- `resolve` becomes `reactionNorm`, and the type `Phenotype` becomes
  `ReactionNorm`, with the other types the spec names;
- `karyotype` becomes `complement`, and `Karyotype` becomes
  `Complement`;
- the tests, `scripts/full-run.ts`, and every doc comment that links to
  the old spec name follow.

Then `withComplement`, with the spare X, as section 7 of the core spec
says, with its tests, the XXY round trip included.

**Checked:** all of the coding skill's checks, and `npm run test:full`.
The counts must be unchanged: 10,497,600 genotypes and 4,828,896 white
coats.

### Phase 2: the phenotype

What `docs/specs/core/phenotype.md` gives:
- `rng.ts`: mulberry32, with streams per purpose, pinned to the
  spec's literal values;
- `phenotype.ts`;
- `src/data/phenotype.json` and its reader, with the grade table and
  the eye weights.

**Tests:** all those the spec lists, including the statistical checks
from fixed seeds.

### Phase 3: the plan of the drawing

What `docs/specs/render/plan-cat.md` gives:
- `#mask-gloves`, added to the artwork through `tools/cat-art/`, with
  the README of the contract;
- `src/data/palette.json`;
- `planCat` and `samePlan`.

**Tests:** in node. The thresholds and the patch numbers are calibrated
in phase 4, in a browser.

### Phase 4: the screen

What `docs/specs/ui/genotype-editor.md` and
`docs/specs/apps/builder/screen.md` give:
- the `Cat` component and the genotype editor, both in `src/ui`;
- the builder page, `builder/index.html` with `src/apps/builder/`, and
  its texts in both languages;
- the first `tokens.css`, the look the error bar is still missing.

The thresholds of the white and the parameters of the patches are
calibrated against the drawn shares.

**Tests:**
- Playwright: the named genotypes in Chromium and WebKit, the re-roll
  on the same page (the Safari redraw), the share of white per grade,
  axe in both languages, and 320 px;
- jsdom: `Cat`, and two editors on one page.

**Screenshots of the states of the screen spec**, in both languages,
read by the session.

### Phase 5: the compact editor, and no eye choice

Added on 1 December 2026, after the owner tried the first screen. The
specs were revised three times and approved the same day:
- `docs/specs/ui/genotype-editor.md`;
- `docs/specs/apps/builder/screen.md`;
- `docs/specs/core/phenotype.md`;
- `docs/specs/render/plan-cat.md`;
- `docs/architecture.md`, sections 1, 8 and 11.

**The editor:**
- one row for the sex chromosomes, then one row per locus, each with
  its name and a short description, and two React Aria menus. The row
  reads as the genotype;
- each allele's value is read with its name;
- each menu is named after the row's visible label;
- the selected option has a check mark;
- I and Sp say "gene unknown";
- a note shows under a row whose dominance is assumed: Sp always, and
  KIT when S/w<sup>g</sup> is chosen. The note is attached to the row's
  menus, and is announced when it appears.

**No choice of eye colour:**
- `Background` is removed from the core;
- where no locus decides the eyes, they are a fixed gold;
- the eyes under W are still drawn from the seed;
- the page's state is the genotype, the spare X and the seed.

**The seed:** its texts in the new wording, "chance and genes we don't
model". The patches come from early pigment cells and their descendants.

**Locus I:** "silver" in its row and its alleles.

**Tests:** all those the revised specs list. Screenshots of the states
again, in both languages and both themes.

### Phase 6: the editor's blocks, the gene panel and the glossary

Decided by the owner on 1 December 2026. The specs were approved the
same day, after two rounds of spec review and a first-reader:
- `docs/specs/ui/genotype-editor.md`: the blocks, and section 7, the
  gene panel;
- `docs/specs/data/genes.md`, the panel's texts;
- `docs/specs/data/glossary.md`, the terms with their glosses and
  Wikipedia links;
- `docs/specs/apps/builder/screen.md`, the layout and the "on a locus"
  state.

**The blocks:** the rows in five groups, sex chromosomes, pigment
colour, pattern, white and hair, each with a background and a heading.

**The gene panel:**
- it follows an allele or complement change, the mouse entering a row,
  and each row's info button;
- it shows the cat's genotype at the locus, what the molecular gene
  does, and a plain line per allele with a shorter DNA line;
- on narrow screens, the info button opens the same summary under its
  row instead.

**The glossary:** `src/data/i18n/glossary.json`, read through
`{term:id}`. Each term's first use gets its gloss and a Wikipedia link
that opens in a new tab.

**Tests:** all those the specs list. Screenshots of the states again,
in both languages and both themes.

### Phase 7: the summary panel, the popovers and the seed button

Decided by the owner on 1 December 2026, after seeing phase 6. The
specs were revised, reviewed in a third round and approved the same
day, up to `ad3ed21`.

**The panel is a summary.** It shows:
- a heading, which becomes a link once the gene pages exist;
- the cat's genotype at the locus;
- one line on the gene;
- one short line per allele;
- "(assumed)" on the Sp and I lines, and on the S line where it
  concerns w<sup>g</sup>;
- for each carried allele, "in this cat", or "in this cat, hidden" when
  it does not show. This is decided by a new core function,
  `allelesInView(norm, locus)`.

Status, location, dominance and the DNA lines move to the gene pages,
kept in `genes.md` §4.

**The terms are popovers.** A term has colour and a dotted underline,
and opens a dialog with its definition and a Wikipedia link. "Factor"
becomes "Mendelian variation".

**A new-tab link** carries an icon and screen-reader-only text.

**The seed button:**
- no number is printed;
- each press gives another cat;
- when nothing is left to chance, it is inactive, shown by its colour
  only and `aria-disabled`, with the reason given to screen readers;
- the announcement comes through `samePlan`.

**Tests:** all those the specs list. Screenshots of the states again,
in both languages and both themes.

## Left out

- **Names, EMS codes and the words of the steps:** piece 2.
- **The link and the language switch:** piece 3.
- **Presets, export, the cross and the hair drawing:** later pieces.

## What was done

Written after the merge, on 1 December 2026, from the commit messages of
`327d23f..main` and the dated lines of the specs and of
`docs/architecture.md`, section 14. Every phase was done on 1 December
2026. Where a commit did not record a check, none is claimed here. The
browsers named are Playwright's Chromium and WebKit on the owner's Mac;
Firefox was not run locally (`.claude/skills/coding/testing.md`).

### The specs and the plan

- `a6033b1` the draft use cases and specs; `977eaba` and `3e1402f` their
  first and second revisions, after the spec-reviewer (two passes) and a
  first-reader;
- `6326baf` the owner's names for the concepts: the reaction norm, the
  environment, the genetic background and the phenotype, and the
  sex-chromosome complement in place of the karyotype;
- `5c1904c` the specs approved by the owner; `bae87fb` this plan.

### Phase 1: the code follows the new names

- `9eee39a` core: name the chain and the sex chromosomes as the site
  teaches them. A rename with no change of behaviour: the 357 tests
  passed unchanged.
- `c176048` core: `withComplement`, a change of the sex chromosomes that
  loses no X. Ten tests, written first; on a body that returned its
  input, seven failed. 367 tests pass.

### Phase 2: the phenotype

- `845dfe4` core: the seeded generator, mulberry32 with one stream per
  purpose. 24 tests, the raw values of state 1 and the first three
  values of each purpose for seed 1 as the spec pins them; on a stub
  whose generator gave 0, ten failed.
- `ffc461a` data: `phenotype.json` and its reader. 21 tests; on a stub
  that refused everything, 20 failed.
- `d345abe` core: `phenotype`. 40 tests, among them, over seeds 0 to
  9,999, each grade and each outcome under W within 0.02 of its weight;
  on a stub, 32 failed. 452 tests pass.

### Phase 3: the plan of the drawing

- `3dad63e` artwork: `#mask-gloves`. `cat.svg` 127,739 bytes, 745 more;
  two runs of the generator give the same file byte for byte. Seen in
  headless Chromium on a black a/a cat, short and long hair.
- `a919a2b` data: `palette.json` and its reader. 17 tests; on a stub
  that accepted everything, all 17 failed.
- `09acf8c` render: `planCat` and `samePlan`. The patch counts were
  calibrated here rather than in phase 4: with the spec's starting
  values, 16 small and 7 large blobs, the mean coverage of the field
  over seeds 0 to 199 was 0.19 and 0.33, against the spec's 0.45 to
  0.55; 52 small blobs give 0.50 and 13 large ones 0.51. 42 tests; on a
  stub that hid everything, 36 failed. 511 tests pass.
- After an api review: `b7801d3` the spec, and `f5f01fd` the code, so
  that the spare X is null unless the cat is XY. Four of the new or
  changed tests failed before the change.

### Phase 4: the screen

- `ff66022` ui: the `Cat` component, the genotype editor (then radio
  groups), the status region and the first tokens. The jsdom tests were
  seen to fail with the defect put back.
- `f7098a2` data: the thresholds of the white, calibrated on the drawn
  cat, within 2 points of each grade's target share, in Chromium and
  WebKit of Playwright 1.63, at the width of the cat column in a 1280 px
  window; the starting values drew grade 1 as 14.5% and grade 9 as 78.0%
  (Chromium). Palette version 2.
- `d45cf50` builder: the page. The flows in Chromium and WebKit, both
  languages, with axe, the 21 named cats of the plan-cat spec with their
  screenshots, and each grade's share of white within 2 points; the Tab
  order skipped in WebKit, which leaves links out of Tab by default. The
  first load was 159.8 kB gzipped by Vite's count, over the budget of
  150 kB; 8.7 kB of it was `sources.json`.
- The reviews of the phase, and their fixes:
  - `4ae47c0` a mutation review of phases 2 and 3: each new test was
    seen to fail with its mutation in place;
  - `f92f76e` the bundle: the check of the sources of `phenotype.json`
    moves to the data test, and the first load falls to 150.46 kB by
    Vite's count, 152.74 kB with the two style sheets; the owner set the
    budget at 160 kB;
  - `6c118f7` accessibility: the cat's picture stays in view beside the
    editor, since the cat's column measured 765 px in a 600 px window
    (Spanish, a calico with notes); its flows fail without the sticky
    picture and without the scroll margin. `100c368` records the first
    load with its style, 152.87 kB;
  - `37015c5` the error bar announces through the page's one status
    region; `62b4113` the flow counts every announcement, and fails when
    an action is announced twice;
  - `8d9c48d` a step is found by its kind, and `97498d5` the
    description's keys are typed from their unions: renaming any one of
    five keys of `builder.json` fails the type check;
  - `0317b67` the words the code review asked for, "rayado", "al azar",
    "demonstrated" and "de color"; the new flow failed on the tabby
    point before the new entry.

### Phase 5: the compact editor, and no eye choice

- The specs: `bbb7383`, `5a4958e` and `7bf238b`, the third to fifth
  revisions, after the owner tried the first screen; `edd5a60` and
  `20dd4d4` approved; `984f98b` this plan's phase.
- `738c982` artwork: the map of the white is smooth and grows over the
  long coat. Palette version 3, thresholds recalibrated on the
  short-haired cat; half-white pixels 0.1 to 1.6% of the coat at every
  grade, under the 2% the test asks. `cat.svg` 128,191 bytes, 34,910
  gzipped.
- `cd34573` core: no genetic background; the eyes no locus decides are a
  fixed gold. No cat drawn for a seed changes, so the palette's version
  stays.
- `45d19cb` editor: one row per locus with two menus. The jsdom test: no
  two of the 43 menus of two editors named alike.
- `584698c` builder: the notes of the fixed eyes and of the seed in the
  new wording; three new states in the screens script.
- `6284434` flows: the Tab key reaches the home link, the re-roll and
  all 22 menus in order; a typed letter and the arrows on a closed menu
  each give one cat and one announcement; at 320 px the lists of C and
  KIT fit, with options 24 px high at least.

### Phase 6: the editor's blocks, the gene panel and the glossary

- The specs: `f5e9822` the draft, `abfe276` and `5b82ba8` its two
  revisions, `7b974da` the owner's amendments A to C after phase 5
  (amendment C set the budget at 200 kB), `a745976` approved;
  `270d592` this plan's phase.
- `17d6cf9` artwork: no grey ring around a small white spot in WebKit
  (11 pixels of grey 142 on each side of the spot before, none after).
  The long coat is checked against the short one: measured short / long
  in percent, 8.4/8.5 at grade 1 to 81.0/76.5 at grade 10. `cat.svg`
  128,260 bytes, 34,954 gzipped at level 9.
- `d580d89` editor: the rows in five blocks, compact, without the notes
  of uncertainty; at 1280 × 900 the editor went from 637 to 520 px high.
- `9bfe04a` glossary: 25 terms; `scripts/check-wikipedia.ts` found all
  50 titles on both Wikipedias, none a redirect.
- `c319447` `genes.json`: the panel's 70 entries in both languages,
  with their sources.
- `b060a07` the gene panel. Flows in Chromium and WebKit, both
  languages; the check that the panel scrolls by the arrow keys runs in
  Chromium only, since Playwright's WebKit scrolls no focused element
  with them.
- `c5592de` the first load at `b060a07`: 199.10 kB gzipped by Vite's
  count, 0.9 kB under the budget; the panel, `genes.json` and the
  glossary added 11.5 kB to the builder's script.

### Phase 7: the summary panel, the popovers and the re-roll button

- The specs: `07edd62` revised after phase 6, `d919897` the third-round
  fixes, `ad3ed21` approved; `2486757` this plan's phase.
- `07fe0db` core: `allelesInView`. Ten tests and a property over 2,000
  genotypes; `bab5d8c` hides w<sup>g</sup> in S/w<sup>g</sup>, which the
  first rule showed, with two tests more.
- `5ef1aab` `genes.json`: one short line per allele, the dominance kept
  for the gene pages.
- `c257950` the panel as a summary, and terms that open a popover.
- `7f812b2` the re-roll button without the seed, inactive when nothing
  is left to chance.
- `95f35ef` `genePages.json`: the gene pages' texts out of the
  builder's download. The builder's script fell from 109.97 to 107.83
  KB gzipped, and the first load from 201.13 to 198.98 KB, under the
  200 KB budget.
- `ce876d5` the flows of the phase, and the screens script with its
  states. Found here and written into the editor's spec: React Aria's
  popover lays a layer over the page, so a summary that changes under an
  open popover cannot be reached by a pointer or the keyboard; the flows
  send those events directly.

### The merge

- `44ff625` `sources.json` follows the research's sections 11 and 12,
  references R81 to R93.
- `261b169` the merge into `main`, after reviews in every category, on
  the owner's order to publish it.
- `84fb4a1` ci: the deploy job gets `actions: read`, after
  `deploy-pages` failed twice with "No artifacts named github-pages".

The first load as merged is that of phase 7, 198.98 KB gzipped by
Vite's count (`docs/architecture.md`, section 14). The reviews of the
published builder, and their fixes, are on the branch `builder-fixes`.
