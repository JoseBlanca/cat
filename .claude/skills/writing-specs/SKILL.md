---
name: writing-specs
description: How the spec of a piece of cat_coat is written and then revised. Use it when writing or revising a document under docs/specs/ other than the domain spec, either a module spec, which says what a module of src/core or src/render, or a data file, has to hold or do, its TypeScript interface and how it is verified, or a screen spec, which says what a screen of an application shows in each of its states, what it reads and its words in both languages. The revision is a step of its own, after the writing and before the owner approves: the spec-reviewer and the first-reader subagents, the evaluation of their findings and the fixes. The prose follows the writing skill, which is read first.
---

# Writing and revising specs

A spec says what one part of the applications has to do and how we will
know that it does it. It is written before the code of that part, and the
plan and the tests are made from it. It does not give the order of the
work, which is the plan's, and it does not repeat the domain spec, the
research or `docs/architecture.md`, which it points to by section.

Every piece has a spec, as the `building` skill says, but for a defect
fixed with no change of behaviour and a change of words alone. The spec
is as long as the piece: a piece that draws the B and D loci needs a
page, not ten. The owner works in three stages, and the first of them,
planning, holds two steps that this skill describes: the writing of the
spec, and its revision. The revision is never skipped, because the code
is made from the spec, a wrong sentence in it becomes wrong code, and in
these applications wrong code teaches a student something false.

The prose follows the `writing` skill. Read that first. This skill is the
writing-specs skill of popnei_web, which is popnei's at
`/Users/jose/devel/popnei/.claude/skills/writing-specs/SKILL.md` adapted
to an application, carried over on 1 December 2026.

## Two kinds of spec

- **A module spec**, for a module of `src/core` or `src/render`, or for
  the format of a data file of `src/data`. These are where a mistake
  gives a wrong name, a wrong ratio, or a cat drawn otherwise than its
  genotype says, and a student cannot see such a mistake. So a module
  spec is full, and the code follows it.
- **A screen spec**, for a screen of an application under `src/apps/`, or
  a part of `src/ui` they share. What a screen shows, in which states,
  with which words, is decided before the code, because it is what the
  user is told. How it looks and how it feels to use is not: it is found
  by trying it in the running application, and a spec written before
  that would be guessed. So a screen spec is short, and its look is
  refined against the running application.

A piece often needs both: a step of the chain in the core and the words
that explain it on the screen. They are then two parts of the spec of
the piece, or a new part of a module spec that exists and a screen spec.

## Where they live

Under `docs/specs/`, beside the domain spec, in folders that mirror
`src/`:

- `docs/specs/core/<module>.md` and `docs/specs/render/<module>.md`, one
  for each module of `docs/architecture.md`, or one for a few small
  modules that are always read together;
- `docs/specs/data/<file>.md`, the format of a data file that more than
  one module reads, the model of the loci or a naming table;
- `docs/specs/apps/<app>/<screen>.md`, the screen spec of a screen, and
  `docs/specs/ui/<part>.md` for a part the applications share.

A piece that changes a module that already has its spec revises that
spec, in a section that says what the piece adds, rather than writing a
new one.

## The two readers

The owner reads a spec to check that the right thing is going to be
built, that the genetics in it is right, and to decide the points that
are theirs. The owner is not a web developer, so a spec does not leave a
question of the web for them to notice: what a user of the keyboard alone
can reach, what a screen reader says when the cat changes, what happens
to a Spanish label twice as long as the English one. The spec asks those
questions and answers them, or lists them as open. The implementer, a
person or a session of the assistant, reads it to build the part without
having to work out again what the research says or what the architecture
meant. Every paragraph is for one of the two.

## No filler

A spec has as many lines as it has things its two readers need, and none
besides. A spec that the owner does not read to the end has failed,
however correct it is, and what stops them is thoroughness for its own
sake: every edge named, every part filled.

The test for a sentence: would an implementer who has read the
architecture and the research get this wrong without it? Would the owner
decide differently without it? When both answers are no, it goes out.
The parts below are the order of a spec and not a form to fill. A part
with nothing to say is a line or is left out.

A spec that describes more than one person can build in one go is split
along a line the code will also have.

## What a spec is checked against

- **The research**, `docs/research/cat-coat-genetics-research.md`, for
  every fact of genetics: the alleles of a locus and their dominance, the
  order of the chain (its section 2), the names of each registry (section
  3), the numbers a text quotes (section 4), the linkage (section 6).
  Where the research corrects the domain spec, the research holds; where
  it leaves a question to the owner, the spec names that question and
  does not answer it.
- **The domain spec**, `docs/specs/cat-coat-genetics-spec.md`, for what
  the applications do, the chain, the drawing, the cross, as far as the
  research confirms it. Each claim of that kind names its section: "the
  white is painted last, over everything (domain spec, Rendering, layer
  7)".
- **Ratios worked by hand.** A cross has an answer a student can work
  out with a Punnett square, and the spec gives it as a fraction, worked
  out in the spec, never taken from the code: B/b D/d × B/b D/d gives
  black, chocolate, blue and lilac in 9:3:3:1.
- **`docs/architecture.md`**, for how the parts fit, by section.
- **The accessibility standard**, for the screens: WCAG 2.2 at level AA,
  and the patterns of the ARIA Authoring Practices Guide for the widgets,
  which the React Aria components already follow.
- **The properties the architecture rests on**, for the modules that no
  outside reference can check: that the same seed gives the same cat,
  that every genotype gets exactly one name. These are written as the
  checks of the spec.

## Before writing

1. Check that the part fits a slot of `docs/architecture.md` with its
   interfaces and invariants as they are, by the test of the `designing`
   skill. When it does not, the approved design comes first. A spec that
   finds, while it is written, that the architecture does not fit stops
   and asks the owner for a design, and does not work around it.
2. Read the sections of the research and of the domain spec the part
   develops, and, for a screen, the specs of the modules it reads.
3. Write down what a reader of the domain spec would not expect: what
   the research corrected, an allele it added, a claim it marked
   UNVERIFIED that the domain spec states as fact. These are what the
   spec is most needed for.
4. Make the sketch the writing skill asks for.
5. Ask the owner, in a reply in chat, what would rewrite the spec if it
   were answered after the writing: the open questions of the research
   that the part depends on, what the part offers that other parts will
   call, a line each, and any point whose other answer would change more
   than a sentence. Each is asked as the writing skill asks for a
   decision. An open point that moves one value stays in the spec with
   its "meanwhile". What the owner answered is in the spec as decided,
   with that the owner decided it, the date, and the option not taken.
   When there is nothing to ask, say so in a line and go on.

A claim of genetics names its section of the research. A claim that was
reasoned out, and is in no source, is shown to the owner as such or left
out.

## The parts of a module spec

**The opening.** What the module gives to the rest of the applications,
in a paragraph; the date; its state, draft, revised or approved, with
the dates; that there is no code yet or what there is; the part of
`docs/architecture.md` it develops; and the specs it depends on.

**What it does.** In words first, what a user would see go right or wrong
because of it, and then the rules. For a step of the chain: which loci
it reads, what it adds to the reaction norm, when it stops the chain, and the
kind of step it gives the explanation, with the facts the words will be
made from. For a data file: what each field holds, which are required,
and how it is checked when it is read.

**The TypeScript interface.** The types and the functions another module
calls, in a code block, with a sentence before each one. Nothing private.

**The cases** where the result is not what the rules would make a reader
expect: a locus masked by another, a male's X, an XXY cat, a cross with
too many classes for an exact answer, two loci that are linked.

**How it is verified.** Each check with the function it is made at, the
highest one at which the thing can be seen, because a test pins the
signature it calls. The rows of a naming table, each a genotype and its
name; the crosses with their fractions worked by hand; the properties
over every genotype; a seed and what it gives. What needs a browser, a
cat drawn, a mask in place, a PNG exported, is checked with Playwright,
as `.claude/skills/coding/testing.md` says.

**Open points** and **Not in this spec**, as below.

## The parts of a screen spec

**The opening.** The screen, the application, the use case it serves, and
the module specs it reads.

**What it shows.** The controls, each with its label, its default and
where the default comes from; what the screen shows from the core, the
cat, its name, the steps, each with the function it comes from; what can
be exported.

**The states.** A table of the states the screen can be in, what the user
sees in each and what they can do. There is no fixed list, as there was
in popnei_web, whose screens ran calculations; the ones to think through
are these, and one that cannot happen gets a line that says why:

| state | what it is |
|---|---|
| first open | the defaults, and what a user who has never seen genetics sees first |
| masked | a choice that changes nothing the user can see, an allele of B under W, a pattern under a/a, and what the screen says about it |
| each kind of cat the chain gives | white by KIT, albino, tortoiseshell, pointed, silver or smoke, spotted with white, as the piece reaches them |
| uncertain | a result the research holds uncertain or illustrative, the grade of white, a ratio of a cross that is approximate |
| narrow | the screen at 320 CSS pixels of width |
| the other language | the same screen in the language that is not the default |
| error | a link that names an allele or a locus the data does not have |

**What it reads and sends.** The functions of the core it calls and what
the screen keeps: what the user chose, held once (`docs/architecture.md`;
`.claude/skills/coding/react.md`, "What state goes where").

**Its words.** Every text of the screen, in its final wording, in Spanish
and in English, following the section on the text of the applications of
the writing skill, each claim of genetics with its source; and the texts
of the help, as a few lines in each language.

**Accessibility**, what this screen asks beyond what React Aria gives: the
order in which the keyboard goes through it; what is announced to a
screen reader without moving the focus when the cat changes (WCAG 2.2,
success criterion 4.1.3); how the cat is described in words (1.1.1); and
what a colour carries that is said in words as well (1.4.1).

**Left for the running application.** What the spec does not decide on
purpose: the layout, the sizes, how the controls are grouped. A line or
two.

## Decided, inherited and open

Every statement in a spec is one of three kinds, and the reader has to be
able to tell which.

Decided: the spec states it, with the reason when there was a real choice.

Inherited: it comes from the research, the domain spec or the
architecture, and the spec says from where. "W > S > w+, the order David
et al. 2014 give (research, section 1.2, KIT)" is a complete entry, and
tells the reader which facts can move and where.

Open: the owner decides. Where it comes up, the text gives the fact and
marks it, "(**Open 2**, below)", and says no more. The list at the end has
each point once, as a request for a decision in the form the writing skill
gives, with what the implementer does meanwhile. The points are numbered
through the whole spec. An open question of the research that the spec
depends on is named by its number there, and not copied.

What the writer can decide alone, a name, the shape of a private type, is
decided and not listed. Few open points, each one worth the owner's time:
what changes what a user sees or is told, the genetics, or the interface
other modules call.

**Not in this spec.** What a reader could expect to find here and is
somewhere else or will not be built, with where it goes. A few lines.

## Two short examples

They show the size and the order. They were written with this skill on 1
December 2026, from the domain spec and the research, before any code,
and neither has been reviewed.

A piece of a module spec, `docs/specs/core/genotype-and-reaction-norm.md`:

```markdown
## The orange step

### What it does

The O locus is on the X chromosome (research, section 1.2, O). A male
has one X and so one allele, and is orange or not orange all over. A
female has two: O/O is orange, o/o is not, and O/o is a tortoiseshell,
patches of each, because one X is silenced at random in each cell line
early in development. An XXY male has two X and is evaluated as a female
(domain spec, Edge cases; research, section 4.2).

### The TypeScript interface

The state of orange is one of three, and the drawing and the name read
it; where the patches lie is not the core's, which gives only the seed of
their stream (`rng.ts`).

    type OrangeState = "none" | "full" | "tortie";

    /** The orange state of a cat from its alleles at O and its sex. */
    function orangeState(o: XGenotype, sex: Sex): OrangeState;

### How it is verified

At `orangeState`, with Vitest, one row per genotype: O/Y full, o/Y
none, O/O full, o/o none, O/o tortie, and the XXY cat O/o/Y tortie. And
at `reactionNorm`, that the orange step of the explanation names the sex for
a male and the X-inactivation for a tortoiseshell.
```

A part of a screen spec, `docs/specs/apps/builder/chain.md`:

```markdown
## The steps of the explanation

### What it shows

Under the cat, the list of the steps the core gives for the current
genotype, in their order, each a sentence or two (`explain` of
`docs/specs/core/genotype-and-reaction-norm.md`). A step that stops the chain says so, and
the steps after it are listed under "Hidden by KIT", since the loci they
read are still what the cat passes on.

### The states

| state | what the user sees |
|---|---|
| first open | the steps of the default cat, wild type at every locus: a brown mackerel tabby in CFA's names, black tabby in FIFe's |
| masked | under W, the steps after KIT under their heading, each with what it would do in a coloured cat |
| uncertain | under S, the step of the white says the grade is illustrative |

### Its words

KIT stops the chain:
- es: "El locus *KIT* lleva W: ninguna célula de pigmento llega a la piel
  y el pelaje es blanco, digan lo que digan los demás loci."
- en: "The *KIT* locus carries W: no pigment cells reach the skin, and the
  coat is white whatever the other loci say."
Source: research, section 1.2, KIT.

### Accessibility

The list is an ordered list. When the genotype changes, the status region
says the new name of the cat, not the steps, which the user reads when
they choose to.
```

## The revision

When the draft is written, committed as the draft, the spec is revised,
as a step of its own and before the owner sees it. The writer who
misread a section of the research will not find the misreading by
reading the spec again, and cannot see what is missing from a page they
know.

1. **The first reader.** The spec goes to the `first-reader` subagent as
   the writing skill says, once as the owner and once as the implementer,
   with questions for each. For the implementer: what the core gives for
   a male O/Y, which section of the research a step comes from, what the
   first test asserts. For the owner: what is asked of me, and what does
   each answer lead to. The words of a screen go to it once more, with a
   student as the reader.
2. **The spec reviewer.** The spec goes to the `spec-reviewer` subagent,
   with its path, the sections of the research and of the domain spec it
   relies on, and the specs it depends on. It checks the genetics against
   the research, recomputes every ratio, checks every name against the
   naming tables, and the states, the words and the accessibility of a
   screen.
3. **The evaluation.** The session evaluates each finding before acting
   on it, since a reviewer can be wrong: it opens the section of the
   research, recomputes the fraction, reads the line. A finding holds,
   and is fixed; or it is a question for the owner, and becomes an open
   point; or it does not hold, with a reason the reviewer would accept.
   A finding about the genetics is never closed as not holding on a
   doubt: it goes to the owner.
4. **The checks of the text.** Every **Open** of the text is in the list
   at the end, and nothing in the list is decided somewhere in the text.
   A change made in the revision is checked against every other place
   that speaks of the same thing: search the spec for the name and the
   number. Then read it for filler as the owner would, who has a day of
   other work.
5. **The second round**, when the fixes were large: the reviewer that
   found them gets the revised spec, with what changed.

The revised spec is committed apart from the draft, so that the owner can
see what the revision changed. Its opening says "revised", with the date.

## The owner's approval

The spec goes to the owner with a reply that says what it decides, the
open points with their recommendations, and the findings of the revision
that were not taken, with their reason, a line for each. The owner
approves it, and its opening then says approved, with the date. Only then
is a plan written from it: the `writing-plans` and `building` skills call
such a spec settled, once each of its open points is answered or has a
meanwhile.

## Once there is code

A module spec changes first. A changed decision, an answered open point,
a case the code found, goes into the spec in a commit of its own, and the
commit that changes the code comes after it, so the spec is never behind
the code. A change that alters what the core gives, or a claim of
genetics, goes through the revision again, for the parts it changed.

A screen spec changes when what the user is told changes: a state, a
text, a control and its default. What was refined in the running
application, the layout, the spacing, the colours, stays in the code and
the CSS, and goes into the spec only when it was a decision the owner
made.

## When a spec is sent back

As in the writing skill: the spec is corrected, the principle here that
allowed the failure is revised, and the case is saved under `cases/`
beside this file, a folder made with the first case.

## Sources

- The writing-specs skills of popnei and of popnei_web,
  `/Users/jose/devel/popnei/.claude/skills/writing-specs/` and
  `/Users/jose/devel/popnei_web/.claude/skills/writing-specs/`.
- Web Content Accessibility Guidelines (WCAG) 2.2, W3C Recommendation of
  12 December 2024: https://www.w3.org/TR/WCAG22/, and Understanding SC
  4.1.3, Status Messages:
  https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
- ARIA Authoring Practices Guide, W3C WAI: https://www.w3.org/WAI/ARIA/apg/
