# cat_coat: how the assistant works here

cat_coat is a set of static web applications that teach genetics with the
coat of the domestic cat, for classes and for science outreach, in Spanish
and in English. The first is the coat builder, published at
`https://jblanca.net/cat_coat/builder/`: the user chooses the alleles of
each locus and sees the cat drawn, with a button for another cat of the
same genotype and a panel on the gene of each locus. A text that
explains, step by step, how its genes interact comes next, then a cross
simulator and a set of genetics problems for class. All of them share
one genetics core written in plain TypeScript.

The site teaches phenotype = reaction norm + environment, and the code
uses the owner's names for it, set on 1 December 2026
(`docs/architecture.md`, section 1): the **genotype**, the alleles at
each locus; the **reaction norm**, what the genes give when they
interact, with the ranges chance picks from, and the steps that explain
it; the **environment**, a seed, which stands for what the model leaves
out, chance and the genes it does not model; and the **phenotype**, one
cat, made from the reaction norm and the environment. On the screen the
environment is the button "Another cat with this genotype", which
"stands for chance and genes we don't model". There is no choice of eye
colour: where no locus decides the eyes they are drawn gold, and a note
says that iris colour depends on genes the builder does not model. The
sex chromosomes are a **sex-chromosome complement**, XX, XY or XXY,
never a karyotype.

The documents:

- `docs/specs/cat-coat-genetics-spec.md`, the domain spec: the loci, the
  order in which their effects are resolved, the colours, the drawing,
  the names and the crosses.
- `docs/research/cat-coat-genetics-research.md`, the research that checked
  the domain spec against the literature. Where the two disagree, the
  research holds, and its open questions are the owner's to answer.
- [`docs/architecture.md`](docs/architecture.md), approved by the owner
  on 1 December 2026: the layers, their invariants, the data files, the
  deployment, the dependencies with their reasons, and the budget of the
  builder's first load (section 14). A piece that changes it gets a
  design first, as the `designing` skill says.
- [`docs/use-cases.md`](docs/use-cases.md): what a teacher, a student and
  a visitor come to do. It grows with the pieces, as the `building`
  skill says, and each piece names the case it serves.
- `docs/specs/` and `docs/plans/` for the specs and the plans of each
  piece, and `docs/designs/` for its designs, a folder made with the
  first one.

The owner is a geneticist who programs in Python and Rust, and whose web
applications, popnei_web among them, were built with the assistant. They
know the genetics better than any document here, and they teach it. A
problem of the web is for the assistant to catch, and when one reaches
the owner it is said as what a user would see or be unable to do.

## The skills, and the three stages of a piece

The skills are under `.claude/skills/` and the subagents under
`.claude/agents/`. Their rules were carried over from popnei_web on 1
December 2026, with what that project learnt, and adapted to this one.

The `writing` skill is read before anything a person will read is
written, the text of the applications included, and a document, a spec or
a GitHub issue goes to the `first-reader` subagent before it is handed
over.

The owner works in three stages for every piece, as the `building` skill
coordinates them:

1. **Planning.** The spec of the piece, as the `writing-specs` skill says,
   and then its revision, a step of its own: the `spec-reviewer` and the
   `first-reader` subagents read it, the session acts on what they find,
   and the owner approves it. Then the plan, the short one of the
   `building` skill or, for a large piece, one of work packages as the
   `writing-plans` skill says. A piece that changes the architecture gets
   a design first, as the `designing` skill says.
2. **Coding**, as the `coding` skill and its topic files say.
3. **Code review**, as the `code-review` skill says, by one subagent for
   each category, and the fixes of what holds.

The session coordinates the three, sends the writing of the code, the
reviews and the fixes to subagents, and stops for the owner only in the
cases the `building` skill lists.

A session that writes anything in the repository, a spec, a plan, a skill
or code, works in a git worktree and a branch of its own, under
`.claude/worktrees/` of `/Users/jose/devel/cat_coat`, which it makes
before its first edit: two sessions that edit the main checkout at once
leave their changes mixed in the same files, as happened in popnei on 21
September 2026. Nothing is merged into `main`, and nothing is pushed,
without the owner's order.

## The genetics is right, and says how sure it is

What the applications tell a student about genetics is checked like a
number in a paper. Every claim of a text of the applications, a step of
the explanation, a help card, a status badge, a ratio, comes from
`docs/research/cat-coat-genetics-research.md` or from a reference it
lists, and the data file that holds the text names its source. What the
research marks UNVERIFIED, uncertain or "breeder observation" is not shown
as a fact: it is labelled as what it is, or left out. Each locus shows
how much is known of it, its gene and variant, its gene alone, or only a
place on a chromosome. A session that finds a claim with no source, or a
conflict between the spec and the research, says so to the owner and
does not settle it in the code.

## The site

The site is published by GitHub Pages from the repository
`JoseBlanca/cat_coat`, and is served at `https://jblanca.net/cat_coat/`.
The owner's user site, `joseblanca.github.io`, has the custom domain
`jblanca.net`, so every project site of that account is served under it,
at the name of its repository: `https://joseblanca.github.io/popnei_web/`
answered with a redirect to `https://jblanca.net/popnei_web/` when it was
checked on 1 December 2026. The repository holds no `CNAME` file, and
Vite builds the site under the base `/cat_coat/`. The workflow that
deploys it runs on a push to `main`, so a push to `main` is a deploy, and
is made only on the owner's order. `.claude/skills/coding/testing.md` has
the workflow, and `configs.md` beside it the base.

## A screen is seen, not only tested

A change to what a screen shows or does is checked in a running browser,
by opening the page and going through the states it touches, in both
languages and both themes, as `.claude/skills/coding/testing.md` says,
and not only by its tests. A test checks what it was written to check; a
screen can pass every test and still show a cat whose stripes are drawn
over its white, a Spanish label cut in half, or a control the keyboard
cannot reach. A reply or a pull request says which browsers the screen
was seen in, and when it was not seen, says that.

## Replies in chat

The owner reads a reply to decide something or to learn something they
need for their own work. They did not see the session. The principles of
the writing skill, `.claude/skills/writing/SKILL.md`, hold in chat, and
these are the ones that fail most often there:

- A reply opens with a sentence that says what it is about, also when it
  follows a question: what was asked or what was being worked on, with the
  options or the things named by what they are. The owner may come back to
  it after hours of other work. The answer comes next, in a full sentence.
  When several things are true, the one that changes what the owner does
  goes first.
- A longer reply is sketched before it is written, as the writing skill
  says, so that no term is used before the sentence that explains it.
- A reply holds the decisions that are needed from the owner and what they
  need to know. How the work went stays out, unless it changes what they
  do next.
- A reply carries the numbers the answer turns on and leaves the rest for
  a document, with a line that says where it is or that it can be
  written. A reply that needs headings is usually a document.
- A request for a decision has the options, what each one costs, and a
  recommendation. What can be decided without the owner is decided, and is
  mentioned only when they need to know of it.
- No name before its explanation. Labels from the session, the names of
  files, components and functions, and the words of the web, are not words
  the owner has, unless the owner used them first.
- A number where an adjective would go, with what it was measured on, the
  browser among it. A comparison has both sides in the same units and
  says which is better.
- Nothing about the reply itself, and nothing about how interesting or
  important a thing is.
- What failed, or was not done, or was not seen in a browser, is said as
  plainly as what worked.
