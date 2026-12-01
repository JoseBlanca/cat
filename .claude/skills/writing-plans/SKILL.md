---
name: writing-plans
description: How a plan of work packages is written in cat_coat. Use it when writing or revising a document under docs/plans/ for a piece that the building skill calls large, which turns approved specs into work packages with deliverables that can be checked, each made of tasks that a subagent can carry out, and with room for the owner to try a screen and ask for changes. A small piece has the short plan of the building skill instead, which carries out the work packages of this one as its phases.
---

# Writing plans of work packages

A plan turns specs that are settled, revised and approved by the owner
with every open point answered or given a meanwhile, into the order of
the work. It says what is built first and what after, in which pieces,
and how we will know that each piece is done. It is carried out by the
`building` skill: a coordinator that sends each work package to a
subagent, checks what comes back, has it reviewed, and goes on to the
next one, so a plan has to be something that can be run that way.

Most pieces are small and have the short plan of the `building` skill.
This skill is for a piece that skill calls large: more than three phases,
a mistake that would give wrong names or ratios in many cases no screen
shows, or the owner's request.

A plan decides nothing about the design or the genetics. When writing it
shows that a spec left something open, the question goes back to the
spec, as an open point for the owner, and the plan waits or is written
around it.

The prose follows the `writing` skill. A plan lives in
`docs/plans/<name>.md`. The name says what it builds, in lower case with
hyphens, `builder-first-loci`, `cross-exact-ratios`, and it is also the
name of the branch.

This skill is popnei_web's, carried over on 1 December 2026 before any
code of cat_coat existed, and is to be revised after the first plan has
been run with it.

## No filler

The number of lines is not the measure of a plan. Filler is. A plan has
as many lines as the orchestrator and the subagents need, and none
besides.

The test for a sentence: would the orchestrator, or the subagent that
gets the task, do something different without it? What fails that test
is filler. The usual kinds: what repeats the spec, whose rules, states
and wording the plan points at, because a copy is wrong as soon as the
spec changes; what a task repeats from its work package; a part that is
there because the shape below has a place for it.

## Before writing

- The specs the plan builds from exist, have been through their
  revision, and are approved by the owner, as the `writing-specs` skill
  ends. Everything a task builds has a spec behind it. When a task would
  sit on something with no spec, or a spec too thin to build from, the
  session tells the owner what is missing, and the plan has it as
  something that has to be in place. A plan does not stand in for a
  spec.
- Where the change needed a design, as the `designing` skill says, the
  design is approved by the owner too, and the plan builds on it.
- The open points of those specs are answered by the owner, or each has a
  "meanwhile" that the work can follow. For each one that is not answered
  the plan says which task the answer would change.
- Read the specs, the sections of the research and of
  `docs/architecture.md` they stand on, and the code that exists. A plan
  written without looking at the code plans work that is done, or builds
  on something that is not there.
- Make the sketch the `writing` skill asks for. For a plan, its points
  are the breakdown: the work packages in order, each with what it gives,
  what it stands on and the number of tasks you expect, the reason for
  the order, and what is left out.
- Show the owner the breakdown before the plan is written, as a reply in
  chat. The question is whether the pieces are the right size and in the
  right order, and which screens they want to try before accepting them.
  The owner corrects ten lines faster than a finished plan.

## Work packages

A plan is split into work packages, and a small plan can be one. A work
package ends with something that exists and can be checked, and leaves
the application in a state that works, with every check of the `coding`
skill passing, whatever comes after.

The work is split the way `docs/architecture.md` splits the code, so a
work package is usually one of these:

- **A part of the genetics core**: steps of the chain, the naming of a
  registry, the cross, the seeded generator. Plain TypeScript with no
  DOM, checked with Vitest alone, against the naming tables and the
  fractions worked by hand that its spec holds. It is where a mistake
  teaches something false and no screen shows it, so its deliverables
  are the rows and the cases of its spec.
- **A data file**: the loci with their alleles and sources, a naming
  table, the texts of a screen in both languages, the presets. Checked by
  the tests that read every data file against its format and against the
  others (`.claude/skills/coding/core.md` and `i18n.md`).
- **A part of the drawing**: layers, masks and the plan of the drawing in
  `src/render`, checked with Vitest over the plan and in Playwright over
  the drawn cat and its export.
- **A screen, or an application's page**: under `src/apps/<app>/`, built
  from its screen spec, ending in a Playwright flow and the screenshots.

A part of the core that stops before the screen says so, and says which
work package shows it. A plan that builds every step of the chain first
and the screen last shows the owner the first cat at the end, when a
misreading of the research is in all of them.

Put first the work package that would change the plan if it failed: the
artwork recoloured by custom properties in the three engines, a mask that
must line up on two silhouettes, before the loci that would sit on it.

When the code that exists makes the new work hard, the change to that
code is a work package of its own, before the ones that need it. It
changes nothing the user sees, and its check is that the tests that were
there pass untouched.

Each work package has:

- **What it gives**, in a sentence or two, in the words of a user of the
  application: what they can do when it is done. A part of the core says
  it in the words of the work package that will show it.
- **Its deliverables, each with the way to check it.** The check can be
  run and can fail: the Vitest tests of a part of the spec, named by that
  part; a Playwright test with what it does and what it reads on the
  screen; a build that produces a file. "The cross works" is not a
  deliverable. "The Vitest tests of 'Dihybrid crosses' in
  `docs/specs/core/cross.md` pass, eleven of them, the 9:3:3:1 of B/b D/d
  × B/b D/d among them" is. The numbers stay in the spec. A check fails
  on the commit the work starts from, because the thing is not there
  yet. A test runner that selects nothing can still exit with 0, so a
  check names its tests or says how many have to run, and the count is
  read from the summary line: `npx vitest list` and
  `npx playwright test --list` print what would run. A check that is true
  before the work checks nothing.
- **What it stands on**: the work packages before it, and what has to be
  in place outside the plan, the artwork of `assets/cat/` among it.
- **Its tasks.**
- **What could go wrong**, when something is known: the part of the spec
  that is thinnest, the feature of SVG that WebKit draws otherwise, the
  locus whose phenotype the research leaves UNVERIFIED. The orchestrator
  reads this to know where to look.

### A work package with a screen

A work package that changes what the user sees has two more
deliverables, because its tests cannot tell whether the screen is right:

- **The screenshots of the screen in each of its states**, taken in a
  real browser by `npm run screens`, in both languages and both themes,
  as `.claude/skills/coding/testing.md` says. The states are those the
  screen spec lists. They are reviewed by the `ux`, `i18n` and
  `accessibility` reviewers of the `code-review` skill.
- **The owner accepted the screen.** The owner does not review the code,
  but they are the teacher who decides whether the screen is right, and a
  screen is judged by using it. So a work package with a screen ends when
  the owner has looked at the screenshots or at the running application
  and said it is accepted, and the screen spec says what the screen now
  is.

Between the two lies the loop in which the owner tries the screen and
asks for changes. It is part of the plan, not a deviation from it, and
the plan gives it its place:

- The plan says which screens the owner will try, as the breakdown
  settled, and the orchestrator stops there for them. It is the one stop
  that is planned. The work packages that do not stand on the screen go
  on meanwhile.
- A change the owner asks for goes into the screen spec first, then into
  the code, and each round is a task with its own commit and its
  screenshots taken again. The spec and the screen never disagree at the
  end of a round, so that the next session builds from a spec that is
  true.
- A round changes the screen: `src/apps/`, `src/ui/`, the styles, how
  the cat is drawn. A change that reaches `src/core`, the data of the
  loci or a claim of genetics is not a round: it goes back to the specs
  and their revision, and becomes a task or a work package of its own.
- The plan says how many rounds it expects, two by default. More rounds
  are not a failure; they are said in the report, because they size the
  next plan.
- The review of the `code-review` skill is run on the screen that was
  accepted. When a round after the review changed the markup, the
  `accessibility`, `react`, `i18n` and `ux` reviewers are run again on
  it.

## Tasks

A task is a natural part of its work package, one a person would also
name as a unit: the step of the chain for C and its tests, the naming
table of FIFe, the white mask. It is the unit given to a subagent, which
starts with nothing but the skills, the specs and the plan: the
orchestrator tells it which task is its own, and it reads the whole work
package in the plan. So a task is a few lines and repeats nothing of its
work package. It:

- says what is built and where, the module and the files;
- names the part of the spec it is built from, by its heading, and by the
  path too when the plan builds from more than one spec;
- says which deliverables of the work package it serves, by their
  numbers;
- says what it needs from earlier tasks;
- is between an hour and a day of a person's work. A smaller one is part
  of its neighbour, because a subagent costs a prompt, a run of the
  checks and an entry in the report.

A task whose failure would be silent, a dominance written the wrong way
round, a step of the chain out of its order, is its own task with its
own commit, and says which check guards it.

Tasks that touch different files and do not need each other are marked
as able to run side by side, and so are two work packages when neither
stands on the other. The rest run in order.

## The shape of the document

1. The opening: what the plan builds and from which specs, the date, and
   the state, draft, approved by the owner, under way or done.
2. In and out: what is built, and what a reader could expect and is not,
   with where it goes. The open points of the specs that are not
   answered go here, each with the task its answer would change.
3. What has to be in place before the first task, in a form that can be
   checked: the version of node, which of the checks of the `coding`
   skill exist yet and which are reported as not there, the artwork.
4. The work packages in order, each with the parts above. Work packages
   are numbered and tasks are numbered inside them, 2.3, with a box that
   the orchestrator ticks: `- [ ] 2.3 The step of the colourpoint`. The
   stop for the owner to try a screen is a box too: `- [ ] 3.4 The owner
   accepts the screen of the builder`.
5. How the whole plan is checked at the end, when that is more than the
   sum of its work packages: every row of the naming tables through the
   screen, the built site served under its base.
6. What was done, added as the work goes, as the `building` skill says
   of its short plan.

A plan says what and in what order, not how. It holds no code and no
signatures, which are in the spec, and no reasons of the spec, which it
points to.

## Before handing it over

- Every task names its spec item by the heading of the part. A task with
  nothing of a spec behind it is a gap of the spec or work nobody asked
  for.
- Every deliverable has a check that can fail, and its numbers are in the
  spec. Every check was run on the commit the work starts from and failed
  there, or the plan says why it could not be run.
- Every work package with a screen ends at the owner's acceptance, with
  its screenshots and its rounds.
- Read it for filler, sentence by sentence, with the test above.
- Could a subagent that reads only one task, the specs and the skills do
  it? Read two tasks that way.
- Nothing in the plan decides what a spec left to the owner.
- The plan goes to the `first-reader` subagent, as any document, read as
  the orchestrator that will run it, with questions of this kind: what is
  the first thing to do, how do I know work package 2 is done, what do I
  do if a mask does not line up in WebKit.
- The owner approves the plan before it is run.
