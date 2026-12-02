# Plan: four other cats under the cat

This piece replaces the builder's re-roll button, "Another cat with this
genotype", with a row of four small cats of the same genotype under the
main cat, shown only when the reaction norm leaves something to chance.
Pressing a small cat swaps it with the main cat; "Four other cats" draws
four new ones. It serves the case B2 of
[`docs/use-cases.md`](../use-cases.md), as amended. Its spec is section 9
of [`docs/specs/apps/builder/screen.md`](../specs/apps/builder/screen.md),
approved by the owner on 2 December 2026, with the first cat kept the
wild type (section 7). Written on 2 December 2026, on the branch
`chance-row`, in the worktree `.claude/worktrees/chance-row`, which is
rebased on `gene-pages`: the builder's code there has `describeCat` in
`src/ui/cat/` and the gene panel's heading as a link, and the piece is
merged after the gene pages.

## What it stands on

- **Used as they are**: `reactionNorm` and `phenotype` of `src/core`;
  `planCat`, its `seeded` list, and `samePlan` of `src/render`; the
  `Cat` component and `describeCat` of `src/ui/cat`; the status region
  and its announcer of `src/ui/shell`; `Button` of `src/ui/widgets`.
- **Changed**: `src/apps/builder/BuilderApp.tsx` and its CSS, which hold
  the seeds and lay the row out; `src/ui/randomSeed.ts`, which gains
  `randomSeeds(n)`, five or four seeds in one call (section 9, "The
  seeds"); `builder.json` and `ui.json`, whose re-roll texts give way to
  the row's; `catNotes.ts`, whose gold-eyes note loses the button.
- **Documents** changed with the code, as section 9, "Other
  documents", lists: `docs/architecture.md`, sections 1, 8 and 11;
  `docs/specs/core/phenotype.md`, section 2; `docs/specs/render/plan-cat.md`,
  sections 5 to 7. None changes a layer, an interface or an invariant,
  so this plan is not sent to the architecture-reviewer.

## The design

The page holds the genotype and five seeds, once (invariant 3, worded
for five seeds); the main cat and the four small cats are derived from
them on every render, each through the chain. A swap exchanges two
seeds; "Four other cats" replaces the four; a change of genotype keeps
all five. The text a screen reader hears for a small cat is made by one
pure function from its plan's `seeded` list and the language's texts,
tested under node. Each small cat is a `Cat` inside a button, with its
own copy of the artwork, as `plan-cat.md`, section 6, allows.

## The phases

One phase: the piece is a few hundred lines in one page.

1. **The row.** Everything of section 9, in the order of its "How it is
   verified": the seeds and `randomSeeds`; the swap and "Four other
   cats" in the state, under node; the screen-reader text of a small
   cat, every part, both languages, odd eyes; the row, its line and its
   "Why?", shown only when `seeded` is not empty; the sizes and the
   wrap; the announcements; the Playwright flows on the built site with
   their literal seeds, among them the WebKit test that the white is
   redrawn after a swap and after "Four other cats"; the timings of
   "The cost of drawing five cats", in WebKit and in Chromium with the
   CPU slowed ×4, and the fallback only if they pass 50 ms; the
   documents above.

   Screens: first open (no row); W/w<sup>+</sup> (eyes); S/S (grades);
   a calico; a swap; at 1200, 832 and 320 px; in both languages and both
   themes.

## What is left out

The seed of the main cat in a shareable link, which is the builder's
piece 3 (`docs/architecture.md`, section 8). The breed menu, specified
in parallel on the branch `breed-menu`, which adds a control to the
genotype editor and is merged after this piece.

## What was done

On 2 December 2026, on the branch `chance-row`, in one phase.

**Commits**: `0f2dbb9` the five seeds, the swap and the words of a small
cat, in node; `b00bc63` a cat drawn inside a button; `ee44725` the row
on the page, its flows and screens; `bbb898b` the documents of section
9, "Other documents"; `04d5495` the owner's change to the spec, below;
`ef9bdd1`, `45aa050` and `41a333a` the notes inside "Why?";
`0ce31ea` the focus ring of a small cat on the dark stage (1.32:1
before, a token of its own now) and the two sentences that describe the
buttons hidden from reading mode; `d98aa35` the pressed toggle kept in
place on every change of the genotype.

**Checks**, at `d98aa35`: format, types and lint clean; `npm test` 866
passed; the flows 286 passed and 4 skipped in Chromium and WebKit on
the owner's Mac. Firefox did not start there ("Could not find profile
folder"): its flows were not run, and the screen was not seen in it.

**Sizes**: the builder's first load, gzipped, from 180.67 KB to 181.20
KB, against the budget of 200 KB.

**Timings**: in section 9 of the spec, "The cost of drawing five cats":
every action under 50 ms in Chromium with the processor slowed ×4 and in
WebKit, so the fallback was not built.

**The owner's change**, after trying the row on 2 December 2026: the
notes of the cat go inside "Why?", after its text, when the row shows;
with no row they show under the cat (section 9, "The notes inside
Why?").

**Decided by the session**: the scroll correction is kept. On one
column a press of a toggle that adds the row, or a note inside an open
"Why?", pushed the toggle down, out of the window on a phone (WebKit has
no scroll anchoring for the row; Chromium did not anchor for a note, 71
px at 320 × 568). The page now scrolls by what the pressed control
moved, after every change of the genotype, so the toggle stays in view;
the row appearing under the pinned cat is said by the announcement.

**Found on the way**: the test of a redrawn white that measured the
share alone passed in WebKit with the mask left stale; the flows now
compare untouched screenshots too (`plan-cat.md`, section 7). The
screens script's `builder-popover-open` fails, waiting for a dialog;
it does not touch the row, and was not checked on `gene-pages`.
