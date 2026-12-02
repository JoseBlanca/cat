# Design: the cross simulator

This design decides how the cross simulator, the second application of
cat_coat, computes the offspring of two cats and shows them: how the
gametes and the kittens are computed, exactly and in a random sample;
how the linkage of KIT and L enters; how the phase of a parent is shown
and chosen; how the classes of kittens are named, drawn and tabulated;
and what the page costs to download and to run. Written on 2 December
2026, on the branch `crosses`. State: **draft**, 2 December 2026, not
yet reviewed. It revises sections 1, 2, 5, 6, 7, 12, 14 and 15 of
[`docs/architecture.md`](../architecture.md), listed in section 6
below; those revisions are made in `docs/architecture.md` once the owner
approves this design. The module spec is
[`docs/specs/core/cross.md`](../specs/core/cross.md) and the screen
spec [`docs/specs/apps/cross/screen.md`](../specs/apps/cross/screen.md).

## Terms

In the order they are used:
- a **unit** is a part of the genotype whose inheritance is computed on
  its own: each autosomal locus but KIT and L; the pair KIT and L,
  which are linked; and the sex chromosomes with O, the one locus on the
  X. Units are inherited independently of each other;
- the **loci in focus** are the loci, and the sex, that the student
  chooses to group the kittens by. A **class** is a set of kittens
  that share their genotypes at the loci in focus, or their classes of
  dominance at each of them (section 2, D6);
- the **phase** of a cat heterozygous at both KIT and L is which allele
  of KIT sits on the same chromosome B1 as which allele of L;
- **r** is the recombination fraction between KIT and L, the
  probability that a gamete carries a chromosome B1 with the mother's
  allele at one locus and the father's at the other;
- a **stream** is the seeded generator of the core for one purpose,
  `docs/specs/core/phenotype.md`, section 2.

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
  the class name of their reaction norm (`docs/architecture.md`, section
  1), and decision 3 the linkage that section 15, point 3, made an
  option off by default.
- The domain spec computes the whole product of every segregating locus
  and switches to 10⁵ random draws above 10⁵ classes (Cross mode,
  Computing ratios); a cross that segregates at every locus can have
  559,872 classes by genotype (section 2, D1). The architecture names this
  computation, a chart, linkage and a sample as cases that need a
  design (`.claude/skills/designing/SKILL.md`, "When a design is
  needed").

## 2. The decisions

### D1. How the offspring are computed: one distribution per unit, multiplied over the loci in focus

The units are inherited independently, so the offspring's distribution
is the product of one small distribution per unit. Each is computed by
enumeration, the Punnett square of the unit:
- an autosomal locus: the two alleles of the mother times the two of
  the father, four equally likely kittens, each pair put in canonical
  order (`canonical`, `docs/specs/core/genotype-and-reaction-norm.md`,
  section 2), so at most 4 classes;
- KIT and L: four gametes from each parent (D2), sixteen combinations,
  at most 16 classes;
- the sex chromosomes with O: the mother gives either of her X with
  probability 1/2; the father gives his X, making a daughter, or his Y,
  making a son, with probability 1/2. A daughter's X pair is her
  mother's X and her father's; a son's one X is his mother's (domain
  spec, Cross mode; `docs/architecture.md`, section 2, "The cross works
  on chromosomes"). At most 4 classes: two daughters, two sons.

Only the units of the loci in focus are multiplied. For every other
locus, and for the sex when it is not in focus, the screen shows the
unit's own distribution, the "summary" of decision 2. The marginal
distribution of KIT, or of L, is Mendelian whatever r is, so a summary
never depends on r.

The options, measured on 2 December 2026 in Node 26.13.1, whose engine
is Chrome's, on the owner's Mac, in a throwaway script:

| option | classes for a cross heterozygous at every locus | time | what the student gets |
|---|---|---|---|
| A. The domain spec: the product of every segregating locus, 10⁵ random draws above 10⁵ classes | 559,872: 3 classes at each of six loci of two alleles, 4 at B and at C, 12 at KIT and L together, 4 for the sex and O | the product alone, before any reaction norm or table: 17 to 43 ms over three runs, so 70 to 260 ms on a laptop four to six times slower | approximate proportions where a student expects fractions, and a table no one reads |
| B. One distribution per unit, multiplied over the loci in focus, at most 256 classes shown | at most 256, by the cap | a product of 6,561 rows: 1.3 ms; of 256: under 0.1 ms | exact fractions for any cross, grouped as the student asked |

B is chosen. The count of classes is known before any is made: it is
the product of the number of classes of each unit in focus, since every
combination of classes of independent units occurs. When it is over
256, the screen says so and asks for fewer loci (screen spec, "Too many
classes"); nothing is computed. 256 holds four loci each with four
classes, or five loci of three classes (243): more rows than a class
reads. A would win only if the student had to see every locus at once,
which decision 2 rules out.

So the exact computation cannot freeze the page: its cost is bounded by
the cap, not by the cross. What could is drawing 256 cats, which D7
takes care of.

### D2. Linkage: KIT and L as one unit of two loci, r = 27/100

A parent's two chromosomes B1 are read from its genotype: the first
allele of the KIT pair and the first of the L pair sit on one chromosome,
the second of each on the other (the pairs are ordered by parent of
origin, `docs/architecture.md`, section 2). A gamete carries one of the
two parental chromosomes, each with probability (1 − r)/2, or one of the
two recombinant chromosomes, each with probability r/2 (research,
section 6, "a two-locus recombination model").

r is 27/100, the research's suggestion; the research gives 0.25 to 0.29
from about 33 cM by the Haldane or the Kosambi map function, from the
21.7 Mb between the genes and the average rate of chromosome B1, 1.5
cM/Mb, with every cM value "±50%, illustrative only" (research, section
6). It is an estimate from the map, not a measurement in a cross
(**Open 1**). It lives in the core, as a constant with its source.

As a fraction, 27/100 keeps the arithmetic exact: the largest
denominator of a class is 200² × 4⁹ = 10,485,760,000, far under the
2⁵³ up to which a JavaScript number holds an integer exactly, so the
fractions need no library of large integers. The screen still shows
these proportions as decimals marked "approx." (decision 3), because the
uncertainty is in r, not in the arithmetic.

Linkage changes what the student sees only when both KIT and L are in
focus and at least one parent is heterozygous at both: otherwise the
gametes at KIT and L combine as if unlinked, and the fractions are the
Mendelian ones. The core says which case holds, and only in the first
are the proportions marked "approx." (screen spec, "Linked").

The other option was the research's: "independent assortment" by
default with a switch to include linkage. The owner's decision 3 takes
linkage always; a switch could be added later at the cost of one
control and one more state of the screen.

### D3. The sex chromosomes of the parents: XX and XY only

The mother is XX and the father XY; the editor offers no other
complement (`docs/specs/ui/genotype-editor.md`, section 2, which
already says so). An XXY cat is not offered as a parent:
- XXY males are usually sterile (research, sections 2.1, row 14, and
  4.2; domain spec, Edge cases);
- the gametes of a fertile one would need the rates at which its three
  sex chromosomes segregate, which the research does not give.

The kittens are XX or XY. An XXY kitten comes from a nondisjunction in
meiosis, which the simulator does not model; the help says so.

### D4. The phase: the order of the pairs, shown and swapped on the screen

The page holds each parent's genotype in the order the editor shows it,
and that order is the phase: the core reads the first alleles of KIT and
L as one chromosome. When a parent is heterozygous at both, the screen
shows its two chromosomes B1, "S L | w⁺ l", with a button that swaps the
alleles of L between them; the editor's L row shows the swap too, since
it is the same pair.

The other option was a separate field of phase held beside the
genotype. It is a second copy of one fact: the editor would show b/B in
one order and the field could say the other (`docs/architecture.md`,
invariant 3).

`canonical` returns a genotype whose pairs are in order of dominance,
which the compiler cannot tell from one in order of origin
(`genotype-and-reaction-norm.md`, section 6, "The cross"). So the cross
takes a `PhasedGenotype`, a genotype marked by the type as having its
order as its phase, made only by a function `phased` that the page
calls on the genotype it holds. A canonical genotype passed by mistake
does not compile.

A breed entry gives its pairs in order of dominance, so a breed that is
heterozygous at both starts with the dominant alleles together, S L |
w⁺ l; none of the breeds in `presets.json` is (`docs/specs/ui/breed-menu.md`,
section 2).

### D5. The sample: a stream of its own, a fixed set of draws per kitten

A sample of n kittens is drawn from the stream `"litter"` of a seed the
page holds, the purpose `docs/specs/core/phenotype.md`, section 2,
reserves for "the kittens of a cross". Each kitten takes 22 draws, in a
fixed order: for the mother and then the father, one per autosomal locus
but KIT and L (which allele), two for KIT and L (which chromosome,
whether it recombines, an integer below 100 compared with 27), and one
for the sex chromosomes. Every draw is an integer below 2 or 100 from
`nextBelow`, integer arithmetic only, so the same seed, parents and size
give the same counts in every browser (invariant 4). Since each kitten
takes the same draws whatever the parents, kitten 37 of a seed is drawn
from the same numbers in every cross, and a larger sample keeps the
kittens of a smaller one: going from 100 to 1,000 adds 900.

The seed is drawn by `randomSeeds` of `src/ui` on first open and on each
press of "New sample". The sample is derived from the parents, the
loci in focus, the size and the seed, never stored.

The sample size is an integer from 1 to 10,000. Measured as in D1,
10,000 kittens drawn and counted by class took 5.4 to 7.4 ms over three
runs, 100,000 took 46 ms. A school laptop four to six times slower would
take 22 to 44 ms for 10,000, under the 50 ms of a long task but not by
much, so the cap is 10,000 and the time is measured again on the built
site (section 4).

The other options: drawing each kitten through the per-class
probabilities, one weighted draw per kitten, which needs integer weights
under 2²⁰ (`weightedIndex`, `src/core/rng.ts`) that the linked
denominators exceed; and a sample size without cap, which at 10⁶ would
freeze the page for about half a second by the same measure.

### D6. The classes: by dominance by default, by genotype on request

Decision 2 asks that B/b D/d × B/b D/d gives 9:3:3:1, and decision 4
that a class be named by its genotypes. Both hold when a class at a
locus is a class of dominance, the classes of `loci.ts` (B/B, B/b and
B/b<sup>l</sup> are one class, black), written in the notation of a
genotype with a dash: B/– d/d. Grouped by full genotype, the same cross
gives nine classes in 1:2:1:2:4:2:1:2:1, which teaches the difference
between 3:1 and 1:2:1. The screen offers both, by dominance first, at
the cost of one control; the computation is the same with a different
key per locus.

How a class of dominance is written, decided in the module spec: "X/–"
when the class holds two or more genotypes of the cross and every pair
of X with an allele at or below it in dominance falls in the one class,
as B/– and c<sup>s</sup>/–; otherwise its genotypes are listed, "S/w⁺
or S/w<sup>g</sup>", since c<sup>b</sup>/– would wrongly take in the
mink c<sup>b</sup>/c<sup>s</sup>. O is always by genotype, since each of
its genotypes looks different and carries the sex.

Classes are kept apart by locus even when the cats look alike: under W,
B/– W/– and b/b W/– are both white. Their two drawings show it, and a
student who sees two white cats in two rows has found an epistasis.

The rows go in the order of dominance of the loci in focus, not by
frequency, so that a row keeps its place when a new sample changes the
counts.

### D7. A drawing per class: one representative kitten, one environment, drawn as it scrolls into view

Each class is drawn as one kitten: at the loci in focus its genotype
(for a class of several genotypes, the most probable, as below); at
every other locus the most probable genotype of that unit; a tie goes to
the genotype with more wild-type alleles, then to the first in canonical
order. The wild type at every locus is the coloured, short-haired,
patterned cat that hides nothing, so a parent W/w⁺ × w⁺/w⁺ at a locus
out of focus draws the kittens coloured, not white. The rule is in the
core, so the screen holds no rule of genetics (invariant 10). A line
under the table says that the drawing shows one kitten of the class,
with the commonest genotype at the other loci.

Every class is drawn with the same environment, one fixed seed, so
that two drawings differ only by their genotypes: the same patches,
grade of white within the range of each, warmth.

The drawings are made as the gene pages make theirs
(`docs/architecture.md`, section 9): a drawing is made when its row
scrolls within one screen of the window, one per frame, its place
reserved and named before. 24 cats took 76 to 102 ms in WebKit at once,
so drawn one per frame no frame passes 50 ms. The code that draws a
cat, 38.3 KB gzipped, loads after the page shows, as on the index of
the gene pages (`docs/designs/gene-diagram.md`, section 5).

### D8. The table, and bars made of HTML

The results are a table: per class its drawing, its name, its expected
proportion, and with a sample its observed count and expected count,
side by side. A bar in the row, an element of HTML whose width is the
proportion, shows the shape of the distribution; with a sample, two
bars, observed and expected. The bars are drawn by CSS and hidden from
screen readers, which read the numbers of the table.

The other options: a chart library, of which a bar chart of
Recharts or Chart.js adds some 50 to 100 KB gzipped (from memory, not
measured), half the budget; and a chart of SVG of our own, a new module
of `src/ui` for what a table with bars already shows. A chart is not
alone: the table carries every number (WCAG 2.2, 1.1.1 and 1.4.1).

### D9. The chi-square exercise: observed and expected side by side; the test itself is Open 2

The sample view shows, per class, the observed count and the expected
count, n × p, the latter with one decimal. Whether the page also
computes χ², its degrees of freedom and its p-value is **Open 2**.

### D10. What the page keeps, and its address

The page holds the two genotypes, the entries of the two breed menus,
the loci in focus, the grouping, the view, the sample size and the
seed. Nothing else is stored; the offspring, the sample and the drawings
are derived. No link carries a cross in this version: the format of a
genotype in a link has its own spec, `docs/specs/core/genotype-link.md`,
not yet written (`docs/architecture.md`, section 8), and a cross is two
of them. So closing the tab loses the cross; the language stays, as on
every page (**Open 3**).

The address is `jblanca.net/cat_coat/cross/`, `cross/index.html`, as
`docs/architecture.md`, section 7, foresaw (**Open 4**).

## 3. The invariants

Kept: 1 (the core gives fractions, classes and counts, no sentence), 2,
3 (D10), 4 (D5), 5, 6 (every text of the screen with its source, the
linkage with research section 6), 7, 8, 9 (the parents cannot be XXY,
D3), 10 (D6, D7: the classes of dominance and the representative come
from the core's tables, and the names are genotypes, not words for the
look).

Changed: none of the invariants; the parts of the architecture of
section 6 below, which describe the cross before it was designed.

## 4. How it is tested, and what would prove it wrong

- The crosses of the module spec worked by hand, among them 9:3:3:1,
  the red father's tortoiseshell daughters and its reciprocal, and a
  test cross of a double heterozygote at KIT and L, at 73/200 and
  27/200 per gamete, against the fractions written in the spec.
- That the classes' probabilities sum to 1, that the summary of each
  locus equals its Mendelian distribution whatever r, and that with r
  = 1/2 the KIT–L unit equals the product of the two loci: property
  tests over random parents.
- A seed, parents and a size, and the counts they give, fixed in a test
  and run in Playwright in Chromium, Firefox and WebKit.
- **Sent back** if, on the built site, 10,000 kittens with four loci in
  focus take more than 50 ms in WebKit on the owner's Mac or in
  Chromium slowed ×4, or if 256 rows take more than 50 ms to show
  before their drawings. Then the sample moves to a web worker, a new
  kind of module, in a revision of this design.

## 5. What is hard to undo

- The address `/cat_coat/cross/` (**Open 4**).
- The order of the 22 draws per kitten: a change gives another sample
  for a seed. While no link carries a seed, nothing outside the page
  depends on it; once one does, a change raises the link's version.
- Nothing else: no link, no data file another page reads, no
  dependency.

## 6. The revisions of `docs/architecture.md`, made on approval

- Section 1, the paragraph "The cross simulator uses the same path": the
  offspring are grouped by their genotypes at the loci in focus, or by
  their classes of dominance (D6), not by the class name of a reaction
  norm; the class name is not built. The S/w⁺ × S/w⁺ 1:2:1 still holds:
  S/S and S/w⁺ are two classes of KIT. The kittens are not drawn one by
  one; each class is drawn once (D7).
- Section 2, "Without linkage …": linkage is always on for KIT and L,
  which form one unit; every other locus is put in canonical order.
- Section 5: `cross.ts` and `fraction.ts` as specified; the page
  `src/apps/cross/`.
- Section 6: `i18n/cross.json`, the texts of the page.
- Section 7: `cross/index.html` in the build's list.
- Section 12, "Performance": replaced by section 4 above.
- Section 14: the cross page's download, section 7 below.
- Section 15, point 3: superseded by the owner's decision of 2 December
  2026.

## 7. The costs of the web

- **Download.** Not measured: no code. The first load is the shared
  script, React, React Aria and the shell, 86.6 KB gzipped (architecture,
  section 14), the editor, the cross's core and texts and the breed
  list, estimated at 130 to 160 KB in all; the code that draws a cat,
  38.3 KB, comes after the page shows; the breed data, 5.5 KB, when a
  breed menu is first used. The budget is the builder's, 200 KB gzipped
  for the first load; over it comes back here. A class of thirty
  opening the page shares the cached chunks of the builder and the gene
  pages.
- **The page frozen.** The exact computation is bounded by the cap of
  256 classes (D1); the sample by the cap of 10,000 kittens, 5 to 7 ms
  measured in Node (D5); the drawings by one per frame (D7). Measured
  again on the built site, section 4.
- **The browsers.** Nothing newer than the floor of section 10:
  `IntersectionObserver` is already used by the gene pages.
- **GitHub Pages.** Nothing it does not allow.
- **Accessibility.** A table with a caption, the numbers in its cells,
  the bars hidden from screen readers; every control from the keyboard;
  a change of the results announced in one short sentence (screen spec,
  "Accessibility"). At 320 CSS pixels the table scrolls sideways in its
  own box, which WCAG 2.2, 1.4.10, allows for a data table.
- **What is lost when the tab is closed**: the cross (D10).

## 8. Open points for the owner

1. **The value of r.** The research suggests 0.27, between 0.25 and 0.29
   by the two map functions, from the physical distance and the average
   rate of chromosome B1, ±50% in cM; no cross of cats measured it
   (research, section 6). The options: 0.27, marked on the screen as
   estimated from the map; or no number, a note only, as the research
   also allows, which goes against your decision 3. Recommended: 0.27,
   with the help saying how it was estimated. Meanwhile: 0.27.
2. **Whether the page computes the chi-square test.** The options:
   - observed and expected only, and the student computes χ²: the
     exercise is theirs, and a class cannot check its answer on the
     page;
   - also χ², its degrees of freedom and its p-value, behind a button
     "Show the test", closed by default: a class works it out first and
     checks; it adds a function of the core, the p-value from the
     chi-square distribution, about 40 lines, and the texts.

   Where linkage matters, a second set of expected counts, "if KIT and L
   assorted independently", lets a class test a sample of a test cross
   for linkage, the contrast the research names for problem 2 (section
   7). It costs one more column. Recommended: the test behind the
   button, and the column of independent assortment where linkage
   matters; the warning that an expected count under 5 makes χ²
   unreliable needs a source added to the research first. Meanwhile:
   as recommended, without the warning.
3. **A cross in a link.** Not in this version: a teacher cannot send a
   cross. Recommended: add it with the builder's link, as one format
   for both, when `genotype-link.md` is written. Meanwhile: none.
4. **The address `/cat_coat/cross/`**, hard to undo once teachers link to
   it; `/cruce/` or `/crosses/` are the alternatives. Recommended:
   `/cross/`, as the architecture foresaw and in English like `/builder/`
   and `/genes/`.
