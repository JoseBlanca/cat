---
name: designing
description: How a design is made in cat_coat, the argument for how a new piece fits the architecture or how the architecture changes for it. Use it for the first design, docs/architecture.md itself, before any code; before the spec of a piece that adds a kind of module, changes an interface between layers or an invariant of docs/architecture.md, or changes what the site depends on; when the owner asks for a design; and when a spec, a plan or a task finds that the architecture does not fit. A design goes to the architecture-reviewer subagent, then to the first-reader, then to the owner.
---

# Designing

A design decides how a new piece fits the architecture of the
applications, or how the architecture changes so that it fits. It is an
argument for a choice: the problem, the options with what each costs,
and why one was taken. It is not a spec. The spec says what a part has
to do and is written against the architecture, so the architecture has
to be settled first.

The owner asked for this step in popnei_web on 24 September 2026, and
for a design to be reviewed before the work goes on; it was carried over
on 1 December 2026. The costs that belong to the web, a larger download,
a frozen page, a browser of a school that lacks a feature, are for the
design and its reviewer to catch; the owner will not.

The prose follows the `writing` skill, which is read first.

## The first design: `docs/architecture.md`

No code exists on 1 December 2026, and no architecture. The first design
is `docs/architecture.md`, written from the domain spec, the research
and the stack the owner decided on 1 December 2026: TypeScript, React 19
with React Aria Components, Vite with one page per application, Vitest,
Playwright, ESLint and Prettier; Spanish and English from the first
version, with every text in data files; no server, no web worker
expected, no D3 or three.js for now. It holds:

- the layers and what each may import, starting from the table of the
  `coding` skill, and the folders;
- the invariants below, confirmed or changed;
- the data files, what each holds and who reads it;
- how a page is made, how the applications share the core, and how the
  site is built and deployed;
- how the language is chosen and kept, and whether the state of a page,
  a genotype, a sex and a seed, can be put in a link;
- how the artwork of `assets/cat/` reaches the page;
- the dependencies, each with what it gives and why it was taken, and
  the browsers supported.

It is reviewed and approved as any design, below.

## When a design is needed

The test is whether the change fits a slot that `docs/architecture.md`
already has, with its interfaces and its invariants as they are. The
slots will be named there; the expected ones are a locus or an allele
added to the data, a step of the chain, a naming table of a registry, a
layer of the cat, a screen of an application, and an application that
reads the core as the others do. A change that fits needs no design: go
to the spec, as the `writing-specs` skill says. A design written for a
change that fits is a document nobody needs.

The invariants the first design starts from, which the rest of the code
will rely on without checking them again:

1. **The genetics is pure and draws nothing.** `src/core` turns a
   genotype into its reaction norm, what its genes give when they
   interact, with the steps of the explanation; the reaction norm, the
   environment (a seed) and the genetic background (the eye colour the
   user chooses) into a phenotype, one cat, and its name; and two
   genotypes into the offspring of a cross, all as plain data (the names
   are the owner's, `docs/architecture.md`, section 1): no DOM, no
   React, no colour value, no text in a language. The drawing and the
   words are made from that data elsewhere. So the genetics is tested
   alone, against the naming tables and the Punnett squares, and the
   look can change without touching it.
2. **The layers import as `.claude/skills/coding/SKILL.md` allows**, and
   no application imports another: what two need is in `src/core`,
   `src/render`, `src/data` or `src/ui`.
3. **One source of truth.** What the user chose, the genotype with its
   sex chromosomes, the seed, the eye colour, is held once per page; the
   reaction norm, the phenotype, the name, the
   explanation and the drawing are derived from it on every change and
   never kept. A copy kept would show a cat and a name of two different
   genotypes.
4. **The same seed gives the same cat, in every browser.** What is drawn
   at random, the patches of a tortoiseshell, the white of a spotted cat,
   the kittens of a litter, comes from the seeded generator of the core,
   with a stream of its own for each purpose, and from nothing else.
5. **Every text a user reads is in the data, in Spanish and in
   English.** No text is written in the code, and none exists in one
   language alone.
6. **Every claim of genetics a user reads has its source** in
   `docs/research/cat-coat-genetics-research.md`, and what the research
   holds uncertain is shown as uncertain.
7. **A static site, served whole by its host.** No server, no request to
   another origin, every address relative to the base `/cat_coat/`.

A design is needed when a change:

- adds a kind of module that the architecture does not have;
- changes an interface between layers: the model of the loci that the
  core reads, the reaction norm and the phenotype the core gives, the plan of the drawing that
  `src/render` makes, the format of the texts;
- changes one of the invariants above;
- changes what the site depends on: a dependency, a capability asked of
  the browser or of the host;
- or when the owner asks for one.

The cases expected so far, each of which needs a design:

- **Linkage in a cross.** The research gives KIT and FGF5 about 33 cM
  apart. Modelling it changes how gametes are made for two loci at once,
  and the ratios stop being exact fractions; the core's model of a cross
  and what the screen says about exactness both change.
- **A genotype in a link.** A teacher who sends a cat to a class sends a
  link, and once links are out the format of the link cannot change
  without breaking them.
- **The cross simulator's chart.** A bar chart of the offspring is a
  module the architecture does not have, and a library for it is a
  dependency.
- **A calculation that freezes the page.** The domain spec draws 10⁵
  offspring when a cross has too many classes; if that takes longer than
  a frame on a school's laptop, it moves to a web worker, which the
  architecture does not have.
- **The problems for class**, if they keep what a student has answered:
  where it is kept, and what is lost when the tab is closed.

When in doubt, write the problem and the options in ten lines and show
them to the owner: that is a design, and a short one is enough when the
choice is easy.

## What a design holds

In this order, each part as long as it needs and no longer:

1. **The opening.** What it decides, the date, its state, draft or
   approved by the owner with the date, and the sections of
   `docs/architecture.md` it touches.
2. **The problem, and what forces it.** What the user needs, in the
   words of the domain spec and the use cases, and what in the
   architecture, in the genetics or in the browser makes it more than a
   new slot filled.
3. **The options**, at least two, the architecture as it stands among
   them when it can be made to work. Each with what it gives and what it
   costs, in the same units on both sides, as the writing skill asks of
   a trade-off. One option is not a design: the reader cannot tell
   whether the choice follows or was the first idea.
4. **The choice and its reason**, and what would have to be true for
   another option to win.
5. **The invariants.** Which of them it keeps, and which it changes. For
   each one it changes, the code that relies on it and how that code
   changes, each module named.
6. **How it will be tested, and what would prove it wrong**: the check
   that fails if the choice is wrong, and the observation, in a spike or
   in the code, that would send the design back.
7. **What is hard to undo**: the format of a link that teachers share, of
   a data file, a dependency others build on, a URL.
8. **The costs of the web**, below. Each one is written, with its number
   when there is one, or said to be none.
9. **Open points** for the owner, each with a recommendation.

### The costs of the web

The owner cannot judge these, so the design states each, as what a user
would see:

- **Download size**, before anything shows: what a page loads first, its
  JavaScript, its artwork and its texts in both languages, gzipped, and
  what is loaded later. A class on a school's network opens the page
  thirty times at once.
- **The page frozen.** Work on the main thread blocks every click and
  key until it ends. A task that grows with the input, the classes of a
  cross, the draws of a litter, is measured on the built site, and moved
  out of the way when it takes longer than 50 ms, the length of a long
  task in the browser's own measure.
- **The browsers.** The floor is set in `docs/architecture.md`; until the
  owner sets it, the one of popnei_web, Chrome and Edge 111, Firefox 115
  and Safari 16.4, decided there on 24 September 2026. The tablets of a
  school may be older. An API newer than the floor, looked up in MDN's
  compatibility table, is a cost or a reason to raise the floor, which
  is the owner's to decide.
- **What GitHub Pages does not allow**: no code on the server, no HTTP
  headers of our own, and no file loaded from another domain.
- **Accessibility**, WCAG 2.2 at level AA: a new way to act has a way for
  the keyboard (success criteria 2.1.1 and 2.5.7), and what it tells the
  user is not carried by colour alone (1.4.1), which matters in an
  application about colours.
- **What is lost when the tab is closed**: what the user chose, and what
  a link or the browser's storage keeps of it.

### Measuring before choosing

When the choice turns on a number nobody has, the time of 10⁵ draws of
the chain in Safari, the size of the artwork, measure it before choosing.
A spike is small and thrown away: it lives in the session's scratchpad or
in a worktree of its own, it is never merged, and what it leaves is the
number in the design, with what it was measured on, as the writing skill
asks. A measurement that closed an option stays in the design, because
the next person would try that option again.

## Where it goes

- **A change to the architecture** is a revision of
  `docs/architecture.md` itself, dated in its opening, with a paragraph
  "What was revised" at the end of the section it changes: what the
  previous version said, what replaced it, who decided and when, and the
  reasons with their numbers. The options not taken and the measurements
  go there too, in a few lines, so that the architecture stays the one
  place a spec is written against.
- **A design for one piece that does not change the architecture**,
  where the choice was still worth arguing, goes in
  `docs/designs/<topic>.md`, and the architecture points to it from the
  section it concerns when a reader of that section would need it.

## The order

The design, when one is needed; the `architecture-reviewer` subagent;
the `first-reader` subagent; the owner approves, and the opening of the
design, or of the revised architecture, then says approved, with the
date; then the spec, its revision, the plan and the code. Until it is
approved, a revision of `docs/architecture.md` exists only on the branch
of the design, so that `main` always holds the architecture the code is
built against; the owner's approval is the merge. The design goes before
the spec because the spec is written against the architecture, and a
spec written against an architecture that is about to change is written
twice.

When a spec, a plan or a task finds that the architecture does not fit,
the work stops there and comes back to this skill. A spec or a task that
works around the architecture leaves an invariant broken where nobody
will look for it.

## The review

The writer of a design cannot see what they left out, and the owner
cannot see the costs of the web. So the design, or the revised
`docs/architecture.md`, goes to the `architecture-reviewer` subagent, with
a fresh context, its path, the sections of the architecture it touches,
and what the owner has already decided.

The session evaluates each finding as the `code-review` skill does: it
checks it, and decides that it holds, with the fix, or that it does not
hold, with a reason the reviewer would accept. A finding about a cat and
a name that can disagree, or a page that freezes, is not set aside on a
doubt. Then the first reader, then the owner, told which findings were
not fixed and why, a line each, and which questions the reviewer left
for them.

## When a design is sent back

As in the writing skill: the design is corrected, and so is this skill,
where the principle that allowed the failure stands. A new kind of
change that needed a design and was not caught by the test above goes
into the list of cases.
