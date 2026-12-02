# Module spec: the genotype and the reaction norm

This spec covers three modules of the core. Together they turn the
alleles a user chooses into the **reaction norm** of a cat: what its
genes give when they interact, everything the genotype decides and the
ranges within which chance still decides the rest. The term is the one
of quantitative genetics, the set of phenotypes one genotype gives
across environments (`docs/architecture.md`, section 1). The names, the
explanation and the drawing are made from it, or from the phenotype made
from it:
- `src/core/loci.ts`: the loci, their alleles, and the classes each
  locus's genotype falls into;
- `src/core/genotype.ts`: the genotype of one cat;
- `src/core/reactionNorm.ts`: the chain that turns a genotype into its
  reaction norm and the steps of its explanation.

Written on 1 December 2026. State: **approved** by the owner on 1 December 2026,
after revision by the spec-reviewer (two rounds) and first-reader
subagents. On 1 December 2026 the owner renamed the concepts
(`docs/architecture.md`, section 1): what this spec called the
phenotype, made by `resolve` in `resolve.ts`, is the reaction norm, made
by `reactionNorm` in `reactionNorm.ts`, and the karyotype is the
sex-chromosome complement. The code was renamed to match the same day
(`src/core/reactionNorm.ts`, `reactionNorm`; commit `9eee39a`), as the session after the
reviews of the live builder recorded on 1 December 2026.
It is built on the branch `core-chain`
(`docs/plans/core-chain.md`). It develops sections 1 to 4 of
[`docs/architecture.md`](../../architecture.md), approved the same day, and depends on no other spec.

The genetics comes from the research,
[`docs/research/cat-coat-genetics-research.md`](../../research/cat-coat-genetics-research.md),
which overrides the domain spec,
[`docs/specs/cat-coat-genetics-spec.md`](../cat-coat-genetics-spec.md),
where the two differ.

Where this spec departs from the domain spec:
- **The C locus has five classes, not four.** The research's table 2.2
  adds c<sup>b</sup>/c and c<sup>s</sup>/c.
- **Silver on orange areas follows A**: cameo tabby with A/–, red smoke
  with a/a. The domain spec had one "cameo" (research, section 2.1, row
  7).
- **The eyes of a white cat follow its genotype**, where the domain spec
  had a free random draw (research, section 2.1, row 1).
- **KIT is one locus with four alleles**, W, S, w<sup>+</sup> and
  gloving w<sup>g</sup> (**Open 1**). W and S are two insertions at the
  same site of the same gene, *KIT* (research, section 1.2, KIT), so a
  cat has two of the four, never a W pair and an S pair.
- **`reactionNorm` gives no colour values and no grade of white.** The
  colours belong to the drawing. The grade is drawn from the environment
  by `phenotype`, within the range the reaction norm gives
  (`docs/architecture.md`, section 1).

**Reading the TypeScript**, for the owner. A `type` names a shape of
data. `"a" | "b"` is a union: the value is one of those strings, as an
enum in Rust. `{ readonly kind: "x"; … }` is a record whose fields
cannot be changed after it is made. A union of records that share a
field `kind` is Rust's enum with data, and code must handle every
`kind`. `as const` makes a constant array whose values become a type.

## 1. The loci and their alleles (`loci.ts`)

### What it holds

Each locus has a type whose values are its alleles. The type is made
from a constant array in order of dominance, most dominant first.

An allele's id is its symbol in ASCII, with the superscript run
together. A superscript `+` is written `wt` (`docs/architecture.md`,
section 2). Where the domain spec marks the wild type with a trailing
`+`, as in A<sup>+</sup> or o<sup>+</sup>, the mark is not part of the
symbol; the wild type is flagged in `src/data/loci.json`.

| locus | ids, in order of dominance | symbols | wild type | source |
|---|---|---|---|---|
| O | `O`, `o` | O, o | `o` | research 1.1 |
| A | `A`, `a` | A, a | `A` | research 1.1 |
| B | `B`, `b`, `bl` | B, b, b<sup>l</sup> | `B` | research 1.1 |
| C | `C`, `cb`, `cs`, `c` | C, c<sup>b</sup>, c<sup>s</sup>, c | `C` | research 1.1, 1.2 C |
| D | `D`, `d` | D, d | `D` | research 1.1 |
| I | `I`, `i` | I, i | `i` | research 1.1 |
| T | `TM`, `tb` | T<sup>M</sup>, t<sup>b</sup> | `TM` | research 1.1 |
| Ti | `TiA`, `Tiwt` | Ti<sup>A</sup>, Ti<sup>+</sup> | `Tiwt` | research 1.2 Ti |
| Sp | `Sp`, `sp` | Sp, sp | `sp` | domain spec, Locus reference |
| KIT | `W`, `S`, `wwt`, `wg` | W, S, w<sup>+</sup>, w<sup>g</sup> | `wwt` | research 1.1, 1.2 KIT |
| L | `L`, `l` | L, l | `L` | research 1.1 |

Notes on the table:
- **C.** c<sup>2</sup>, the second albino allele, is left out: the
  research treats it as the same as c, since both are null alleles.
  Mocha, c<sup>m</sup>, is left out of v1 (**Open 1**).
- **Ti.** Ti<sup>A</sup> stands for either loss-of-function allele of
  *DKK4*, C63Y or A18V (research, section 1.2, Ti). The help will name
  both (**Open 1**).
- **KIT.** The order is W > S > w<sup>+</sup> > w<sup>g</sup> (research,
  section 1.1). Salmiak, w<sup>sal</sup>, is left out of v1
  (**Open 1**).
- **Sp.** Its dominance, Sp > sp, is **assumed**: the domain spec marks
  it so, and the research lists the locus as "unknown gene, possibly
  several" (sections 1.1 and 1.2, Sp). `loci.json` carries both marks,
  and the screen shows them.

O is the only X-linked locus; the other ten are autosomal.

```ts
export const AUTOSOMAL_LOCI = ["A", "B", "C", "D", "I", "T", "Ti", "Sp", "KIT", "L"] as const;
export type AutosomalLocus = (typeof AUTOSOMAL_LOCI)[number];
export type LocusId = AutosomalLocus | "O";

export const O_ALLELES = ["O", "o"] as const;
export type OAllele = (typeof O_ALLELES)[number];
// … one constant and one type for each locus, as in the table …

/** The allele type of each locus, keyed by locus id. */
export interface AlleleOf {
  O: OAllele; A: AAllele; B: BAllele; C: CAllele; D: DAllele; I: IAllele;
  T: TAllele; Ti: TiAllele; Sp: SpAllele; KIT: KitAllele; L: LAllele;
}

/** The alleles of each locus at run time, in order of dominance. */
export const ALLELES: { readonly [L in LocusId]: readonly AlleleOf[L][] };
```

### The classes within a locus

The two alleles of one locus give a class, by dominance, codominance or
an allelic series. This is the first of the two levels of the chain:
how the alleles of one gene interact. The second level, how genes
interact, is section 3. Each class table is declared to cover every
pair of its locus's alleles. If an allele is added, the compiler lists
the pairs the table is missing and refuses to build.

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
| Sp | Sp/– | `spotted` (dominance assumed) |
|    | sp/sp | `none` |
| KIT | W/– | `white` |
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
- **KIT**: W/W, W/S, W/w<sup>+</sup> and W/w<sup>g</sup> share one class
  for the coat. The eyes need the pair itself, which the reaction norm keeps
  (section 3, Eyes).

## 2. The genotype (`genotype.ts`)

### What it holds

The shape decided by the owner on 1 December 2026
(`docs/architecture.md`, section 2):
- the autosomes are one pair per autosomal locus;
- the sex chromosomes are a union on the **sex-chromosome complement**,
  the set of sex chromosomes the cat carries, XX, XY or XXY, which fixes
  how many X chromosomes carry an allele at O;
- every pair is ordered by parent of origin, the mother's allele first.

```ts
export type Pair<X> = readonly [maternal: X, paternal: X];
/** Two alleles of a locus with no claim of origin: a canonical pair. */
export type Alleles<X> = readonly [X, X];   // declared in loci.ts, which also uses it
export type Complement = "XX" | "XY" | "XXY";

export type Autosomes = { readonly [L in AutosomalLocus]: Pair<AlleleOf[L]> };

export interface XChromosome { readonly O: OAllele }

export type SexChromosomes =
  | { readonly complement: "XX";  readonly x: readonly [maternal: XChromosome, paternal: XChromosome] }
  | { readonly complement: "XY";  readonly x: readonly [maternal: XChromosome] }
  | { readonly complement: "XXY"; readonly x: readonly [XChromosome, XChromosome] };

export interface Genotype { readonly autosomes: Autosomes; readonly sexChromosomes: SexChromosomes }
```

An XXY cat's extra X can come from either parent, so its two X
chromosomes carry no claim of origin.

### The functions

The sex, from the complement: a Y makes a male.
```ts
export function sexOf(c: Complement): "female" | "male";
```

The same genotype with each autosomal pair, and the two X chromosomes of
an XX or XXY cat, put in order of dominance, for showing, comparing and
grouping. Applying it twice gives the same result as applying it once.
```ts
export function canonical(g: Genotype): Genotype;
```

The genotype that is wild type at every locus, for a complement: a
short-haired brown mackerel tabby, the builder's first cat.
```ts
export function wildType(c: Complement): Genotype;
```

Two genotypes are equal when every allele is equal, in order. Comparing
the `canonical` forms gives equality that ignores which parent each
allele came from.
```ts
export function sameGenotype(a: Genotype, b: Genotype): boolean;
```

Reading a genotype from outside the code, a preset or a link, is
`readGenotype`. Its input format is the link format, so it belongs to
the spec of the link (`docs/architecture.md`, section 8), not to this
one.

## 3. The chain (`reactionNorm.ts`)

### What it does

`reactionNorm` takes a genotype and gives its reaction norm, plus the
steps that explain it, one per rule of the chain. The steps belong to
the reaction norm: they say how the genes interact, dominance within a
locus and epistasis between loci. The reaction norm holds everything the
genotype decides, and, where chance still decides, the range it decides
within: the class of white spotting, from which the grade of white is
drawn, and the KIT pair of a white cat, from which its eyes are drawn.
The draws themselves are made by `phenotype`, from the environment
(`docs/specs/core/phenotype.md`). `reactionNorm` takes no seed: the same
genotype always gives the same result (`docs/architecture.md`, invariant
8). If it were wrong, a user would see:
- a cat whose colour does not follow its alleles;
- a pattern shown on a solid black;
- a tortoiseshell male with no XXY;
- steps in an order that teaches the epistasis backwards.

The rules use two words:
- A **clone** is a line of pigment cells in which one X chromosome is
  active. A cat has one clone per distinct X at O: one for a male, and
  one for a female whose two X carry the same allele. An O/o female has
  two clones, because one X is silenced at random in each cell line
  early in development (research, section 1.2, O). The same holds for
  an O/o XXY male, which is why he is a tortoiseshell (research,
  section 4.2: XXY is one of the known causes of tortoiseshell males,
  with chimeras).
- An **area** is the part of the coat made by one clone: the whole coat,
  or one of a tortoiseshell's two kinds of patch.

The loci are evaluated in the order of the research, section 2.3. The
TYR class is computed before KIT because it can force the eyes of a
white cat. The steps are then listed in this order, which is the
order of the explanation:

1. **KIT.** A W allele makes the coat white: no pigment cells reach the
   skin (research, section 1.2, KIT). The step stops the coat.
2. **Albino.** C class `albino` makes the coat white: the pigment cells
   are there, but have no working enzyme (research, section 2.1, row 2).
   The step stops the coat. When KIT has already made it white, the
   coat has both causes, and this step is shown as the second one, also
   with `stops: true` (decided on 1 December 2026 while building it).
3. **Orange.** The orange state is `none`, `full` or `tortie`, from the
   X chromosomes: one O makes a male orange, O/O a female, and O/o a
   tortoiseshell (research, section 1.2, O; domain spec, Edge cases,
   for XXY).
4. **Pigments.** The type of eumelanin comes from the B class. Dense or
   dilute comes from the D class, and applies to both pigments: black
   becomes blue, chocolate lilac, cinnamon fawn, red cream (domain spec,
   Colour palette).
5. **Pattern.** It is always computed, even when it will not show
   (research, section 2.1, row 5).
   - Ti class `ticked` gives `ticked`, and `tickedResidual` gives
     `tickedResidual`: ticked body, bars on legs and tail.
   - Otherwise the T class gives `mackerel` or `blotched`.
   - Then Sp class `spotted` turns `mackerel` into `spotted`, and leaves
     `blotched` as it is. The domain spec says Sp acts on mackerel
     (Genotype-to-phenotype resolution, step 6). That spots can also
     come from blotched is a breeders' claim the research marks
     UNVERIFIED (section 1.2, Sp), so it is not modelled.

   The step keeps the T and Sp classes even when Ti or T hides them, so
   the explanation can say "t<sup>b</sup>/t<sup>b</sup> is there, but
   Ticked hides it". That is epistasis between Ti and T.
6. **Pattern visibility.** For each area: an orange area always shows
   the pattern, since O acts downstream of ASIP (research, section 2.1,
   row 4). A non-orange area shows it when A is `agouti` and hides it
   when A is `nonAgouti`.
7. **Silver.** When I is `silver`, the effect is `silver` with A
   `agouti` and `smoke` with `nonAgouti`. It is the same in every area,
   since A is the same in every area: cameo tabby on an orange area with
   A/–, red smoke with a/a (research, section 2.1, row 7). Otherwise
   `none`.
8. **Colourpoint.** The TYR class applies to the whole coat, both
   pigments: a red colourpoint is a red (flame) point (research, section
   2.1, row 9). Turning black into "seal" or "sable" belongs to the
   palette and the names, not to the reaction norm.
9. **White spotting.** The KIT class `spottingLow`, `spottingHigh`,
   `gloves` or `none`. KIT is read here a second time, for its other
   effect. W stops pigment cells from reaching any of the skin. S stops
   them from reaching part of it, beginning with the belly and paws
   (domain spec, Stochastic traits). The class is the range; the grade
   itself is drawn from the environment by `phenotype`.
10. **Hair length.** The L class.
11. **Eyes.** In order:
    - when the TYR class forces a colour, that colour: blue for `point`,
      aqua for `mink`, pale blue for `albino`, and gold for `sepia` on a
      coloured cat (research, table 2.2; for a white cat, **Open 4**);
    - otherwise, under KIT `white`, the KIT pair, from which `phenotype`
      draws with the environment (**Open 3**);
    - otherwise free: no locus of the model decides. Iris colour
      outside these loci is polygenic (domain spec, Colour palette,
      Eyes; research, table 2.2), and `phenotype` gives one fixed
      colour, gold (changed by the owner on 1 December 2026 from a
      colour the user chose).

    TYR can force the eyes of a white cat because the two loci act on
    different things. W decides whether pigment cells reach the iris.
    TYR decides whether any pigment cell can make pigment. A cat with
    c<sup>s</sup>/c<sup>s</sup> has blue eyes with or without W. That
    is the research's example, "white because of *KIT* … but eyes blue
    because of *TYR*" (section 2.3).

**Every step is listed for every cat**, the eleven in this order, each
with its facts, including a step that changes nothing, such as KIT
w<sup>+</sup>/w<sup>+</sup> or I `none`. That way the student sees that
each locus was read.

**`stops` and `hidden`.** When step 1 or step 2 makes the coat white,
it has `stops: true`. Steps 3 to 9 then have `hidden: true`: they
describe the colour the white coat hides, which is what the cat passes
on to its kittens. Steps 1, 2, 10 and 11 are never hidden. Step 2 shows
a second cause of white, step 10 the hair, which a white cat shows,
and step 11 the eyes.

**Which carried alleles show, `allelesInView(norm, locus)`.** The
builder's panel and the gene pages ask the reaction norm which alleles
a cat carries at a locus and whether each shows; the function reads
the steps alone, never the genotype. Its causes are those of
`docs/specs/ui/genotype-editor.md`, section 7, "Shows or hidden":
dominance, W, c/c, the epistasis within the pattern, and orange. Since
2 December 2026 it also hides B in a coat that is orange all over, A in
one without silver, and T and Sp in a Ti<sup>A</sup>/Ti<sup>+</sup>
cat, the three cases in which the chain gave the same plan for the
pairs and the panel still said "in this cat"; and a cat with W and c/c
shows both, white for two reasons, each enough alone (research,
section 2.1, rows 2 and 5; section 11.3, O). Each case has its test.

Each allele it gives carries three more facts, since 2 December 2026,
decided by the owner:

```ts
/** How sure the research is of what an answer says beyond "in this cat" and "hidden". */
export type InViewMark = "inferred" | "suggested" | "shown";

export interface AlleleInView<L extends LocusId> {
  readonly allele: AlleleOf[L];
  /** Whether the allele shows in the coat; false when it is hidden. */
  readonly shows: boolean;
  /**
   * Whether the allele, hidden in the coat, changes the odds of blue
   * eyes: the partner of W in W/w+, W/S and W/w^g, when the eyes step
   * leaves the eyes to the KIT pair (`eyes.kind` is `kitWhite`).
   */
  readonly changesEyeOdds: boolean;
  /**
   * Whether the allele, hidden in the coat, acts on the eyes: C in a cat
   * with W whose eyes the eyes step leaves to the KIT pair (`eyes.kind`
   * is `kitWhite`), since C keeps TYR from forcing them.
   */
  readonly actsOnEyes: boolean;
  /**
   * `suggested` with `changesEyeOdds` (research, section 11.2, KIT;
   * `docs/specs/data/gene-pages.md`, Decision 14); `shown` with
   * `actsOnEyes` (research, section 11.3, KIT, "W hides all coat loci,
   * not TYR's effect on eyes"); `inferred` for an allele of B hidden by
   * a coat orange all over and by no white coat (research, section 11.3,
   * O); null otherwise.
   */
  readonly mark: InViewMark | null;
}
```

The flag is read from the eyes step, which names the KIT pair the
phenotype draws the eyes from, so the reaction norm still holds no
probability; that the partner W gives other odds than the others is
`phenotype.json`'s `eyesUnderW.byPartner`, and a test checks that the
two agree. `shows` keeps its meaning, the coat: an allele with
`changesEyeOdds` or `actsOnEyes` is hidden in the coat, and the two are
the exceptions to the property that an allele marked hidden does not
change the plan (`docs/specs/ui/genotype-editor.md`, section 7, "How it
is verified", and "C under W acts on the eyes"). `actsOnEyes` is read
from the eyes step too: C, when `eyes.kind` is `kitWhite`; not
c<sup>b</sup> in a white sepia, whose eyes are left to KIT for want of
data (section 5, point 4).

### The TypeScript interface

The coat's colour is shared by a coloured coat and by what a white
coat hides:

```ts
export type Eumelanin = "black" | "chocolate" | "cinnamon";
export type Pattern = "mackerel" | "blotched" | "spotted" | "ticked" | "tickedResidual";
export type TyrClass = "full" | "sepia" | "mink" | "point" | "albino";
export type Restriction = Exclude<TyrClass, "albino">;
export type WhiteSpotting = "none" | "gloves" | "spottingLow" | "spottingHigh";
/** The white spotting of a white coat's hidden colour: masked under W. */
export type HiddenWhiteSpotting = WhiteSpotting | "maskedByW";
/** An eye colour that TYR forces. */
export type ForcedEyeColour = "blue" | "aqua" | "gold" | "paleBlue";
export type Silver = "none" | "silver" | "smoke";

/** Orange, with the size of a tortoiseshell's patches. */
export type Orange =
  | { readonly kind: "none" }
  | { readonly kind: "full" }
  | { readonly kind: "tortie";
      readonly patchSize: "small" | "large";
      readonly patchSizeCertainty: "unverified" };

/** What sets the colour of the coat, before white. */
export interface CoatColour {
  readonly orange: Orange;
  readonly eumelanin: Eumelanin;
  readonly dilute: boolean;
  readonly agouti: boolean;
  readonly pattern: Pattern;
  readonly silver: Silver;
}
```

The patch size is `large` when the coat has white spotting, `spottingLow`
or `spottingHigh`, and `small` otherwise, gloves included. The values
name sizes, not coats, so that the naming code cannot take the word
"calico" from this field, which carries an UNVERIFIED mark a name must
not inherit. Gloves stay `small`: white on the
paws alone is too little white for the domain spec's reasoning about
fewer clones. In the hidden coat of a white cat it follows the same
rule, and is `small` under W, where the spotting is `maskedByW`; it is
never drawn there. That calico patches are larger
is the domain spec's claim (Stochastic traits); the research marks it
UNVERIFIED (executive summary, item 18), and the field carries that
mark. `planCat` reads it and decides nothing itself
(`docs/architecture.md`, section 1).

A coloured coat adds the TYR class, the white spotting and the hair.
The field is `tyr` on every coat, coloured or white, and in the
colourpoint step, with one name so that `"full"`, full colour, is never
read as "fully restricted".
A white coat keeps what it hides:
- the TYR class, which may be `albino`;
- the white spotting, or `maskedByW` when the cat has W. A W/S cat
  carries S, and the KIT step's alleles say so; but the spotting of a
  coat that is all white has no value of its own.

```ts
export type ColouredCoat = CoatColour & {
  readonly kind: "coloured";
  readonly tyr: Restriction;
  readonly whiteSpotting: WhiteSpotting;
  readonly longHair: boolean;
};

/** A white coat, typed by its cause, so that the hidden colour cannot disagree with it. */
export type WhiteCoat =
  | WhiteOf<readonly ["kit"], Restriction, "maskedByW">
  | WhiteOf<readonly ["albino"], "albino", WhiteSpotting>
  | WhiteOf<readonly ["kit", "albino"], "albino", "maskedByW">;

interface WhiteOf<C, T extends TyrClass, S extends HiddenWhiteSpotting> {
  readonly kind: "white";
  readonly causes: C;
  readonly hidden: CoatColour & { readonly tyr: T; readonly whiteSpotting: S };
  readonly longHair: boolean;
}
```

The eyes, and the reaction norm. The sex is not a field: it is
`sexOf(complement)`, so the two cannot disagree. The areas are not a
field either: `areas` makes them from the coat colour, so they cannot
disagree with the orange state.

```ts
export type Eyes =
  | { readonly kind: "forced"; readonly colour: ForcedEyeColour; readonly by: "TYR" }
  | { readonly kind: "kitWhite"; readonly kit: readonly ["W", KitAllele] }   // canonical, so W first; phenotype draws
  | { readonly kind: "free" };

export interface ReactionNorm {
  readonly complement: Complement;
  readonly coat: ColouredCoat | WhiteCoat;
  readonly eyes: Eyes;
  readonly steps: Steps;
}

export interface Area { readonly orange: boolean; readonly patternVisible: boolean }

/** The areas of a coat: one, or two for a tortoiseshell, the orange one first. */
export function areas(c: CoatColour): readonly [Area] | readonly [Area, Area];
```

Each step is one kind with its facts, never a sentence; the words are
the screen's (`.claude/skills/coding/i18n.md`). Every step has `loci`,
the loci it read; `alleles`, the canonical pair of each of those loci
(the alleles of the X chromosomes for O), so that the screen can say
"b/b<sup>l</sup> is chocolate because b is dominant over b<sup>l</sup>"
without reading the genotype (`docs/architecture.md`, invariant 10);
and `hidden`, which is the literal `false` for the
four steps that are never hidden. Steps 1 and 2 also have `stops`,
true when the step makes the coat white. The steps are a tuple, a fixed
list of eleven, so a missing or extra step does not compile. The
objects with a `kind` stay `type`, since they are unions or
intersections; plain shapes are `interface`, as
`.claude/skills/coding/typescript.md` asks.

```ts
/** The canonical pairs of the loci a step read; O as the alleles of the X chromosomes. */
export type StepAlleles =
  { readonly [L in AutosomalLocus]?: Alleles<AlleleOf[L]> } & { readonly O?: readonly OAllele[] };

interface Base<K extends string, H extends boolean = boolean> {
  readonly kind: K; readonly loci: readonly LocusId[]; readonly alleles: StepAlleles; readonly hidden: H;
}

export type Steps = readonly [
  Base<"kit", false> & { readonly stops: boolean },
  Base<"albino", false> & { readonly stops: boolean },
  Base<"orange"> & { readonly complement: Complement; readonly orange: Orange["kind"] },
  Base<"pigments"> & { readonly eumelanin: Eumelanin; readonly dilute: boolean },
  Base<"pattern"> & { readonly pattern: Pattern; readonly ti: "ticked" | "tickedResidual" | "none";
                      readonly t: "mackerel" | "blotched"; readonly sp: "spotted" | "none" },
  Base<"patternVisibility"> & { readonly agouti: boolean; readonly hasOrangeArea: boolean },
  Base<"silver"> & { readonly silver: Silver },
  Base<"colourpoint"> & { readonly tyr: TyrClass },
  Base<"whiteSpotting"> & { readonly whiteSpotting: HiddenWhiteSpotting },
  Base<"hairLength", false> & { readonly longHair: boolean },
  Base<"eyes", false> & { readonly eyes: Eyes },
];

/** The reaction norm of a genotype, and the steps that explain it. Never throws. */
export function reactionNorm(g: Genotype): ReactionNorm;
```

`stops` of steps 1 and 2 is true exactly when that step's cause makes
the coat white, so step 2 needs no separate `albino` flag.
`hasOrangeArea` is true when the coat has an orange area at all; it lets
the screen say "the orange patches still show
their stripes" on an a/a tortoiseshell. The loci of each step are, in
order: `KIT`; `C`; `O`; `B, D`; `Ti, T, Sp`; `A`; `I, A`; `C`; `KIT`;
`L`; `C, KIT`.

### The cases a reader might not expect

- **An XXY cat** is male, and is evaluated at O as a female. An O/o XXY cat
  is a tortoiseshell male. That he is sterile belongs to the cross.
- **W with c/c** is white for both reasons, `causes: ["kit", "albino"]`,
  and its eyes are forced pale blue by TYR.
- **W with c<sup>s</sup>/c<sup>s</sup>** is white with eyes forced blue.
- **A red a/a male** shows the pattern, since orange areas always do.
  Fainter markings on red a/a cats are a breeders' observation
  (research, section 2.1, row 4), not in the reaction norm (**Open 5**).
- **Silver on a tortoiseshell**: a/a gives a smoke tortoiseshell, A/–
  a silver torbie (research, section 2.1, row 7).
- **Ti<sup>A</sup>/Ti<sup>A</sup> on a/a**: the pattern is `ticked`, and
  hidden in the non-orange area like any pattern (research, section 2.1,
  row 5).
- **S/w<sup>g</sup>** is spotted, not gloved (**Open 2**).

## 4. How it is verified

All with Vitest, at the exported functions.

**The first test**: `reactionNorm(wildType("XY"))` gives:
- a coloured coat: orange `none`, black, not dilute, agouti, mackerel,
  silver `none`, tyr `full`, white spotting `none`, short hair;
- eyes `free`;
- the eleven steps in order, with `stops: false` and `hidden: false`
  throughout.

**The classes, row by row.** One test per row of the class table of
section 1, at `reactionNorm`, with every other locus wild type. Each
checks the field of the reaction norm that the class sets.

**The research's rows**, each at `reactionNorm`, all in an XY cat with every
locus not named wild type, unless the row says otherwise:

| research 2.1 row | genotype | expected |
|---|---|---|
| 1 | W/w<sup>+</sup>, c<sup>s</sup>/c<sup>s</sup> | white, causes `["kit"]`; eyes forced blue; step 1 `stops`, steps 3–9 hidden, 2, 10 and 11 not |
| 1 | W/w<sup>+</sup> | white; eyes `kitWhite` with the pair W/w<sup>+</sup> |
| 1 | W/w<sup>+</sup>, c<sup>b</sup>/c<sup>s</sup> | white; eyes forced aqua |
| 1 | W/w<sup>+</sup>, c<sup>b</sup>/c<sup>b</sup> | white; eyes `kitWhite` with the pair W/w<sup>+</sup>, not forced gold (**Open 4**) |
| 2 | W/w<sup>+</sup>, c/c | white, causes `["kit", "albino"]`; eyes forced pale blue; step 2 `stops: true`, not hidden |
| 2 | c/c | white, causes `["albino"]`; hidden TYR class `albino` |
| 4 | O/Y, a/a | orange `full`; one area, orange, pattern visible |
| 5 | Ti<sup>A</sup>/Ti<sup>A</sup>, a/a | pattern `ticked`; one area, pattern not visible |
| 5 | Ti<sup>A</sup>/Ti<sup>A</sup>, t<sup>b</sup>/t<sup>b</sup> | pattern `ticked`; pattern step `t: "blotched"` |
| 7 | XX, O/o, I/i, a/a | orange `tortie`, silver `smoke`; two areas, the orange one with its pattern visible |
| 7 | XX, O/o, I/i | silver `silver` (a silver torbie) |
| 9 | O/Y, c<sup>s</sup>/c<sup>s</sup> | orange `full`, tyr `point`; eyes forced blue |

**The domain spec's naming table** (Phenotype naming), at `reactionNorm`:
each genotype gives the fields of the reaction norm its name is made from. For
example, XX a/a B/B D/D O/o S/w<sup>+</sup> gives orange `tortie` with
patch size `large`, both pigments dense, `agouti: false` and white
spotting `spottingLow`. The names themselves are checked in the naming
spec.

**The X chromosomes.** The eight combinations of complement and O alleles
in canonical form: XY with O or o; XX with O/O, O/o or o/o; XXY with
O/O, O/o or o/o. At `areas(reactionNorm(g).coat)`, these give one area each,
except O/o in XX and in XXY, which give two, the orange area first. The
same eight under W/w<sup>+</sup>, at `areas(reactionNorm(g).coat.hidden)`,
give the same areas.

**`canonical`**: applying it twice equals applying it once; b/B becomes
B/b; an XX cat with o/O becomes O/o; nothing but the order changes.

**Over many genotypes.** There are 1,312,200 canonical autosomal
genotypes (3⁷ × 6 × 10 × 10), times the eight combinations above. The
test:
- runs every pair of every locus against three backgrounds: wild type,
  a/a, and W/w<sup>+</sup>;
- runs 100,000 genotypes drawn from a fixed seed, with fast-check, which
  the owner took (`docs/architecture.md`, section 15, point 5).

On each genotype:
- `reactionNorm` does not throw;
- the steps come in the order of section 3;
- steps 3 to 9 are hidden exactly when step 1 or 2 stops;
- a second call gives an equal result;
- `reactionNorm(g)` equals `reactionNorm(canonical(g))`.

The full run of all genotypes is timed when the code exists. If it
takes under a minute, it joins every test run; if longer, it becomes a
script of its own, run before a release. Measured on 1 December 2026:
100.7 s for 10,497,600 genotypes on an Apple M5 Pro, Node 26.13.1 (119.5 s
once the step facts and the reversed pairs were checked too), so
it is `scripts/full-run.ts`, run by `npm run test:full`.

## 5. Decided points

These were open in the draft. The owner took every recommendation on 1
December 2026, so "done meanwhile" below is the decision.

1. **The alleles offered in v1** (`docs/architecture.md`, Open 1;
   research, open questions 1, 3 and 4). Meanwhile, as recommended
   there: one Ti<sup>A</sup>, gloving in KIT, no mocha and no salmiak.
   Each other answer adds or removes an allele in the table of section 1
   and rows in the class tables. Mocha also needs the classes of its
   heterozygotes, which the research could not find (table 2.2, rows
   marked UNVERIFIED).
2. **S/w<sup>g</sup>.** The research says only that S is "presumably
   dominant to both" w<sup>+</sup> and w<sup>g</sup>, and marks it
   UNVERIFIED (executive summary, item 12). The options:
   - `spottingLow`, as for S/w<sup>+</sup>;
   - spotting low with gloved paws as well.

   Recommended, and done meanwhile: `spottingLow`, with the help saying
   the combination is not described in the literature.
3. **Eyes under W** (`docs/architecture.md`, Open 2; research, open
   question 5). The options:
   - the domain spec's free random draw among blue, odd-eyed and gold;
   - the research's rule: forced by TYR when TYR forces them, otherwise
     drawn with weights that depend on the KIT pair, more blue for W/W.

   Recommended, and done meanwhile: the research's rule. The weights
   belong to the spec of `phenotype`; the research gives no numbers for
   them, so they will be marked illustrative.
4. **The eyes of a white sepia cat**, W with c<sup>b</sup>/c<sup>b</sup>.
   The research gives the eyes of white cats with c<sup>s</sup>,
   c<sup>b</sup>/c<sup>s</sup> and c/c, and nothing for sepia. Table
   2.2's gold is the eye of a sepia cat without W. The options:
   - gold, forced by TYR as in a coloured sepia cat;
   - not forced, drawn by the KIT pair like a full-colour white cat.

   Recommended, and done meanwhile: not forced, because the research
   gives no data for sepia under W, and a forced gold would claim
   something it does not.
5. **Fainter markings on red a/a cats**, a breeders' observation the
   research found no data for (section 2.1, row 4). The options:
   - leave it out of v1;
   - a cosmetic choice labelled "breeders' observation".

   Recommended, and done meanwhile: leave it out.

## 6. Not in this spec

- **`phenotype`, the phenotype**: the grade of white and the eyes under
  W, drawn from the environment, and the fixed gold of eyes no locus
  decides. They have their own spec, `docs/specs/core/phenotype.md`,
  with the distributions of the research, section 4.5.
- **Names and EMS codes**: the naming spec.
- **The cross**: the cross spec, which uses `Genotype` and the order by
  parent of origin. `canonical` returns a `Genotype` whose pairs are in
  dominance order, and the compiler cannot tell it from one whose pairs
  are in parental order. So a cross with linkage must take a type that
  marks a genotype whose phase is known, which that spec defines
  (found by the api review of 1 December 2026).
- **`readGenotype` and the format of the link**:
  `docs/specs/core/genotype-link.md`.
- **Colours, seal and sable, where the patches of a tortoiseshell fall**:
  `src/render` and `src/data/palette.json`.
- **The words of the steps**: the screen spec of the builder.

## 7. Added by piece 1: changing the sex-chromosome complement

Added on 1 December 2026 by the builder's first piece
(`docs/specs/ui/genotype-editor.md`). It changes this approved spec, so
the owner **approved** it with the specs of the piece on 1 December 2026. The
spare X is not carried by the link of piece 3: a reload loses it, which
changes only what the next change from XY keeps. A user who changes the sex chromosomes in the builder
must not lose the allele of an X: an O/o female made XY and then XX
again is O/o again. So a male carries, outside the genotype, the second
X he would have, the **spare X**, which the page holds, and one function
of `genotype.ts` makes the change:

```ts
/** The genotype with complement `c`, and the spare X to keep. */
export function withComplement(
  g: Genotype, c: Complement, spare: XChromosome | null,
): { readonly genotype: Genotype; readonly spare: XChromosome | null };
```

- to the same complement: `g` unchanged, and the spare kept only when
  the complement is XY, null otherwise;
- from XX or XXY to XY: the first X is kept, and the second becomes the
  spare;
- from XY to XX or XXY: the second X is the spare, or a copy of the first
  when there is none, so a red male becomes a red female and not a
  tortoiseshell; the spare becomes null;
- between XX and XXY: both X are kept; the spare becomes null;
- the autosomes are never touched;
- the spare of the result is null whenever the result is not XY, so a
  female or XXY cat never carries one (revised on 1 December 2026 after
  the api review of the code, to agree with the genotype editor's spec).

An XXY cat's two X chromosomes carry no claim of origin, so the X it
keeps on becoming XY sits in the `maternal` slot without being
maternal. A cross that reads phase must not trust that slot after such a
change; the cross spec says how.

Verified in Vitest with literal genotypes: XX O/o to XY gives O/Y with
the spare o; that, back to XX, gives O/o and the spare null; XY O/Y with
no spare to XX gives O/O; XX O/o to XXY gives O/o/Y; XXY O/o to XY and
back to XXY gives O/o; the autosomes of
each result equal those of the input.
