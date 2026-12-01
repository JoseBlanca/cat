---
name: code-review
description: How code is reviewed in cat_coat and what is done with the findings. Use it after each phase of a piece is committed, as the building skill says, and before it is reported as done, or when the owner asks for a review of a commit, a branch or a module. The session that asks for the review sends one reviewer subagent per category, each with a fresh context, then evaluates every finding and fixes the ones that hold.
---

# Code review

The writer of a piece of code cannot review it, for the same reason the
writer of a text cannot: they know what it was meant to do and read that
into it. So the review is done by subagents that start with nothing but
the code, the spec of the piece, its plan, its use case and the `coding`
skill, one for each category below, and the session that wrote the code,
or that the owner asked, is the orchestrator: it sends them out, and
then it acts on what they find.

Code review is the third of the owner's three stages for every piece,
after planning and coding. The owner knows the genetics and will catch a
wrong name on the screen; they will not catch that a dialog traps no
focus, that a mask of one cat cuts another, or that a feature is missing
in Safari 16.4. So the categories include the web ones that nobody else
in the project would catch, and those are not optional; and one
category, `science`, checks what the applications teach against the
research, since a student will believe it.

Carried over from popnei_web on 1 December 2026, where it was ported from
popnei on 24 September 2026 and revised by two months of reviews. The
categories are to be revised after the first pieces, with the findings
that they give.

## Before sending the reviewers

1. Fix the scope: a commit or a range of commits, and from it the files
   and the functions that changed. The review is of what changed and of
   what calls it and is called by it. A defect seen elsewhere goes at the
   end of a reviewer's report as seen outside the scope, unless it shows
   a wrong name, ratio or claim to the user, and then it is a finding
   like any other.
2. Find what the change was meant to do: the spec of the piece, its plan
   and the phase, and the use case of `docs/use-cases.md` it serves. A
   reviewer needs them to tell a defect from a decision.
3. Run the checks of the `coding` skill once and keep the output: the
   format, the types, the lint, Vitest, Playwright, the build with the
   sizes of its files. A reviewer does not spend its time finding what
   ESLint prints.
4. For a change to a screen, have the screenshots of its states, in both
   languages and both themes, as the plan lists them, and their paths.
5. Note what the reviewers cannot know from the code: an open point the
   owner has answered, what the owner asked for in a round of a screen,
   a later phase that will add what looks missing. Most wrong findings
   come from missing context, and a line in the prompt avoids them.

## The categories

Each is described in `categories.md`, beside this file, with what to
look for, the evidence a finding needs, and what is not a finding. Send
every one that applies.

| category | applies when |
|---|---|
| `spec` | always: the code against the spec of the piece, its plan and its use case |
| `tests` | always: whether each test can fail, and the numbers the change claims |
| `science` | the change touches `src/core`, `src/data`, or any text about genetics: the claims, the names, the ratios, the badges against the research |
| `state` | the change touches a screen or the state of an application: anything that could show a cat, a name and a text of two different choices |
| `errors` | always: what the user sees when a link, a data file or the export fails |
| `api` | the change adds or alters types, names, defaults, the format of a data file, or comments |
| `architecture` | the change crosses the layers of `docs/architecture.md`: core, render, ui, apps, data |
| `react` | the change touches `src/ui` or `src/apps` |
| `render` | the change touches `src/render`, `assets/cat/` or the component that draws the cat |
| `i18n` | the change touches a text a user reads, or a screen |
| `accessibility` | the change touches what the user sees or operates |
| `ux` | the change touches what the user sees: states, steps of the explanation, cards, badges, numbers shown |
| `browser` | always before a piece is done; for a phase, when it uses a browser API, CSS, SVG or a syntax that is new, or an address |
| `bundle` | the change adds a dependency, a page, an asset of the artwork, or loads something lazily |

When in doubt, send it. A reviewer with nothing to report costs little.
The pieces are small so that the owner can try them early, not so that
they are reviewed less: the code is to be of high quality, and the
review is its guard. For a change to a screen, `react`, `i18n`,
`accessibility`, `ux` and `browser` are always sent, as well as those
that always run. At most three agents run at once, so that the owner's
machine stays usable, and the reviewers go out in batches of three.

The subagent is `code-reviewer`. Its prompt gives the category, the
commit under review, the files in scope, the paths of the spec, the plan
and the use case, the output of the checks, the paths of the
screenshots, and the context of step 5. The `science` reviewer is also
given the sections of the research that the change relies on.

`spec`, `tests`, `render`, `browser` and `accessibility` run the code,
the tests, the build or the application in a browser, so they are sent
with `isolation: "worktree"`, each in its own tree, because two agents
that build or serve one checkout overwrite each other's `dist/` and
ports. A worktree starts on `main` and not on the commit under review:
the prompt tells the reviewer to check the commit out, confirm it with
`git rev-parse HEAD`, and run `npm ci` before anything else. The other
categories only read, and share the checkout.

## Acting on the findings

When the reports are in, the orchestrator acts on them. It does not hand
the owner a list.

A finding is to be taken very seriously. The reviewer read the code
without knowing what it was meant to do, which is how its next
maintainer will read it, and often it ran the case. In the web
categories it is also the only expert the project has. A finding is not
set aside because it is inconvenient, because the phase was nearly done,
or because the writer remembers meaning something else.

A finding is not the law either. A reviewer lacks context, misreads a
line, assumes an input that cannot occur, or suggests a fix worse than
another. So each finding is evaluated, by the orchestrator, on its
evidence:

1. Check it yourself. Open the line, run the case, press the keys it
   names in the browser, read the section of the research or of the spec
   it cites, recompute the fraction, look at the screenshot.
2. Decide what it is:
   - It holds. Fix it. For a wrong name, ratio or cat, a test that fails
     first, then the fix, as the `coding` skill says. The suggested fix
     is a suggestion.
   - It holds and the fix is the owner's: it is one of the stops of the
     `building` skill, a question of genetics the research does not
     settle, or the spec is what is wrong. It becomes an open point of
     the spec or a question to the owner, with a recommendation.
   - It holds and does not belong in this piece: a GitHub issue, written
     as the `writing` skill says, so that it is not lost.
   - It does not hold. Say why, with what was checked and what the
     reviewer did not have. A reason is one the reviewer would accept if
     it saw it.
3. When a serious finding can neither be confirmed nor refuted, send the
   reviewer the missing context and ask again, or ask the owner. A
   finding about a claim of genetics, a name that does not match the
   cat, or a user who cannot reach a control with the keyboard, is never
   closed as not holding on a doubt.

Fix one finding at a time, with the smallest change that settles it. A
fix that fails its checks is reverted whole. When all are handled, run
the checks of the `coding` skill again, all of them, and take the
screenshots again when a fix changed a screen.

Two or three reviewers reporting the same thing from different sides is
evidence, not repetition: handle it once and count it as more certain.

When a finding shows that the `coding` skill, a spec or the plan allowed
the defect, that document is corrected too. A web finding that the owner
could not have caught is the case this is most for: the rule goes into
the file of the `coding` skill it belongs to, so that the next writer
knows it before the next reviewer.

## What the owner gets

A reply in chat, as CLAUDE.md describes replies: what was reviewed, what
was found that mattered and is now fixed, each finding that was not
taken with its reason in a line, what became an issue, and what needs the
owner. A web finding is said in what it does to a user, "a student using
the keyboard cannot close the help of a locus", and not in the name of
the criterion alone. No report is saved. The commit message of a fix
carries its why, and the issues carry what is left.
