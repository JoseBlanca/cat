# Module spec: the cross

The cross gives the offspring of a mother and a father: the classes of
kittens at the loci a student chooses, each with its exact probability,
the marks of what it rests on, and one kitten to draw; the distribution
of every other locus; a random sample of kittens counted by class, the
same in every browser; and the chi-square test of a sample. The cross
simulator's screen reads nothing else of genetics
([`docs/specs/apps/cross/screen.md`](../apps/cross/screen.md)).

Written on 2 December 2026. State: **approved by the owner on 2
December 2026**, after revision the same day by an
architecture-reviewer, a spec-reviewer and a first-reader; the value of
r, the rounding of linked results, the mark of small expected counts and
the chi-square test computed by the page decided by the owner the same
day (design, section 8, decisions 5 to 7). Modules: `src/core/cross.ts`, `src/core/fraction.ts`. It
develops the design
[`docs/designs/cross-simulator.md`](../../designs/cross-simulator.md),
whose terms it uses, and section 2 of
[`docs/architecture.md`](../../architecture.md) ("The cross works on
chromosomes"). It depends on the approved
[`genotype-and-reaction-norm.md`](genotype-and-reaction-norm.md) and
[`phenotype.md`](phenotype.md), section 2, for these functions of the
core:
- `canonical(g)`: the genotype with every pair in order of dominance;
- `classOf(locus, pair)`: the class of dominance of a pair, black for
  B/b; `ALLELES` and `WILD_TYPE`: each locus's alleles in order of
  dominance, and its wild-type allele;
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
- **The classes are genotypes**, not names of the look (owner, 2
  December 2026), and there is no switch to random kittens for a large
  cross: the student's choice of loci keeps every count of classes at
  256 or under (design, D1).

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

The units are independent, so a class's probability is the product of
its units' probabilities. Only the units of loci in focus are
multiplied. A locus out of focus, and the sex out of focus, get a
**summary**, its own distribution by genotype; the summary of KIT or of
L is Mendelian whatever r.

**Under independent assortment.** When KIT and L are both in focus,
each class also carries its probability with r = 1/2, which is the
product of the two loci's own distributions. **Linkage matters** when
some class's probability differs from that one; it is computed, not
inferred from the parents, since a grouping by dominance can join the
classes recombination tells apart.

### The classes

A class is a choice of one class per item in focus. The items are the
sex and the eleven loci, in the order of the genotype editor: the sex,
O, B, C, D, I, A, T, Ti, Sp, KIT, L. O carries the sex in its genotype,
O/o or O/Y, so with O in focus the sex is grouped by O whether it is
chosen or not.

Two groupings, the student's choice (design, D6):
- **by genotype**: at each locus, each pair in order of dominance is a
  class;
- **by dominance** (the default): at each autosomal locus, the pairs of
  one class of `classOf` are one class: B/B, B/b and B/b<sup>l</sup> are
  black. O is always by genotype.

How a class of a locus is labelled, from its **members**, the pairs of
the class that occur among this cross's kittens, in order of dominance:
- one member: the pair, **B/b**;
- several members, all with the same first allele X, and every pair of X
  with an allele at or below X in dominance in the same class of
  `classOf`: **X/–**, read "X with any allele it dominates". B/– for
  black; b/– for b/b and b/b<sup>l</sup>; c<sup>s</sup>/– for
  c<sup>s</sup>/c<sup>s</sup> and c<sup>s</sup>/c;
- otherwise: the members, **S/w⁺ or S/w<sup>g</sup>**. A sepia class of
  c<sup>b</sup>/c<sup>b</sup> and c<sup>b</sup>/c is written so, since
  c<sup>b</sup>/c<sup>s</sup> is mink and c<sup>b</sup>/– would take it
  in.

**Marks.** A label carries the assumptions its class rests on, which
the screen says in words (`docs/architecture.md`, invariant 6: what the
research holds uncertain is shown as uncertain):
- `dominanceAssumed`: a class of Sp holding Sp/sp, which is drawn, or
  joined with Sp/Sp, as spotted by an assumed dominance (`loci.json`,
  Sp, `dominance: "assumed"`; research, section 1.2, Sp);
- `pairAssumed`: a class of KIT holding S/w<sup>g</sup>, since S over
  w<sup>g</sup> is assumed (`loci.json`, KIT, `assumedPairs: ["S/wg"]`;
  research, executive summary, item 12);
- `dosageUnshown`: a class of I holding I/i, drawn as I/I: no difference
  between them "has been substantiated" (research, section 1.2, I). This
  needs a new field of `loci.json` for I, `dosage: "unshown"`, with that
  source;
- `independenceAssumed`: every label and summary of Sp, whose gene and
  chromosome are unknown (`loci.json`, Sp, `chromosome: null`). Sp is
  modelled here as one locus inherited independently of the others,
  though spotting may depend on more than one locus: the research says
  it acts through "one or more modifier loci" and asks for Sp to be
  labelled "unknown gene, possibly several" (section 1.2, Sp). Both the
  single locus and its independence are assumptions.

The classes are in order item by item, and within an item by the
dominance rank of the first allele of their first member, then of the
second; female before male; for O, O/O, O/o, o/o, O/Y, o/Y. The order
does not depend on the probabilities, so a row keeps its place.

The number of classes is the product of the classes of each unit in
focus, known before any is made. Over `MAX_CLASSES`, 256, the cross
gives an error with the count instead of classes.

### The kitten that draws a class

Each class carries a **representative**: the commonest genotype among
the kittens of the class. The units are independent, so it is chosen
unit by unit: among the unit's genotypes that fall in the class (all of
them, for a unit out of focus), the most probable. A tie goes to the one
with more wild-type alleles, which hides the fewest loci (a Y counts as
none), then to the first in order of dominance. W/w⁺ × w⁺/w⁺ at KIT out
of focus has W/w⁺ and w⁺/w⁺ at 1/2 each, and draws w⁺/w⁺, a coloured
kitten. Within KIT and L the choice is joint, so it follows the linkage:
from S/w⁺ L/l (S L | w⁺ l) × w⁺/w⁺ l/l grouped by KIT alone, the class
S/w⁺ is drawn L/l and the class w⁺/w⁺ is drawn l/l.

The representative is a `Genotype` in order of dominance, without
phase; a later "use this kitten as a parent" would need its phase and
change this type, which other code will by then rely on (design,
section 5).

### The sample

A sample of n kittens, 1 ≤ n ≤ `MAX_SAMPLE` = 10,000, is drawn from
`stream(seed, "litter")`, 22 draws per kitten, in this order: for the
mother and then the father,
1. for A, B, C, D, I, T, Ti, Sp in that order, `nextBelow(s, 2)`: which
   allele of the pair;
2. `nextBelow(s, 2)`: which chromosome B1 gives KIT; then
   `nextBelow(s, 100) < 27`: whether L comes from the other one;
3. `nextBelow(s, 2)`: the mother's X, first or second; the father's X
   for 0, his Y for 1.

The 22 draws are made whatever the parents, so a sample of 1,000 holds
the sample of 100 as its first 100 kittens. Each kitten is counted in
its class, and the counts come back in the order of the classes.

### The chi-square test

The core computes the test, which the page shows behind a button
(decided by the owner on 2 December 2026; design, section 8, decision
7). For a sample of n kittens with two or more
classes: χ² = Σ (O − E)² / E over the classes, with E = n × p; its
degrees of freedom, the number of classes less one; its p-value, the
probability that a χ² with those degrees of freedom is at least as
large, from the regularized upper incomplete gamma function; and
whether any E is under 5, which makes the test unreliable by Cochran's
rule (research, section 7, R94; decided by the owner on 2 December
2026). The same test against the probabilities under independent
assortment, where linkage matters. With one class there is no test, and
the function is not called. These use floating point, `Math.exp` and
`Math.log`, and depend on no seed; the screen rounds them.

## 2. The TypeScript interface

`fraction.ts`. An exact fraction in lowest terms, the denominator
positive. To keep every number an exact integer, under 2⁵³:
`multiply` divides each numerator by its common factor with the other
fraction's denominator before it multiplies; `add` divides by the
greatest common divisor of the two denominators before it multiplies.
Every intermediate value is checked against `Number.MAX_SAFE_INTEGER`,
and one past it is a defect, which throws. The largest denominator a
cross makes is 200² × 4⁹ = 10,485,760,000 (design, D2).

```ts
export interface Fraction { readonly num: number; readonly den: number }
export function fraction(num: number, den: number): Fraction;
export function add(a: Fraction, b: Fraction): Fraction;
export function multiply(a: Fraction, b: Fraction): Fraction;
export function toNumber(f: Fraction): number;
/** The percentage 100 × f rounded to a whole number, half away from zero, in integer arithmetic. */
export function wholePercent(f: Fraction): number;
```

`wholePercent` works on the integers, `(200 × num + den) ÷ (2 × den)`
taken down for a positive fraction, never on `toNumber`: in floating
point 29/200 × 100 is 14.499999999999998 and would round to 14.

`cross.ts`. The recombination fraction, with its source in a comment
(research, section 6), and the two caps.

```ts
export const KIT_L_RECOMBINATION: Fraction;   // 27/100
export const MAX_CLASSES = 256;
export const MAX_SAMPLE = 10_000;
```

A genotype whose order is its phase, the one function that makes it,
and the parents, which throw a defect when the mother is not XX or the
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

The label of one item of a class, with its marks.

```ts
export type Mark = "dominanceAssumed" | "pairAssumed" | "dosageUnshown" | "independenceAssumed";

export type Label = { readonly marks: readonly Mark[] } & (
  | { readonly kind: "sex"; readonly sex: "female" | "male" }
  | { readonly kind: "x"; readonly alleles: readonly [OAllele, OAllele] | readonly [OAllele] } // O/o, O/Y
  | { readonly kind: "pair"; readonly locus: AutosomalLocus; readonly alleles: readonly [string, string] }
  | { readonly kind: "dash"; readonly locus: AutosomalLocus; readonly allele: string }
  | { readonly kind: "either"; readonly locus: AutosomalLocus; readonly pairs: readonly (readonly [string, string])[] }
);
```

The implementer types the allele strings by locus, as `loci.ts` does
for pairs; `string` here keeps the block short.

A class, the summary of an item out of focus, and the offspring.

```ts
export interface OffspringClass {
  /** Stable within a cross, "B:B/–|D:d/d"; the key of its row. */
  readonly key: string;
  /** One label per item in focus, in the order of the items. */
  readonly labels: readonly Label[];
  readonly probability: Fraction;
  /** With r = 1/2, when KIT and L are both in focus; otherwise null. */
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
  /** Some class's probability differs from its `independent`. */
  readonly linkageMatters: boolean;
}
```

The count of classes, for the screen to check before it asks; the
offspring, or the count when it passes the cap.

```ts
export function classCount(p: Parents, focus: ReadonlySet<FocusItem>, g: Grouping): number;

export type CrossError = { readonly kind: "tooManyClasses"; readonly count: number };
export function offspring(
  p: Parents, focus: ReadonlySet<FocusItem>, g: Grouping,
): Result<Offspring, CrossError>;
```

The sample's counts, one per class of `o`; a size that is not an
integer from 1 to `MAX_SAMPLE` is a defect.

```ts
export function sampleCounts(p: Parents, o: Offspring, size: number, seed: Seed): readonly number[];
```

The test; fewer than two classes is a defect.

```ts
export interface ChiSquare {
  readonly statistic: number;
  readonly df: number;
  readonly p: number;
  /** Some expected count is under 5 (Cochran's rule, research R94). */
  readonly smallExpected: boolean;
}
export function chiSquare(observed: readonly number[], expected: readonly Fraction[], size: number): ChiSquare;
```

## 3. The cases a reader might not expect

- **Nothing in focus** gives one class, every kitten, with probability 1,
  and every item in the summaries.
- **A daughter's and a son's O** are classes of the one item O; the sex
  in focus beside O adds nothing and is not counted twice.
- **A breed's genotype** comes in order of dominance; for a parent
  heterozygous at KIT and L that is a phase, the dominant alleles
  together. None of the 69 entries of `presets.json` is heterozygous at
  both.
- **An XXY kitten** is not made: the cross has no nondisjunction (design,
  D3).
- **Linkage that does not show**: a parent heterozygous at both KIT and
  L, and still `linkageMatters` false, when the grouping joins what the
  recombinants separate (section 4).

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
| S/w⁺ × S/w⁺ | KIT, dominance | S/S 1/4, S/w⁺ 1/2, w⁺/w⁺ 1/4: two classes of S (`genotype-and-reaction-norm.md`, section 1) |
| Sp/sp × Sp/sp | Sp, dominance | Sp/– 3/4 marked `dominanceAssumed` and `independenceAssumed`, sp/sp 1/4 marked `independenceAssumed` |
| S/w⁺ × w⁺/w<sup>g</sup> | KIT, dominance | S/w⁺ or S/w<sup>g</sup> 1/2 marked `pairAssumed`, w⁺/– 1/2 |
| I/i × I/i | I, dominance | I/– 3/4 marked `dosageUnshown`, i/i 1/4 |

Linkage, with r = 27/100; each parent's KIT and L pairs written in its
order, so S/w⁺ L/l is S L | w⁺ l:

| cross | focus, grouping | classes | `linkageMatters` |
|---|---|---|---|
| S/w⁺ L/l × w⁺/w⁺ l/l | KIT and L, genotype | S/w⁺ L/l 73/200, S/w⁺ l/l 27/200, w⁺/w⁺ L/l 27/200, w⁺/w⁺ l/l 73/200; each `independent` 1/4 | true |
| S/w⁺ l/L × w⁺/w⁺ l/l, the other phase | same | S/w⁺ L/l 27/200, S/w⁺ l/l 73/200, w⁺/w⁺ L/l 73/200, w⁺/w⁺ l/l 27/200 | true |
| S/w⁺ L/l × S/w⁺ L/l, both S L \| w⁺ l | KIT and L, genotype | w⁺/w⁺ l/l (73/200)² = 5,329/40,000, `independent` 1/16; S/S L/L the same | true |
| S/w⁺ L/l × w⁺/w⁺ L/L | KIT and L, dominance | S/w⁺ L/– 1/2, w⁺/w⁺ L/– 1/2 | false |
| same | KIT and L, genotype | S/w⁺ L/L 73/200, S/w⁺ L/l 27/200, w⁺/w⁺ L/L 27/200, w⁺/w⁺ L/l 73/200 | true |
| w⁺/w<sup>g</sup> L/l × w⁺/w⁺ l/l | KIT and L, dominance | w⁺/– L/l 1/2, w⁺/– l/l 1/2 | false |
| W/S L/l × W/W L/L | KIT and L, dominance | W/– L/– 1 | false |
| S/w⁺ L/l × w⁺/w⁺ l/l | KIT alone | S/w⁺ 1/2, w⁺/w⁺ 1/2; L's summary L/l 1/2, l/l 1/2 | false |
| S/w⁺ L/L × w⁺/w⁺ L/l | KIT and L, genotype | four classes of 1/4 | false |

The 73/200 is a parental chromosome, (1 − 27/100)/2. In the test cross
the father w⁺/w⁺ l/l always gives w⁺ l, so each class of kittens is one
gamete of the mother. In S/w⁺ L/l × w⁺/w⁺ L/L the father always gives w⁺
L, so a kitten is L/L when the mother gave L: S/w⁺ L/L from her parental
chromosome S L, w⁺/w⁺ L/L from her recombinant w⁺ L.

Representatives: W/w⁺ × w⁺/w⁺ at KIT, KIT out of focus and B in focus,
draws every class w⁺/w⁺; S/w⁺ L/l × w⁺/w⁺ l/l, KIT alone in focus,
draws S/w⁺ with L/l and w⁺/w⁺ with l/l.

Properties, with fast-check over random parents and focus: the classes'
probabilities sum to 1; `classCount` equals the length of `classes`;
each summary equals the Mendelian distribution of its unit computed
without linkage; each class's `independent` equals the product of the
two loci's own distributions; `linkageMatters` is true exactly when some
class's `probability` differs from its `independent`; the
representative of each class falls in it; `offspring` gives the error
exactly when the count passes 256; `multiply` and `add` agree with exact
arithmetic on random fractions up to the largest denominator.

At `wholePercent`: 29/200 → 15, 57/200 → 29, 113/200 → 57, 73/200 →
37, 27/200 → 14, 1/16 → 6, 1 → 100, 0 → 0.

At `sampleCounts`: the counts sum to the size; a fixed seed, parents,
focus and size give fixed counts, written in the test and checked in
Playwright in Chromium, Firefox and WebKit; the counts of a sample of
100 equal those of the first 100 kittens of a sample of 1,000 from the
same seed; over 10,000 kittens of the test cross S/w⁺ L/l (S L | w⁺ l)
× w⁺/w⁺ l/l, KIT and L in focus by genotype, each count within four
standard deviations of its expected count.

At `chiSquare`:
- observed 30, 10 against 3/4, 1/4 of 40: χ² = 0, df 1, p = 1,
  `smallExpected` false;
- observed 20, 20 against the same: χ² = 13.333, df 1, p ≈ 0.00026;
- observed 60, 15, 20, 5 against 9/16, 3/16, 3/16, 1/16 of 100: expected
  56.25, 18.75, 18.75, 6.25, χ² = 0.25 + 0.75 + 0.0833 + 0.25 = 1.333,
  df 3, p = 0.7212, `smallExpected` false;
- observed 7, 1 against 3/4, 1/4 of 8: expected 6 and 2, `smallExpected`
  true.

## 5. Decided points

Decided by the owner on 2 December 2026: r = 27/100, with linked results
shown as whole percentages and the range 0.14 to 0.38 in the screen's
note; Cochran's rule as reference R94 of the research, and the test
marked when an expected count is under 5; the chi-square test computed
by the core, `chiSquare`, against the expected proportions and, where
linkage matters, against the probabilities under independent
assortment, `independent` (design, section 8, decisions 5 to 7).

## 6. Not in this spec

- The words of the classes and of the marks, and the notation "B/–":
  the screen spec and `.claude/skills/coding/i18n.md`.
- Drawing a kitten from its representative: the chain, unchanged.
- A cross in a link: with the builder's link (design, section 8, decision 8).
- Linkage of other pairs: the research's pairs of the extended loci
  (section 6) wait for those loci.
