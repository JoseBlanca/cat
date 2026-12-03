# Design: the cross simulator

This design decides how the cross simulator, the second application of
cat_coat, computes the offspring of two cats and shows them: how the
gametes and the kittens are computed, exactly and in a random sample;
how the linkage of KIT and L enters; how the phase of a parent is shown
and chosen; how the classes of kittens are named, drawn and tabulated;
and what the page costs to download and to run. Written on 2 December
2026, on the branch `crosses`. State: **approved by the owner on 2
December 2026**, after revision the same day by an architecture-reviewer,
a spec-reviewer and a first-reader. The owner decided every point of
section 8 the same day: r and the rounding of linked results, the mark
of small expected counts, the χ² test computed by the page behind a
button, no cross in a link until the builder's link has its format, and
the address `/cat_coat/cross/`. It revises sections 1, 2, 5, 6, 7, 12,
14 and 15 of [`docs/architecture.md`](../architecture.md), listed in
section 6 below; those revisions were made there on approval.
**Amended on 2 December 2026, after the owner tried the page**,
revised 2 December 2026 by an architecture-reviewer, a spec-reviewer
and a first-reader, and approved by the owner on 3 December 2026: section 9 replaces the loci in focus of D1 and its cap, D6, the
table of any size of D8, D9 and the state of D10, and adds a download
and a module of the core; read it before those sections. The
module spec is
[`docs/specs/core/cross.md`](../specs/core/cross.md) and the screen
spec [`docs/specs/apps/cross/screen.md`](../specs/apps/cross/screen.md).

## Terms

Of the genetics, in the order they are used:
- **chromosome B1** is one of the cat's autosomes, in the naming of the
  cat's karyotype by letter groups (A1 to F2); KIT, L (*FGF5*) and Ti
  (*DKK4*) lie on it (research, section 6);
- a **unit** is a part of the genotype whose inheritance is computed on
  its own: each autosomal locus but KIT and L; the pair KIT and L,
  which are linked; and the sex chromosomes with O, the one locus on the
  X. Units are inherited independently of each other;
- the **loci in focus** are the loci, and the sex, that the student
  chooses to group the kittens by. A **class** is a set of kittens that
  share their genotypes at the loci in focus, or their classes of
  dominance at each of them (D6). The **summary** of a locus out of
  focus is its own distribution among the kittens, "1/2 S/w⁺, 1/2
  w⁺/w⁺";
- the **phase** of a cat heterozygous at both KIT and L is which allele
  of KIT sits on the same chromosome B1 as which allele of L;
- **r**, the recombination fraction of KIT and L, is the probability
  that a gamete carries a **recombinant** chromosome B1: the allele of
  KIT from one of the parent's two chromosomes B1 and the allele of L
  from the other. The research gives one value for both sexes, from a
  sex-averaged rate (section 6).

Of the code and the web, each needed below:
- the **order of a pair**. The genotype editor shows and keeps each
  pair in the order of **parent of origin**, the allele from the mother
  first (`docs/architecture.md`, section 2). The core's function
  `canonical` puts each pair in **order of dominance** instead, B/b and
  never b/B, for showing and grouping; a pair in that order no longer
  says which allele came from which parent;
- a **stream** is the core's seeded generator for one purpose: the same
  number, the **seed**, always gives the same sequence of draws, in
  every browser (`docs/specs/core/phenotype.md`, section 2). Each draw
  used here is an integer below a given number;
- the **chain** is the core's path from a genotype to a drawn cat:
  `reactionNorm` gives what the genes give together, `phenotype` makes
  one cat of it with a seed, `planCat` says how to draw that cat;
- **React Aria** is the library of accessible controls the site uses;
  **Playwright** runs the site's tests in Chromium, Firefox and WebKit,
  the engines of Chrome, Firefox and Safari; **axe** checks a page for
  accessibility faults;
- a **long task** is work that keeps the browser from answering a click
  for more than 50 ms, the measure the browser itself uses; a **web
  worker** is a second thread a page can run such work on, a kind of
  module the site does not have yet;
- the **invariants** are rules of `docs/architecture.md`, section 11,
  that the code relies on. Two matter here: invariant 3, what the user
  chose is held once and everything shown is computed from it, so the
  screen cannot show two versions of one fact; and invariant 10, the
  names and the drawings come from the core, so the screen holds no rule
  of genetics.

## 1. What the owner decided, and what forces a design

Decided by the owner on 2 December 2026:
1. The student chooses two parents, each with a full genotype at the
   eleven loci and its sex chromosomes, with the builder's controls,
   and then sees either the exact proportions of the offspring or a
   random sample of a size they choose, so that a teacher can set
   chi-square exercises, observed counts against expected.
2. All loci segregate. The student chooses the loci in focus, and the
   offspring are grouped by them, the rest summarised: B and D alone
   give 9:3:3:1 for B/b D/d × B/b D/d.
3. The linkage of KIT and L (*FGF5*) is modelled now, with the
   research's recombination fraction; the proportions that involve both
   are then not simple Mendelian fractions.
4. A class is named by its genotypes at the loci in focus and shown
   with a drawing; no words for the look.

Each of these meets something the architecture does not yet have:
- Decision 4 replaces the architecture's grouping of the offspring by
  a name of their look (`docs/architecture.md`, section 1), and
  decision 3 the linkage that section 15, point 3, made an option off by
  default.
- The domain spec computes every class exactly when there are at most
  100,000, and otherwise estimates the proportions from 100,000 random
  kittens (Cross mode, Computing ratios); a cross can have 559,872
  classes (D1). The designing skill names this computation, a chart,
  linkage and a sample as cases that need a design.

## 2. The decisions

### D1. How the offspring are computed: one distribution per unit, multiplied over the loci in focus

The units are inherited independently, so the offspring's distribution
is the product of one small distribution per unit. Each is computed by
enumeration, the Punnett square of the unit:
- an autosomal locus: the two alleles of the mother times the two of
  the father, four equally likely kittens, each pair put in order of
  dominance, so at most 4 genotypes;
- KIT and L: four kinds of gamete from each parent (D2), sixteen
  combinations;
- the sex chromosomes with O: the mother gives either of her X with
  probability 1/2; the father gives his X, making a daughter, or his Y,
  making a son, with probability 1/2. A daughter's two X are her
  mother's and her father's; a son's one X is his mother's (domain
  spec, Cross mode; `docs/architecture.md`, section 2). At most 4
  genotypes: two of daughters, two of sons.

Only the units of the loci in focus are multiplied. Every other locus,
and the sex when it is not in focus, gets its summary. The summary of
KIT, or of L, is Mendelian whatever r is.

The largest cross: a locus of two alleles gives at most 3 genotypes
(A/a × A/a); B, with three alleles, gives 4 (B/b × b/b<sup>l</sup>: B/b,
B/b<sup>l</sup>, b/b, b/b<sup>l</sup>), and so does C; KIT, with four,
gives 4 (W/S × w⁺/w<sup>g</sup>), and with L's 3 that unit gives 12; the
sex with O gives 4. So 3⁶ (A, D, I, T, Ti, Sp) × 4 (B) × 4 (C) × 12
(KIT and L) × 4 (sex and O) = 559,872 classes.

The options, measured on 2 December 2026 in Node 26.13.1, whose engine
is Chrome's, on the owner's Mac, an Apple M5 Pro, in a throwaway script:

| option | classes at most | time on the M5 Pro | what the student gets |
|---|---|---|---|
| A. The domain spec: every segregating locus multiplied; above 100,000 classes, 100,000 random kittens | 559,872 | the product alone, before any drawing or table: 17 to 43 ms over three runs | approximate proportions where a student expects fractions, and a table no one reads |
| B. One distribution per unit, multiplied over the loci in focus, at most 256 classes | 256, by the cap | a product of 6,561 rows: 1.3 ms; of 256: under 0.1 ms | exact fractions for any cross, grouped as the student asked |

B is chosen. A school laptop is slower than the M5 Pro by a factor not
measured here; the architecture tests with Chromium slowed four to six
times (section 9), at which A takes 70 to 260 ms. The count of classes
is known before any is made: the product of the number of classes of
each unit in focus, since every combination of classes of independent
units occurs. When it is over 256, the screen says so and asks for
fewer loci; nothing is computed. 256 holds four loci of four classes,
or five of three (243): more rows than a class reads. A would win only
if the student had to see every locus at once, which decision 2 rules
out.

So the exact computation cannot freeze the page. Drawing 256 cats
could; D7 deals with it.

### D2. Linkage: KIT and L as one unit of two loci, r = 27/100

A parent's two chromosomes B1 are read from its genotype: the first
allele of the KIT pair and the first of the L pair sit on one
chromosome, the second of each on the other (the order of parent of
origin). A gamete carries one of the two parental chromosomes, each
with probability (1 − r)/2, or one of the two recombinant chromosomes,
each with probability r/2 (research, section 6, "a two-locus
recombination model").

r is 27/100, the research's suggestion: about 33 cM, from the 21.7 Mb
between the genes and the average rate of chromosome B1, 1.5 cM/Mb,
turned into r = 0.24 to 0.29 by the Haldane and the Kosambi map
functions. The research gives every cM value as "±50%, illustrative
only" (section 6): 16.5 to 49.5 cM, so r from 0.14 to 0.31 by Haldane
and 0.16 to 0.38 by Kosambi. It is an estimate from the map, not a
measurement in a cross. The owner decided on 2 December 2026 to use
0.27 and to show what rests on it as whole percentages, with this range
and its origin in the note on linkage (section 8, decision 5). It lives
in the core, as a constant with its source.

As a fraction, 27/100 keeps the arithmetic exact: the largest
denominator of a class is 200² × 4⁹ = 10,485,760,000, under the 2⁵³ up
to which a JavaScript number holds an integer exactly. The fractions
reduce by the common factor before they multiply and check every result
against 2⁵³ (module spec, section 2), so they need no library of large
integers. The screen shows these proportions as whole percentages
marked "approx.", "≈ 37 %" (decisions 3 and 5), because the uncertainty
is in r.

**Linkage matters** when some class's probability differs from what it
would be with r = 1/2, the probability under independent assortment,
which the core computes for every class whenever KIT and L are both in
focus. That needs a parent heterozygous at both, and a grouping that
keeps apart what the recombinants change: grouped by dominance, w⁺/w⁺
and w⁺/w<sup>g</sup> are one class, and a w⁺/w<sup>g</sup> L/l parent
shows no linkage. Only where it matters are the proportions marked
"approx.".

Ti (*DKK4*) is on chromosome B1 too, 99 Mb from *FGF5* and 121 Mb from
*KIT*: r ≈ 0.5, inherited as if independent (research, section 6). The
help says so, since a student told that KIT and L are linked because
they share a chromosome will ask about Ti (research, section 7, problem
2).

The other option was the research's: independent assortment by default
with a switch for linkage. The owner's decision 3 takes linkage always;
a switch could be added later for one control and one state of the
screen.

### D3. The sex chromosomes of the parents: XX and XY only

The mother is XX and the father XY; the editor offers no other
complement (`docs/specs/ui/genotype-editor.md`, section 2). An XXY cat
is not offered as a parent:
- XXY males are usually sterile (research, sections 2.1, row 14, and
  4.2; domain spec, Edge cases);
- the gametes of a fertile one would need the rates at which its three
  sex chromosomes segregate, which the research does not give.

The kittens are XX or XY. An XXY kitten comes from a nondisjunction in
meiosis, which the simulator does not model; the help says so.

### D4. The phase: the order of the pairs, shown and swapped on the screen

The page holds each parent's genotype in the order of parent of origin,
as the editor shows it, and that order is the phase. When a parent is
heterozygous at both KIT and L, the screen shows its two chromosomes B1
in a sentence, "S and L on one chromosome; w⁺ and l on the other", with
a button that swaps the alleles of L between them; the editor's L row
shows the swap too, since it is the same pair.

The other option was a field of phase held beside the genotype: a
second copy of one fact, so the editor could show L/l while the field
said the other phase (invariant 3).

What the types guarantee is narrow. The cross takes a `PhasedGenotype`,
a genotype marked by its type as having its order as its phase, made
only by the function `phased`. A genotype from `canonical` cannot be
passed to the cross without going through `phased`, so a call that
forgets the phase does not compile; but `phased(canonical(g))` compiles,
and then the dominant alleles of KIT and L stand together whatever the
user chose. The page calls `phased` only on the genotypes it holds. A
breed entry also comes in order of dominance, which becomes a phase, S
L | w⁺ l; none of the 69 entries of `presets.json` is heterozygous at
both KIT and L, checked on 2 December 2026.

### D5. The sample: a stream of its own, a fixed set of draws per kitten

A sample of n kittens is drawn from the stream `"litter"`, the purpose
`docs/specs/core/phenotype.md`, section 2, reserves for "the kittens of
a cross", of a seed the page holds. Each kitten takes 22 draws, in a
fixed order: for the mother and then the father, one per autosomal
locus but KIT and L (which allele), two for KIT and L (which
chromosome; whether it recombines, an integer below 100 compared with
27), and one for the sex chromosomes. Every draw is an integer below 2
or 100, computed with integer arithmetic only, so the same seed,
parents and size give the same counts in every browser (invariant 4).
Each kitten takes the same draws whatever the parents, so a larger
sample keeps the kittens of a smaller one: going from 100 to 1,000 adds
900.

The seed is drawn from the browser's random source on first open and on
each press of "New sample", by the one function of the site that reads
it, so that a test can fix it. The sample is computed from the parents,
the loci in focus, the size and the seed, never stored.

The sample size is an integer from 1 to 10,000. Measured as in D1, on
the M5 Pro: 10,000 kittens drawn and counted by class, with six loci in
focus and a text key per kitten, took 5.4 to 7.4 ms over three runs;
100,000 took 46 ms. Slowed six times, 10,000 would take 32 to 44 ms,
under 50 ms. If the built site takes more than 50 ms in Chromium slowed
six times, the cap goes down to 5,000 before a worker is considered
(section 4).

The other options: drawing each kitten straight from the classes'
probabilities, one weighted draw per kitten, which the core's weighted
draw allows only with integer weights summing to at most 2²⁰, which the
linked denominators exceed; and no cap on the size, which at 10⁶ would
hold the page for about half a second on the M5 Pro.

### D6. The classes: by dominance by default, by genotype on request

Decision 2 asks that B/b D/d × B/b D/d gives 9:3:3:1, and decision 4
that a class be named by its genotypes. Both hold when a class at a
locus is a class of dominance, the classes of the core's tables of
dominance (B/B, B/b and B/b<sup>l</sup> are one class, black), written
in the notation of a genotype with a dash: B/– d/d, where B/– means B
with any allele it dominates. Grouped by genotype, the same cross gives
nine classes in 1:2:1:2:4:2:1:2:1, which shows how 3:1 hides 1:2:1. The
screen offers both, by dominance first, for one control; the
computation is the same with a different key per locus.

How a class is written, decided in the module spec: "X/–" when it holds
two or more genotypes of the cross and every pair of X with an allele
at or below it in dominance falls in the one class, as B/– and
c<sup>s</sup>/–; otherwise its genotypes are listed, "S/w⁺ or
S/w<sup>g</sup>", since c<sup>b</sup>/– would wrongly take in the mink
c<sup>b</sup>/c<sup>s</sup>. O is always by genotype, since each of its
genotypes looks different and carries the sex.

**A class that rests on an assumption is marked**, as the gene pages
mark it, in words (invariant 6): a class that holds Sp/sp,
drawn as spotted by an assumed dominance; one that joins S/w⁺ and S/w<sup>g</sup>,
or holds S/w<sup>g</sup>, since S over w<sup>g</sup> is assumed (both
in `loci.json`, research sections 1.2 and executive summary, item 12);
one that holds I/i, drawn as I/I, since no difference between them "has been
substantiated" (research, section 1.2, I); and Sp in focus or summary,
whose gene and chromosome are unknown, so its independence of the other
loci is assumed.

Classes are kept apart by locus even when the cats look alike: under W,
B/– W/– and b/b W/– are both white. Their two drawings show it, and a
student who sees two white cats in two rows has found an epistasis.

The rows go in the order of dominance of the loci in focus, not by
frequency, so that a row keeps its place when a new sample changes the
counts.

### D7. A drawing per class: the commonest kitten of the class, one environment, drawn near the window

Each class is drawn as one kitten: the commonest genotype among the
kittens of the class. Since the units are independent, that is, unit by
unit, the most probable of the unit's genotypes that fall in the class.
A tie goes to the genotype with more wild-type alleles, the one that
hides the fewest loci, then to the first in order of dominance. So W/w⁺
× w⁺/w⁺ at a locus out of focus draws the kittens coloured, not white.
It follows the linkage: grouped by KIT alone, from a parent S L | w⁺ l
and one w⁺/w⁺ l/l, the S/w⁺ kittens are mostly L/l and are drawn
short-haired, the w⁺/w⁺ ones mostly l/l and drawn long-haired. A line
under the table says this. The rule is in the core (invariant 10).

The representative is a genotype in order of dominance, without phase.
That is **hard to undo** for a later "use this kitten as a parent",
which would need its phase and change its type (section 5).

Every class is drawn with the same environment, one fixed seed, so two
drawings differ only by their genotypes.

A drawing is made when its row comes within one screen of the window,
one per frame, its place reserved and named before, as the gene pages
do (`docs/architecture.md`, section 9). 24 cats drawn at once took 76 to
102 ms in WebKit, so drawn one per frame no frame passes 50 ms. A table
of 256 rows scrolled to the end would hold 256 copies of the drawing in
the page; a drawing that moves more than one screen away is therefore
removed and its place kept. Measured on the built site (section 4). The
code that draws a cat, 38.3 KB gzipped, loads after the page shows, as
on the index of the gene pages (`docs/designs/gene-diagram.md`, section
5).

### D8. The table, and bars made of HTML

The results are a table: per class its drawing, its name, its expected
proportion, and with a sample its observed count and expected count in
columns of their own. A bar in a cell, an element of HTML whose width
is the proportion, shows the shape of the distribution: the observed
bar filled, the expected bar outlined, each in its own column, so they
are told apart by their column and their fill, not by colour alone. The
bars are hidden from screen readers, which read the numbers.

The other options: a chart library, which no measurement was made for,
and which would be a dependency to argue; and a chart of SVG of our own,
a new module for what a table with bars shows. The table carries every
number for a user who cannot see the bars.

### D9. The chi-square exercise

The sample view shows, per class, the observed count and the expected
count, n × p, to one decimal. The page also computes χ², its degrees
of freedom and its p-value, behind a button "Show the χ² test", closed
by default, so that a class works the test out first and then checks it
(decided by the owner on 2 December 2026, section 8, decision 7). Where
linkage matters, a column of the counts expected if KIT and L were
inherited independently, and the same test against them, let a class
test a sample for linkage. The test is marked when any expected count
is under 5, the rule of Cochran (1954), now reference R94 of the
research (section 8, decision 6). With fewer than two classes there is
no test.

### D10. What the page keeps, and its address

The page holds the two genotypes, the entries of the two breed menus,
the loci in focus, the grouping, the view, the sample size and the
seed. Nothing else is stored; the offspring, the sample and the
drawings are computed from these. No link carries a cross in this
version: the format of a genotype in a link has its own spec, not yet
written (`docs/architecture.md`, section 8), and a cross is two of them.
So closing the tab loses the cross; the language stays, as on every page.
A cross in a link comes with the builder's link, one format for both,
once that format's spec is written (decided by the owner on 2 December
2026, section 8, decision 8).

The address is `jblanca.net/cat_coat/cross/` (decided by the owner on 2
December 2026, section 8, decision 9).

## 3. The invariants

Kept: 1 (the core gives fractions, classes and counts, no sentence), 2,
3 (D10), 4 (D5), 5, 6 (every text with its source, and the classes that
rest on an assumption marked, D6), 7, 8, 9 (the parents cannot be XXY,
D3), 10 (D6, D7).

Changed: none of the invariants; the parts of the architecture listed in
section 6, which describe the cross before it was designed.

## 4. How it is tested, and what would prove it wrong

Revised on 3 December 2026 for section 9.

- The crosses of the module spec worked by hand, every one of its
  section 4 a literal test: among them 9:3:3:1 by phenotype and
  1:2:1:2:4:2:1:2:1 by genotype, the dominant epistasis of W (12:3:1)
  and the recessive ones of c/c and a/a (9:3:4), the red father's
  tortoiseshell daughters and its reciprocal, and a test cross of a
  double heterozygote at KIT and L at 73/200 and 27/200 in both views.
- Property tests over random parents: the probabilities sum to 1 in
  either view; a locus is in the table exactly when two kittens differ
  at it; linkage is reported exactly when a class's probability differs
  from its probability under independent assortment; the representative
  falls in its class; and, over random genotypes, a phenotype class
  depends only on the classes of dominance and the X.
- A seed, parents and a size, and the counts they give, fixed in a test
  and run in Playwright in Chromium, Firefox and WebKit; the same seed
  by phenotype counts in each class the kittens of its genotypes.
- **Sent back** if, on the built site, in WebKit on the owner's Mac or
  in Chromium slowed six times, a cross at the cap, 512 classes by
  genotype or 512 combinations by phenotype, takes more than 50 ms
  from the click to the screen painted, cold and with a sample of
  10,000, or its file more than 50 ms to make (first the cap goes down;
  then the work is split over frames, as the sample is). The table of
  256 rows of the approved version is gone: 16 rows at most are drawn.
  Measured in phase 4 of the plan, on 3 December 2026: 1,024
  combinations by phenotype with a sample took 50 to 58 ms in 6 runs of
  10 in Chromium slowed six times, so the cap is 512, at which every
  case stayed at or under 47 ms (`docs/architecture.md`, section 12);
  the owner kept 512 for both views on 3 December 2026, over a second
  cap of 1,024 for the view by genotype alone. The script that times it
  is `scripts/crossTimings.spec.ts`.

## 5. What is hard to undo

- The address `/cat_coat/cross/` (section 8, decision 9).
- The order of the 22 draws per kitten: a change gives another sample
  for a seed. While no link carries a seed, nothing outside the page
  depends on it.
- The representative as a genotype without phase (D7).

## 6. The revisions of `docs/architecture.md`, made on approval

- Section 1, the paragraph "The cross simulator uses the same path": the
  offspring are grouped by their genotypes at the loci in focus, or by
  their classes of dominance (D6), not by a class name of the reaction
  norm, which is not built. S/w⁺ × S/w⁺ still gives 1:2:1: S/S and S/w⁺
  are two classes of KIT. The kittens are not drawn one by one; each
  class is drawn once (D7).
- Section 2, "Without linkage …": linkage is always on for KIT and L,
  one unit; every other locus is put in order of dominance; the limit of
  10⁵ classes is struck, replaced by the cap of 256 (D1).
- Section 5: `cross.ts` and `fraction.ts` as specified; the page
  `src/apps/cross/`.
- Section 6: `i18n/cross.json`; in `loci.json`, I's mark that no
  difference between I/I and I/i has been shown.
- Section 7: `cross/index.html` in the build's list.
- Section 12: the timing of "a litter of six" cats is struck, since no
  litter is drawn; "Performance" is replaced by section 4 above.
- Section 14: the cross page's download, section 7 below.
- Section 15, point 3: superseded by the owner's decision of 2 December
  2026.

## 7. The costs of the web

- **Download.** Not measured: no code. The first load holds the script
  the site's pages share, React, React Aria and the frame of a page,
  86.6 KB gzipped (architecture, section 14); the editor, which brings
  the gene summaries, `genes.json` and the glossary, about 7.8 KB; the
  React Aria controls the site does not yet use, checkboxes, radio
  buttons and a number field, 15.4 KB measured by the
  architecture-reviewer; and the cross's core and texts and the breed
  list. Estimated at 155 to 185 KB in all, against the budget of 200 KB
  gzipped for a first load; over it comes back here. The code that
  draws a cat, 38.3 KB, comes after the page shows; the breed data, 5.5
  KB, when a breed menu is first used. The script shared with the
  builder and the gene pages is downloaded once for the whole site.
- **The page frozen.** The exact computation is bounded by the cap of
  256 classes (D1); the sample by the cap of 10,000 kittens (D5); the
  drawings by one per frame and by removing those far from the window
  (D7). Measured on the built site, section 4.
- **The browsers.** Nothing newer than the floor of section 10:
  `IntersectionObserver`, which tells the page when a row nears the
  window, is already used by the gene pages.
- **GitHub Pages.** Nothing it does not allow.
- **Accessibility.** A table with a caption and the numbers in its
  cells; bars told apart by fill and column, hidden from screen readers;
  the table's box, which scrolls sideways on a phone, reachable and
  named; every control from the keyboard; one short sentence said when
  the results change (screen spec, section 5).
- **What is lost when the tab is closed**: the cross (D10).

## 8. Decided by the owner

Decided by the owner on 2 December 2026, as recommended in the revised
draft:

- **Decision 5, r and the precision of linked results.** r = 0.27. Linked results
   are rounded to whole percentages, "≈ 37 %" / "≈ 37%", marked
   "approx."; the note on linkage gives the range 0.14 to 0.38 (Haldane
   and Kosambi over 33 cM ± 50%, research, section 6) and says it is
   estimated from the map, not measured in a cross. Not taken: one
   decimal, which shows a precision r does not have; the proportions
   with r and under independent assortment side by side in every row.
- **Decision 6, χ² with small expected counts.** Cochran 1954 is added to the
   research as a reference on statistics, R94, with a line in section 7
   (the paper itself not read: the rule is given as commonly stated),
   and to `src/data/sources.json`. The page marks the test when any
   expected count is under 5.

Decided by the owner on 2 December 2026, when approving this design,
each as recommended; these were the open points of the revised draft:

- **Decision 7, the chi-square test.** The page computes χ², its degrees
  of freedom and its p-value, behind a button "Show the χ² test", closed
  by default: a class works the test out first, then checks it. Where
  linkage matters, a column of counts expected "if KIT and L were
  inherited independently" lets a class test a sample for linkage, the
  contrast the research names for problem 2 (section 7). It costs one
  function of the core, about 40 lines, its texts and one column. Not
  taken: observed and expected counts only, with which a class cannot
  check its answer on the page. Decision 6 applies to it.
- **Decision 8, a cross in a link.** Not in this version: a teacher
  cannot yet send a cross. It is added with the builder's link, one
  format for both, once that format's spec is written.
- **Decision 9, the address** `/cat_coat/cross/`, as the architecture
  foresaw and in English like `/builder/` and `/genes/`. Not taken:
  `/cruce/` and `/crosses/`. It is hard to undo once teachers link to
  it.

## 9. Amendment of 2 December 2026, after the owner tried the page

The owner used the built page, not yet deployed, and decided four
changes the same day. This section is the argument for how they fit;
the module spec and the screen spec, amended the same day, hold the
details. Where it disagrees with sections 1 to 8, it holds.

**What the owner decided**, each with the option not taken:
1. **The loci in the table are found, not chosen.** A locus is left
   out, **fixed**, when every kitten has the same genotype at it: both
   parents homozygous, B/B × b/b giving only B/b; at O, the mother
   homozygous and the father's X carrying her allele. The fixed loci are
   listed under the table. The sex is in a class only through O. Not
   taken: the checkboxes of the loci in focus (D1, D6), whose purpose
   the owner did not see; with this rule there is nothing to choose.
2. **Two views: by phenotype and by genotype.** By phenotype is the coat
   as the kitten looks, with the epistasis applied: every W kitten one
   class, white; every c/c kitten one class, albino; a/a hiding the
   pattern. Not taken: "by dominance", a class of dominance per locus,
   B/– d/d (D6).
3. **No χ² test on the page**, "at least for now". `chiSquare` stays in
   the core with its tests, for the problems for class. Not taken: the
   test behind its button (D9, section 8, decision 7).
4. **More than 16 rows: a download instead of the table**, and the
   download offered with the table too; the owner suggested CSV. Not
   taken: a table of up to 256 rows (D8).

### D11. The phenotype class: a function of the reaction norm, in a module of its own

A class by phenotype is what the kitten's reaction norm decides of its
look, with every part the chain hides left out: `phenotypeClass(norm)`
in a new module of the core, `src/core/phenotypeClass.ts`, beside
`reactionNorm.ts`, whose types it reads. It takes no seed, so what
chance draws never splits a class, the rule the architecture stated
before the approved version replaced it (`docs/architecture.md`,
section 1, "What was revised": the class name of the reaction norm,
never built). This brings it back, as a class and not as a name of a
registry: its words are made by the screen.

The options were three. A class made by the cross from the classes of
dominance of each locus, with rules of epistasis written in `cross.ts`:
a second copy of the chain's rules, which could disagree with the
drawing (invariant 10). A class read from the drawing's plan,
`planCat`: the plan holds colours and what chance drew, so it would
split classes by the seed. A function of the reaction norm reads the
chain once and is pure; it is chosen. It lives in its own module
because the problems for class will ask the same question of a
genotype without a cross. Where the line is drawn, part by part, is in
the module spec, section 1, with the research it rests on. Three rules
the owner decided on 3 December 2026 (module spec, section 6): a white
kitten with c/c is albino, and white kittens are one class whatever
their eyes; a red silver tabby and a red smoke are one class, "silver
or smoke"; one copy of S and two are two classes, marked as
overlapping.

A class by phenotype is not a product of the units, so the cross makes
it from the combinations of the units' classes of dominance, a kitten's
class depending on its genotype only through them, and sums their
probabilities. The linkage, the representative and the sample follow
unchanged: a kitten is counted in the class its genotype falls in.

### D12. The cap: 512, for time and for the file

Amended on 3 December 2026: the cap is 512, measured in phase 4 and kept
by the owner for both views; what follows is the argument of 2 December
2026, which set 1,024 until the measurement, and the measurement at its
end.

The cap of 256 classes was set for what a class reads (D1). The table
now shows 16 rows at most, and a larger cross becomes a file, so the cap
now bounds the computation on the page's one thread and the size of
the file. It counts what each view computes: classes by genotype, and
by phenotype the combinations of classes of dominance it evaluates.
Measured on 2 December 2026 with the approved code, in Node 26.13.1 on
the owner's Mac, an Apple M5 Pro: the largest cross the model allows,
559,872 classes by genotype, took 1.2 s and made a file of 59 MB,
offered at no cap; 4,374 classes by genotype took 8.7 to 14.8 ms and
their file under 1 ms; 2,048 combinations by dominance with one reaction
norm each, the work of the phenotype view, 7.5 to 13 ms.

The cross's trigger stays the one of section 4: WebKit on the owner's
Mac, and Chromium slowed six times. Six times, 2,048 combinations take
45 to 78 ms, over 50 ms, and 1,024 take 23 to 39 ms, before the work
the measurement left out (the classes, their marks, the
representatives, the painting) and on code a warm loop had optimised.
The options, by what they take and what they cost:

| cap | the largest cross it takes | estimate at six times |
|---|---|---|
| 256, the approved one | five loci heterozygous in both, by genotype (243) | under 10 ms |
| 1,024 | six loci heterozygous in both, by genotype (729); ten loci of two classes by phenotype | 23 to 39 ms, and the rest unmeasured |
| 2,048 | eleven loci of two classes by phenotype (2,048 combinations) | 45 to 78 ms |
| none, the work over frames | any, to 559,872 | a state "computing" for every cross |

1,024 is taken until phase 4 measures it: it admits the exercises with up to six loci
segregating, refuses no cross a class works by hand, and keeps the
estimate under the limit. The other way to avoid the cost, computing
the classes only when the download is pressed, would still freeze the
page on that press and add a state. Phase 4 times the whole click,
cold and with a sample, to the screen painted, in WebKit and in
Chromium slowed six times; the cap goes down if it passes 50 ms, and up
only by splitting the work over frames, if the owner wants larger
crosses. The offspring by phenotype carries, for each combination, the
index of its class, so that the sample counts a kitten without a
reaction norm and the click costs one pass, not two.

Measured in phase 4, on 3 December 2026, on the built site, the owner's
Mac, ten runs of each, cold: 1,024 combinations by phenotype with a
sample of 10,000 took 38 to 58 ms in Chromium slowed six times, 6 runs
of 10 at 50 ms or more, so the cap went down to 512, at which every case
stayed at or under 47 ms in Chromium slowed six times and 36 ms in
WebKit. The owner kept 512 for both views on 3 December 2026; the option
not taken was a second cap of 1,024 for the view by genotype, which
stayed under 50 ms, at the cost of two limits to explain.

### D13. The download: a file made in the browser

The file is made when the button is pressed, from the offspring the page
already has: its text in a **Blob**, a block of data the browser holds;
a temporary address for it from `URL.createObjectURL`; a link to that
address with the `download` attribute, which makes the browser save the
file under its name; the address released after. It is a **new
capability for the site**, which has downloaded nothing before; it needs
no dependency and no server, nothing leaves the browser, and every
browser of the floor has it: the `download` attribute since Chrome 14,
Edge 18, Firefox 20, Safari 10.1 and Safari on iOS 13, Blob and
`createObjectURL` earlier (MDN's browser compatibility data, read on 2
December 2026). The format, CSV in the page's language, UTF-8 with its
byte-order mark, the fraction as two integer columns so that a
spreadsheet does not read 3/16 as a date, is in the screen spec, section
5. The other options: an .xlsx file, which needs a library of some
hundreds of KB or code of our own to write a zipped format; a table to
copy and paste, which loses the fraction to the same dates and gives no
file to keep.

### What changes elsewhere

- **The invariants** stay as they are: 1 (the phenotype class is plain
  data with no seed), 3 (the page keeps the view, no longer the focus
  and the grouping), 10 (the screen makes words and the file from the
  core's classes, never a rule of genetics: where the pattern of a
  tortoiseshell shows, its whole coat or its orange patches alone, is
  in the class, so the words need no rule of their own).
- **`docs/architecture.md`, on approval**: section 1, the paragraph on
  the cross, which groups by phenotype class of the reaction norm or by
  genotype at the loci the kittens differ at, S/w⁺ × S/w⁺ giving 1:2:1
  in both views (module spec, decision 7); section 2, the cap, 1,024
  until measured and 512 after phase 4, for time and file; section 5, `phenotypeClass.ts`, and `cross.ts` without
  "its χ² test" on the page; section 10, the download as a capability
  the floor has; section 14, the cross's first load measured again,
  since the χ² code of the page and the checkboxes go and the download
  and the words of the classes come, and its item "A frozen page …
  bounded by 256 classes"; section 12, the cross's item of performance,
  which still speaks of four loci in focus and a table of 256 rows. In
  this design, section 4's trigger now times a cross at the cap, not a
  table of 256 rows.
- **The costs of the web.** Download: the χ² texts and the checkboxes
  out, about 70 words of classes and the file's code in; phase 4
  measures it against 200 KB gzipped. The page frozen: 16 rows at most
  are drawn, and the computation is bounded by D12. Accessibility: the
  download is a button with a name that says the format, and a line of
  status (screen spec, section 6).
- **What is hard to undo**: nothing new. The file's columns are read by
  people, not by programs of others.
