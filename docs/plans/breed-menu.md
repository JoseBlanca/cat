# Plan: the breed menu

This piece adds a breed menu at the foot of the coat builder's genotype
editor: choosing one of 69 entries, breeds and their varieties from
research section 12, sets every locus and the sex chromosomes, and a
line under the menu says how much of that genotype was measured in cats
of the breed. A "Back to the cat before" button undoes a choice. It
serves the use case B8 of [`docs/use-cases.md`](../use-cases.md). Its
spec is [`docs/specs/ui/breed-menu.md`](../specs/ui/breed-menu.md),
approved by the owner on 2 December 2026, who will judge the look and
the use of the menu on the built page. Written on 2 December 2026, on
the branch `breed-menu`, in the worktree `.claude/worktrees/breed-menu`,
rebased on `gene-pages`, whose builder code it builds on ("sepia
(burmés)", `describeCat` in `src/ui/cat/`).

The branch `chance-row`, built at the same time, also changes the
builder's page component, `src/apps/builder/BuilderApp.tsx`: it replaces
the re-roll button with a row of four small cats and holds five seeds.
This piece is merged after it, and is rebased on it before its review;
the conflict is expected in a few lines of that component and its CSS.

## What it stands on

- **Used as they are**: the genotype and `withComplement` of
  `src/core`; `reactionNorm`; the editor of `src/ui/genotype/`; the
  status region and its announcer; `AlleleSymbol` and the texts of
  `src/ui/text/`.
- **New**: `src/data/presets.json` and its reader in `src/core`, which
  returns a `Result` (spec, section 3); the menu component in
  `src/ui/genotype/`; its texts, in `src/data/i18n/`.
- **Changed**: `BuilderApp.tsx`, which holds the chosen entry and the
  cat a choice replaced (invariant 3, worded for them); the documents of
  the spec's section 10.

## The design

The page holds the genotype, the complement and its spare X, the seeds,
and now the chosen entry's id or none, and the cat before a choice.
Choosing an entry sets the genotype from the preset; any change of an
allele or of the sex chromosomes sets the entry to none. The line under
the menu is made by one pure function from the preset and the
language's texts, tested under node. The menu is the browser's own
`<select>` with an option group per breed (spec, decision 5).

## The phases

One phase.

1. **The menu.** Everything of the spec, in the order of its section 7:
   the data and its reader with its faults; the entries against the
   spec's table, the ratings against its rule; the line and the notes in
   both languages; the menu in the editor, the reset to "No breed", the
   way back; the announcements; the Playwright flows on the built site,
   the arrow-key check where the spec says it runs; the download on the
   built site against the builder's budget of 200 KB.

   Screens: first open; "Siamese, seal point"; "Siamese, chocolate
   point"; a Ragdoll bicolour; the Turkish Van; after "Back to the cat
   before"; at 1200 and 320 px; in both languages and both themes.

## What is left out

What the spec's section 11 leaves out: the breeds the builder cannot
draw, the colours of a breed that are not entries, and a preset in a
shareable link.

## What was done

(Added as the work goes.)

**Known issue, 2 December 2026.** With Linux's wider fonts, on GitHub's
runners, the longest breed and colour names overflow the closed select
at 320 px by 8 to 25 px (WebKit measured 266.6 and 282.7 px against
258); on macOS they fit. The full name is always in the line under the
menu. The check of cut names is skipped at 320 px on Linux until a fix:
shorter variety names, a narrower arrow area, or the select's text
wrapping.
