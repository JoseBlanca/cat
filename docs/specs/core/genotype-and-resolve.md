# Module spec: the genotype and the chain

This spec covers three modules of the core. Together they turn the
alleles a user chooses into the description of a cat that the names,
the explanation and the drawing are made from:
- `src/core/loci.ts`: the loci, their alleles, and the classes each
  locus's genotype falls into;
- `src/core/genotype.ts`: the genotype of one cat;
- `src/core/resolve.ts`: the chain that turns a genotype into a
  phenotype and the steps of its explanation.

Written on 1 December 2026. State: **draft**, on the branch
`design/architecture`. There is no code yet. It develops sections 1 to
4 of [`docs/architecture.md`](../../architecture.md), itself a draft
under review, and depends on no other spec.

The genetics comes from the research,
[`docs/research/cat-coat-genetics-research.md`](../../research/cat-coat-genetics-research.md),
which overrides the domain spec,
[`docs/specs/cat-coat-genetics-spec.md`](../cat-coat-genetics-spec.md),
where the two differ.

Where this spec departs from the domain spec:
- the C locus has the classes of the research's table 2.2, not three;
- silver acts on orange areas according to A: cameo tabby with A/-, red
  smoke with a/a (research, section 2.1, row 7);
- under W the eyes are not a free draw (research, section 2.1, row 1);
- KIT is one locus with four alleles, gloving included (**Open 1**);
- `resolve` gives no colour values and no grade of white
  (`docs/architecture.md`, section 1).

## 1. The loci and their alleles (`loci.ts`)

### What it holds

Each locus has a type whose values are its alleles. The type is made
from a constant array in order of dominance, most dominant first. An
allele's id is its symbol in ASCII, with the superscript run together.
The wild-type mark `+` is not part of the id; the wild type is flagged
in `src/data/loci.json`.

| locus | ids, in order of dominance | symbols | wild type | source |
|---|---|---|---|---|
| O | `O`, `o` | O, o | `o` | research 1.1 |
| A | `A`, `a` | A, a | `A` | research 1.1 |
| B | `B`, `b`, `bl` | B, b, b<sup>l</sup> | `B` | research 1.1 |
| C | `C`, `cb`, `cs`, `c` | C, c<sup>b</sup>, c<sup>s</sup>, c | `C` | research 1.1, 1.2 C |
| D | `D`, `d` | D, d | `D` | research 1.1 |
| I | `I`, `i` | I, i | `i` | research 1.1 |
| T | `TM`, `tb` | T<sup>M</sup>, t<sup>b</sup> | `TM` | research 1.1 |
| Ti | `TiA`, `Ti` | Ti<sup>A</sup>, Ti<sup>+</sup> | `Ti` | research 1.2 Ti |
| Sp | `Sp`, `sp` | Sp, sp | `sp` | domain spec, Locus reference |
| KIT | `W`, `S`, `w`, `wg` | W, S, w<sup>+</sup>, w<sup>g</sup> | `w` | research 1.1, 1.2 KIT |
| L | `L`, `l` | L, l | `L` | research 1.1 |

Notes on what the table leaves out:
- **C.** c<sup>2</sup>, the second albino allele, is left out: the
  research treats it as the same as c, since both are null alleles.
  Mocha, c<sup>m</sup>, is left out of v1 (**Open 1**).
- **Ti.** Ti<sup>A</sup> stands for either loss-of-function allele of
  *DKK4*, C63Y or A18V. The help will name both (**Open 1**).
- **KIT.** The order is W > S > w<sup>+</sup> > w<sup>g</sup> (research,
  section 1.1). Salmiak, w<sup>sal</sup>, is left out of v1
  (**Open 1**).
- **Sp.** The research marks it "unknown gene, possibly several", and
  the status in `loci.json` says so.

O is the only X-linked locus; the other ten are autosomal.

```ts
export const AUTOSOMAL_LOCI = ["A", "B", "C", "D", "I", "T", "Ti", "Sp", "KIT", "L"] as const;
export type AutosomalLocus = (typeof AUTOSOMAL_LOCI)[number];
export type LocusId = AutosomalLocus | "O";

export const O_ALLELES = ["O", "o"] as const;
export type OAllele = (typeof O_ALLELES)[number];
// … one constant and one type for each locus, as in the table …

/** The allele type of each locus, keyed by locus id. */
export type AlleleOf = {
  O: OAllele; A: AAllele; B: BAllele; C: CAllele; D: DAllele; I: IAllele;
  T: TAllele; Ti: TiAllele; Sp: SpAllele; KIT: KitAllele; L: LAllele;
};

/** The alleles of each locus at run time, in order of dominance. */
export const ALLELES: { readonly [L in LocusId]: readonly AlleleOf[L][] };
```

### The classes within a locus

The two alleles of one locus give a class, by dominance, codominance or
an allelic series. This is the first of the two levels of the chain:
interaction between alleles of one gene. The second, between genes, is
section 3. Each class table is written with `satisfies`, so that it
covers every unordered pair of its locus.

| locus | genotype | class |
|---|---|---|
| A | A/– | `agouti` |
|   | a/a | `nonAgouti` |
| B | B/– | `black` |
|   | b/b, b/b<sup>l</sup> | `chocolate` |
|   | b<sup>l</sup>/b<sup>l</sup> | `cinnamon` |
| C | C/– | `full` |
|   | c<sup>b</sup>/c<sup>b</sup>, c<sup>b</sup>/c | `sepia` |
|   | c<sup>b</sup>/c<sup>s</sup> | `mink` |
|   | c<sup>s</sup>/c<sup>s</sup>, c<sup>s</sup>/c | `point` |
|   | c/c | `albino` |
| D | D/– | `dense` |
|   | d/d | `dilute` |
| I | I/– | `silver` |
|   | i/i | `none` |
| T | T<sup>M</sup>/– | `mackerel` |
|   | t<sup>b</sup>/t<sup>b</sup> | `blotched` |
| Ti | Ti<sup>A</sup>/Ti<sup>A</sup> | `ticked` |
|    | Ti<sup>A</sup>/Ti<sup>+</sup> | `tickedResidual` |
|    | Ti<sup>+</sup>/Ti<sup>+</sup> | `none` |
| Sp | Sp/– | `spotted` |
|    | sp/sp | `none` |
| KIT | W/W | `white` (two copies) |
|     | W/– other | `white` (one copy) |
|     | S/S | `spottingHigh` |
|     | S/w<sup>+</sup>, S/w<sup>g</sup> | `spottingLow` (**Open 2** for S/w<sup>g</sup>) |
|     | w<sup>g</sup>/w<sup>g</sup> | `gloves` |
|     | w<sup>+</sup>/w<sup>+</sup>, w<sup>+</sup>/w<sup>g</sup> | `none` |
| L | L/– | `short` |
|   | l/l | `long` |

Where these classes come from:
- **C**: the research's table 2.2. It says that c<sup>b</sup>/c and
  c<sup>s</sup>/c "behave like" the homozygotes. That they are slightly
  lighter is the classical expectation, but the research marks it
  UNVERIFIED, so the class is the same.
- **Ti**: the semidominance is in the research, section 1.2, Ti.
- **KIT**: W/W and W/– are kept apart because the colour of the eyes
  depends on the dose (research, section 2.1, row 1).

## 2. The genotype (`genotype.ts`)

### What it holds

The shape decided by the owner on 1 December 2026
(`docs/architecture.md`, section 2):
- the autosomes are one pair per autosomal locus;
- the sex chromosomes are a union on the karyotype, which fixes how many
  X chromosomes carry an allele at O;
- every pair is ordered by parent of origin, the mother's allele first.

```ts
export type Pair<X> = readonly [maternal: X, paternal: X];

export type Autosomes = { readonly [L in AutosomalLocus]: Pair<AlleleOf[L]> };

export type XChromosome = { readonly O: OAllele };

export type SexChromosomes =
  | { readonly karyotype: "XX";  readonly x: readonly [maternal: XChromosome, paternal: XChromosome] }
  | { readonly karyotype: "XY";  readonly x: readonly [maternal: XChromosome] }
  | { readonly karyotype: "XXY"; readonly x: readonly [XChromosome, XChromosome] };

export type Genotype = { readonly autosomes: Autosomes; readonly sexChromosomes: SexChromosomes };
```

An XXY cat's extra X can come from either parent, so its two X
chromosomes carry no claim of origin.

### The functions

The sex, read from the karyotype: a Y makes a male.
```ts
export function sexOf(g: Genotype): "female" | "male";
```

The same genotype with each autosomal pair, and the X chromosomes of an
XX or XXY cat, put in order of dominance, for showing, comparing and
grouping. It is idempotent, so `canonical(canonical(g))` equals
`canonical(g)`.
```ts
export function canonical(g: Genotype): Genotype;
```

The genotype that is wild type at every locus, for the given karyotype:
a short-haired brown mackerel tabby, the builder's first cat.
```ts
export function wildType(karyotype: "XX" | "XY" | "XXY"): Genotype;
```

Two genotypes are equal when every allele is equal, in order. Comparing
`canonical` forms gives equality without phase.
```ts
export function sameGenotype(a: Genotype, b: Genotype): boolean;
```

Reading a genotype from outside the code, a preset or a link, is
`readGenotype`. Its input format is the link format, so it belongs to
the spec of the link (`docs/architecture.md`, section 8), not to this
one.

## 3. The chain (`resolve.ts`)

### What it does

`resolve` takes a genotype and gives its phenotype, plus the steps that
explain it, one per rule of the chain. It takes no seed: the same
genotype always gives the same result (`docs/architecture.md`, invariant
8). What a user would see go wrong if it were wrong:
- a cat whose colour does not follow its alleles;
- a pattern shown on a solid black;
- a tortoiseshell male with no XXY;
- steps listed in an order that teaches the epistasis backwards.

The loci are evaluated in the order of the research, section 2.3. The
classes come from section 1 of this spec. In the rules, an
**area** is the part of the coat made by one clone: all of the coat, or
one of a tortoiseshell's two kinds of patch.

1. **Orange.** The X chromosomes are the **clones**, the lines of
   pigment cells with one X active (`docs/architecture.md`, section 4):
   - XY: one clone;
   - XX or XXY, both X chromosomes the same at O: one clone;
   - XX or XXY with O/o: two clones, an orange one first, then a
     non-orange one.

   The orange state is `full`, `none` or `tortie` (research, section
   1.2, O; domain spec, Edge cases, for XXY).
2. **TYR class.** The class of C is computed here, before KIT, because
   it forces the eyes even of a white cat. It forces blue for `point`,
   aqua for `mink`, gold for `sepia`, and pale blue for `albino`
   (research, table 2.2).
3. **KIT.** A `white` class makes the coat white, and the coat steps
   after it are marked hidden (research, section 2.1, row 1).
4. **Albino.** C class `albino` makes the coat white. When KIT has
   already made it white, the coat has both causes (research, section
   2.1, row 2).
5. **Pigments.** The type of eumelanin comes from the B class. Dense or
   dilute comes from the D class, and applies to both pigments: black
   becomes blue, chocolate lilac, cinnamon fawn, red cream (domain spec,
   Colour palette).
6. **Pattern.** It is always computed, even when it will not show
   (research, section 2.1, row 5):
   - Ti class `ticked` gives `ticked`, and `tickedResidual` gives
     `tickedResidual`: ticked body, bars on legs and tail;
   - otherwise the T class gives `mackerel` or `blotched`;
   - Sp class `spotted` turns `mackerel` into `spotted`, and leaves
     `blotched` as it is.

   The domain spec says Sp acts on mackerel (Genotype-to-phenotype
   resolution, step 6). That spotted patterns can also come from
   blotched is a breeders' claim the research marks UNVERIFIED (section
   1.2, Sp), so it is not modelled.
7. **Pattern visibility.** For each area: an orange area always shows
   the pattern, since O acts downstream of ASIP (research, section 2.1,
   row 4). A non-orange area shows it when A is `agouti` and hides it
   when A is `nonAgouti`.
8. **Silver.** When I is `silver`, the effect is `silver` with A
   `agouti` and `smoke` with `nonAgouti`. It is the same in every area,
   since A is the same in every area: cameo tabby on an orange area with
   A/–, red smoke with a/a (research, section 2.1, row 7). Otherwise
   `none`.
9. **Colourpoint.** The TYR class of step 2 applies to the whole coat,
   both pigments (research, section 2.1, row 9). The darkening of black
   to "seal" or "sable" belongs to the palette and the names, not to the
   phenotype.
10. **White spotting.** The KIT class `spottingLow`, `spottingHigh`,
    `gloves` or `none`. The grade itself is drawn later, by `realize`.
11. **Hair length.** The L class.
12. **Eyes.** The colour forced by step 2, if any. Otherwise, under KIT
    `white`, the dose of W, from which `realize` draws with weights
    (**Open 3**). Otherwise free: the user's choice (domain spec, Colour
    palette, Eyes).

The steps of the explanation are listed in this order, with one change:
the step of the TYR class is shown as the colourpoint step, 9, and the
eyes as step 12, so that a white cat reads "white because of *KIT*",
then "eyes blue because of *TYR*" (research, section 2.3). Every step is
listed for every cat, including one that changes nothing, such as I
`none`. That way the student sees that each locus was read.

### The TypeScript interface

The phenotype is a coat, the eyes, the sex and the steps. A white coat
still carries the coloured coat it hides, which the steps marked hidden
describe. It is what the cat passes on, and the explanation shows it.

```ts
export type Eumelanin = "black" | "chocolate" | "cinnamon";
export type Pattern = "mackerel" | "blotched" | "spotted" | "ticked" | "tickedResidual";
export type Restriction = "full" | "sepia" | "mink" | "point";
export type WhiteSpotting = "none" | "gloves" | "spottingLow" | "spottingHigh";
export type Silver = "none" | "silver" | "smoke";

/** One line of pigment cells: one active X. */
export type Clone = { readonly orange: boolean; readonly patternVisible: boolean };

export type ColouredCoat = {
  readonly kind: "coloured";
  readonly clones: readonly [Clone] | readonly [Clone, Clone];
  readonly orangeState: "none" | "full" | "tortie";
  readonly eumelanin: Eumelanin;
  readonly dilute: boolean;
  readonly agouti: boolean;
  readonly pattern: Pattern;
  readonly silver: Silver;
  readonly restriction: Restriction;
  readonly whiteSpotting: WhiteSpotting;
  readonly longHair: boolean;
};

export type WhiteCoat = {
  readonly kind: "white";
  readonly causes: readonly ["kit"] | readonly ["albino"] | readonly ["kit", "albino"];
  readonly hidden: ColouredCoat;
  readonly longHair: boolean;
};

export type Eyes =
  | { readonly kind: "forced"; readonly colour: "blue" | "aqua" | "gold" | "paleBlue"; readonly by: "TYR" }
  | { readonly kind: "kitWhite"; readonly dose: 1 | 2 }
  | { readonly kind: "free" };

export type Phenotype = {
  readonly sex: "female" | "male";
  readonly karyotype: "XX" | "XY" | "XXY";
  readonly coat: ColouredCoat | WhiteCoat;
  readonly eyes: Eyes;
  readonly steps: readonly Step[];
};
```

A white coat keeps `longHair` outside `hidden`, because a white
long-haired cat looks long-haired.

Each step is one kind with its facts, never a sentence; the words are
the screen's (`.claude/skills/coding/i18n.md`). Every step has the same
three common fields:
- `loci`: the loci it read;
- `stops`: whether it ends the coat chain;
- `hidden`: whether an earlier step already ended it.

```ts
type StepBase = { readonly loci: readonly LocusId[]; readonly stops: boolean; readonly hidden: boolean };

export type Step = StepBase & (
  | { readonly kind: "orange"; readonly karyotype: "XX" | "XY" | "XXY"; readonly state: "none" | "full" | "tortie" }
  | { readonly kind: "kitWhite"; readonly dose: 1 | 2 }
  | { readonly kind: "albino" }
  | { readonly kind: "pigments"; readonly eumelanin: Eumelanin; readonly dilute: boolean }
  | { readonly kind: "pattern"; readonly pattern: Pattern; readonly decidedBy: "Ti" | "T" | "Sp" }
  | { readonly kind: "patternVisibility"; readonly agouti: boolean; readonly orangeShowsPattern: boolean }
  | { readonly kind: "silver"; readonly silver: Silver }
  | { readonly kind: "colourpoint"; readonly restriction: Restriction }
  | { readonly kind: "whiteSpotting"; readonly whiteSpotting: WhiteSpotting }
  | { readonly kind: "hairLength"; readonly longHair: boolean }
  | { readonly kind: "eyes"; readonly eyes: Eyes }
);

/** The phenotype of a genotype, and the steps that explain it. Never throws. */
export function resolve(g: Genotype): Phenotype;
```

`orangeShowsPattern` is true when the cat has an orange area. It lets
the screen say "the orange patches still show their stripes" on an a/a
tortoiseshell.

### The cases a reader might not expect

- **An XXY cat** is male, and resolves at O as a female: an O/o XXY cat
  is a tortoiseshell male. That it is sterile belongs to the cross.
- **A white cat with KIT W and c/c** has both causes. Its eyes are
  forced pale blue by TYR, since step 2 runs before KIT.
- **W with c<sup>s</sup>/c<sup>s</sup>** is white with forced blue eyes,
  the research's own example (section 2.3).
- **A red male a/a** shows the pattern, since orange areas always do. A
  red a/a cat whose markings are fainter is a breeders' observation
  (research, section 2.1, row 4) and is not in the phenotype.
- **Silver on a tortoiseshell**: a/a gives a smoke tortoiseshell, A/–
  a silver torbie, from the single `silver` field (research, section
  2.1, row 7).
- **Ti<sup>A</sup>/Ti<sup>A</sup> on a/a**: the pattern is `ticked` and
  hidden in the non-orange area, like any pattern (research, section
  2.1, row 5).
- **Colourpoint on a red cat** gives a red (flame) point: the
  restriction acts on both pigments (research, section 2.1, row 9).
- **Gloves under S.** S is dominant over w<sup>g</sup>, so S/w<sup>g</sup>
  is spotted, not gloved (**Open 2**).

## 4. How it is verified

All with Vitest, at the exported functions.

- **The classes, row by row.** One test per row of the class table of
  section 1, at `resolve`, through the field of the phenotype that the
  class sets, with every other locus wild type.
- **The research's rows.** One test per row of the research's section
  2.1 that changes a rule, with the genotype it names and the expected
  coat, eyes and step kinds. For example, W/w<sup>+</sup> with
  c<sup>s</sup>/c<sup>s</sup> gives a white coat, `causes: ["kit"]`,
  eyes forced blue by TYR, and a `kitWhite` step with `stops: true`,
  followed by steps marked hidden.
- **The domain spec's naming table** (Phenotype naming), at `resolve`:
  each genotype gives the phenotype fields its name is made from. For
  example, a/a B/B D/D O/o S/w<sup>+</sup> in an XX cat gives two
  clones, `orangeState: "tortie"`, both pigments dense, `agouti: false`
  and `whiteSpotting: "spottingLow"`. The name itself is checked in the
  naming spec.
- **The clones**: O/Y, o/Y, O/O, o/o, O/o and O/o with XXY give one,
  one, one, one, two and two clones, with the orange clone first.
- **`canonical`**: idempotent; b/B becomes B/b; an XX cat o/O becomes
  O/o; phase is lost and nothing else.
- **Over all genotypes.** There are 1,312,200 unordered autosomal
  genotypes (3⁷ × 6 × 10 × 10), times 8 combinations of the sex
  chromosomes. Running all of them is probably too slow for every run of
  the tests, but that has not been measured. So:
  - every locus is run through all its pairs, with all the other loci
    held at each of a few fixed backgrounds (wild type, a/a, W/w);
  - 10,000 random genotypes from a fixed seed are run, with fast-check
    if the owner takes it (`docs/architecture.md`, Open 5), otherwise
    with the core's generator.

  On each genotype: `resolve` does not throw; the steps come in the
  order of section 3; every step after a step that stops is marked
  hidden and none before it is; the result equals a second call;
  `resolve(g)` and `resolve(canonical(g))` are equal.

## 5. Open points

1. **The alleles offered in v1** (`docs/architecture.md`, Open 1;
   research, open questions 1, 3 and 4). Meanwhile, as recommended
   there: one Ti<sup>A</sup>, gloving in KIT, no mocha and no salmiak.
   Each other answer adds or removes an allele in the table of section 1
   and rows in the class tables. Adding mocha also needs its
   heterozygote classes, which the research could not find (table 2.2,
   UNVERIFIED rows).
2. **S/w<sup>g</sup>.** No source in the research gives the phenotype of
   a cat with one S and one gloving allele. The rule above,
   `spottingLow`, follows from the order of dominance the research
   gives, W > S > w<sup>+</sup> > w<sup>g</sup>; it is reasoned, not
   observed. The alternative is spotting low with gloved paws as well.
   Recommended: keep `spottingLow`, and have the help say that the
   combination is not described in the literature.
3. **Eyes under W** (`docs/architecture.md`, Open 2; research, open
   question 5). Meanwhile, as written: forced by TYR when TYR forces
   them, otherwise the dose of W, from which `realize` draws. The
   weights themselves belong to the spec of `realize`, since the
   research gives no numbers for them.

## 6. Not in this spec

- **`realize`, the individual**: the grade of white, eyes under W, the
  eye colour the user chose. These get their own spec, with the
  distributions of the research, section 4.5.
- **Names and EMS codes**: the naming spec.
- **The cross**: the cross spec, which uses `Genotype` and the
  ordering by parent of origin.
- **`readGenotype` and the format of the link**:
  `docs/specs/core/genotype-link.md`.
- **Colours, seal and sable, the patches of a tortoiseshell**:
  `src/render` and `src/data/palette.json`.
- **The words of the steps**: the screen spec of the builder.
