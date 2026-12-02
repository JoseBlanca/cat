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
owner tried the page** (section 5, decisions 1 to 4), a draft. The code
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
B, C, D, I, A, T, Ti, Sp, KIT, L.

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
classes when it changes the look of the cat and the research shows the
change, as the chain draws it. Two values of the reaction norm are one
class when the looks that chance draws within them overlap, so that a
person scoring a kitten by its look could not put it in one or the
other: that is what a class of phenotype is in a cross. That rule joins
S/S and S/w⁺, below, and leaves alone every value the chain does not
draw by chance.

| part | what the class holds | when it is left out | source |
|---|---|---|---|
| white coat | `white` when W makes the coat white and c/c does not; `albino` when c/c does, with or without W (**Open 1**). Nothing else of the coat but the hair | — | research, section 2.1, rows 1 and 2; section 11.3, KIT and C |
| orange | none, full, or tortoiseshell; the size of a tortoiseshell's patches follows the white spotting, so it splits nothing of its own | — | research, sections 1.2 O and 2.1, row 3 |
| eumelanin | black, chocolate or cinnamon | when the coat is orange all over: orange hides B (cat, inferred) | research, section 11.3, O and B |
| dilute | dense or dilute | never: D acts on both pigments | research, section 11.3, D |
| agouti | agouti or not | when the coat is orange all over and has no silver: orange hides A. With silver it stays, red silver tabby against red smoke (**Open 2**) | research, section 11.3, O and A; section 2.1, row 7 |
| pattern | mackerel, blotched, spotted, ticked, ticked with bars on the legs and tail, as `reactionNorm` combines Ti, T and Sp | when no area of the coat shows it: a non-orange coat that is a/a, smoke among them. A tortoiseshell a/a shows it in its orange patches | research, section 2.1, rows 5 and 6; section 11.3, A, T, Ti, Sp |
| silver | none, silver or smoke | — | research, section 2.1, row 7; section 11.3, A and I |
| restriction | full colour, sepia, mink or point | — | research, table 2.2 |
| white spotting | none, gloves, or white spotting: S/S and S/w⁺ (and S/w<sup>g</sup>) are **one class** | — | research, section 4.5 and section 7, problem 12: the amount of white is "a noisy, overlapping function of genotype"; the chain draws the grade by chance from two distributions that share grades 3 to 7 (`phenotype.md`, "The grade of white") |
| hair | short or long | never: the length shows on a white cat too | research, section 11.3, L |

Three consequences, each worked in section 4:
- **W is epistatic over every colour locus**, so W/w⁺ B/b × W/w⁺ B/b
  gives white, black and chocolate in 12:3:1, dominant epistasis
  (research, section 7, problem 6);
- **c/c and a/a are recessive epistasis**: C/c B/b × C/c B/b gives
  black, chocolate and albino in 9:3:4, and A/a T<sup>M</sup>/t<sup>b</sup>
  × A/a T<sup>M</sup>/t<sup>b</sup> mackerel tabby, classic tabby and
  solid in 9:3:4 (research, section 7, problem 7);
- **S/w⁺ × S/w⁺ gives 3:1** by phenotype, white spotting against none,
  and 1:2:1 by genotype. The research calls S semidominant (section
  11.4), and an S/S cat is on average whiter, but a kitten cannot be
  scored S/S or S/w⁺ by its white (section 4.5).

The eyes split no class. Where a coloured coat's eyes are forced, the
restriction already decides them (blue for point, aqua for mink, gold
for sepia); where nothing decides them they are gold. Under W they are
drawn by chance from the KIT pair, or forced by TYR: a W c<sup>s</sup>/c<sup>s</sup>
kitten always has blue eyes, which a W C/C kitten can also have by
chance, and a W c<sup>b</sup>/c<sup>s</sup> kitten aqua ones, which no
W C/– kitten has (research, section 11.3, C; `phenotype.md`, "The eyes
of a white cat by W"). Whether the forced eyes split the white class is
**Open 1**; meanwhile they do not, as the owner put it, "every W kitten
is one class, white".

**The marks of a hiding.** A phenotype class that joins kittens which
differ at a locus in the table, because the chain hides that locus in
them by a rule the research does not show in cats, carries a mark for
that locus with the rule's marks, as `allelesInView` gives them in its
`hiddenMarks` for that locus in any kitten of the class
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
  between them "has been substantiated" (research, section 1.2, I).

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
which are fewer; this is a property the tests check.

The classes come in a fixed order, which does not depend on the
probabilities, so that a row keeps its place when a sample changes:
- **by genotype**, locus by locus in the editor's order, and within a
  locus by the dominance rank of the first allele, then of the second;
  for O, O/O, O/o, o/o, O/Y, o/Y;
- **by phenotype**, each class at the place of the first combination
  that falls in it, the combinations taken in the order above. B/b D/d
  × B/b D/d gives black, blue, chocolate, lilac; W/w⁺ B/b × W/w⁺ B/b
  gives white, black, chocolate.

**The count.** `classCount(p)` is the number of classes by genotype,
the product of the number of genotypes of each unit in the table, known
before any class is made; the number of classes by phenotype is never
larger. Over `MAX_CLASSES` the cross gives an error with that count, in
either view, and makes no class.

`MAX_CLASSES` is **2,048** until phase 4 of the plan measures it in the
browser (decided in this amendment; it was 256, the most rows a class
would read, and the table now shows at most 16, section 1 of the screen
spec). It now bounds the time of the computation and the size of the
file the page offers. The largest cross the model allows gives 559,872
classes by genotype (design, D1). Measured on 2 December 2026 with the
code of the approved version, in Node 26.13.1 on the owner's Mac, an
Apple M5 Pro, three runs, in a throwaway script:

| what | classes | time | file |
|---|---|---|---|
| the largest cross, by genotype | 559,872 | 1,200 to 1,255 ms | 59 MB as CSV |
| the same cross grouped by dominance, the combinations the phenotype view would take | 9,216 | 27 to 30 ms, and 13 ms more for one reaction norm each; 1,240 classes by phenotype | — |
| seven loci of three genotypes, by genotype | 4,374 | 8.7 to 14.8 ms | 0.4 MB, built in under 1 ms |
| 2,048 combinations by dominance, with a reaction norm each | 2,048 | 7.5 to 13 ms | — |

The architecture tests with Chromium slowed four to six times
(section 9). Slowed four times, 2,048 classes by phenotype would take
about 30 to 52 ms, at the limit of 50 ms that keeps the page answering;
4,096 would pass it. So 2,048 meanwhile. Phase 4 measures the built
site; if a cross of 2,048 classes passes 50 ms in Chromium slowed four
times, the cap goes down, and if the owner wants larger crosses, the
work is split over frames as the sample already is, and the cap rises
with the measurement. The largest cross, 59 MB of a file, is not
offered at any cap.

### The kitten that draws a class

Each class carries a **representative**: the commonest genotype among
the kittens of the class, at every locus. A tie goes to the one with
more wild-type alleles, which hides the fewest loci (a Y counts as
none), then to the first in order of dominance. By genotype, the units
are independent, so it is chosen unit by unit, as in the approved
version. By phenotype, a class is not a product of units: among its
combinations, each with the commonest genotype of each unit's class,
the one of highest probability, with the same ties. Within KIT and L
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

`fraction.ts` is unchanged: an exact fraction in lowest terms, every
intermediate value checked against `Number.MAX_SAFE_INTEGER`; the
largest denominator a cross makes is 200² × 4⁹ = 10,485,760,000
(design, D2).

```ts
export interface Fraction { readonly num: number; readonly den: number }
export function fraction(num: number, den: number): Fraction;
export function add(a: Fraction, b: Fraction): Fraction;
export function multiply(a: Fraction, b: Fraction): Fraction;
export function toNumber(f: Fraction): number;
/** The percentage 100 × f rounded to a whole number, half away from zero, in integer arithmetic. */
export function wholePercent(f: Fraction): number;
```

`phenotypeClass.ts`, new. A phenotype class, the parts of the table of
section 1; the types of each part are those of `reactionNorm.ts`.

```ts
export type WhiteOfClass = "none" | "gloves" | "spotting";

export type PhenotypeClass =
  | { readonly kind: "white"; readonly longHair: boolean }
  | { readonly kind: "albino"; readonly longHair: boolean }
  | {
      readonly kind: "coloured";
      readonly orange: Orange["kind"];          // "none" | "full" | "tortie"
      readonly eumelanin: Eumelanin | null;     // null when orange is "full"
      readonly dilute: boolean;
      readonly agouti: boolean | null;          // null when orange is "full" and silver is "none"
      readonly pattern: Pattern | null;         // null when no area shows the pattern
      readonly silver: Silver;
      readonly tyr: Restriction;
      readonly white: WhiteOfClass;
      readonly longHair: boolean;
    };

/** What of a reaction norm can be seen, with every hidden part null; never throws. */
export function phenotypeClass(norm: ReactionNorm): PhenotypeClass;
/** A stable text key of a class, equal exactly when the classes are equal. */
export function phenotypeClassKey(c: PhenotypeClass): string;
```

`cross.ts`. The constants: `MAX_CLASSES` changes.

```ts
export const KIT_L_RECOMBINATION: Fraction;   // 27/100
export const MAX_CLASSES = 2_048;
export const MAX_SAMPLE = 10_000;
```

The phased genotype and the parents are unchanged.

```ts
declare const phase: unique symbol;
export type PhasedGenotype = Genotype & { readonly [phase]: true };
export function phased(g: Genotype): PhasedGenotype;
export interface Parents { readonly mother: PhasedGenotype; readonly father: PhasedGenotype }
```

The view replaces the focus and the grouping (`FocusItem`, `Grouping`
and `FOCUS_ITEMS` go).

```ts
export type View = "phenotype" | "genotype";
```

The label of a locus by genotype, with its marks; the kinds "sex",
"dash" and "either" go with the grouping by dominance.

```ts
export type Mark = "dominanceAssumed" | "pairAssumed" | "dosageUnshown";

export type Label = { readonly marks: readonly Mark[] } & (
  | { readonly kind: "x"; readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele] } // O/o, O/Y
  | { readonly kind: "pair"; readonly locus: AutosomalLocus; readonly alleles: readonly [string, string] }
);
```

The marks of a hiding, by phenotype.

```ts
export interface HiddenMark {
  readonly locus: "O" | "B" | "T" | "Sp";
  readonly marks: readonly HidingMark[];   // from reactionNorm.ts
}
```

A class, in either view, and a fixed locus.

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

export type FixedLocus =
  | { readonly locus: AutosomalLocus; readonly alleles: readonly [string, string] }
  | { readonly locus: "O"; readonly allele: OAllele };   // daughters allele/allele, sons allele/Y
```

The offspring, its count, and the error past the cap.

```ts
export interface Offspring {
  readonly view: View;
  /** The loci the kittens can differ at, in the editor's order. */
  readonly loci: readonly LocusId[];
  /** Every other locus, with the genotype every kitten has there. */
  readonly fixed: readonly FixedLocus[];
  readonly classes: readonly OffspringClass[];
  /** Some class's probability differs from its `independent`. */
  readonly linkageMatters: boolean;
  /** The loci in the table whose chromosome is unknown: Sp. */
  readonly independenceAssumed: readonly LocusId[];
}

/** The number of classes by genotype; by phenotype there are never more. */
export function classCount(p: Parents): number;

export interface CrossError { readonly kind: "tooManyClasses"; readonly count: number }
export function offspring(p: Parents, view: View): Result<Offspring, CrossError>;
```

The sample and the test keep their signatures.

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
| B/b × b/b | B | — |
| o/o × O/Y | O | — |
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
| a/a C/c B/b × a/a C/c B/b, recessive epistasis | black 9/16, chocolate 3/16, albino 4/16 = 1/4 | C/– 3/4 splits by B: 9/16, 3/16; c/c 1/4 is albino whatever B. 9:3:4 |
| A/a T<sup>M</sup>/t<sup>b</sup> × A/a T<sup>M</sup>/t<sup>b</sup>, recessive epistasis | black mackerel tabby 9/16, black classic tabby 3/16, black 4/16 | A/– 3/4 splits by T: 3/4 × 3/4, 3/4 × 1/4; a/a 1/4 is solid whatever T. 9:3:4 |
| a/a W/w⁺ C/c × a/a W/w⁺ C/c | white 9/16, black 3/16, albino 4/16 (meanwhile, **Open 1**; 12/16 white, 3/16 black, 1/16 albino if W c/c is white) | W/– C/– 3/4 × 3/4 = 9/16; w⁺/w⁺ C/– 1/4 × 3/4 = 3/16; c/c 1/4, with W or not. Under the other answer: W/– 3/4 white, w⁺/w⁺ C/– 3/16, w⁺/w⁺ c/c 1/16 |
| a/a W/w⁺ c<sup>s</sup>/c<sup>s</sup> × a/a w⁺/w⁺ c<sup>s</sup>/c<sup>s</sup> | white 1/2, black, colourpoint 1/2 | W/w⁺ 1/2, every kitten c<sup>s</sup>/c<sup>s</sup>; the white kittens' eyes are blue by TYR, and they stay in the class white (**Open 1**) |
| S/w⁺ × S/w⁺ | black mackerel tabby, with white spotting 3/4; black mackerel tabby 1/4 | S/S 1/4 + S/w⁺ 1/2 joined |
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
| S/w⁺ L/l × w⁺/w⁺ l/l | with white spotting, short 73/200; with white spotting, long 27/200; short 27/200; long 73/200; each `independent` 1/4 | true |
| S/w⁺ l/L × w⁺/w⁺ l/l, the other phase | the same classes with 27/200 and 73/200 exchanged | true |
| S/w⁺ L/l × S/w⁺ L/l, both S L \| w⁺ l | with white spotting, short 25,329/40,000 (independent 9/16); with white spotting, long 4,671/40,000 (3/16); short 4,671/40,000 (3/16); long 5,329/40,000 (1/16) | true |
| S/w⁺ L/l × w⁺/w⁺ L/L | with white spotting 1/2, none 1/2, all short | false |

The double heterozygote, worked: each parent gives S L or w⁺ l with
73/200 each, S l or w⁺ L with 27/200 each. A kitten is long, l/l, when
both gametes carry l, (73 + 27)/200 = 1/2 each, so 1/4; it is long
without white when both gametes are w⁺ l, (73/200)² = 5,329/40,000; so
long with white is 10,000/40,000 − 5,329/40,000 = 4,671/40,000. Short
without white is both gametes w⁺, 1/4, less both w⁺ l: the same
4,671/40,000. Short with white is the rest, 40,000 − 4,671 − 4,671 −
5,329 = 25,329, over 40,000. Under independent assortment, 9/16, 3/16,
3/16 and 1/16. As whole percentages, 63, 12, 12 and 13.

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
- two genotypes that differ at one locus, where `allelesInView` hides
  every allele of that locus in both, have the same phenotype class;
  and two that differ at one locus where an allele shows in one of
  them have different classes, but for KIT with S/S against S/w⁺ or
  S/w<sup>g</sup>, and C under W where TYR forces the eyes (**Open 1**);
- each class's `independent` equals the probability under r = 1/2;
  `linkageMatters` is true exactly when some class's `probability`
  differs from its `independent`;
- the representative of each class falls in it;
- `offspring` gives the error exactly when `classCount` passes
  `MAX_CLASSES`;
- `multiply` and `add` agree with exact arithmetic on random fractions up
  to the largest denominator.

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

**Timed** in phase 4 of the plan, on the built site in Chromium slowed
four times: `offspring` of a cross of 2,048 classes in each view, and
the file of section 6 of the screen spec built from it, against 50 ms.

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
   spec). Here it moves the cap: 2,048, for the computation and the
   file, until measured.

## 6. Open points

**Open 1. The white kittens: W with c/c, and W with the eyes TYR
forces.** The owner wrote "every W kitten is one class, white; every
c/c kitten one class, albino", and a W c/c kitten is both. Its coat is
white either way; its eyes are the albino's, pale blue, since TYR sets
the eyes under W (research, executive summary, item 15; section 11.3,
C), so it looks like an albino. The same rule raises a second
question: a W c<sup>s</sup>/c<sup>s</sup> kitten always has blue eyes
and a W c<sup>b</sup>/c<sup>s</sup> one aqua eyes, while a W C/– kitten
has blue, odd or gold eyes by chance.
- (a) W c/c is albino; the forced eyes of W c<sup>s</sup>/c<sup>s</sup>
  and W c<sup>b</sup>/c<sup>s</sup> split nothing. W/w⁺ C/c × W/w⁺ C/c
  gives 9:3:4, white, coloured, albino.
- (b) W c/c is white, as KIT stops the chain first; W/w⁺ C/c × W/w⁺
  C/c gives 12:3:1, and the class white holds kittens with albino eyes.
- (c) As (a), and the white with forced eyes are classes of their own,
  "white with aqua eyes" for W c<sup>b</sup>/c<sup>s</sup>. Blue eyes
  would not split, since a W C/– kitten can have them by chance.

Recommended: (a). It sorts kittens by what can be seen, a white cat
against an albino one, and keeps the white class whole, as the owner
asked; (c) adds a class for one rare genotype; (b) puts in one class two
kittens a person tells apart by their eyes. Meanwhile (a); the answer
changes one rule of `phenotypeClass` and the rows of section 4 marked
Open 1.

**Open 2. A red silver tabby and a red smoke.** In a coat orange all
over, A is hidden; with I it decides silver against smoke, and the
chain and the drawing tell them apart (the smoke over a white
undercoat). The research says of O with I: A/– is a red silver tabby,
a/a a red smoke, and "they look alike, but registries name them
differently" (section 2.1, row 7). Whether a person could tell the two
kittens apart is not settled there.
- (a) Two classes, as the chain and the drawing have them;
- (b) one class, "red silver", with A hidden as without I.

Recommended: (a), so that each class's drawing shows every kitten of
the class and the class agrees with the gene diagram, which shows A on
an orange silver cat. Meanwhile (a); it changes one condition of the
part "agouti".

## 7. Not in this spec

- The words of the classes, of the marks and of the fixed loci, and
  the file the page offers: the screen spec and
  `.claude/skills/coding/i18n.md`.
- Drawing a kitten from its representative: the chain, unchanged.
- A cross in a link: with the builder's link (design, section 8,
  decision 8).
- Linkage of other pairs: the research's pairs of the extended loci
  (section 6) wait for those loci.
