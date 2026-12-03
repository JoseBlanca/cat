# Architecture of cat_coat

This document says how the cat_coat applications are built. It covers:
- the layers of the code and what each may import;
- how a genotype becomes the cat on the screen;
- the data files;
- how the pages are built and published;
- how the language and the cat a user chose are kept;
- the dependencies, and the browsers supported.

Every spec is written against it. It is the first design of the project,
written on 1 December 2026 before any code, from three sources:
- the domain spec, [`docs/specs/cat-coat-genetics-spec.md`](specs/cat-coat-genetics-spec.md);
- the research that corrected it, [`docs/research/cat-coat-genetics-research.md`](research/cat-coat-genetics-research.md);
- the decisions the owner took in conversation on 1 December 2026, each marked "decided by the owner" below.

State: **approved** by the owner on 1 December 2026, after revision by
the architecture-reviewer and first-reader subagents. The open points
of section 15 were decided the same day, each as recommended.

On 1 December 2026 the owner renamed the concepts of section 1, so that
the code's names match what the site teaches: the reaction norm (once
"phenotype", made by `resolve`), the environment (once part of
"choices"), the phenotype (once "individual", made by `realize`), and
the sex-chromosome complement (once "karyotype"). The code is renamed to
match in a later change. Later the same day, after trying the first
screen, the owner removed the genetic background, the eye colour the
user chose: where no locus decides the eyes, the cat has one fixed
colour (section 1, Phenotype), and the environment is described as what
the model leaves to the seed, chance and the genes it does not model.
That change to sections 1, 8 and 11 is **revised and approved by the owner**
on 1 December 2026, after the third to fifth revisions.

**Revised for the gene pages**, 1 December 2026, on the branch
`gene-pages`, **approved by the owner on 2 December 2026**, with a
locus's page at `/gene/<LOCUS>/` and the index at `/genes/`: sections 5
to 9 and 11 to 14 gain what the gene pages need, each marked "gene pages"; the
argument is the design in
[`docs/specs/apps/genes/page.md`](specs/apps/genes/page.md).

**What was revised** (genotype finder, 3 December 2026, after the code
review of its work package 2, which the owner's approval of its specs
and plan covers): sections 5, 6 and 14 name the pieces it shares, the
representative and the marks in `phenotypeClass.ts`, the words of a
phenotype class in `phenotypeWords.tsx` and `i18n/phenotypeClass.json`,
and "genotype" and "phenotype" in `glossary.json`.

**Revised for the cross simulator**, 2 December 2026, on the branch
`crosses`, **approved by the owner on 2 December 2026** with the design
[`docs/designs/cross-simulator.md`](designs/cross-simulator.md), which
holds the argument and the measurements: sections 1, 2, 5, 6, 7, 8, 12,
13, 14 and 15 change, each marked "cross simulator", and sections 1, 2 and
12 end with a paragraph "What was revised".

cat_coat is a set of static web applications that teach genetics with
the coat of the domestic cat, in Spanish and in English. The first is
the **coat builder**: the user chooses two alleles at each locus and the
sex, and sees the cat drawn, its name, and the steps that explain how the
genotype gives that cat. Two more are planned:
- the **cross simulator**: two parents give the classes of their
  kittens with exact proportions, and a random sample counted by class;
- the **problems**: genetics exercises for class.

They share one genetics core and one drawing of the cat.

Approving this document fixes the layers, the four values of section 1
and the two inputs that join them,
the genotype of section 2 and the invariants of section 11. Every
module spec is then written to fit them, and changing one later means
revising this document first. None of the open points of section 15
blocks the first module spec: each has a "meanwhile" that the spec
follows.

### Words of the web used here

- **SVG**: the format of the cat's drawing, a text file of shapes that
  the browser draws at any size. The artwork is in **layers**, one group
  of shapes per part of the coat. A **mask** hides part of a layer, for
  example everything outside a tortoiseshell's orange patches. A
  **filter** is an effect the browser computes pixel by pixel, such as a
  blur.
- **Custom property**: a named colour value in the style of the page,
  such as `--ground`, that every layer of the cat reads, so the cat is
  recoloured by changing a few values.
- **DOM**: the page as the browser holds it in memory, which code can
  change.
- **React**: the library that builds the screens from components, pieces
  of interface such as the allele picker or the cat. **React Aria**:
  components from Adobe that already work with the keyboard and screen
  readers. **React Compiler**: an optional build step that makes React
  skip redrawing parts of the screen that did not change.
- **Vite**: the build tool that turns the TypeScript and the data into
  the files the browser downloads. It cuts the code into **chunks**,
  files the browser downloads once and reuses on every page of the site.
- **Vitest**, **Playwright**, **ESLint**: the unit tests, the tests in
  real browsers (Chrome, Firefox and Safari's engines), and the checker
  of the code's rules.
- **Query string**: the part of an address after `?`, such as
  `?lang=es`. The page can read it and rewrite it without reloading,
  through the browser's **history API**.
- **Browser storage**: a small store per site in the user's browser,
  which survives closing the tab.
- **Gzipped**: compressed as the server sends it. Download sizes are
  quoted this way.
- **Web worker**: a second thread of the page, for a computation that
  would otherwise freeze the screen.
- **WCAG 2.2 AA**: the W3C's accessibility standard, at the level that
  public bodies in the EU are required to meet.

In the genetics:
- a **registry** is a cat fancy organisation that names coat colours:
  CFA (USA), FIFe (Europe), TICA, GCCF (UK);
- **EMS** is FIFe's code system, a short code per colour such as
  `n 22`;
- the **grade of white** is the breeders' 1 to 10 scale of how much of
  the coat is white, from a few white hairs (1) to almost all white
  (10) (domain spec, Stochastic traits).

popnei_web, mentioned in a few places, is the owner's previous web
application, whose rules and tool choices this project starts from.

## 1. The path from a genotype to the cat on the screen

Every application does the same thing at its centre: it turns a
genotype into a cat that can be named, explained and drawn. The names
on that path are the ones the site teaches, phenotype = reaction norm +
environment: the genotype, what its genes give when they interact, what
is left to chance and to the genes the model leaves out, and the cat
that results. They were set by the
owner on 1 December 2026, so that the code says what the screens say.

The architecture is built around four values on that path. Each is
plain data, and each is made from the one before by a pure function: a
function whose result depends only on its arguments, and that reads no
clock, no global and no page. One input joins the path at the
phenotype, the environment.

```
Genotype ──reactionNorm──▶ ReactionNorm ──phenotype(environment)──▶ Phenotype ──planCat──▶ CatPlan ──▶ SVG on the page
                               │                                                   │
                               └─ steps of the explanation                          └─ name (naming table of a registry)
```

- **Genotype**: the alleles of one cat at every locus, and its sex
  chromosomes. Section 2 gives its shape.
- **Reaction norm**: what the genes give when they interact, and only
  that: everything the genotype decides, and the ranges within which
  chance still decides the rest. The term is the one of quantitative
  genetics, the set of phenotypes that one genotype gives across
  environments. For example: the coat is white because of KIT; the coat
  is a tortoiseshell of chocolate and red; the pattern is mackerel and
  visible; the cat has one copy of S, so its white falls in the range of
  one copy, mostly grades 2 to 4. `reactionNorm(genotype)` makes it, and
  with it the steps of the explanation, which belong to the reaction
  norm: they say how the alleles of one locus and the loci between them
  interact, dominance and epistasis. Each step is a kind of rule with
  its facts, `{ kind: "kit", alleles: ["W", "wwt"], stops: true }`,
  never a sentence. `reactionNorm` takes no seed: the same genotype
  always gives the same reaction norm. That is the domain spec's first
  principle, "deterministic genetics" (Purpose and scope).
- **Environment**: what the model leaves to the seed, developmental
  noise and the genes it does not model, everything that makes two cats
  with the same genotype at the modelled loci differ. The screen calls
  it "chance and genes we don't model" / "el azar y genes que no
  modelamos". The type keeps the name `Environment`, the term of
  phenotype = reaction norm + environment, with this meaning: in
  quantitative genetics the residual of a model includes the genes it
  leaves out. It is a seed, `Environment = { seed }`, a 32-bit integer
  the page does not show. Under the cat, when the genotype leaves
  something to chance, the builder draws four small cats of the same
  genotype, each with a seed of its own; a press of one makes it the main
  cat, and "Four other cats" draws four new ones (amended on 2 December
  2026, `docs/specs/apps/builder/screen.md`, section 9, in place of a
  "re-roll" button that drew one other cat per press). The seed stands
  for:
  - the migration of the pigment cells from the neural crest, which W and
    S hinder (research, section 9.10). It decides the grade of white of
    a cat with S, which the research calls a "noisy, overlapping"
    function of the genotype to which other loci also contribute
    (section 4.5), and where the edge of that white falls on the body;
  - the same migration to the eyes of a cat white by W, which decides
    whether its irises get pigment, drawn with weights that depend on
    its KIT genotype (section 2.1, row 1); other genes contribute here
    too: Geigy et al. 2007 found a major gene for deafness and blue iris
    plus polygenic effects, with heritabilities of deafness and blue
    iris of 0.55 and 0.75 (research, section 4.1);
  - the random inactivation of one X in each line of pigment cells,
    which decides where the patches of a tortoiseshell fall (section
    1.2, O): chance alone;
  - the warmth of the coat, how red the phaeomelanin of the tabby
    ground and of orange looks, which is polygenic (section 7, problem
    12): genes the model leaves out (added by the owner's decision of 2
    December 2026, `docs/specs/core/phenotype.md`, "The warmth of the
    coat"). Every cat whose coat shows phaeomelanin, the wild type
    among them, so leaves something to the seed.

  So the patches come from chance; the grade of white and the eyes of a
  white cat from chance and from genes the model leaves out; the warmth
  from genes the model leaves out. The name of
  the type is open: the owner is asked whether to rename it `Residual`,
  and meanwhile it is `Environment` (`docs/specs/core/phenotype.md`,
  Open 2).
- **Phenotype**: one cat, the reaction norm with the environment
  applied. `phenotype(norm, environment)` draws from the seed the grade
  of white, the eyes under W and the warmth of the coat, a level from 1
  to 5 and not a colour, within the ranges of the norm. Where no
  locus decides the eyes, they are gold: iris colour outside the
  modelled loci depends on genes the builder does not model (domain
  spec, Colour palette, Eyes; research, table 2.2), so the builder draws
  one colour for it and leaves it out of the seed, and the builder does not offer a choice of
  what its loci do not decide (decided by the owner on 1 December 2026,
  after trying the first screen; a choice was the earlier design). It lives in the core, because the name depends on
  the grade: a cat with S and grade 1 has little white, with grade 4 is
  a bicolour, and with grade 8 is a van or harlequin
  (`docs/specs/core/phenotype.md`). The phenotype keeps the norm and the
  environment it was made from, so whatever reads it
  needs nothing else.

  `phenotype` reads the reaction norm alone, never the genotype. So the
  norm carries what the draws need: the KIT genotype of a white cat, for
  the weights of its eyes, and the class of white spotting, one copy of
  S or two.
- **CatPlan**: which layers of the artwork show, the value of every
  colour, and the shapes of the tortoiseshell patches. `planCat` in
  `src/render` makes it from the phenotype and the palette alone
  (`.claude/skills/coding/render.md`), and draws its geometry from
  streams of the seed of the phenotype's environment. Where the patches
  fall is the drawing's business, not the genetics', so their geometry
  is drawn here. How large they are is genetics: the domain spec makes a
  calico's patches larger than a tortoiseshell's, a claim the research
  marks UNVERIFIED (executive summary, item 18). So the reaction norm
  gives the patch size, with its certainty, and `planCat` only reads it.
  The orange patches are drawn on the artwork's tortie layer and the
  rest on its base layer, whatever the order of the alleles, so O/o and
  o/O with the same seed draw the same cat.

The shapes of the reaction norm and of the steps are in the module spec
of the chain, [`docs/specs/core/genotype-and-reaction-norm.md`](specs/core/genotype-and-reaction-norm.md).

The cross simulator makes the offspring genotypes and their
probabilities (section 2, "The cross") at the **loci in the table**,
the loci at which the kittens can differ, and lists the others as
fixed. It groups the kittens in one of two views: by genotype at those
loci; or by **phenotype class**, what of its reaction norm a kitten
shows with every hidden part left out, made by `phenotypeClass` from
the reaction norm alone, with the sex when O is in the table
(`docs/designs/cross-simulator.md`, D11; `docs/specs/core/cross.md`,
section 1). What is random cannot split a class, since no class is made
from the seed (domain spec, Cross mode, Computing ratios, step 4). One
copy of S and two copies are two classes in both views, S/w+ and S/S,
so S/w+ × S/w+ shows 1:2:1, the incomplete dominance of the domain
spec, and not a 3:1 that would teach S as dominant (module spec,
decision 7, taken by the owner on 3 December 2026). The kittens are
not drawn one by one: each class is drawn once, from its commonest
genotype, with one environment shared by every class, so two drawings
differ only by their genotypes (design, D7).

Why four values and not one function from genotype to drawing:
- **The genetics is tested alone.** The reaction norm is checked against
  the naming table of the domain spec and the corrected rules of the
  research, with no browser.
- **The look changes without touching the genetics.** A colour tuned by
  eye changes no test of the chain.
- **The split mirrors the biology.** What the genotype fixes, with its
  ranges (the reaction norm), the cat that the environment makes of it
  (the phenotype), and how it is drawn (the plan)
  are three different things. The builder can teach the difference.
  Variable expressivity is the white of two S/w+ siblings, one mitted
  and one bicolour: one reaction norm, two environments.

The other option was the domain spec's sketch: one function from the
genotype that also draws the grade of white and gives colour values. It
is one function fewer, but the name of a cat would change with its seed
inside the chain, the cross would need a special case to stop the grade
from splitting its classes, and a colour change would break the tests of
the genetics.

**What was revised** (cross simulator, decided by the owner on 2
December 2026). The paragraph "The cross simulator works on genotypes
alone" said that the cross groups its offspring by a **class name** of
the reaction norm, made without the seed, and that the kittens of a litter are phenotypes, each with a seed of its
own. The owner decided that a class is named by its genotypes and shown
with a drawing, with no words for the look; the class name was never
built, and the branch of the diagram above that made it is removed. A
litter of four to six kittens drawn one by one is replaced by a random
sample counted by class and one drawing per class.

**What was revised again** (cross simulator, decided by the owner on 2
December 2026 after trying the page, approved on 3 December 2026). The
paragraph above said that the kittens were grouped by the **loci in
focus**, which the student chose, by genotype or by their classes of
dominance at each, B/– for B/B, B/b and B/b<sup>l</sup>. The loci are
now found by the core, and the grouping by dominance is replaced by the
phenotype class, which brings back a class of the reaction norm made
without the seed, as a class and not as a name of a registry: its words
are made by the screen (design, section 9).

## 2. The genotype

Decided by the owner on 1 December 2026, after a discussion of the
options in TypeScript.

**One type per locus, whose values are its alleles.** In Python or
Rust this would be an enum. In TypeScript it is a union of string
literals, made from a constant array that also gives the list at run
time:

```ts
export const B_ALLELES = ["B", "b", "bl"] as const;   // in order of dominance
export type BAllele = (typeof B_ALLELES)[number];     // "B" | "b" | "bl"
```

TypeScript's `enum` is not used. It emits code, which the compiler
setting `erasableSyntaxOnly` refuses (`.claude/skills/coding/configs.md`).
And the data files hold plain strings, which a union of literals checks
directly.

**Allele ids are ASCII; the symbol is drawn apart.** An allele's id is
its symbol with the superscript run together, `"cs"`, `"tb"`, `"TiA"`.
A superscript `+` is written `wt`, so Ti<sup>+</sup> is `"Tiwt"` and
w<sup>+</sup> is `"wwt"`. That keeps every id a valid part of an address
and never equal to the id of a locus. The id is what a data file, a link
and a test use, and it never changes. The symbol as a reader sees it,
c<sup>s</sup>, is made from the id by the texts
(`.claude/skills/coding/i18n.md`, "The notation").

**The sex chromosomes are their own structure.** O is the only locus of
the coat on the X chromosome (research, section 1.1). The X chromosomes
are therefore modelled as chromosomes, and the number of them follows
the **sex-chromosome complement**, the set of sex chromosomes the cat
carries, XX, XY or XXY, so that a male with two alleles at O cannot be
written:

```ts
type XChromosome = { readonly O: OAllele };   // the X-linked loci; today only O

type SexChromosomes =
  | { readonly complement: "XX";  readonly x: readonly [XChromosome, XChromosome] }
  | { readonly complement: "XY";  readonly x: readonly [XChromosome] }
  | { readonly complement: "XXY"; readonly x: readonly [XChromosome, XChromosome] };

type Genotype = {
  readonly autosomes: { readonly A: Pair<AAllele>; readonly B: Pair<BAllele>; /* … one per autosomal locus */ };
  readonly sexChromosomes: SexChromosomes;
};
```

The sex is not stored, but read from the complement: a Y makes a male.
So the XXY tortoiseshell male needs no special case (domain spec, Edge
cases). The X chromosomes are also what the chain uses for
X-inactivation. Each distinct X is one line of pigment cells, so a cat
with two different alleles at O, XX or XXY, is a tortoiseshell
(section 4).

**A pair is ordered by parent of origin**: the first allele came from
the mother and the second from the father, for the autosomes and for the
two X of a female. The order keeps the phase, meaning which alleles sit
on the same chromosome. Two later needs depend on it:
- linkage of KIT and FGF5 in a cross, about 33 cM apart (research,
  section 6);
- the problems that ask which allele came from which parent.

When phase does not matter, a function `canonical` puts each pair in its
order of dominance, B/b and never b/B. That is how a genotype is shown,
compared and grouped. In the builder, the user's choice has no phase,
and the pair is kept in the order the user chose it.

**Left out**: chimeras and XO cats. A chimera, the commonest cause of a
tortoiseshell male (research, section 4.2), is two genotypes in one
cat. It can later be a phenotype made from two reaction norms, one per
cell line, without changing `Genotype`. XO would be one more member of `SexChromosomes`.

**The cross works on chromosomes.** A gamete holds one allele at each
autosomal locus and one sex chromosome: an X from the mother, an X or a
Y from the father. A zygote is two gametes. The X-linked inheritance of
O follows from that with no rule of its own: sons take their mother's X
alone, and a red father with a black mother gives tortoiseshell
daughters and black sons. An XXY cat is sterile in a cross (domain spec,
Edge cases).

**Linkage** (cross simulator): KIT and L (*FGF5*) are always linked in
the cross, with r = 27/100, and are inherited as one unit of two loci:
a parent's first KIT allele and first L allele sit on one chromosome
B1, the second of each on the other, and a gamete carries a parental
chromosome with probability (1 − r)/2 each or a recombinant one with
probability r/2 each (research, section 6). Every other locus, and the
sex chromosomes with O, is a unit of its own, and its offspring are put
in canonical form before the units are combined, since the order by
parent of origin is then irrelevant. The units at which the kittens can
differ are combined, by genotype their genotypes and by phenotype their
classes of dominance, and a cross that would give more than 512
classes by genotype, or combinations by phenotype, is refused with its
count, before any class is made (`docs/designs/cross-simulator.md`, D1,
D2 and D12; `docs/specs/core/cross.md`). The cap bounds the time of a
click and the size of the file the page offers; the specs set 1,024
until measured, and phase 4 of the plan lowered it to 512 (section 12).

**What was revised** (cross simulator, decided by the owner on 2
December 2026). The previous version said: "Without linkage, the cross
puts each locus's offspring in canonical form before combining loci",
that keeping the order would give 4⁹ = 262,144 classes for a cross
heterozygous at nine loci against 3⁹ = 19,683 and push a cross past the
domain spec's limit of 10⁵ classes and into drawing random kittens, and
that the order is used only by linkage, "when that option is on".
Linkage is now always on for KIT and L (section 15, point 3, is
superseded), and the limit of 10⁵ classes is struck: every locus
segregates, but only the loci in focus are combined, at most 256
classes, so every proportion is exact. The domain spec's approach, all
segregating loci combined and 10⁵ random kittens above 10⁵ classes,
reaches 559,872 classes and took 17 to 43 ms for the product alone in
Node 26.13.1 on an Apple M5 Pro; the chosen one takes under 0.1 ms for
256 classes (design, D1).

## 3. The loci: types in the code, descriptions in the data

The alleles of each locus and their order of dominance are written in
TypeScript, in `src/core/loci.ts`, because the types above are made from
them. TypeScript cannot take a union of literals from a JSON file: it
reads `"B"` in a JSON file as `string`. Everything else about a locus is
data, in `src/data/loci.json`, keyed by the same ids:
- its gene, chromosome and position;
- whether its order of dominance is established or assumed, in whole
  or for some pairs;
- its status: gene and variant known, gene known, mapped only, or
  unknown, for a locus the research gives no gene and no chromosome for
  (Sp, which the code treats as autosomal by assumption);
- its sources.

A Vitest test checks that the ids of the JSON and of the TypeScript are
the same sets.

**The rules of dominance within a locus are tables checked by the
compiler.** Each table maps a genotype of one locus to its class. It
is declared as having one entry for every pair of that locus's
alleles. If an allele is added to the locus, the compiler finds the
pairs with no entry and refuses to build until each table has them. Examples: B to the type of
eumelanin, the TYR genotype to its restriction class (research, section
2.2), KIT to none, some white, or white. This is the step where the
alleles of one gene interact: dominance, the allelic series of B and C,
and the codominance of c<sup>b</sup>/c<sup>s</sup>. The chain of section
4 combines the classes of different loci, which is epistasis. The code
keeps the two apart because a student must learn to keep them apart,
and the explanation shows both.

The other option, `.claude/skills/coding/core.md` as first written, kept
the alleles in the JSON as well and read them with a checking function
at the start of the page. That leaves `AlleleId` as `string` in the
code, and an allele misspelt in a table of the chain is found by a test,
or by a student, instead of by the compiler. That file is aligned with
this section in the same branch.

Which alleles each locus offers follows the research's corrections and
the owner's answers to its open questions. Until those answers, the
module spec of the genotype lists what is offered, with each open
question named there.

## 4. The chain, and why it is one module

`reactionNorm` evaluates the loci in the order of the research, section
2.3. It computes the class of TYR before KIT, because TYR can force the
eyes of a white cat. The steps of the explanation are listed in a
slightly different order:
1. KIT;
2. albino;
3. orange;
4. the pigments from B and D;
5. the pattern from Ti, T and Sp;
6. whether the pattern shows, from A, in each area;
7. silver or smoke from I;
8. the colourpoint;
9. the white spotting;
10. the length of the hair;
11. the eyes.

The explanation starts with whether there are pigment cells at all, and
which pigment they make comes after. The result is the same in either
order, since no rule reads a later one. Every cat gets all eleven steps,
in this order (`docs/specs/core/genotype-and-reaction-norm.md`, section 3).

The interactions between genes are many and run one way, from earlier
steps to later ones, so the chain is one module, which evaluates the rules in order, each
rule with logic of its own in a helper function. A step reads the classes of a few
loci and what the steps before it gave. A step that makes the coat
white, KIT or albino, does not hide what comes after. Steps 3 to 9 are
still computed and given, marked hidden, because what a white cat
carries is what it passes on.

**The clones.** A clone is a line of pigment cells with one X active.
A cat has one clone per distinct X at O: two for an O/o female or XXY
male, one otherwise. Every locus but O is the same in both clones, so
the two differ only in orange. The reaction norm therefore records the
orange state, `none`, `full` or `tortie`, and a function `areas` makes
from it the one or two areas of the coat, each with whether it is
orange and whether its pattern shows. A tortoiseshell needs no rule of
its own in any step. Calico and the XXY male follow from the same rule.

## 5. Layers and folders

The layers are those of `.claude/skills/coding/SKILL.md`, confirmed
here:

| folder | what it holds | may import |
|---|---|---|
| `src/core` | `loci.ts` (the alleles), `genotype.ts` (the genotype, `canonical`, reading a genotype from a link), `reactionNorm.ts` (the chain), `phenotype.ts` (the phenotype), `naming.ts` (names and FIFe's EMS codes), `cross.ts` (the offspring of a cross at the loci its kittens can differ at, by phenotype or by genotype, and its sample; its χ² test, which the page no longer shows, `docs/specs/core/cross.md`), `phenotypeClass.ts` (what of a reaction norm a cat shows, the class of a kitten by phenotype; and, shared by the cross and the genotype finder, the representative pair of a class and the marks of an assumption a class rests on, `docs/specs/core/cross.md`, section 1), `inference.ts` (genotype finder, `docs/designs/genotype-finder.md`: the answers each cat gives to the finder's questions, the tables of them made after the page shows, the state of each unit after some answers and why, and the cats of the pictures; `docs/specs/core/inference.md`), `lociData.ts` (the reader of `loci.json`), `fraction.ts` (exact fractions, checked against the largest exact integer), `rng.ts` (the seeded generator), `result.ts` | itself; the JSON of `src/data` |
| `src/data` | JSON only: `loci.json`, `palette.json`, `phenotype.json`, `naming/<registry>.json`, `ems.json`, `presets.json`, `breedList.json`, `sources.json`, `i18n/*.json` | nothing |
| `src/render` | `planCat`, the colours mixed from the palette, the patches of a tortoiseshell, the export as SVG and PNG | `src/core`, `src/data`, `assets/cat/` |
| `src/ui` | the React shared by the applications: the shell of a page, the language switch, the widgets, the text of a message with its notation, the component that draws a cat and the description of a cat in words (`describeCat`, moved from the builder for the gene pages); the description of a phenotype class in words and the notes of the marks of an assumption (`phenotypeWords.tsx`, moved from the cross for the genotype finder) | all of the above, React, React Aria |
| `src/apps/<app>/` | the screens of one application and its pages; the cross simulator is `src/apps/cross/` (cross simulator); the genotype finder is `src/apps/infer/` (genotype finder), which draws its rows of the units after its question, at a lower priority, with React's `useDeferredValue`, one explanation per frame; the gene pages have one entry per locus, `src/apps/genes/loci/<LOCUS>.tsx`, and one for their index, which holds the genotype toggles, a small cat and the diagram of the order in which the loci act (`docs/designs/gene-diagram.md`) | all of the above, never another application |
| `assets/cat/` | the artwork, `cat.svg`, generated by `tools/cat-art/` | — |
| `tools/` | scripts run by hand, never shipped | — |

The core holds no React, no DOM, no colour value and no sentence. The
TypeScript settings of the core leave out the DOM library, and ESLint
turns each row of the table into a rule (`.claude/skills/coding/configs.md`).

## 6. Data files, and who reads them

| file | holds | read by |
|---|---|---|
| `loci.json` | for each locus: gene, chromosome, position, status, dominance (established or assumed), sources; for each allele: its symbol as drawn; for I, `dosage: "unshown"`, since no difference between I/I and I/i has been shown (cross simulator; research, section 1.2) | core (checked against `loci.ts`), the texts of the screens |
| `sources.json` | the references of the research, `R1` onwards, and its numbered sections | the cards and help of the screens; a test that every source named exists |
| `naming/<registry>.json` | the words of each part of a name in one registry; CFA first | `naming.ts` |
| `ems.json` | the letters and numbers of FIFe's EMS codes (research, section 3.2) | `naming.ts` |
| `palette.json` | what the drawing tunes by eye, with a `version`: the colours of the fur, the eyes, the nose and the pads (domain spec, Colour palette), the seal shift and the shares of the derived colours, the table from grade of white to the threshold of the white map, and the size and number of the tortoiseshell patches (`docs/specs/render/plan-cat.md`) | `src/render` only |
| `phenotype.json` | the illustrative tables of the ranges that the environment draws from, with a `version`: the weights of the grade of white for one and two copies of S, each grade's target share of white and class for names, and the weights of the eyes under W by KIT pair (`docs/specs/core/phenotype.md`) | `phenotype.ts`; the genotype finder's `inference.ts`, through `phenotypeData` of `phenotype.ts`, for which amounts of white and which eyes under W a class can give (genotype finder; code review of 3 December 2026) |
| `presets.json` | named genotypes: the breeds, 69 entries of 30 breeds (`docs/specs/ui/breed-menu.md`), and later the teaching cases of the domain spec | the builder, which fetches it when the breed menu is first used and reads it through its own reader in the core, `src/core/presets.ts` |
| `breedList.json` | the breeds and their varieties' ids, which the breed menu lists before `presets.json` arrives | the builder, in its first load, through `readBreedList` of `src/core/presets.ts` |
| `i18n/*.json` | every text a user reads, both languages in each entry, with its sources | `src/ui`, `src/apps` |
| `i18n/genePages.json` | the texts common to the gene pages: the frames, the marks of certainty, the kinds of change, the words for the cats, the interactions, and the dominance, DNA, status and gene lines of 1 December 2026; apart from `genes.json` so that the builder does not download them | the gene pages |
| `genePages/<LOCUS>.json`, `i18n/genePages/<LOCUS>.json` | gene pages: one locus's molecular gene, place, alleles and variants, statements with their marks, and the cats of its typical variation; and that locus's texts (`docs/specs/data/gene-pages.md`) | that locus's page alone |
| `genePages/interactions.json` | gene pages: the interactions between loci, with their cats | the gene pages |
| `genePages/diagram.json` | the place of each locus in the diagram of the index: five stages of the order of action of research 11.3, each in its lane, and I and L outside the order, with sources | the index of the gene pages |
| `i18n/geneDiagram.json` | the words of that diagram, apart so that the index grows by them alone | the index of the gene pages |
| `i18n/catDescription.json` | the description of a cat in words, moved from `builder.json` | `describeCat` in `src/ui` |
| `i18n/notFound.json` | the two texts of the site's 404 page | `404.html` |
| `i18n/glossary/cross.json` | cross simulator: the terms of the glossary only the cross uses, in the format of `glossary.json`; "genotype" and "phenotype" moved to `glossary.json` on 3 December 2026, since the genotype finder uses them too | the cross simulator |
| `i18n/cross.json` | cross simulator: the words of the cross simulator's page (`docs/specs/apps/cross/screen.md`, section 4), but those of the phenotype classes and the marks of an assumption | the cross simulator |
| `i18n/infer.json` | genotype finder: the words of "From cat to genes", its questions and answers, the states, causes, reasons, marks and notes of the units, the last screen, with their sources (`docs/specs/apps/infer/screen.md`, section 4) | the genotype finder alone |
| `i18n/phenotypeClass.json` | the words of a phenotype class, with their Spanish feminine twins, the sex before a description, and the notes of the four marks of an assumption, `pheno.*`, moved from `cross.json` on 3 December 2026 (`docs/specs/apps/infer/screen.md`, section 4) | `phenotypeWords.tsx` in `src/ui`: the cross simulator, and the genotype finder |

The JSON files are imported by the code, so Vite bundles them into the
JavaScript of the page. Nothing is fetched at run time. A test reads
and checks every file before each build, so a broken data file stops
the build, instead of reaching a classroom.

## 7. Pages, the build, and publishing

- **One page per application**, made by Vite's multi-page build
  (`appType: "mpa"`). Each page is an `index.html` in a folder of its
  own at the root of the repository, `builder/index.html`, with its own
  entry module, `src/apps/builder/main.tsx`. Vite writes a page where it
  finds it, so the folder becomes the address. The
  addresses are `jblanca.net/cat/`, a short home page that links
  the applications, and `jblanca.net/cat/builder/`. The cross
  simulator is `cross/index.html`, at `jblanca.net/cat/cross/`
  (cross simulator, decided by the owner on 2 December 2026). The
  genotype finder, "From cat to genes", is `infer/index.html`, at
  `jblanca.net/cat/infer/`, linked from the home page's second card
  (genotype finder, 3 December 2026). Later comes `…/problems/`. Code shared by two pages, React and the
  core, goes into chunks that the browser caches once for the whole
  site.
- **Gene pages**: `genes/index.html`, the index, and
  `gene/<LOCUS>/index.html` for each id of `LOCI`, with the capitals
  of the id, each loading its own small entry. `vite.config.ts` makes
  the list from `LOCI`, so a locus without its page stops the build.
  A `404.html` at the base, which GitHub Pages sends for any missing
  address under `/cat/`, sends a wrong case, `/gene/kit/`, the
  index's address with an id, `/genes/C/`, and a
  retired id to the right page, keeping the query, and otherwise says
  the page does not exist.
- **The base is `/cat/`.** Every address in the built site is
  relative to it, so the same build runs at the host and under
  `vite preview`.
- **Publishing.** The owner's GitHub user site has the custom domain
  `jblanca.net`, so a project site of the account is served at
  `jblanca.net/<repository>/`. The repository is `JoseBlanca/cat`,
  the remote `origin` of the local checkout. A GitHub Actions workflow runs the checks
  of `.claude/skills/coding/SKILL.md`, builds, and publishes `dist/` to
  GitHub Pages on a push to `main`. So **a push to `main` is a release**,
  made only when the owner orders it. There is no `CNAME` file in the
  repository, because the domain belongs to the user site.
- **The address changed once.** On 3 December 2026 the owner renamed
  the repository to `cat`, so the site moved from `/cat_coat/` to
  `/cat/`; old `/cat_coat/` links no longer resolve unless a redirect
  site is set up.

## 8. The language, and the cat in the link

**The language** is `es` or `en`, chosen in this order:
1. the `lang` parameter of the address, `?lang=es`;
2. the user's last choice, kept in the browser's storage;
3. the first of the browser's languages that starts with `es` or `en`;
4. English.

The switch on every page rewrites the address with the history API, so
that a teacher who copies the address shares the language too, and
writes the choice to storage. The static `<title>` and `lang` of each
`index.html` are English, so a link pasted into a class's tools shows
an English preview; the page sets both to the chosen language on load.

**Every link between the site's pages** is built from
`import.meta.env.BASE_URL` and carries `?lang=` with the page's
language, so that a teacher who copies any link shares the language
(gene pages, 1 December 2026).

**Every rewrite of the address replaces the current entry**
(`replaceState`) instead of adding one, so that the back button leaves
the page instead of stepping through every allele a student tried. The
rewrites are throttled to at most one every 300 ms, and a failure is
caught. Safari refuses more than 100 rewrites in 30 seconds with an
error, which a student pressing the small cats quickly would reach. A read of the storage that throws, as in
some private windows, falls back to step 3. Changing the language
changes nothing else on the page (`.claude/skills/coding/i18n.md`, "The
language of the page").

**The builder's cat goes in the address**: the genotype with its
sex-chromosome complement and the environment (the main cat's seed; the
four small cats under it get new seeds on a reload, as the builder's
screen spec, section 9, says), as
parameters of the query, for
example `?v=1&g=…&s=…`. A temperature for the colourpoint is a
candidate (Open 8); it would be a second part of the environment,
passed to `phenotype`, and one more parameter of the link. A teacher
sends a cat to a class by sending a link, and a reload keeps the cat. The query string is used, not the
part after `#`, because GitHub Pages serves the same `index.html`
whatever the query, and the query is the part a teacher's tools keep
when a link is pasted. `v` is the version of the format. A link with a
version the page does not know, or with an allele the locus does not
have, draws the default cat and says why, in the words of the writing
skill's section on errors.

The format of `g` is **hard to undo**: once teachers have sent links, a
change of format must keep reading the old one. So it gets a module spec
of its own, `docs/specs/core/genotype-link.md`, approved before the
builder is published. It is not part of the first module spec.

**What is lost when the tab is closed**: nothing that the address does
not hold. The builder keeps no other state. The cross simulator keeps
its two parents, its choices and the seed of its sample in the page
alone, so closing the tab loses the cross; a cross in a link waits for
this format, one for both (cross simulator,
`docs/designs/cross-simulator.md`, D10). The genotype finder keeps its
answers and the question being changed in the page alone, and takes
nothing from the address, so closing the tab loses the answers; a link
with the answers is left for later (genotype finder,
`docs/designs/genotype-finder.md`, section 11, point 10). The problems will decide
theirs in their own design.

## 9. The artwork on the page

`assets/cat/cat.svg` is imported by `src/render` as a text string, with
Vite's `?raw`, so it is part of the JavaScript of the page and is never
fetched alone. The component of `src/ui` that draws a cat parses it once
into a template. For each cat, it makes a copy whose ids get a suffix of
their own. A mask is found by its id in the whole page, so with two
cats sharing ids, the second cat would be cut by the first one's
tortoiseshell patches. Then it sets the attributes and colours that the `CatPlan` gives.
A new plan changes attributes on the same copy. It does not make a
new one (`.claude/skills/coding/render.md`, "On the screen").

`cat.svg` draws the kawaii cat in a three-quarter pose: the body stands
side-on, so that the flank shows the classic bullseye, the mackerel
stripes and the spots, and the head is turned to face the viewer. Its
`viewBox` is `0 0 520 420`. It is 140,081 bytes, 35,362 bytes when
gzipped at level 9, measured on 2 December 2026, once its map of the
white was redrawn as bands around the underside and the chest, so that
the white of S runs from the chest along the belly and down the legs
(`docs/specs/render/plan-cat.md`, section 3); it was 128,260 and 34,954
bytes after phase 5 of the builder, 1 December 2026; it was 128,191 and 34,910 bytes on the file whose map of
the white became smooth and grew over the long coat, and 127,741
and 32,415 bytes with the gloves mask of commit `3dad63e`. It replaced a cat sitting face
on, 440 × 460, of 90,942 and 26,424 bytes. Its contract, the ids, the custom properties
and the order of the layers, is `assets/cat/README.md`. The white of a spotted cat is drawn with SVG
filters, a blurred map cut at a threshold, and so may differ by a pixel
between browser engines (`.claude/skills/coding/render.md`). The owner
was asked whether to keep this or move to fixed vector shapes, one set
per grade (Open 4).

**Many cats on one page** (gene pages). A gene page draws up to 24
cats, each its own copy. Timed on 1 December 2026 on the owner's Mac,
Playwright 1.63, from the start of drawing to the first paint: WebKit
26, 1 cat 18 ms, 8 cats 28–35 ms, 24 mixed cats 76 ms, 24 S/S cats 102
ms; Chromium, 24 mixed cats 30 ms, 106–124 ms with the CPU slowed ×4,
177–190 ms slowed ×6; Firefox not measured. So the gene pages draw a
cat only when its place scrolls within one screen of the window
(`IntersectionObserver`), one cat per frame, the place reserved at the
drawing's size and named and described as an image before. A
`404.html` redirect is tested before release by Playwright, through a
small static server that answers a missing file as GitHub Pages does. The trigger that sends this back is the first
screen of the O page, or a jump to its cats or interactions, over 50 ms
in WebKit on the owner's Mac or in Chromium slowed ×4.

A realistic cat with the same contract and `viewBox` is kept in
`assets/cat-alternatives/realistic/`, 102,892 bytes gzipped. The app
does not use it.

**The pictures of the home page.** The home page draws no cat with
code: the cats of its cards are fixed pictures, WebP files in
`src/apps/home/pictures/`, which the page imports, so that Vite gives
each a name that changes with its content and the page fetches it as a
file of its own (`docs/specs/apps/home/cards.md`, section 3). Each is
over Vite's limit for putting a file inside the script, 4 KB, and the
build keeps them apart. They are made by `npm run art:home`, the script
of `tools/home-art/`, which draws the cats with `planCat` and the
palette on the first cat, the one sitting face on, read from commit
`5b44e9b`, and encodes them with Chromium's canvas through Playwright.
When the palette or an artwork changes, the script is run again. A
Vitest test keeps each picture under 16 KB and 520 pixels wide, and
those the page shows under 30 KB together. The helices, the arrows and
the × around the cats are inline SVG drawn by the page
(`src/apps/home/HomePictures.tsx`), coloured by tokens that stay the
same in both themes, like the light panel they are drawn on.

**What was revised** (home page's cards, 3 December 2026). This section
said that the artwork is never fetched alone, inside the script of a
page. The home page's pictures, above, are a second kind of file: a
picture fetched by the page.

## 10. Dependencies and browsers

Decided by the owner on 1 December 2026: TypeScript, React 19 and
react-dom, React Aria Components, Vite with `@vitejs/plugin-react`,
Vitest, Playwright, ESLint with `@eslint/js`, typescript-eslint and
`eslint-plugin-react-hooks`, Prettier, and the types of React and node.
The versions are exact, set when the project is scaffolded
(`.claude/skills/coding/configs.md`).

Decided by the owner on 1 December 2026 (section 15, point 5):
- `fast-check`: property tests of the core, for example that every
  genotype gets exactly one name;
- `jsdom`: tests of the component that draws the cat;
- `@axe-core/playwright`: accessibility checks of the screens;
- `@react-aria/optimize-locales-plugin`: keeps only React Aria's Spanish
  and English words in the build;
- the React Compiler, on: it memoizes the components when the site is
  built, the work `useMemo`, `useCallback` and `memo` would do by hand.
  It takes three development packages, `babel-plugin-react-compiler`,
  `@babel/core` and `@rolldown/plugin-babel`, the Babel step that Vite 8
  needs to run it, as `@vitejs/plugin-react` 6 documents. Its rules in
  the lint come with the `recommended` config of
  `eslint-plugin-react-hooks`, already taken.

Decided by the owner on 1 December 2026, apart from section 15:
- `eslint-plugin-compat`: the lint refuses, in the code that runs in the
  browser, a function of the browser that the floor below lacks. It sees
  only the ones reached from a global, `requestIdleCallback`, and not a
  method called on a variable, `element.showPopover()`, so it is a
  second net beside the check on MDN, not a replacement
  (`.claude/skills/coding/typescript.md`).

No library for the texts, none for charts yet, no web worker. A chart
for the cross and a worker are each a design of their own
(`.claude/skills/designing/SKILL.md`, the expected cases).

**Files made in the browser** (cross simulator, decided by the owner on
2 December 2026): the cross simulator saves its table as a CSV file,
the first download of the site. Its text is put in a Blob, given a
temporary address by `URL.createObjectURL`, and saved through a link
with the `download` attribute; nothing leaves the browser and no
dependency is added. Every browser of the floor has the three: the
`download` attribute since Chrome 14, Edge 18, Firefox 20, Safari 10.1
and Safari on iOS 13 (MDN's browser compatibility data, read on 2
December 2026; `docs/designs/cross-simulator.md`, D13).

**Browsers**: Chrome and Edge 111, Firefox 115, Safari 16.4, the floor of
popnei_web, until the owner sets this project's own (Open 6). Every
API the code uses is checked against it in MDN's compatibility tables.
The floor is written once, as the `browserslist` of `package.json`,
which the lint reads; Vite's `build.target` repeats it, since Vite does
not read that list, and a test fails when the two disagree.

## 11. The invariants

The code relies on these without checking them again. The first seven
are those of `.claude/skills/designing/SKILL.md`, confirmed. The last
three are added by this design.

1. **The genetics is pure and draws nothing.** `src/core` gives plain
   data: no DOM, no React, no colour value, no sentence.
2. **The layers import as section 5 allows**, and no application imports
   another.
3. **One source of truth.** A page holds what the user chose (the
   genotype, the spare X, the five seeds of the builder's main cat and
   of its four small cats; on the builder also the entry of the breed
   menu that set the genotype, or none, `docs/specs/ui/breed-menu.md`)
   once. The reaction norm, the
   phenotype, the name, the steps and the plan are derived from it on
   each change and never
   stored. A stored copy could show the cat of one genotype with the
   name of another.
4. **The same seed gives the same cat in every browser.** Chance comes
   from the core's seeded generator, with one stream per purpose, and
   from nothing else. **Changed** from the designing skill's version:
   the edge of the white is drawn by the browser's filters (section 9),
   so it can differ by a pixel between engines. What relies on it, and
   how: the Playwright screenshots of a cat with white compare each
   engine with its own reference, never one engine with another; and
   the exported SVG may be drawn slightly otherwise by a program that
   is not a browser, which the export's help says.
5. **Every text a user reads is in the data, in Spanish and English.**
   One exception, for the gene pages, approved by the owner on 2
   December 2026: the official
   name of a gene, which NCBI gives in English, is shown as it is, in
   brackets after its Spanish name on the Spanish page, marked as
   English (`docs/specs/data/gene-pages.md`, Decision 12).
6. **Every claim of genetics a user reads has its source** in the
   research, and what the research holds uncertain is shown as
   uncertain.
7. **A static site served whole by its host**: no server, nothing
   fetched from another origin, every address under `/cat/`.
8. **The reaction norm depends on the genotype alone.** `reactionNorm`
   takes no seed. What varies between cats with the same genotype comes
   in at `phenotype`, from the environment, and at
   `planCat`, from the environment the phenotype carries.
9. **An impossible sex-chromosome complement cannot be written.** The
   number of alleles at O follows from the complement, in the types.
10. **The names and the steps are made from the reaction norm or the
    phenotype, never from the genotype.** A rule of genetics written in
    a screen or in the naming code is a second copy of the chain, which
    the tests of the chain do not see.

## 12. How this design is tested, and what would prove it wrong

- The naming table of the domain spec (Phenotype naming), row by row, at
  the name of the phenotype. A row that needs the seed to get its name
  right, other than the grade of white, shows that something random
  leaked into the reaction norm.
- The teaching crosses of the domain spec, with their fractions worked
  by hand, at the cross; and the crosses of `docs/specs/core/cross.md`,
  section 4, linkage among them (cross simulator).
- Property tests over genotypes: one class name each; `reactionNorm` never
  throws; two runs give equal results. There are over ten million
  canonical genotypes, so the test runs a sample from a fixed seed and
  every pair of each locus against a few fixed backgrounds. A full run
  is measured once the code exists.
- The cost of drawing. Each cat with white runs a turbulence, a
  displacement and two blurs in the browser.
- The gene pages: the first screen of the O and KIT pages, the pages
  with the most cats and with the most white, timed on the built site
  in WebKit, in Chromium slowed ×4 and in Firefox (section 9); and a
  test that every link to a gene page is made from an id of `LOCI`,
  since the development server on a Mac ignores the case of a file name
  and would hide a wrong one.
- Performance of the cross (cross simulator, revised on 3 December
  2026). It comes back here, as a revision of
  `docs/designs/cross-simulator.md`, if, on the built site, in WebKit on
  the owner's Mac or in Chromium slowed six times, a cross at the cap,
  cold and with a sample of 10,000, takes more than 50 ms from the click
  to the screen painted, or its file more than 50 ms to make (design,
  section 4). Measured on 3 December 2026 on the owner's Mac, an Apple
  M5 Pro, ten runs of each: at 1,024 combinations by phenotype with a
  sample, Chromium slowed six times took 50 to 58 ms in 6 runs of 10,
  so the cap went down to 512. At 512, from the click to the second
  frame after it: by genotype, Chromium ×6 17 to 47 ms, WebKit 17 to 33
  ms; by phenotype, Chromium ×6 15 to 30 ms, WebKit 17 to 36 ms; the
  file, 8 to 36 ms in both; no frame longer than 34 ms in WebKit or 33
  ms in Chromium ×6. Over 512 the page splits the work over frames
  first, if the owner wants larger crosses.

- The genotype finder (genotype finder, `docs/designs/genotype-finder.md`,
  section 8). `npm run test:full` checks, over all 10,497,600 genotypes,
  that each question's answers and each locus's hiding are those of its
  table, and, at every point of the tree of the questions, that the
  finder's state is that of a brute force over all 115,200 combinations
  of classes, with no dead end; the worked paths of the design are
  Vitest tests. The time on the built site, by
  `scripts/inferTimings.spec.ts`, in WebKit on the owner's Mac and in
  Chromium slowed six times, ten runs each: the design's trigger is a
  frame over 50 ms, a long task that freezes the page. Measured on 3
  December 2026 at commit `93cf6ee`, median / worst in ms: "painted",
  from the press to the second frame after it; "longest", the longest
  frame meanwhile; "picture", to the next question's first picture
  drawn.

  | case | Chromium ×6 painted | longest | picture | WebKit painted | longest | picture |
  |---|---|---|---|---|---|---|
  | first answer (no pictures next) | 42 / 55 | 50 / 50 | — | 32 / 35 | 24 / 27 | — |
  | colour grid | 14 / 24 | 17 / 17 | 59 / 65 | 32 / 47 | 25 / 39 | 68 / 80 |
  | last answer | 24 / 25 | 17 / 17 | 74 / 75 | 32 / 39 | 23 / 25 | 65 / 68 |
  | change of an earlier answer (WebKit, nine runs) | 14 / 17 | 17 / 33 | 64 / 67 | 34 / 49 | 26 / 40 | 66 / 73 |
  | a path of "I can't tell" | 42 / 44 | 42 / 50 | 84 / 93 | 45 / 55 | 34 / 44 | 56 / 74 |
  | readiness frame | 16.7 / 16.8 | | | 17 / 19 | | |
  | longest piece of the tables | 24 / 25 | | | 4 / 4 | | |

  Every longest frame is at or under 50 ms, so nothing freezes. The
  time to a first picture, 55 to 93 ms, is several short frames: a cat
  is drawn in the frame after its place comes near the window, one per
  frame, as the builder's small cats and the gene pages' are, and is
  not a failure of the trigger. To get there the page draws the rows
  after the question (section 5), makes the inference of each answer
  the question shown offers ahead, one per frame from 250 ms after a
  press, says the announcement after the next frame, and makes each
  piece of the tables in a task of its own; and the readiness makes no
  inference, since `preparing()` is the inference of no answers, which
  a test holds. Before these, a press of "I can't tell" took a frame of
  92 to 100 ms in Chromium ×6, and the first answer one of 83 to 100.

**What was revised** (cross simulator, decided by the owner on 2
December 2026). Two items are struck. The timing of "a litter of six"
cats with white, in Safari and Firefox, since no litter is drawn: each
class of kittens is drawn once, one drawing per frame as it nears the
window (design, D7). And the performance of a cross of up to 10⁵ classes,
each run through `reactionNorm`, since the cross now combines only the
loci in focus, at most 256 classes, and draws no kitten to make a
class; the item above replaces it.

## 13. What is hard to undo

- **The format of the link** (section 8): teachers' links must keep
  working.
- **The allele ids** (section 2): they are in the links and the data.
- **What turns a seed into a cat**: the seeded generator and its
  streams, and also the numbers that are tuned by eye. Those numbers
  are the distributions of the grade of white, the weights of the eyes
  under W, the table from grade to the threshold of the white map, and
  the way the patches of a tortoiseshell are drawn. A change to any of
  them gives another cat for a seed already in a link: a "black and
  white" shared with a class can come back as a "black van", with
  another name. So each such change raises the version `v` of the link,
  and the page draws an old link with the numbers of its version, or
  says that the cat may look different.
- **The addresses** `jblanca.net/cat/` and `…/builder/`; `…/cross/`
  (cross simulator); `…/infer/` (genotype finder); and, for
  the gene pages, `…/genes/` and `…/gene/<LOCUS>/` with the capitals of
  the locus id, and the redirects of `404.html` for a wrong case and a
  retired id.

## 14. The costs of the web

The builder's first load, the latest measure: 197.57 KB gzipped, its
HTML and every script and style sheet it names, each file at node's
default level of gzip, on the build of commit `93cf6ee`, 3 December
2026, against the budget of 200 KB; the figures below, from earlier
commits, are its history.

- **Download.** The builder's first load is React and react-dom, the
  React Aria components it uses, the core, the texts of both languages
  and the artwork, which is 35 KB gzipped (section 9). The nearest measured figure:
  popnei_web's first script, with the same React and React Aria, was
  113.30 KB gzipped in English alone (`.claude/skills/coding/configs.md`).
  The budget for the builder's first load is 200 KB gzipped, scripts
  and artwork together, decided by the owner on 1 December 2026, after
  seeing phase 5 of the builder, for the gene panel and its glossary; it
  was 160 KB earlier the same day, and 150 KB before that. A page over
  it comes back to this design. Measured at commit `ac6be44`: the home page loads one
  script of 83.80 KB gzipped, mostly react-dom. Measured on 1 December
  2026, once `sources.json` had left the page (it was 8.7 KB of the
  159.8 KB the builder first loaded): the builder loads 150.46 KB
  gzipped by Vite's count, its HTML 0.36, the shared script with React,
  React Aria and the shell 85.99, the builder's script with the core,
  the texts and the artwork 63.75, and Vite's runtime 0.36; its two
  style sheets add 2.41, 152.87 KB in all, with the sticky picture of
  the cat. Compressed at the highest
  level of gzip, as a server may send them, the same files are
  150.82 KB. Measured again at commit `b060a07`, phase 6 of the builder,
  with the gene panel, `genes.json` and the glossary: the builder loads
  195.77 KB gzipped by Vite's count, its HTML 0.35, the shared script
  86.89, the builder's script 108.17 (96.71 before phase 6, which added
  11.5), and Vite's runtime 0.36; its two style sheets add 3.33, 199.10
  KB in all, 0.9 KB under the budget. At the highest level of gzip the
  same files are 195.61 KB. Measured again on 1 December 2026, phase 7,
  with the summary panel, the glossary's popovers and `genePages.json`
  out of the builder's download: the builder loads its HTML 0.35, the
  shared script 86.87, the builder's script 107.83 and Vite's runtime
  0.36; its two style sheets add 1.45 and 2.12, 198.98 KB in all, 1.0 KB
  under the budget. Before the gene pages' entries left `genes.json`,
  the same phase loaded 201.13 KB. Measured again on 1 December 2026,
when the editor's menus became toggles and React Aria's `Select`, with
its list box and popover, left the build: the builder loads its HTML
0.42, the shared script 86.60, the builder's script 87.86, and its two
style sheets 1.46 and 2.23, 178.57 KB in all by Vite's count, 21.4 KB
under the budget; the same count before the change was 199.74 KB.
Measured again on 2 December 2026, with the breed menu, `presets.json`
and `breeds.json` (`docs/specs/ui/breed-menu.md`, section 8), by node's
gzip at its default level over the HTML and every script and style
sheet it names, on clean builds: the builder loaded 192.56 KB at commit
`cb7c990`, 11.89 more than the 180.67 of the same count at `28c21a9`,
the branch before the menu, over the 11 KB the menu's spec allowed. The
owner then decided, the same day, that the genotypes and the notes
load when the menu is first used: the builder's first load is 190.10
KB, 9.43 more than before the menu and 9.90 KB under the budget (189.74
at the highest level of gzip), and the menu fetches two files later,
`presets.json`, 2.23 KB, and `breedNotes.json`, 3.25 KB gzipped.
Measured on 2 December 2026 on its own branch, before the breed menu
was merged, with the warmth of the coat and the new map
of the white (branch `coat-art`): the HTML, the scripts and the style
sheets the builder loads come to 183.3 KB, each file gzipped at level
9. A class of thirty on one school network loads it thirty
  times. The shared chunks are cached once for the whole site.
- **The home page's download.** Measured on 3 December 2026, on the
  branch `home-cards`, each file gzipped at node's default level, as
  the gene pages' and the cross's are: the HTML and the scripts and
  style sheets it names, 93.08 KB, and the two pictures of cats it
  shows, 22.97 KB (23.25 KB as files, since WebP hardly compresses),
  116.05 KB in all, after the pictures were made twice the largest size
  they are drawn at (110.42 KB before). The spec of the cards set 125 KB for it, 75 KB under
  the budget of 200 KB of any page; it was 90.40 KB before the cards, by
  the spec's count. The finder's picture, `infer.webp`, is in no page
  and not in the build until its card is added.
- **The gene pages' download**: the shared code, cached across the
  site, and a locus's own data; `sources.json`, which they import, is
  11.7 KB gzipped. Estimated at 165 to 185 KB gzipped for a locus page,
  not measured: no code. The budget is 200 KB gzipped per page, as the
  builder's. Measured on 2 December 2026, on the branch `gene-diagram`,
  with the toggles, the cat and the diagram on the index: the index's
  first load, its HTML and the scripts and style sheets it names, each
  gzipped at level 6, is 173.81 KB, 26.2 KB under the budget; the code
  that draws the cat, 38.3 KB gzipped, comes after the page is shown
  (`docs/designs/gene-diagram.md`, section 5). The builder, on the same
  build and by the same count, is 182.51 KB.
- **The cross simulator's download** (cross simulator): the shared code;
  the editor with the gene summaries, `genes.json` and the glossary,
  about 7.8 KB; React Aria's checkboxes, radio buttons and number field,
  15.4 KB; the cross's core and texts and the breed list. Estimated at
  155 to 185 KB gzipped before the code. The budget is 200 KB
  gzipped, as the builder's. The code that draws a cat, 38.3 KB, loads
  after the page shows; the breed data, 5.5 KB, when a breed menu is
  first used (`docs/designs/cross-simulator.md`, section 7). Measured on
  2 December 2026, on the branch `crosses`, the HTML and the scripts and
  style sheets it names, each gzipped at level 6: the cross's first load
  is 185.38 KB; on 3 December 2026, after the views by phenotype and by
  genotype, the download and the words of the classes came and the χ²
  test and the checkboxes went, 187.46 KB, and the builder 196.46 KB;
  after the fixes of the code review of phase 4, at commit `2098303`
  on the branch `crosses`, the cross 189.14 KB and the
  builder 196.48 KB, by the same count. The terms of the glossary only the cross uses, seven
  then and five since 3 December 2026, are
  in a file of their own, `i18n/glossary/cross.json`, loaded with that
  page alone; "genotype" and "phenotype" moved to `glossary.json`, which
  the builder downloads, for the genotype finder: 196 bytes gzipped. The builder, on the same build and by the same count, is
  196.42 KB, 2.03 KB more than before the cross (194.39 at `f1262f7`):
  the editor and the breed menu, which the two pages now share, are a
  chunk of their own, and a separate chunk compresses less well.
- **The genotype finder's download** (genotype finder): its first load,
  by the same count on the build of `93cf6ee`, is 164.49 KB, against the
  design's estimate of 130 to 160 KB and the budget of 200; on the same
  build the cross is 190.27 KB and the home page 93.42 KB, with the
  finder's card and its picture. The code that draws a cat comes after
  the page shows, as on the other pages; the tables of the inference are
  made in the page, in 15 pieces after it shows, and download nothing.
- **The load of a page**, measured on 3 December 2026 at `93cf6ee` by
  the same script, in Chromium slowed six times, the longest task and
  the longest frame in the 3 s after the page's heading shows, median /
  worst in ms: the genotype finder 25 / 72 and 83 / 133; the builder 72 /
  108 and 117 / 150; the cross 98 / 130 and 133 / 167. Before the
  heading, the start of the page's script, 76 to 129 ms for the finder,
  75 to 83 for the builder and 80 to 89 for the cross. In WebKit the
  longest frame after the heading is 25 to 30 ms on all three. The
  finder's load is no worse than the others', a cost the whole site
  has.
- **A frozen page.** `reactionNorm` is one pass over twelve loci and runs on
  every click. The cross is the only computation whose cost grows with
  its input; it is bounded by 512 classes by genotype or combinations
  by phenotype, 10,000 kittens in a sample counted 1,000 a frame, 16
  rows and one drawing per frame (section 12). The genotype finder's
  inference takes a fixed time, whatever the answers: up to 51 ms in
  Chromium slowed six times for a first answer, so it is made ahead, in
  tasks of its own, while the page waits for a press (section 12).
- **The browsers**: section 10. The artwork sets its colours with
  `style="fill: var(--ground, …)"`, a custom property in a CSS
  declaration, which every engine of the floor reads. Until 1 December
  2026 it wrote them as `fill="var(--ground, …)"`, a custom property
  inside an SVG presentation attribute, which SVG 1.1 does not allow and
  engines have not always handled alike; since Playwright runs only the
  current engines, the floor was to be checked once by hand in Safari
  16.4 and Firefox 115. The generator in `tools/cat-art/` now writes
  every such colour as a style declaration and refuses a `var()` in a
  presentation attribute, which removes the need for that hand check
  (decided by the session after the reviews of the live builder, 1
  December 2026). The change drew the same pixels, byte for byte, for
  seven cats in Chromium 153 and WebKit 26.6 (`assets/cat/README.md`,
  Notes), and added 14 bytes to the gzipped artwork.
- **What GitHub Pages does not allow**: code on the server, custom HTTP
  headers, and fetching from another origin. The design needs none of
  them.
- **Accessibility**, WCAG 2.2 AA. The cat is an image with its name and
  a plain description in words. The steps of the explanation are text.
  Every allele is chosen with React Aria widgets that work from the
  keyboard. No information is carried by colour alone, which matters in
  an application about colours: a pattern or a colour is always also
  named.
- **What is lost when the tab is closed**: section 8.

## 15. Decided points

These were open in the draft. The owner took every recommendation on 1
December 2026, so each recommendation below is now the decision, and
"meanwhile" means "from now on". The owner also approved the artwork of
`assets/cat/` the same day, and later that day chose the three-quarter
version of it that section 9 describes.

1. **The alleles offered in v1** (research, open questions 1, 3 and 4).
   Recommended, and done meanwhile:
   - one Ticked allele, Ti<sup>A</sup>, with the two molecular alleles in
     the help;
   - gloving, w<sup>g</sup>, as a fourth allele of KIT;
   - mocha and salmiak only in a later "more genes" panel.

   This changes the types of section 2 and the spec of the genotype.
2. **Eye colour under W** (research, open question 5). Recommended, and
   done meanwhile: forced by TYR when TYR forces it, otherwise drawn
   with weights that depend on the KIT genotype.
3. **Linkage of KIT and FGF5 in the cross** (research, open question 2).
   Recommended: an option, off by default, so the ratios stay exact
   fractions. It is a design of its own when the cross is built. The
   order by parent of origin, section 2, already makes it possible.
   **Superseded** by the owner's decision of 2 December 2026 (cross
   simulator): linkage is always on, with r = 27/100, and the
   proportions it changes are shown as whole percentages marked
   "approx." (`docs/designs/cross-simulator.md`, D2 and section 8).
4. **The white of a spotted cat**: keep the artwork's filtered map,
   smooth and following any grade but able to differ by a pixel between
   engines, or move to vector shapes, one per grade, identical
   everywhere but with fewer steps. Recommended, and done meanwhile:
   keep the map.
5. **The proposed development tools** of section 10, and the React
   Compiler. None changes what a user sees. They decide how much the
   tests catch: fast-check tries thousands of random genotypes where a
   hand-written test tries a few; axe-core finds accessibility faults
   automatically. The React Compiler saves writing some speed-ups by
   hand. Each is one more thing to upgrade. Recommended: take all of
   them, compiler on, as popnei_web does. Meanwhile nothing is installed
   until the scaffold, so no code waits on this answer.
6. **The oldest browsers to support.** Safari 16.4 is from March 2023.
   An iPad that cannot run iPadOS 16 cannot update its Safari that
   far: the iPad Air 2, the iPad mini 4 and older models (from Apple's
   compatibility list as I recall it, not checked today). Is any school you expect to use the
   site on such iPads? Recommended, and done meanwhile: popnei_web's
   floor; lowering it later costs checking the APIs the code uses, not a
   rewrite.
7. **The default registry for names, and names in Spanish** (research,
   open question 6). Recommended: CFA-style English names, with FIFe's
   EMS code shown beside them; on a Spanish page, a Spanish name with the
   registry's English name beside it.
8. **A temperature slider for the colourpoint** (domain spec, Edge
   cases; research, section 4.4). The c<sup>s</sup> enzyme works less
   at body temperature, so a colder cat has darker points. The slider
   would be a second part of the environment, beside the seed, passed
   to `phenotype` and kept in the link. Recommended: not in v1,
   since there is no enzyme data for the cat, only the human
   equivalent; the link's version leaves room to add it.
