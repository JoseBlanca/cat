# Module spec: the cross

The cross gives the offspring of a mother and a father: which loci the
kittens can differ at, and the one genotype every kitten shares at each
of the others; the classes of kittens, by **phenotype**, how the kitten
looks as its genes decide it, or by **genotype**, each class with its
exact probability, the marks of what it rests on, and one kitten to
draw; a random sample of kittens counted by class, the same in every
browser; and the chi-square test of a sample, which the core keeps and
the page no longer shows. The cross simulator's screen reads nothing
else of genetics
([`docs/specs/apps/cross/screen.md`](../apps/cross/screen.md)).

Written on 2 December 2026. State: approved by the owner on 2 December
2026, after revision the same day by an architecture-reviewer, a
spec-reviewer and a first-reader; **amended on 2 December 2026 after the
owner tried the page** (section 5, decisions 1 to 4), revised 2 December
2026 by a spec-reviewer, an architecture-reviewer and a first-reader,
and approved by the owner on 3 December 2026, who decided its three
open rules of the phenotype classes (section 6); **amended on 3
December 2026 after the code review of phase 4**: the cap of 512 the
owner set for both views, the proportions of a table over one common
denominator, which the owner decided the same day, and the interface of
section 2 brought to the code (`silverOrSmoke`, `LOCUS_ORDER`,
`hasPhase`, the parents kept in the offspring). The code
of the approved version exists, `src/core/cross.ts` and
`src/core/fraction.ts`; the amendment changes `cross.ts` and adds
`src/core/phenotypeClass.ts`. It develops the design
[`docs/designs/cross-simulator.md`](../../designs/cross-simulator.md),
whose terms it uses and whose section 9 records the amendment, and
section 2 of [`docs/architecture.md`](../../architecture.md) ("The
cross works on chromosomes"). It depends on the approved
[`genotype-and-reaction-norm.md`](genotype-and-reaction-norm.md) and
[`phenotype.md`](phenotype.md), for these functions of the core:
- `canonical(g)`: the genotype with every pair in order of dominance;
- `classOf(locus, pair)`: the class of a pair at an autosomal locus,
  black for B/b; `ALLELES` and `WILD_TYPE`: each locus's alleles in
  order of dominance, and its wild-type allele;
- `reactionNorm(g)`: the **reaction norm**, what the genes give when
  they interact, with no seed; `areas(coat)`: the parts of a coat, one
  or the two kinds of patch of a tortoiseshell, and whether each shows
  the pattern; `allelesInView(norm, locus)`: which alleles of a locus a
  cat hides, and the marks of a hiding the research does not show in
  cats (`genotype-and-reaction-norm.md`; used today by the gene diagram);
- `stream(seed, purpose)`: the seeded generator of one purpose, and
  `nextBelow(s, n)`: its next draw as an integer below n, made with
  integer arithmetic only, so every engine gives the same;
- `readLociData`: the reader of `src/data/loci.json`, whose field
  `dominance` says where an order of dominance is assumed.

Three terms, used throughout:
- a **unit** is a part of the genotype whose inheritance is computed on
  its own: each autosomal locus but KIT and L; the pair KIT and L,
  which are linked; and the sex chromosomes with O. Units are inherited
  independently of each other (design, Terms);
- the **chain** is the core's path from a genotype to its reaction norm,
  one step per locus or rule, each of which can hide the loci after it:
  W stops the colour, a/a hides the pattern (`genotype-and-reaction-norm.md`);
- a **class of dominance** of a pair is what `classOf` gives for it: B/B,
  B/b and B/b<sup>l</sup> are all "black", b/b and b/b<sup>l</sup>
  "chocolate"; c<sup>b</sup>/c<sup>s</sup> is "mink"; the classes of
  each locus are in `src/core/loci.ts`.

What a reader of the domain spec would not expect:
- **KIT and L are linked**, r = 27/100 (research, section 6). The domain
  spec treats every autosomal locus as independent and names KIT and
  *DKK4* (Ti) as the pair on chromosome B1, which the research
  corrects: they are 121 Mb apart, r ≈ 0.5.
- **A class by phenotype is made from the reaction norm, never from
  the seed.** What chance draws, the amount of white of a cat with S,
  the eyes of a white cat, the warmth of the coat, the patches of a
  tortoiseshell, never splits a class (domain spec, Cross mode,
  Computing ratios, step 4).
- **The loci in the table are found, not chosen**: a locus at which
  both parents are homozygous gives every kitten the same genotype and
  is left out (decided by the owner, 2 December 2026).

## 1. What it does

### The parents

The mother is XX and the father XY (design, D3). The pairs of a
genotype are in the order of parent of origin, the mother's allele
first, and that order is the phase: the first allele of KIT and the
first of L are on one chromosome B1, the second of each on the other.
The cross takes a `PhasedGenotype`, which only `phased` makes. That
stops a call that forgets the phase, a genotype straight from
`canonical`, from compiling; it does not stop `phased(canonical(g))`,
which puts the dominant alleles of KIT and L together. The caller passes
the genotypes the user set (design, D4).

### The distribution of each unit

Every unit's kittens are enumerated, the Punnett square of the unit,
and each kitten's pairs put in order of dominance:
- **an autosomal locus** other than KIT and L: each parent gives either
  allele with probability 1/2;
- **KIT and L**: each parent gives one of its two chromosomes B1 intact,
  each with probability (1 − r)/2, or one of the two recombinant ones,
  KIT from one and L from the other, each with probability r/2
  (research, section 6). r = 27/100, decided by the owner on 2 December
  2026;
- **the sex chromosomes with O**: the mother gives either X with
  probability 1/2; the father his X, making a daughter, or his Y, making
  a son, with probability 1/2. A daughter has her mother's X and her
  father's; a son his mother's alone (domain spec, Cross mode; research,
  section 7, problem 4). The father's X sits in the first place of his
  pair of sex chromosomes, as his mother's; the cross reads it as the X
  he passes.

The units are independent, so the probability of a combination of
units' genotypes is the product of the units' probabilities.

### The loci in the table, and the fixed loci

A locus is **in the table** when the kittens can differ at it, and
**fixed** otherwise (decided by the owner on 2 December 2026; the option
not taken is the approved version's checkboxes, with which the student
chose the loci to group by: the owner did not see what they were for,
and with this rule there is nothing to choose):
- **an autosomal locus** is fixed when both parents are homozygous at
  it, with the same allele or not: B/B × b/b gives every kitten B/b. A
  locus at which one parent or both are heterozygous is in the table;
- **O** is fixed when the mother is homozygous and the father's X
  carries the same allele: o/o × o/Y gives o/o daughters and o/Y sons,
  every X carrying o. Otherwise it is in the table: o/o × O/Y gives
  O/o daughters and o/Y sons.

KIT and L are judged one by one. When one of them is fixed the other
is inherited as any single locus, since the alleles of a fixed locus
are the same on every chromosome B1; linkage can matter only when both
are in the table.

**The sex is in a class only with O in the table.** Every cross gives
half daughters and half sons, and the sex changes the classes only
through O, the one locus on the X: o/o × O/Y gives tortoiseshell
daughters and black sons. With O in the table, its genotypes carry the
sex by genotype, O/o and o/Y, and each class by phenotype names the
sex. With O fixed, no class names the sex. No kitten is XXY (design,
D3), so the sex is never in a class otherwise.

A **fixed locus** is given with the one genotype every kitten has at
it; fixed O with the daughters' genotype and the sons'. The loci in the
table and the fixed loci come in the order of the genotype editor: O,
B, C, D, I, A, T, Ti, Sp, KIT, L. That order is one constant,
`LOCUS_ORDER` of `src/core/loci.ts`, which the cross, the file of the
page and the blocks of the genotype editor read, and a test checks that
the editor's blocks list the loci in it.

### The two views

Decided by the owner on 2 December 2026; the option not taken is the
approved version's grouping "by dominance", with labels for each locus
alone such as B/– d/d.

- **By genotype**: a class is one genotype at the loci in the table,
  each pair in order of dominance; O as O/o, O/O, o/o, O/Y or o/Y, which
  carries the sex.
- **By phenotype** (the default of the page): a class is one
  **phenotype class**, what the kitten's whole genotype decides of its
  look (below), and, with O in the table, the sex. The fixed loci take
  part, since they are part of each kitten's genotype: with a/a in both
  parents the pattern shows in no non-orange kitten.

### The phenotype class

`phenotypeClass(norm)` reads a reaction norm and gives what of it can
be seen in the kitten: the coat, with every part the chain hides left
out, so that two kittens with the same phenotype class look the same
except for what chance draws. It is a function of the reaction norm
alone (`docs/architecture.md`, invariant 1: the genetics draws
nothing), and so the same for every seed. A genotype's class is
`phenotypeClass(reactionNorm(g))`.

**Where the line is drawn.** A part of the reaction norm splits the
classes when the chain gives it different values that the drawing shows
differently; what chance draws within one value, the grade of white,
the eyes of a cat white by W, the warmth, the patches of a
tortoiseshell, splits nothing. A part the chain hides in a cat is left
out of that cat's class. Three rules, where the owner's words or the
research pointed two ways, were decided by the owner on 3 December 2026
(section 6): the white kittens (**decision 5**), the red silver against
the red smoke (**decision 6**), and S/S against S/w⁺ (**decision 7**).

| part | what the class holds | when it is left out | source |
|---|---|---|---|
| white coat | `white` when W makes the coat white and c/c does not; `albino` when c/c does, with or without W (**decision 5**). Nothing else of the coat but the hair | — | research, section 2.1, rows 1 and 2; section 11.3, KIT and C |
| orange | none, full, or tortoiseshell; the size of a tortoiseshell's patches follows the white spotting, so it splits nothing of its own | — | research, sections 1.2 O and 2.1, row 3 |
| eumelanin | black, chocolate or cinnamon | when the coat is orange all over: orange hides B (cat, inferred) | research, section 11.3, O and B |
| dilute | dense or dilute | never: D acts on both pigments | research, section 11.3, D |
| agouti | agouti or not | when the coat is orange all over: orange hides A; with silver too, since the red silver tabby and the red smoke "look alike" (**decision 6**) | research, section 11.3, O and A; executive summary, item 16 |
| pattern | mackerel, blotched, spotted, ticked, ticked with bars on the legs and tail, as `reactionNorm` combines Ti, T and Sp; and where it shows, the whole coat or, on a tortoiseshell a/a, its orange patches alone, read from `areas` | when no area of the coat shows it: a non-orange coat that is a/a, smoke among them | research, section 2.1, rows 5 and 6; section 11.3, A, T, Ti, Sp |
| silver | none, silver or smoke; on a coat orange all over, silver and smoke are one value of their own, `silverOrSmoke`, which the screen writes "silver or smoke" (**decision 6**) | — | research, section 2.1, row 7; section 11.3, A and I |
| restriction | full colour, sepia, mink or point | — | research, table 2.2 |
| white spotting | none; gloves; white spotting of one copy of S, S/w⁺ and S/w<sup>g</sup>, `spottingLow`; white spotting of two, S/S, `spottingHigh` (**decision 7**). The two of S overlap: the chain draws the grade by chance from two distributions that share every grade from 1 to 10 since their tails were widened on 3 December 2026, grades 3 to 7 before (`phenotype.md`, "The grade of white" and section 8), and a class of S carries the mark `whiteOverlaps` | — | research, sections 11.2 and 11.4 (S incompletely dominant), 4.5 ("a noisy, overlapping function of genotype") and 7, problem 12 |
| hair | short or long | never: the length shows on a white cat too | research, section 11.3, L |

Three consequences, each worked in section 4:
- **W is epistatic over every colour locus**, so W/w⁺ B/b × W/w⁺ B/b
  gives white, black and chocolate in 12:3:1, dominant epistasis
  (research, section 7, problem 6);
- **c/c and a/a are recessive epistasis**: C/c B/b × C/c B/b gives
  black, chocolate and albino in 9:3:4, and A/a T<sup>M</sup>/t<sup>b</sup>
  × A/a T<sup>M</sup>/t<sup>b</sup> mackerel tabby, classic tabby and
  solid in 9:3:4 (research, section 7, problem 7);
- **S/w⁺ × S/w⁺ gives 1:2:1** by phenotype as by genotype, a lot of white,
  some white and none (**decision 7**): S is incompletely
  dominant (research, sections 11.2 and 11.4), though a kitten cannot
  always be scored S/S or S/w⁺ by its white (section 4.5), which the
  mark `whiteOverlaps` says.

The eyes split no class. Where a coloured coat's eyes are
forced, the restriction already decides them (blue for point, aqua for
mink, gold for sepia); where nothing decides them they are gold. Under
W they are drawn by chance from the KIT pair, or forced by TYR: a W
c<sup>s</sup>/c<sup>s</sup> kitten always has blue eyes, which a W C/C
kitten can also have by chance, and a W c<sup>b</sup>/c<sup>s</sup>
kitten aqua ones, which no W C/– kitten has (research, section 11.3, C;
`phenotype.md`, "The eyes of a white cat by W"). The forced eyes do not
split the white class (**decision 5**), as the owner put it, "every W
kitten is one class, white".

**The marks of a hiding.** A phenotype class that joins kittens which
differ at a locus in the table, because the chain hides that locus in
them by a rule the research does not show in cats, carries a mark for
that locus: the union of the `hiddenMarks` that `allelesInView` gives
for that locus in each kitten of the class where its alleles do not
show (`shows` false), when that union is not empty. A locus hidden in one
kind of patch of a tortoiseshell alone shows, and marks nothing
(`genotype-and-reaction-norm.md`; `docs/specs/apps/genes/diagram.md`,
section 3, "The marks of a hiding"). The hidings that can mark a class:
- B hidden by an orange coat: `inferred` (research, section 11.3, O);
- O hidden by c/c without W: `inferred` (section 11.3, C);
- T hidden by Ti<sup>A</sup>/Ti<sup>A</sup>: `stated` (section 11.3, T);
- T and Sp hidden by Ti<sup>A</sup>/Ti⁺, and Sp by blotched: `assumed`
  (section 2.1, row 5; section 11.4, Sp);
- Sp hidden by Ti<sup>A</sup>/Ti<sup>A</sup>: `classical`, `unverified`
  (section 11.3, Ti).

A hiding shown in cats, by W, by c/c of a colour locus, by a/a, by
orange of A, marks nothing.

**The marks of an assumption**, as in the approved version, now in
either view (`docs/architecture.md`, invariant 6: what the research
holds uncertain is shown as uncertain):
- `dominanceAssumed`: by genotype, a class holding Sp/sp; by phenotype,
  a spotted class holding Sp/sp kittens. Sp/sp is drawn spotted, as
  Sp/Sp, by an assumed dominance (`loci.json`, Sp, `dominance:
  "assumed"`; research, section 1.2, Sp);
- `pairAssumed`: by genotype, a class holding S/w<sup>g</sup>; by
  phenotype, a class with white spotting holding S/w<sup>g</sup>
  kittens, since S over w<sup>g</sup> is assumed (`loci.json`, KIT,
  `assumedPairs: ["S/wg"]`; research, executive summary, item 12);
- `dosageUnshown`: by genotype, a class holding I/i; by phenotype, a
  silver or smoke class holding I/i kittens, drawn as I/I: no difference
  between them "has been substantiated" (research, section 1.2, I);
- `whiteOverlaps`: by phenotype, a class with white spotting of one or
  two copies of S: the amounts of white of S/w⁺ and S/S overlap, and the
  grade drawn is illustrative (research, section 4.5).

And of the whole offspring: `independenceAssumed` lists the loci in the
table whose chromosome is unknown, today Sp, `chromosome: null` in
`loci.json`. Sp is modelled as one locus inherited independently of
the others, though the research says spotting acts through "one or more
modifier loci" and asks for Sp to be labelled "unknown gene, possibly
several" (section 1.2, Sp). In the approved version this was a mark on
every label of Sp; it is now said once, for the table.

### The classes, their order and their count

**By genotype**, a class is a choice of one genotype per locus in the
table, its probability the product of its units'. **By phenotype**, the
classes are made from the combinations of the units' genotypes: for
each combination, the genotype of a kitten is that combination with the
fixed loci, and its phenotype class, with the sex when O is in the
table, is the class it falls in; a class's probability is the sum over
the combinations that fall in it. The class depends on a genotype only
through `classOf` at each autosomal locus and the alleles of the X, so
the combinations can be taken over the units' classes of dominance,
which are fewer; this is a property the tests check. A **combination**
is one class of dominance per unit in the table, O by its genotype and
KIT with L as their pair of classes; the combinations are taken in the
order of the genotype view below, each unit's classes in order of
dominance.

The classes come in a fixed order, which does not depend on the
probabilities, so that a row keeps its place when a sample changes:
- **by genotype**, locus by locus in the editor's order, and within a
  locus by the dominance rank of the first allele, then of the second;
  for O, O/O, O/o, o/o, O/Y, o/Y;
- **by phenotype**, each class at the place of the first combination
  that falls in it, the combinations taken in the order above. B/b D/d
  × B/b D/d gives black, blue, chocolate, lilac; W/w⁺ B/b × W/w⁺ B/b
  gives white, black, chocolate; C/c B/b × C/c B/b, B before C in the
  editor, gives black, albino, chocolate.

**The count.** `classCount(p, view)` is what the view computes, known
before any class is made: by genotype, the number of classes, the
product of the number of genotypes of each unit in the table; by
phenotype, the number of combinations, the product of the number of
classes of dominance of each unit in the table, which bounds the number
of classes. Over `MAX_CLASSES` the cross gives an error with that count
and makes no class. A cross can so pass the cap by genotype and not by
phenotype: seven loci heterozygous in both parents give 2,187 genotypes
and 192 combinations, two classes at six of them and three at Ti, whose
heterozygote is ticked with bars.

`MAX_CLASSES` is **512**. It bounds the time of the computation and the
size of the file the page offers; it was 256 in the approved version,
the most rows a class would read, and the table now shows at most 16
(section 1 of the screen spec). The largest cross the model allows gives
559,872 classes by genotype (design, D1), which no cap offers: 59 MB as
a file.

The cross's test of the time, set by the design (section 4) and
`docs/architecture.md` (section 12), is the whole click, cold and with a
sample of 10,000, from the click to the screen painted, on the built
site in WebKit on the owner's Mac, an Apple M5 Pro, and in Chromium, the
engine of Chrome, slowed six times, against 50 ms: work that holds the
page longer delays its answer to a click, and the browser itself counts
such work as too long. A school laptop is slower than the M5 Pro by a
factor not measured. The amendment set 1,024 until that was measured,
from timings in Node; phase 4 of the plan measured it on 3 December
2026, ten runs of each:

| the cross at the cap | WebKit | Chromium slowed six times |
|---|---|---|
| 1,024 combinations by phenotype, with a sample of 10,000 | 16 to 38 ms | 38 to 58 ms, 6 runs of 10 at 50 ms or more |
| 512 classes by genotype, with or without a sample | 17 to 33 ms | 17 to 47 ms |
| 512 combinations by phenotype, with or without a sample | 17 to 36 ms | 15 to 30 ms |
| the file at 512, either view | 4 to 36 ms | 11 to 32 ms |

So the cap is 512 in both views (decided by the owner on 3 December
2026; the option not taken is a second cap of 1,024 for the genotype
view alone, which passed 50 ms in no run but would give the two views
different limits). 512 takes every cross with up to five loci
heterozygous in both parents by genotype (243 classes) and every cross
by phenotype with nine loci of two classes each; it refuses six loci
heterozygous in both by genotype (729 classes), which 1,024 took. The
cap goes up only by splitting the work over frames, as the sample is,
if the owner wants larger crosses; that would add a state, "computing",
to the page.

### The proportions of one table, over one denominator

A class's probability is a fraction in lowest terms, and stays so in
the core: 3/4 and 3/16 are the values the arithmetic and the tests
compare. A table shows its exact proportions over **one common
denominator**, the least common multiple of the denominators of its
classes, so that W/w⁺ B/b × W/w⁺ B/b is written 12/16, 3/16, 1/16, the
ratio 12:3:1 a student reads off a Punnett square of sixteen cells, and
not 3/4, 3/16, 1/16 (decided by the owner on 3 December 2026; the option
not taken is each fraction reduced on its own). It is a rule of writing,
not of genetics, and the core gives it in one function,
`overCommonDenominator`, so that the table and the file the page offers
write the same numbers: the numerators, one per fraction in its order,
and the denominator. The least common multiple of the denominators of
one cross divides the product of its units' denominators, at most
200² × 4⁹ = 10,485,760,000 (design, D2), so it is a safe integer; a
value past `Number.MAX_SAFE_INTEGER` on the way is a defect, as in the
rest of `fraction.ts`. The probabilities under independent assortment,
by which the file compares a linked cross, are written over their own
common denominator. A table where linkage matters shows its rows as
whole percentages, "≈ 37 %", as before; its file still writes each
fraction over the table's common denominator, 40,000 for the double
heterozygote of section 4.

### The kitten that draws a class

Each class carries a **representative**: the commonest genotype among
the kittens of the class, at every locus. A tie goes to the one with
more wild-type alleles, which hides the fewest loci (a Y counts as
none), then to the first in order of dominance. By genotype, the units
are independent, so it is chosen unit by unit, as in the approved
version. By phenotype, a class is not a product of units: for each of
its combinations, the genotype made of the commonest genotype of each
unit within that unit's class of dominance, with the probability of
that genotype; of these, the genotype of highest probability, with the
same ties. Within KIT and L
the choice is joint, so it follows the linkage.

The representative is a `Genotype` in order of dominance, without
phase; a later "use this kitten as a parent" would need its phase and
change this type (design, section 5).

### The sample

As in the approved version. A sample of n kittens, 1 ≤ n ≤ `MAX_SAMPLE`
= 10,000, is drawn from `stream(seed, "litter")`, 22 draws per kitten,
in this order: for the mother and then the father,
1. for A, B, C, D, I, T, Ti, Sp in that order, `nextBelow(s, 2)`: which
   allele of the pair;
2. `nextBelow(s, 2)`: which chromosome B1 gives KIT; then
   `nextBelow(s, 100) < 27`: whether L comes from the other one;
3. `nextBelow(s, 2)`: the mother's X, first or second; the father's X
   for 0, his Y for 1.

The 22 draws are made whatever the parents, so a sample of 1,000 holds
the sample of 100 as its first 100 kittens, and a seed gives the same
kittens in both views. Each kitten is counted in the class its genotype
falls in, and the counts come back in the order of the classes.

### The chi-square test, kept in the core

The page no longer shows the test (decided by the owner on 2 December
2026, "at least for now"; the option not taken is the approved version's
button "Show the χ² test"). `chiSquare` stays in the core with its tests,
unchanged, for the problems for class, a later piece. For a sample of n
kittens with two or more classes: χ² = Σ (O − E)² / E over the classes,
with E = n × p; its degrees of freedom, the number of classes less one;
its p-value, from the regularized upper incomplete gamma function; and
whether any E is under 5, Cochran's rule (research, section 7, R94).

## 2. The TypeScript interface

Brought to the code on 3 December 2026, after the review of phase 4.

`fraction.ts`: an exact fraction in lowest terms, every intermediate
value checked against `Number.MAX_SAFE_INTEGER`; the largest
denominator a cross makes is 200² × 4⁹ = 10,485,760,000 (design, D2).
It gains `overCommonDenominator`, the fractions of a table over one
denominator (section 1, "The proportions of one table"), which gives no
`Fraction`, since a `Fraction` is in lowest terms and 12/16 is not.

```ts
export interface Fraction { readonly num: number; readonly den: number }
export function fraction(num: number, den: number): Fraction;
export function add(a: Fraction, b: Fraction): Fraction;
export function multiply(a: Fraction, b: Fraction): Fraction;
export function toNumber(f: Fraction): number;
/** The percentage 100 × f rounded to a whole number, half away from zero, in integer arithmetic. */
export function wholePercent(f: Fraction): number;

/** Fractions written over one denominator, the least common multiple of theirs: 3/4, 3/16, 1/16 are 12, 3, 1 over 16. */
export interface OverCommonDenominator {
  readonly numerators: readonly number[];
  readonly denominator: number;
}
/** `fs` over their least common denominator; 1 for no fractions; a defect past the largest safe integer. */
export function overCommonDenominator(fs: readonly Fraction[]): OverCommonDenominator;
```

`loci.ts` gains the order of the loci of the genotype editor, which the
cross, the file and the editor's blocks read (section 1, "The loci in
the table, and the fixed loci"):

```ts
export const LOCUS_ORDER: readonly LocusId[];   // O, B, C, D, I, A, T, Ti, Sp, KIT, L
```

`phenotypeClass.ts`. A phenotype class, the parts of the table of
section 1; the types of each part are those of `reactionNorm.ts`.

```ts
export type WhiteOfClass = "none" | "gloves" | "spottingLow" | "spottingHigh";

export type PhenotypeClass =
  | { readonly kind: "white"; readonly longHair: boolean }
  | { readonly kind: "albino"; readonly longHair: boolean }
  | {
      readonly kind: "coloured";
      readonly orange: Orange["kind"];          // "none" | "full" | "tortie"
      readonly eumelanin: Eumelanin | null;     // null when orange is "full"
      readonly dilute: boolean;
      readonly agouti: boolean | null;          // null when orange is "full" (decision 6)
      readonly pattern: Pattern | null;         // null when no area shows the pattern
      /** Where it shows: the whole coat, or the orange patches alone of an a/a tortoiseshell; null with `pattern`. */
      readonly patternIn: "coat" | "orangePatches" | null;
      /** "silverOrSmoke", and never "silver" or "smoke", when orange is "full" and the coat has I (decision 6). */
      readonly silver: Silver | "silverOrSmoke";
      readonly tyr: Restriction;
      readonly white: WhiteOfClass;
      readonly longHair: boolean;
    };

/** What of a reaction norm can be seen, with every hidden part null; never throws. */
export function phenotypeClass(norm: ReactionNorm): PhenotypeClass;
/** A stable text key of a class, equal exactly when the classes are equal. */
export function phenotypeClassKey(c: PhenotypeClass): string;
```

`cross.ts`. The constants:

```ts
export const KIT_L_RECOMBINATION: Fraction;   // 27/100
export const MAX_CLASSES = 512;
export const MAX_SAMPLE = 10_000;
```

The phased genotype and the parents are unchanged; `hasPhase`, whether
a genotype is heterozygous at both KIT and L so that its phase changes
the kittens, moves here from the screen, beside `phased`.

```ts
declare const phase: unique symbol;
export type PhasedGenotype = Genotype & { readonly [phase]: true };
export function phased(g: Genotype): PhasedGenotype;
export function hasPhase(g: Genotype): boolean;
export interface Parents { readonly mother: PhasedGenotype; readonly father: PhasedGenotype }
```

The view replaces the focus and the grouping (`FocusItem`, `Grouping`
and `FOCUS_ITEMS` go).

```ts
export type View = "phenotype" | "genotype";
```

The label of a locus by genotype, with its marks; the kinds "sex",
"dash" and "either" go with the grouping by dominance. A pair's alleles
are typed by its locus, `Alleles<AlleleOf[L]>` of `loci.ts`, so that a
label of B cannot hold an allele of C.

```ts
export type Mark = "dominanceAssumed" | "pairAssumed" | "dosageUnshown" | "whiteOverlaps";

/** One pair of an autosomal locus `L`, its alleles of that locus: "B/b". */
export type PairLabel<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: { readonly kind: "pair"; readonly locus: K; readonly alleles: Alleles<AlleleOf[K]> };
}[L];

export type Label = { readonly marks: readonly Mark[] } & (
  | { readonly kind: "x"; readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele] } // O/o, O/Y
  | PairLabel
);
```

The marks of a hiding, by phenotype.

```ts
export interface HiddenMark {
  readonly locus: "O" | "B" | "T" | "Sp";
  readonly marks: readonly HidingMark[];   // from reactionNorm.ts
}
```

A class, in either view, and a fixed locus, its pair typed by its locus
as a label's.

```ts
interface ClassBase {
  /** Stable within a cross; the key of its row. */
  readonly key: string;
  readonly probability: Fraction;
  /** With r = 1/2, when KIT and L are both in the table; otherwise null. */
  readonly independent: Fraction | null;
  readonly representative: Genotype;
}

export type OffspringClass =
  | (ClassBase & {
      readonly view: "genotype";
      /** One label per locus in the table, in their order. */
      readonly labels: readonly Label[];
    })
  | (ClassBase & {
      readonly view: "phenotype";
      /** With O in the table; otherwise null. */
      readonly sex: "female" | "male" | null;
      readonly phenotype: PhenotypeClass;
      readonly marks: readonly Mark[];
      readonly hidden: readonly HiddenMark[];
    });

/** A fixed autosomal locus `L` with its pair: "B/b". */
export type FixedPair<L extends AutosomalLocus = AutosomalLocus> = {
  [K in L]: { readonly locus: K; readonly alleles: Alleles<AlleleOf[K]> };
}[L];

export type FixedLocus =
  | FixedPair
  | { readonly locus: "O"; readonly allele: OAllele };   // daughters allele/allele, sons allele/Y
```

The offspring, its count, and the error past the cap. The offspring
keeps the parents it was made from, so that the sampler can check that
it is given the offspring of its own parents (section 1, "The sample").

```ts
export interface Offspring {
  readonly view: View;
  /** The parents, as given. */
  readonly parents: Parents;
  /** The loci the kittens can differ at, in the editor's order. */
  readonly loci: readonly LocusId[];
  /** Every other locus, with the genotype every kitten has there. */
  readonly fixed: readonly FixedLocus[];
  readonly classes: readonly OffspringClass[];
  /** Some class's probability differs from its `independent`. */
  readonly linkageMatters: boolean;
  /** The loci in the table whose chromosome is unknown: Sp. */
  readonly independenceAssumed: readonly LocusId[];
  /**
   * By phenotype, the index in `classes` of each combination, in the order
   * of the combinations, so that the sampler counts a kitten without a
   * reaction norm; by genotype, null.
   */
  readonly classOfCombination: readonly number[] | null;
}

/** What `view` computes: classes by genotype, combinations by phenotype. */
export function classCount(p: Parents, view: View): number;

export interface CrossError { readonly kind: "tooManyClasses"; readonly count: number }
export function offspring(p: Parents, view: View): Result<Offspring, CrossError>;
```

The sample and the test keep their signatures. `sampleCounts` and
`sampler` throw a defect when the offspring given was made from other
parents, which they compare at every locus, in the order of parent of
origin.

```ts
export function sampleCounts(p: Parents, o: Offspring, size: number, seed: Seed): readonly number[];
export interface Sampler { draw(kittens: number): void; drawn(): number; counts(): readonly number[] }
export function sampler(p: Parents, o: Offspring, seed: Seed): Sampler;
export interface ChiSquare { readonly statistic: number; readonly df: number; readonly p: number; readonly smallExpected: boolean }
export function chiSquare(observed: readonly number[], expected: readonly Fraction[], size: number): ChiSquare;
```

## 3. The cases a reader might not expect

- **Nothing in the table**, both parents homozygous everywhere and O
  fixed: one class, every kitten, with probability 1, and every locus
  fixed.
- **Two classes alike by genotype, one by phenotype**: under W, B/b W/w⁺
  and b/b W/w⁺ are two classes by genotype, both drawn white, and one
  class by phenotype.
- **A fixed locus that changes the phenotype classes**: a/a in both
  parents is fixed, and the pattern loci in the table split no
  non-orange class.
- **A breed's genotype** comes in order of dominance; for a parent
  heterozygous at KIT and L that is a phase, the dominant alleles
  together. None of the 69 entries of `presets.json` is heterozygous at
  both.
- **An XXY kitten** is not made: the cross has no nondisjunction (design,
  D3).
- **Linkage that does not show by phenotype**: S/w⁺ L/l × w⁺/w⁺ L/L has
  a parent heterozygous at both, and by genotype the classes show it;
  by phenotype every kitten is short-haired, so the classes are white
  spotting and none, 1/2 each, and `linkageMatters` is false.

## 4. How it is verified

At `offspring`, with Vitest, the fractions worked by hand; every locus
not named is wild type in both parents, so fixed, and the mother is o/o
and the father o/Y, so O is fixed. A kitten that is wild type at every
other locus is a black mackerel tabby (FIFe's name; brown tabby in
CFA's, research, section 3.1), short-haired.

**The loci in the table.**

| cross | in the table | fixed |
|---|---|---|
| B/b D/d × B/b D/d | B, D | O (o/o daughters, o/Y sons), C, I, A, T, Ti, Sp, KIT, L |
| B/B × b/b | none | B: every kitten B/b |
| B/b × b/b | B | the other ten loci |
| o/o × O/Y | O | the ten autosomal loci |
| O/O × O/Y | none | O: O/O daughters, O/Y sons |

**By genotype**, as in the approved version, the classes of the loci in
the table:

| cross | classes |
|---|---|
| D/d × D/d (research 7, problem 1) | D/D 1/4, D/d 1/2, d/d 1/4 |
| B/b D/d × B/b D/d (research 7, problem 2) | B/B D/D 1/16, B/B D/d 1/8, B/B d/d 1/16, B/b D/D 1/8, B/b D/d 1/4, B/b d/d 1/8, b/b D/D 1/16, b/b D/d 1/8, b/b d/d 1/16 |
| o/o × O/Y (research 7, problem 4) | O/o 1/2, o/Y 1/2 |
| O/O × o/Y, the reciprocal | O/o 1/2, O/Y 1/2 |
| O/o × o/Y | O/o 1/4, o/o 1/4, O/Y 1/4, o/Y 1/4 |
| c<sup>b</sup>/c<sup>b</sup> × c<sup>s</sup>/c<sup>s</sup> (research 7, problem 3) | c<sup>b</sup>/c<sup>s</sup> 1 |
| B/b × B/b<sup>l</sup> | B/B 1/4, B/b 1/4, B/b<sup>l</sup> 1/4, b/b<sup>l</sup> 1/4 |
| Sp/sp × Sp/sp | Sp/Sp 1/4, Sp/sp 1/2 marked `dominanceAssumed`, sp/sp 1/4; `independenceAssumed` is [Sp] |
| S/w⁺ × w⁺/w<sup>g</sup> | S/w⁺ 1/4, S/w<sup>g</sup> 1/4 marked `pairAssumed`, w⁺/w⁺ 1/4, w⁺/w<sup>g</sup> 1/4 |
| I/i × I/i | I/I 1/4, I/i 1/2 marked `dosageUnshown`, i/i 1/4 |

**By phenotype**, the classes with their probabilities, worked out, in
the words of the screen spec, section 4 (a red kitten is a red mackerel
tabby, since orange shows the pattern even on a/a; research, section
11.3, O):

| cross | classes | how |
|---|---|---|
| a/a B/b D/d × a/a B/b D/d, the first open | black 9/16, blue 3/16, chocolate 3/16, lilac 1/16 | B/– 3/4, b/b 1/4; D/– 3/4, d/d 1/4; independent: 3/4 × 3/4 = 9/16, 3/4 × 1/4 = 3/16, 1/4 × 3/4 = 3/16, 1/4 × 1/4 = 1/16. a/a hides the pattern: every class solid |
| W/w⁺ × w⁺/w⁺ | white 1/2, black mackerel tabby 1/2 | W/w⁺ 1/2, w⁺/w⁺ 1/2 (research 7, problem 6) |
| a/a W/w⁺ B/b × a/a W/w⁺ B/b, dominant epistasis | white 12/16 = 3/4, black 3/16, chocolate 1/16 | W/– 3/4 is white whatever B; w⁺/w⁺ 1/4 splits by B: 1/4 × 3/4 = 3/16 black, 1/4 × 1/4 = 1/16 chocolate. 12:3:1 |
| a/a C/c B/b × a/a C/c B/b, recessive epistasis | black 9/16, albino 4/16 = 1/4, chocolate 3/16 | C/– 3/4 splits by B: 9/16, 3/16; c/c 1/4 is albino whatever B. 9:3:4 |
| A/a T<sup>M</sup>/t<sup>b</sup> × A/a T<sup>M</sup>/t<sup>b</sup>, recessive epistasis | black mackerel tabby 9/16, black classic tabby 3/16, black 4/16 | A/– 3/4 splits by T: 3/4 × 3/4, 3/4 × 1/4; a/a 1/4 is solid whatever T. 9:3:4 |
| a/a W/w⁺ C/c × a/a W/w⁺ C/c | white 9/16, black 3/16, albino 4/16 (**decision 5**) | W/– C/– 3/4 × 3/4 = 9/16; w⁺/w⁺ C/– 1/4 × 3/4 = 3/16; c/c 1/4, with W or not |
| a/a W/w⁺ c<sup>s</sup>/c<sup>s</sup> × a/a w⁺/w⁺ c<sup>s</sup>/c<sup>s</sup> | white 1/2, seal, colourpoint 1/2 | W/w⁺ 1/2, every kitten c<sup>s</sup>/c<sup>s</sup>; the white kittens' eyes are blue by TYR, and they stay in the class white (**decision 5**) |
| S/w⁺ × S/w⁺ | black mackerel tabby, with a lot of white 1/4; black mackerel tabby, with some white 1/2; black mackerel tabby 1/4; both white classes marked `whiteOverlaps` | S/S 1/4, S/w⁺ 1/2, w⁺/w⁺ 1/4 (**decision 7**) |
| a/a O/o × a/a o/Y | female: tortoiseshell, black and red, mackerel tabby in the red patches only 1/4; female: black 1/4; male: red mackerel tabby 1/4; male: black 1/4 | daughters O/o, o/o; sons O/Y, o/Y; each 1/4 (research 7, problem 4). The tortoiseshell a/a shows its pattern in its orange patches |
| a/a o/o × a/a O/Y | female: tortoiseshell, black and red, mackerel tabby in the red patches only 1/2; male: black 1/2 | o/o × O/Y: every daughter O/o, every son o/Y |
| O/O B/b × O/Y B/b | red mackerel tabby 1, with a hidden mark on B `inferred` | O is fixed; B is in the table and hidden by orange in every kitten |
| Ti<sup>A</sup>/Ti⁺ T<sup>M</sup>/t<sup>b</sup> × Ti<sup>A</sup>/Ti⁺ T<sup>M</sup>/t<sup>b</sup> | black ticked tabby 4/16, marked on T `stated`; black ticked tabby with bars on the legs and tail 8/16, marked on T `assumed`; black mackerel tabby 3/16; black classic tabby 1/16 | Ti<sup>A</sup>/Ti<sup>A</sup> 1/4 hides T; Ti<sup>A</sup>/Ti⁺ 1/2 hides T; Ti⁺/Ti⁺ 1/4 splits by T, 1/4 × 3/4 and 1/4 × 1/4. 4:8:3:1 |
| B/b × B/b<sup>l</sup> | black 3/4, chocolate 1/4 | B/B, B/b, B/b<sup>l</sup> black; b/b<sup>l</sup> chocolate (research, section 1.2, B) |
| B/B × b/b | black mackerel tabby 1, B fixed at B/b | |

**Linkage**, r = 27/100; each parent's KIT and L pairs written in its
order, so S/w⁺ L/l is S L | w⁺ l. By genotype, the table of the
approved version holds unchanged for the rows with KIT and L in the
table by genotype (73/200, 27/200, 5,329/40,000). By phenotype, every
kitten a black mackerel tabby, which the rows leave out, "long" for long
hair and "short" for its absence:

| cross | classes | `linkageMatters` |
|---|---|---|
| S/w⁺ L/l × w⁺/w⁺ l/l | with some white, short 73/200; with some white, long 27/200; short 27/200; long 73/200; each `independent` 1/4 | true |
| S/w⁺ l/L × w⁺/w⁺ l/l, the other phase | the same classes with 27/200 and 73/200 exchanged | true |
| S/w⁺ L/l × S/w⁺ L/l, both S L \| w⁺ l | with a lot of white, short 9,271/40,000 (independent 3/16); with a lot of white, long 729/40,000 (1/16); with some white, short 16,058/40,000 (3/8); with some white, long 3,942/40,000 (1/8); short 4,671/40,000 (3/16); long 5,329/40,000 (1/16) | true |
| S/w⁺ L/l × w⁺/w⁺ L/L | with some white 1/2, none 1/2, all short | false |

The double heterozygote, worked over 40,000: each parent gives S L or
w⁺ l with 73/200 each, S l or w⁺ L with 27/200 each.
- S/S, both gametes S, 100/200 each, so 10,000; long when both are S l,
  27² = 729; short 10,000 − 729 = 9,271.
- w⁺/w⁺, both gametes w⁺, 10,000; long when both are w⁺ l, 73² =
  5,329; short 4,671.
- S/w⁺, the rest, 20,000; long when one gamete is S l and the other
  w⁺ l, in either order, 2 × 27 × 73 = 3,942; short 16,058.

The six sum to 40,000. Under independent assortment, KIT 1/4, 1/2, 1/4
times L 3/4, 1/4. As whole percentages, 23, 2, 40, 10, 12 and 13.

**At `phenotypeClass`**, the first test, one row per genotype, wild
type at every locus not named, an XY male:

| genotype | class |
|---|---|
| wild type | coloured: orange none, black, dense, agouti, mackerel, no silver, full colour, no white, short |
| W/w⁺ | white, short |
| W/w⁺ c/c | albino, short (**decision 5**) |
| c/c | albino, short |
| a/a | coloured, black, not agouti, pattern null |
| O/Y b/b | coloured, orange full, eumelanin null, agouti null, mackerel |
| O/Y I/i | as O/Y, silver `silverOrSmoke`, agouti null (**decision 6**); the screen writes it "silver or smoke" |
| O/Y a/a I/i | the same class as O/Y I/i: on a coat orange all over, smoke is silver (**decision 6**) |
| O/o a/a (XX) | tortie, not agouti, mackerel |
| Ti<sup>A</sup>/Ti<sup>A</sup> t<sup>b</sup>/t<sup>b</sup> | ticked, the same class as Ti<sup>A</sup>/Ti<sup>A</sup> |
| t<sup>b</sup>/t<sup>b</sup> Sp/sp | blotched |
| S/S; S/w⁺; S/w<sup>g</sup>; w<sup>g</sup>/w<sup>g</sup> | spottingHigh; spottingLow; spottingLow; gloves |
| c<sup>s</sup>/c<sup>s</sup>; c<sup>b</sup>/c<sup>s</sup> | point; mink |
| l/l | as wild type, long |

**Representatives**: W/w⁺ B/b × w⁺/w⁺ b/b by genotype draws W/w⁺ classes
with their own B; by phenotype, the class white of a/a W/w⁺ B/b × a/a
W/w⁺ B/b draws W/w⁺ B/b (the commonest: 1/2 × 1/2 = 1/4, against W/W
B/b 1/8 and W/w⁺ B/B 1/8).

**Properties**, with fast-check over random parents:
- the classes' probabilities sum to 1, in either view;
- a locus is in `loci` exactly when two kittens of the cross differ at
  it, and each fixed locus's genotype is that of every kitten;
- by genotype, `classCount` equals the length of `classes`; by
  phenotype, the length is at most `classCount`;
- `phenotypeClass(reactionNorm(g))` depends on g only through `classOf`
  at each autosomal locus and the alleles of the X: two genotypes equal
  in these give the same class;
- two genotypes that differ at one locus only, where `allelesInView`
  gives `shows` false for every allele of that locus in both, have the
  same phenotype class; and two that differ at one locus only, with a
  different class of dominance there and some allele of that locus
  shown in both, have different classes, but for C under W where TYR
  forces the eyes (**decision 5**) and A on a silver coat orange all over
  (**decision 6**);
- each class's `independent` equals the probability under r = 1/2;
  `linkageMatters` is true exactly when some class's `probability`
  differs from its `independent`;
- the representative of each class falls in it;
- `offspring` gives the error exactly when `classCount` passes
  `MAX_CLASSES`;
- a class's marks of a hiding are, at each locus in the table, the
  union of the `hiddenMarks` that `allelesInView` gives where the locus
  does not show, over every kitten genotype of the class, each kitten
  taken from the classes by genotype of the same cross;
- `multiply` and `add` agree with exact arithmetic on random fractions up
  to the largest denominator; `overCommonDenominator` gives numerators
  that, each over the denominator, equal the fractions given, and a
  denominator no other common denominator is below.

At `overCommonDenominator`: 3/4, 3/16, 1/16 → 12, 3, 1 over 16; 9/16,
3/16, 3/16, 1/16 → the same, over 16; 1/2, 1/2 → 1, 1 over 2; 1 → 1
over 1; 73/200, 27/200, 27/200, 73/200 → the same, over 200; no
fractions → over 1.

**The cap, as literals**: the mother heterozygous at A, B, C
(C/c<sup>s</sup>), D, I, T, Ti, Sp and L, the father homozygous at the
nine (C/C), O and KIT fixed, gives 2⁹ = 512 classes by genotype and is
accepted; the father C/c makes C four genotypes, C/C, C/c, C/c<sup>s</sup>,
c<sup>s</sup>/c, and 2⁸ × 4 = 1,024 classes, refused with that count.

**The sampler's parents**: given the offspring of other parents, a
mother who differs at one locus only, `sampler` and `sampleCounts` throw
a defect.

At `wholePercent`: 29/200 → 15, 57/200 → 29, 113/200 → 57, 73/200 →
37, 27/200 → 14, 1/16 → 6, 1 → 100, 0 → 0.

At `sampleCounts`, as in the approved version: the counts sum to the
size; a fixed seed, parents and size give fixed counts, written in the
test and checked in Playwright in Chromium, Firefox and WebKit; a sample
of 100 is the first 100 kittens of a sample of 1,000 from the same
seed; over 10,000 kittens of the test cross, each count within four
standard deviations of its expected count. And now: the same seed
counted by phenotype gives, for each phenotype class, the sum of the
counts by genotype of the genotypes that fall in it.

At `chiSquare`, the four cases of the approved version, unchanged.

**Timed** in phase 4 of the plan, on the built site in WebKit and in
Chromium slowed six times, cold and with a sample, from the click to
the screen painted: a cross at the cap in each view, 512 classes by
genotype and 512 combinations by phenotype, and the file of section 5
of the screen spec built from it, against 50 ms.

## 5. Decided points

Decided by the owner on 2 December 2026, before the code: r = 27/100,
with linked results shown as whole percentages and the range 0.14 to
0.38 in the screen's note; Cochran's rule as reference R94 of the
research (design, section 8, decisions 5 to 7).

Decided by the owner on 2 December 2026, after trying the page (design,
section 9):
1. **The loci in the table are those the kittens can differ at**, the
   others fixed and listed. Not taken: the student's checkboxes.
2. **The two views are phenotype, the coat as the kitten looks with the
   epistasis applied, and genotype.** Not taken: the grouping by
   dominance, a class of dominance per locus, B/– d/d.
3. **The χ² test leaves the page**, "at least for now"; `chiSquare`
   stays in the core with its tests, for the problems for class.
4. **A table of more than 16 rows is offered as a file** (the screen
   spec). Here it moves the cap: 1,024, for the computation and the
   file, until measured; phase 4 measured it and the owner set 512 for
   both views on 3 December 2026 (section 1, "The count").

## 6. The rules of the phenotype classes, decided on 3 December 2026

Three rules of the phenotype classes were open when the amendment was
revised, where the owner's words or the research pointed two ways. The
owner decided each on 3 December 2026, as recommended; they are
numbered after the four decisions of section 5.

5. **The white kittens: W with c/c, and W with the eyes TYR forces.**
   The owner wrote "every W kitten is one class, white; every c/c kitten
   one class, albino", and a W c/c kitten is both. Its coat is white
   either way; its eyes are the albino's, pale blue, since TYR sets the
   eyes under W (research, executive summary, item 15; section 11.3,
   C), so it looks like an albino. A W c<sup>s</sup>/c<sup>s</sup> kitten
   always has blue eyes and a W c<sup>b</sup>/c<sup>s</sup> one aqua
   eyes, while a W C/– kitten has blue, odd or gold eyes by chance.
   **Decided by the owner on 3 December 2026: W c/c is albino, and
   white cats are one class whatever their eyes**, so the forced eyes
   of W c<sup>s</sup>/c<sup>s</sup> and W c<sup>b</sup>/c<sup>s</sup>
   split nothing. W/w⁺ C/c × W/w⁺ C/c gives 9:3:4, white, coloured,
   albino. Not taken: W c/c in the class white, as KIT stops the chain
   first, which gives 12:3:1 and puts kittens with albino eyes among the
   white; and the white kittens with forced eyes as classes of their
   own, "white with aqua eyes" for W c<sup>b</sup>/c<sup>s</sup>, a class
   for one rare genotype.
6. **A red silver tabby and a red smoke.** In a coat orange all over, A
   is hidden; with I it decides silver against smoke, and the chain and
   the drawing tell them apart (the smoke over a white undercoat). The
   research says of O with I: A/– is a red silver tabby, a/a a red
   smoke, and "they look alike, but registries name them differently"
   (executive summary, item 16; section 2.1, row 7). **Decided by the
   owner on 3 December 2026: one class, "red mackerel tabby, silver or
   smoke", with A hidden as without I**, drawn as its commonest kitten,
   which may be either, since a class of phenotype is what can be told
   apart by looking. The gene diagram, which shows A on an orange silver
   cat, is not changed by it. Not taken: two classes, as the chain and
   the drawing have them, "red mackerel tabby, silver" and "red mackerel
   tabby, smoke".
7. **White spotting of one copy of S and of two.** The reaction norm
   separates S/w⁺ and S/S, and the research calls S incompletely
   dominant (sections 11.2, 11.4), as the domain spec and the gene page
   of KIT teach; but their amounts of white overlap widely, so a person
   cannot always score a kitten by its white (section 4.5; section 7,
   problem 12). **Decided by the owner on 3 December 2026: two classes,
   "with much white" for S/S (worded "with a lot of white" after the
   review of phase 4) and "with some white" for S/w⁺ and
   S/w<sup>g</sup>, marked `whiteOverlaps`, the note that the amounts
   overlap**: S/w⁺ × S/w⁺ gives 1:2:1 by phenotype, as the gene page
   teaches. Not taken: one class, "with white spotting", 3:1, which
   agrees with scoring kittens by look and disagrees with the gene
   page's incomplete dominance.

## 7. Not in this spec

- The words of the classes, of the marks and of the fixed loci, and
  the file the page offers: the screen spec and
  `.claude/skills/coding/i18n.md`.
- Drawing a kitten from its representative: the chain, unchanged.
- A cross in a link: with the builder's link (design, section 8,
  decision 8).
- Linkage of other pairs: the research's pairs of the extended loci
  (section 6) wait for those loci.
