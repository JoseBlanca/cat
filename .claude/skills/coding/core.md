# The genetics core, and its data

How `src/core` and the data it reads, `src/data/loci.json`, the naming
tables and the presets, are written. Read it before writing or changing
either. `SKILL.md`, beside this file, has the layers and the checks;
`typescript.md` the rules of the language, which hold here first;
`render.md` how the drawing reads what the core gives; `i18n.md` how the
texts are made from it; `testing.md` how it is tested.

Written on 1 December 2026, before any code, from the domain spec,
`docs/specs/cat-coat-genetics-spec.md`, and the research that corrected
it, `docs/research/cat-coat-genetics-research.md`. The modules named
below are the ones the domain spec calls for; `docs/architecture.md`
settles them, and this file follows it where the two differ.

## What the core holds

| module | what it gives |
|---|---|
| `loci.ts` | the loci and their alleles as types, and the tables of dominance within a locus |
| `genotype.ts` | the genotype of a cat, its canonical form, the reader of a genotype from a link |
| `reactionNorm.ts` | the chain: a genotype to its reaction norm, what its genes give when they interact, with the steps of its explanation |
| `phenotype.ts` | the phenotype: one cat, the reaction norm with the environment (the seed: chance and genes the model does not include, which draws the grade of white and the eyes under W) |
| `naming.ts` | the name of a phenotype in a registry, from its naming table, and the code of FIFe's EMS |
| `cross.ts` | the offspring of two parents at the loci they can differ at, by phenotype or by genotype, as exact fractions; a seeded sample of them; the χ² test of a sample |
| `phenotypeClass.ts` | what of a reaction norm a cat shows, every hidden part left out: the class of a kitten by phenotype |
| `inference.ts` | the genotype finder: the answers each cat gives to its questions, the tables of them, and what a list of answers tells of each unit and why |
| `fraction.ts` | exact fractions of safe integers |
| `rng.ts` | the seeded generator and its streams |
| `result.ts` | the `Result` of `typescript.md` |

Every application reads the genetics through these modules and no other
way. A rule of genetics written in a screen, an `if` on an allele in
`src/apps`, is a second copy of the chain that the tests of the chain do
not see.

## Pure, synchronous, and drawing-free

- **A function of the core computes its result from its arguments** and
  changes none of them. It reads no clock, no `Math.random`, no global,
  no DOM, sets no timer and does no I/O. What is random comes from a
  stream of `rng.ts`, passed in. So a test is a call and an assertion,
  and the same call always gives the same answer.
- **Nothing in the core is `async`.**
- **Everything it gives is immutable and plain.** Every field is
  `readonly`, every array `readonly T[]`; it holds only what JSON holds,
  strings, finite numbers, booleans, `null`, arrays and plain objects,
  so that it can be compared in a test, written into a link and given to
  the drawing as it is.
- **The core gives no colour and no word.** A reaction norm says
  `eumelanin: "chocolate"`, never `#4B2E22`, which is the drawing's, read
  from `src/data/palette.json`; and a step of the explanation is a kind
  with its facts, `{ kind: "kit", alleles: ["W", "wwt"], stops: true }`,
  never a sentence, which is the screen's, in the language of the page
  (`i18n.md`). The domain spec's sketch of the chain puts the colours in
  its result; this rule moves them out, so that a colour tuned by eye
  against a photograph changes no test of the genetics, and a sentence
  reworded changes no test of the chain.

## The loci: types in the code, descriptions in the data

Revised on 1 December 2026 by `docs/architecture.md`, section 3, which
holds the reasons.

- **In the code, `src/core/loci.ts`**: the alleles of each locus, in
  their order of dominance, as a constant array from which the type of
  the locus is made, `const B_ALLELES = ["B", "b", "bl"] as const; type
  BAllele = (typeof B_ALLELES)[number]`. No TypeScript `enum`. The
  tables of dominance within a locus, B to the type of eumelanin, the
  genotype of TYR to its class of restriction (research, section 2.2),
  KIT to its class of white, are tables written with `satisfies
  Record<…>`, so that an allele added fails every table that does not
  cover it.
- **In the data, `src/data/loci.json`**, keyed by the same ids: each
  locus with its gene, its chromosome and position, its inheritance, the
  status of what is known of it (research, section 1.1) and its sources;
  each allele with its symbol as drawn. A Vitest test checks that the ids
  of the JSON and of `loci.ts` are the same sets. The distributions of
  the grade of white (research, section 4.5) are data too, since they
  are illustrative numbers that will be tuned.
- **In the code**: the chain, below, whose steps combine the classes of
  several loci.
- **The ids**: a locus by its symbol, `"KIT"` for W, S and w+ as one
  locus (domain spec, Modelling notes); an allele by its symbol in ASCII,
  base and superscript run together, `"cb"`, `"cs"`, `"tb"`, `"TiA"`, with a
  superscript `+` written `wt`, `"Tiwt"`, `"wwt"`. The symbol itself, with its
  superscript, is a separate field, `{ "base": "c", "sup": "s" }`, which
  the screen draws (`i18n.md`, "The notation").
- **Which alleles a locus offers** follows the owner's answers to the
  open questions of the research, mocha, the second Ticked allele,
  gloving and salmiak among them. Until an answer, the locus offers what
  the domain spec lists, with the research's corrections of the names,
  and the question is named in the spec of the piece.

The JSON files, the presets and the naming tables included, are checked
by a Vitest test that parses each one, so that a defect in a data file
is found before it ships.

## The genotype

Decided by the owner on 1 December 2026; `docs/architecture.md`, section
2, has the types and the reasons.

- **Autosomes and sex chromosomes apart.** `Genotype` holds the pairs of
  the autosomal loci and a `SexChromosomes`, a union on the
  sex-chromosome complement, the field `complement` of type
  `Complement`, `"XX"`, `"XY"` or `"XXY"`, whose number of X chromosomes
  is fixed by the type, so that a male with two alleles at O cannot be
  written. The sex is read from the complement, never stored. The word
  "karyotype" is not used: to the owner a karyotype is what is seen
  under the microscope.
- **A pair is ordered by parent of origin**, the mother's allele first,
  which keeps the phase for linkage. `canonical` puts each pair in its
  order of dominance, for showing, comparing and grouping.
- **A genotype from outside**, a link or a preset, comes through
  `readGenotype(unknown): Result<Genotype, GenotypeError>`, which names
  the locus and the allele it refused.

## The chain

The names are the owner's, decided on 1 December 2026 so that the code
says what the site teaches, phenotype = reaction norm + environment
(`docs/architecture.md`, section 1):
- `reactionNorm(genotype)` gives the **reaction norm**, what the genes
  give when they interact, everything the genotype decides and the
  ranges within which chance decides the rest, with the steps of its
  explanation, which belong to it. It takes no seed.
- The **environment**, `Environment = { seed }`, is what the model
  leaves to the seed: developmental noise and the genes it does not
  model, "chance and genes we don't model" on the screen. It draws the
  grade of white and the eyes under W, to which other genes also
  contribute (research, sections 4.5 and 4.1), and where a
  tortoiseshell's patches fall, the random inactivation of an X.
- `phenotype(norm, environment)` gives the **phenotype**, one cat, which
  carries the norm and the environment it was made from. Where no locus
  decides the eyes, they are gold: no choice is offered of what the
  modelled loci do not decide (decided by the owner on 1 December 2026,
  which removed the genetic background, `Background = { eyeColour }`).

The chain is the main thing the builder teaches, so its order and its
steps are those of the research, and are the spec's to change.

- **The order is that of the research, section 2.3**, which corrected the
  domain spec's: the sex and the orange state; the class of TYR and the
  colour of the eyes it forces; KIT, whose W makes the coat white and
  ends the chain of the coat; c/c, which does the same; the pigments from
  B and D; the pattern from Ti, T and Sp, always computed; its visibility
  from A, in each area; silver or smoke from I, in each area, orange
  included; the colourpoint, on both pigments; the white spotting; the
  length of the hair. Each is one function, called in that order by
  `reactionNorm`, with a doc comment that names its row of section 2.1.
- **A step that ends the chain does not hide the rest.** The steps after
  it are still computed and given, marked hidden, since what a white cat
  carries is what it passes on, and "white because of KIT, eyes blue
  because of TYR" is the research's own example.
- **Each step is a kind with its facts**, a member of one discriminated
  union, so that a new kind of step fails the type check in every screen
  that does not yet explain it.
- **The clones** of `docs/architecture.md`, section 4, differ only at
  O, so the reaction norm holds the orange state and `areas` derives the
  areas from it; no step has a rule for a tortoiseshell.
- **The order of evaluation and the order of the steps differ**: TYR is
  evaluated before KIT, for the eyes, and the steps are listed as
  `docs/specs/core/genotype-and-reaction-norm.md`, section 3, gives them.
- **What is drawn at random** is drawn from the environment by
  `phenotype`, not by the chain, within the range the reaction norm
  gives, each from a stream of its own: the colour of the eyes of a
  white cat, weighted by its genotype as the research asks (section 2.1,
  row 1), and the grade of white of an S cat, from the overlapping
  distributions of section 4.5. Where the patches of a tortoiseshell or
  the white fall on the body is not the core's: it gives the orange
  state with the size of the patches, and the grade, and the drawing
  places them from its own streams of the same seed (`render.md`).
- **What the research holds uncertain stays marked** in the reaction
  norm or the phenotype, a grade of white as `illustrative`, the lower
  contrast of a red a/a cat as `breederObservation` if it is drawn at
  all, so that the screen cannot show it as a fact.

## The names

- **A name is made from parts, in a fixed order**, colour, silver or
  smoke, pattern, point, white (domain spec, Phenotype naming), and the
  words of each part are in the naming table of the registry,
  `src/data/naming/<registry>.json`, never in the code. The code knows
  the order and the rules that join the parts: "brown" for black agouti
  where the table says so, "calico" for tortoiseshell with white.
- **Every genotype has exactly one name in every registry.** It is the
  property the domain spec asks the tests to hold, and `testing.md` says
  how.
- **The registries differ**, and the research lists how (section 3.1):
  the names of the points and of the sepia colours, "lynx point" against
  "tabby point". Which registry names the cat first is the owner's
  (research, open question 6); the code takes it as an argument.
- **The code of EMS** is made alongside, from its own table (research,
  section 3.2).
- **Whether a registry's names are translated**, or stay in the language
  of the registry with a gloss in the page's, is the owner's decision; a
  name that stays in English on a Spanish page is marked with its
  language (`i18n.md`).

## The cross

Rewritten on 2 December 2026 for the cross simulator, and again on 3
December 2026 for its amendment; the module spec,
`docs/specs/core/cross.md`, and the design,
`docs/designs/cross-simulator.md` (section 9), hold the reasons.

- **The genotype is inherited in units**, each computed alone by its
  Punnett square, as exact fractions: each autosomal locus but KIT and L;
  KIT and L together, linked on chromosome B1 with r = 27/100, each
  parent's order of parent of origin being its phase (research, section
  6); and the sex chromosomes with O, a son taking his mother's X alone
  and a daughter one X of each parent (domain spec, Cross mode). The
  units are independent, so a combination of the units' classes has the
  product of their probabilities.
- **The loci in the table are found, not chosen**: a locus is in the
  table when the kittens can differ at it, an autosomal locus when a
  parent is heterozygous, O when the X chromosomes carry two alleles;
  every other locus is fixed, given with the genotype every kitten has.
  KIT and L are judged one by one. The sex is in a class only with O.
- **Two views.** By genotype, a class is one genotype at the loci in the
  table. By phenotype, a class is `phenotypeClass(reactionNorm(g))` of
  `phenotypeClass.ts`, what of the reaction norm a cat shows, with every
  part the chain hides left out; the classes are made from the
  combinations of the units' classes of dominance, each combination's
  kittens sharing one phenotype class, and a class's probability is the
  sum of its combinations'. Nothing random splits a class.
- **The count is known before any class is made**: by genotype the
  number of classes, by phenotype the number of combinations. Above
  `MAX_CLASSES`, 512 in both views (measured in phase 4 and kept by the
  owner on 3 December 2026), `offspring` returns the count as an error.
  Nothing is ever drawn at random to make a class.
- **A class carries its marks**: of an assumption of `loci.json`, Sp/sp,
  S/w<sup>g</sup>, I/i, and by phenotype the overlapping white of S; and,
  by phenotype, of a hiding the research does not show in cats, read
  from `allelesInView`. The screen says each in words.
- **The sample** draws 22 integers per kitten from the stream
  `"litter"`, in a fixed order, so the same seed gives the same counts in
  every engine and in both views, and a larger sample keeps the kittens
  of a smaller one. Changing that order changes every sample for a seed.
- **The χ² test** stays in the core, unused by the page since 2
  December 2026, for the problems for class. It is the one place of the
  core that uses `Math.exp` and `Math.log`: its p-value comes from no
  seed.

## The inference

Written on 3 December 2026 for the genotype finder; the module spec,
`docs/specs/core/inference.md`, and the design,
`docs/designs/genotype-finder.md` (sections 2 to 6), hold the reasons.

- **Every answer and every hiding is read from the chain**, never
  written again: what a cat answers to a question comes from its
  reaction norm, its phenotype class, its eyes and its complement, and
  what hides a locus from `hiddenBy` of `allelesInView`. A rule written
  in `inference.ts` says only which answer a part of the phenotype class
  is, with its source beside it (`docs/architecture.md`, invariant 10).
- **Combinations, not genotypes.** The 10,497,600 genotypes fall into
  115,200 combinations: eight sex states, and one class of dominance at
  each autosomal locus, each class drawn as its representative pair, as
  the cross chooses it. The tables hold, for each question and each
  locus's hiding, the answers of every combination of the units it
  reads.
- **The state is a few small sets.** Along the order of the questions
  the owner chose, G′, the cats still possible are always the product
  of the classes still possible at each unit, per explanation, coloured,
  white or albino: the design's second fact, which `npm run test:full`
  checks at every point of the tree. A list of answers is kept as a
  path of G′ by `withAnswer`; `infer` throws a defect for any other.
- **The tables are made after the page shows**, in `TABLE_PIECES` of
  at most 1,200 combinations each, by `makePiece`, then `tablesFrom`;
  `preparing()` gives the inference of no answers before them, the same
  as `infer` with none, which a test holds.
- **The states and their words.** Each unit is not yet asked, hidden,
  known, one allele known, could not tell, or overlap, with its causes,
  reasons, marks and notes as kinds; the core writes no word, and the
  page has a key for every kind, which its test checks.
- **The pictures and the last cat** are the cats still possible nearest
  the wild type, with the first seed from 1 that agrees with the answers
  about chance; the search stops at 1,000 seeds and throws a defect.
- **Its cost** is fixed by the answers, not by the cat: a click's
  inference took up to 8 ms in Node and up to 51 ms in Chromium slowed
  six times, so the page makes the inferences of the answers offered
  ahead, while it waits for a press (`docs/architecture.md`, section
  12). `npm run test:full` runs the brute force, about 4.5 to 9 minutes.

## Fractions

A ratio of a cross is a fraction, `{ num, den }`, reduced, with both
safe integers: 3/16 is what a student checks against their Punnett
square, and 0.1875 is not. The arithmetic is in `fraction.ts`, and every
result is checked with `Number.isSafeInteger`; a fraction that would
pass 2^53 is a defect, which the bound on the exact classes keeps away.
A whole percentage, for the linked proportions shown "≈ 37 %", is made
by `wholePercent` of `fraction.ts`, in integer arithmetic, since
floating point rounds 29/200, 14.5 %, down to 14; a percentage to two
decimals, "18.75 %", is formatted by the screen from the fraction. A
table writes its fractions over one common denominator, 12/16, 3/16,
1/16, as the owner decided on 3 December 2026; `overCommonDenominator`
of `fraction.ts` gives the numerators and the denominator, and the
`Fraction` itself stays in lowest terms.

## The seeded generator

- **One seed per cat**, a 32-bit unsigned integer, the whole of its
  environment, shown to the user and given to the re-roll button. The same seed gives the same cat: the
  domain spec asks it, and a teacher who shows a cat to a class must see
  the same one on every computer.
- **A stream for each purpose.** `stream(seed, purpose)` makes a
  generator from the seed and a fixed label, `"eyes"`, `"whiteGrade"`,
  `"tortiePatches"`, `"litter"`, by mixing a hash of the label into the
  seed. A draw added for one purpose then changes nothing that another
  stream gives; with one stream shared, a new draw at the eyes would move
  every patch of every tortoiseshell already shown to a class.
- **Integer arithmetic only.** The generator is mulberry32, as the domain
  spec proposes, written with `Math.imul` and `>>>`, and a number in
  [0, 1) is the integer divided by 2^32. What a draw decides is reached
  by comparisons and by `+`, `-`, `*`, `/` and `Math.sqrt`, which every
  engine rounds alike. `Math.sin`, `Math.exp`, `Math.log` and `Math.pow`
  are not required to give the same last bit in every engine, so a
  threshold reached through them could fall one way in Chrome and the
  other in Safari; they stay out of every path from a seed to an outcome.
- **The generator is pinned by a test**: the first values of seed 1 as
  literals. A change of the generator changes every cat ever shown for a
  seed, and is the owner's decision.

## Sources

Every claim of genetics a user reads comes from the research, and the
data says from where.

- `src/data/sources.json` lists the references of the research, by its
  ids, `R1` to the last, with their citation, and the sections of the
  research.
- Each locus, each table, each text of genetics in the data, a step, a
  card, a badge, names its sources, `"sources": ["R17", "research 4.1"]`,
  and its certainty when the research gives one less than confirmed,
  `"certainty": "uncertain"`, `"illustrative"` or `"breederObservation"`.
  What the research marks UNVERIFIED is left out of the data, or carries
  its mark, and the screen shows the mark.
- A Vitest test checks that every source named exists, and that every
  text of genetics names one.
- Where the research corrects the domain spec, the data follows the
  research. A conflict the research leaves open is the owner's, and the
  data follows the domain spec meanwhile, with the open question named
  in the spec of the piece.

## Testing the core

`testing.md` has the tools; what the core asks of them:

- **The naming tables, row by row.** The table of the domain spec,
  "Phenotype naming", and the EMS examples of the research, section 3.2,
  each a genotype, a sex and a name, as literals, in one test per row.
- **The crosses, by their fractions.** The teaching presets of the domain
  spec and the problems of the research, section 7, each with its
  fractions worked by hand and written as literals: D/d × D/d gives 1/4
  d/d; B/b D/d × B/b D/d gives 9:3:3:1; a red male and a black female
  give tortoiseshell daughters and black sons.
- **The chain, step by step**, a genotype per row of the research's
  section 2.1, with the kinds of step it gives and the one that stops.
- **The properties**: every genotype gets one name in every registry and
  `reactionNorm` never throws; the fractions of a cross sum to 1; a stream
  gives the same values for the same seed and label.
