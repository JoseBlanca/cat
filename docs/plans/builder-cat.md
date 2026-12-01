# Plan: the builder's first piece, the cat drawn from its genotype

This piece gives the coat builder its page. A user chooses the
sex-chromosome complement and the alleles of every v1 locus, and sees
the cat drawn at once. The page shows a seed with a re-roll button, and
offers an eye colour wherever no locus forces one. Started 1 December
2026, on the branch `builder-cat`, in the worktree
`.claude/worktrees/builder-cat`.

## What it gives when it is done

At `/cat_coat/builder/`, in Spanish or English:
- the genotype editor, one row per locus, and the sex chromosomes;
- the cat, redrawn on every change;
- the seed, the re-roll, and the eye colour when it is free;
- the notes on what is illustrative;
- the description of the cat for a screen reader, and the short
  announcements when it changes.

The cases are B1 to B4 of [`docs/use-cases.md`](../use-cases.md).

Specs, approved by the owner on 1 December 2026:
- [`docs/specs/apps/builder/screen.md`](../specs/apps/builder/screen.md)
- [`docs/specs/ui/genotype-editor.md`](../specs/ui/genotype-editor.md)
- [`docs/specs/core/phenotype.md`](../specs/core/phenotype.md)
- [`docs/specs/render/plan-cat.md`](../specs/render/plan-cat.md)
- section 7 of
  [`docs/specs/core/genotype-and-reaction-norm.md`](../specs/core/genotype-and-reaction-norm.md),
  `withComplement`.

Names, the explanation's words, the link and the language switch are
pieces 2 and 3.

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

(Filled in as the phases are done.)
