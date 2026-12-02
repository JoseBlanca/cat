# Module spec: the cross

The cross gives the offspring of a mother and a father: the classes of
kittens at the loci a student chooses, each with its exact probability
and one kitten to draw; the distribution of every other locus; and a
random sample of kittens counted by class, the same in every browser.
The cross simulator's screen reads nothing else of genetics
([`docs/specs/apps/cross/screen.md`](../apps/cross/screen.md)).

Written on 2 December 2026. State: **draft**, 2 December 2026, not yet
revised. No code yet. Modules: `src/core/cross.ts`, `src/core/fraction.ts`.
It develops the design
[`docs/designs/cross-simulator.md`](../../designs/cross-simulator.md),
also a draft, and section 2 of
[`docs/architecture.md`](../../architecture.md) ("The cross works on
chromosomes"). It depends on the approved
[`genotype-and-reaction-norm.md`](genotype-and-reaction-norm.md)
(`Genotype`, `canonical`, `classOf`, `ALLELES`, `WILD_TYPE`) and
[`phenotype.md`](phenotype.md), section 2 (`stream`, `nextBelow`, the
purpose `"litter"`).

What a reader of the domain spec would not expect:
- **KIT and L are linked**, r = 27/100 (research, section 6); the domain
  spec treats every autosomal locus as independent and names KIT and
  *DKK4* as the pair on chromosome B1, which the research corrects: they
  are 121 Mb apart, r ≈ 0.5.
- **The classes are genotypes**, not names of the look (owner, 2
  December 2026), and there is no switch to random draws above 10⁵
  classes: the student's choice of loci keeps every class count under
  256 (design, D1).

The terms of the design are used here: a **unit**, the part of the
genotype inherited on its own (an autosomal locus other than KIT and L;
KIT with L; the sex chromosomes with O); the **loci in focus**; a
**class**; the **phase**; **r**.

## 1. What it does

### The parents

The mother is XX and the father XY (design, D3). A genotype's pairs
are in the order the page holds them, and that order is the phase: the
first allele of KIT and the first of L are on one chromosome B1, the
second of each on the other. The cross takes a `PhasedGenotype`, which
only `phased` makes, so a `canonical` genotype, whose order is that of
dominance, cannot be passed by mistake (`genotype-and-reaction-norm.md`,
section 6).

### The distribution of each unit

Every unit's offspring are enumerated, the Punnett square of the unit,
and each kitten's pairs put in canonical order:
- **an autosomal locus** other than KIT and L: each parent gives either
  allele with probability 1/2;
- **KIT and L**: each parent gives one of its two chromosomes B1 intact,
  each with probability (1 − r)/2, or one of the two recombinant ones,
  KIT from one and L from the other, each with probability r/2
  (research, section 6). r = 27/100;
- **the sex chromosomes with O**: the mother gives either X with
  probability 1/2; the father his X, making a daughter, or his Y, making
  a son, with probability 1/2. A daughter has her mother's X and her
  father's; a son his mother's alone (domain spec, Cross mode; research,
  section 7, problem 4).

The units are independent, so a class's probability is the product of
its units' probabilities. Only the units of loci in focus are
multiplied. A locus out of focus, and the sex out of focus, get a
**summary**, its own distribution by genotype; the summary of KIT or of
L is Mendelian whatever r.

**Linkage matters** when KIT and L are both in focus and at least one
parent is heterozygous at both. Otherwise every class's probability is
the same with any r, and `linkageMatters` is false.

### The classes

A class is a choice of one class per item in focus. The items are the
sex and the eleven loci, in the order of the genotype editor: the sex,
O, B, C, D, I, A, T, Ti, Sp, KIT, L. O carries the sex in its genotype,
O/o or O/Y, so when O is in focus the sex is grouped by O whether it is
chosen or not.

Two groupings, the student's choice (design, D6):
- **by genotype**: at each locus, each canonical pair is a class;
- **by dominance** (the default): at each autosomal locus, the pairs
  of one class of `classOf` are one class: B/B, B/b and B/b<sup>l</sup>
  are black. O is always by genotype.

How a class of a locus is labelled, from its **members**, the pairs of
the class that occur among this cross's kittens, in canonical order:
- one member: the pair, **B/b**;
- several members, all with the same first allele X, and every pair of X
  with an allele at or below X in dominance in the same class of
  `classOf`: **X/–**, read "X with any allele it dominates". B/– for
  black; b/– for b/b and b/b<sup>l</sup>; c<sup>s</sup>/– for
  c<sup>s</sup>/c<sup>s</sup> and c<sup>s</sup>/c;
- otherwise: the members, **S/w⁺ or S/w<sup>g</sup>**. A sepia class of
  c<sup>b</sup>/c<sup>b</sup> and c<sup>b</sup>/c is written so, since
  c<sup>b</sup>/c<sup>s</sup> is mink, and c<sup>b</sup>/– would take it
  in.

The classes are in order item by item, and within an item by the
dominance rank of the first allele of their first member, then of the
second; female before male; for O, O/O, O/o, o/o, O/Y, o/Y. The order
does not depend on the probabilities, so a row keeps its place.

The number of classes is the product of the classes of each unit in
focus, known before any is made. Over `MAX_CLASSES`, 256, the cross
gives an error with the count instead of classes.

### The kitten that draws a class

Each class carries a **representative**, one full genotype, chosen unit
by unit: among the unit's kitten genotypes that fall in the class (all
of them, for a unit out of focus), the most probable; a tie goes to the
one with more wild-type alleles (`WILD_TYPE`; a Y counts as none), then
to the first in the order above. The wild type hides nothing, so
W/w⁺ × w⁺/w⁺ out of focus draws its kittens coloured (design, D7). Its
pairs are in canonical order; the screen draws it with the one fixed
environment of the design.

### The sample

A sample of n kittens, 1 ≤ n ≤ `MAX_SAMPLE` = 10,000, is drawn from
`stream(seed, "litter")`, 22 values per kitten, in this order: for the
mother and then the father,
1. for A, B, C, D, I, T, Ti, Sp in that order, `nextBelow(s, 2)`: which
   allele of the pair;
2. `nextBelow(s, 2)`: which chromosome B1 gives KIT; then
   `nextBelow(s, 100) < 27`: whether L comes from the other one;
3. `nextBelow(s, 2)`: the mother's X, first or second; the father's X
   for 0, his Y for 1.

The 22 values are drawn whatever the parents, so kitten *k* of a seed
uses the same values in every cross, and a sample of 1,000 holds the
sample of 100 as its first 100 kittens. Each kitten is counted in its
class, and the counts come back in the order of the classes.

### The chi-square test

Meanwhile, until **Open 2** is answered: χ² = Σ (O − E)² / E over the
classes, with E = n × p; its degrees of freedom, the number of classes
less one; and its p-value, the probability that a χ² with those degrees
of freedom is at least as large, from the regularized upper incomplete
gamma function. These use floating point, `Math.exp` and `Math.log`,
and depend on no seed; the screen rounds them. Where linkage matters,
each class also carries its probability with r = 1/2, the expectation
under independent assortment.

## 2. The TypeScript interface

`fraction.ts`. An exact fraction in lowest terms, the denominator
positive, both integers within `Number.MAX_SAFE_INTEGER`; the largest
denominator a cross makes is 200² × 4⁹, about 10¹⁰ (design, D2). A
result past the safe range is a defect, and throws.

```ts
export interface Fraction { readonly num: number; readonly den: number }
export function fraction(num: number, den: number): Fraction;
export function add(a: Fraction, b: Fraction): Fraction;
export function multiply(a: Fraction, b: Fraction): Fraction;
export function toNumber(f: Fraction): number;
```

`cross.ts`. The recombination fraction, with its source in the comment
(research, section 6), and the two caps.

```ts
export const KIT_L_RECOMBINATION: Fraction;   // 27/100
export const MAX_CLASSES = 256;
export const MAX_SAMPLE = 10_000;
```

A genotype whose order is its phase, and the one function that makes
it; the parents, which throw a defect when the mother is not XX or the
father not XY.

```ts
declare const phase: unique symbol;
export type PhasedGenotype = Genotype & { readonly [phase]: true };
export function phased(g: Genotype): PhasedGenotype;

export interface Parents { readonly mother: PhasedGenotype; readonly father: PhasedGenotype }
```

What the student groups by, and how.

```ts
export type FocusItem = "sex" | LocusId;
export type Grouping = "dominance" | "genotype";
```

The label of one item of a class.

```ts
export type Label =
  | { readonly kind: "sex"; readonly sex: "female" | "male" }
  | { readonly kind: "x"; readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele] } // O/o, O/Y
  | { readonly kind: "pair"; readonly locus: AutosomalLocus; readonly alleles: readonly [string, string] }
  | { readonly kind: "dash"; readonly locus: AutosomalLocus; readonly allele: string }
  | { readonly kind: "either"; readonly locus: AutosomalLocus; readonly pairs: readonly (readonly [string, string])[] };
```

The implementer types the allele strings by locus, as `loci.ts` does
for pairs; `string` here keeps the block short.

A class, the summary of an item out of focus, and the offspring.

```ts
export interface OffspringClass {
  /** Stable within a cross, "B:B/–|D:d/d"; a React key. */
  readonly key: string;
  /** One label per item in focus, in the order of the items. */
  readonly labels: readonly Label[];
  readonly probability: Fraction;
  /** With r = 1/2, where linkage matters; otherwise null. */
  readonly independent: Fraction | null;
  readonly representative: Genotype;
}

export interface Summary {
  readonly item: FocusItem;
  /** By genotype, in the order of the classes; one part when every kitten is the same. */
  readonly parts: readonly { readonly label: Label; readonly probability: Fraction }[];
}

export interface Offspring {
  readonly focus: readonly FocusItem[];   // in the order of the items
  readonly grouping: Grouping;
  readonly classes: readonly OffspringClass[];
  readonly summaries: readonly Summary[];
  readonly linkageMatters: boolean;
}
```

The count of classes, for the screen to say before it asks; the
offspring, or the count when it passes the cap.

```ts
export function classCount(p: Parents, focus: ReadonlySet<FocusItem>, g: Grouping): number;

export type CrossError = { readonly kind: "tooManyClasses"; readonly count: number };
export function offspring(
  p: Parents, focus: ReadonlySet<FocusItem>, g: Grouping,
): Result<Offspring, CrossError>;
```

The sample's counts, one per class of `o`; a size out of 1 to
`MAX_SAMPLE` is a defect.

```ts
export function sampleCounts(p: Parents, o: Offspring, size: number, seed: Seed): readonly number[];
```

The test (**Open 2**).

```ts
export interface ChiSquare { readonly statistic: number; readonly df: number; readonly p: number }
export function chiSquare(observed: readonly number[], expected: readonly Fraction[], size: number): ChiSquare;
```

## 3. The cases a reader might not expect

- **Nothing in focus** gives one class, every kitten, with probability 1
  and every item in the summaries.
- **A daughter's and a son's O** are classes of the one item O; the sex
  in focus beside O adds nothing and is not counted twice.
- **The father's X** sits in the `maternal` slot of an XY genotype: it is
  his mother's. The cross reads it as the X he passes, whatever its slot.
- **A breed's genotype** comes in order of dominance; for a parent
  heterozygous at KIT and L that is a phase, the dominant alleles
  together. No breed in `presets.json` is heterozygous at both.
- **An XXY kitten** is not made: the cross has no nondisjunction (design,
  D3).

## 4. How it is verified

At `offspring`, with Vitest, the fractions worked by hand; every other
locus wild type in both parents unless said, the mother first.

| cross | focus, grouping | classes |
|---|---|---|
| D/d × D/d (research 7, problem 1) | D, genotype | D/D 1/4, D/d 1/2, d/d 1/4 |
| same | D, dominance | D/– 3/4, d/d 1/4 |
| B/b D/d × B/b D/d (research 7, problem 2) | B and D, dominance | B/– D/– 9/16, B/– d/d 3/16, b/b D/– 3/16, b/b d/d 1/16 |
| same | B and D, genotype | B/B D/D 1/16, B/B D/d 1/8, B/B d/d 1/16, B/b D/D 1/8, B/b D/d 1/4, B/b d/d 1/8, b/b D/D 1/16, b/b D/d 1/8, b/b d/d 1/16 |
| o/o × O/Y (research 7, problem 4) | O | O/o 1/2, o/Y 1/2 |
| O/O × o/Y, the reciprocal | O | O/o 1/2, O/Y 1/2 |
| O/o × o/Y | O | O/o 1/4, o/o 1/4, O/Y 1/4, o/Y 1/4 |
| any | sex | female 1/2, male 1/2 |
| c<sup>b</sup>/c<sup>b</sup> × c<sup>s</sup>/c<sup>s</sup> (research 7, problem 3) | C, dominance | c<sup>b</sup>/c<sup>s</sup> 1 |
| c<sup>b</sup>/c × c<sup>b</sup>/c<sup>s</sup> | C, dominance | c<sup>b</sup>/c<sup>b</sup> or c<sup>b</sup>/c 1/2, c<sup>b</sup>/c<sup>s</sup> 1/4, c<sup>s</sup>/c 1/4 |
| B/b × B/b<sup>l</sup> | B, dominance | B/– 3/4, b/b<sup>l</sup> 1/4 |
| W/w⁺ B/b × w⁺/w⁺ b/b (domain spec, teaching presets) | B and KIT, dominance | B/b W/w⁺ 1/4, B/b w⁺/w⁺ 1/4, b/b W/w⁺ 1/4, b/b w⁺/w⁺ 1/4 |
| S/w⁺ × S/w⁺ | KIT, dominance | S/S 1/4, S/w⁺ 1/2, w⁺/w⁺ 1/4: S/S and S/w⁺ are two classes (`genotype-and-reaction-norm.md`, section 1) |

Linkage, with r = 27/100; the mother's KIT pair and L pair written in
her order, so S/w⁺ L/l is S L | w⁺ l:

| cross | focus, grouping | classes | linkage matters |
|---|---|---|---|
| S/w⁺ L/l × w⁺/w⁺ l/l | KIT and L, genotype | S/w⁺ L/l 73/200, S/w⁺ l/l 27/200, w⁺/w⁺ L/l 27/200, w⁺/w⁺ l/l 73/200; each `independent` 1/4 | yes |
| S/w⁺ l/L × w⁺/w⁺ l/l, the other phase | same | S/w⁺ L/l 27/200, S/w⁺ l/l 73/200, w⁺/w⁺ L/l 73/200, w⁺/w⁺ l/l 27/200 | yes |
| S/w⁺ L/l × S/w⁺ L/l, both S L \| w⁺ l | KIT and L, genotype | w⁺/w⁺ l/l (73/200)² = 5,329/40,000, against 1/16 unlinked; S/S L/L the same | yes |
| S/w⁺ L/l × w⁺/w⁺ l/l | KIT alone | S/w⁺ 1/2, w⁺/w⁺ 1/2; L's summary L/l 1/2, l/l 1/2 | no |
| S/w⁺ L/L × w⁺/w⁺ L/l | KIT and L, genotype | four classes of 1/4 | no |

The 73/200: a parental chromosome, (1 − 27/100)/2. The father w⁺/w⁺
l/l gives w⁺ l always, so each kitten class is one gamete of the
mother.

Properties, with fast-check over random parents and focus: the
classes' probabilities sum to 1; `classCount` equals the length of
`classes`; each summary equals the Mendelian distribution of its unit
computed without linkage; with r set to 1/2, every class of KIT and L
equals the product of the two loci's distributions; the representative
of each class falls in it; `offspring` gives the error exactly when the
count passes 256.

At `sampleCounts`: the counts sum to the size; a fixed seed, parents,
focus and size give fixed counts, written in the test and checked in
Playwright in Chromium, Firefox and WebKit; the counts of a sample of
100 equal those of the first 100 kittens of a sample of 1,000 from the
same seed; over 10,000 kittens of the test cross above, each count
within four standard deviations of its expected count.

At `chiSquare`: observed 30, 10 against 3/4, 1/4 of 40 gives χ² = 0,
df 1, p = 1; observed 20, 20 against the same gives χ² = 13.33…, df 1,
p ≈ 0.00026.

## 5. Open points

1. **r = 27/100**, the design's Open 1: estimated from the map, not
   measured in a cross (research, section 6). Meanwhile: 27/100.
2. **The chi-square test** and the expectation under independent
   assortment, the design's Open 2. Meanwhile: `chiSquare` and
   `independent` as above.

## 6. Not in this spec

- The words of the classes and their notation, "B/–" with its dash: the
  screen spec and `.claude/skills/coding/i18n.md`.
- Drawing a kitten, from the representative: `reactionNorm`,
  `phenotype` and `planCat`, unchanged.
- A cross in a link: the design's Open 3.
- Linkage of other pairs: the research's pairs of the extended loci
  (section 6) wait for those loci.
