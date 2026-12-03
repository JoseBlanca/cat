# Module spec: the phenotype (`phenotype`) and the seeded generator

`phenotype` turns a reaction norm into one cat, its **phenotype**. The
**reaction norm** is what the genes give when they interact: everything
the genotype decides, and the ranges within which chance still decides
the rest (`genotype-and-reaction-norm.md`). The site teaches phenotype =
reaction norm + environment, and the **environment** is what the model
leaves to the seed: developmental noise and the genes it does not model.
The screen calls it "chance and genes we don't model" / "el azar y genes
que no modelamos". Given as a seed, it draws, within the ranges of the
norm:
- the grade of white of a cat with S, which the migration of the pigment
  cells from the neural crest decides (research, section 9.10), and to
  which other loci contribute, since the grade is a "noisy, overlapping"
  function of the genotype at KIT (section 4.5);
- the eyes of a cat white by W, which the same migration to the iris
  decides, beside polygenic effects: Geigy et al. 2007 found a major gene
  for deafness and blue iris, with heritabilities of deafness and blue
  iris of 0.55 and 0.75 (research, section 4.1);
- the warmth of the coat, from a cool greyish to a warm reddish tone,
  in the banded ground of a tabby and in orange, which depends on many
  genes the model leaves out: rufism is polygenic (research, section 7,
  problem 12). Added by the owner's decision of 2 December 2026
  (section 1, "The warmth of the coat").

The patches of a tortoiseshell, drawn by `planCat` from the same seed,
come from chance alone, the random inactivation of an X.

The type keeps the name `Environment`, the term of phenotype = reaction
norm + environment, in the sense of quantitative genetics, where the
residual of a model includes the genes it leaves out (**Open 2**: rename
it `Residual`). Where no locus decides the colour of the eyes, the cat
has one fixed colour, gold. Iris colour depends there on genes the
builder does not model, so the builder draws one colour for it and
leaves it out of the seed; the
builder does not offer a choice of what its loci do not decide (decided
by the owner on 1 December 2026, after trying the first screen; the
user's choice of copper, gold, green or hazel, a "genetic background",
was the earlier design).

The names (piece 2) and the drawing (`docs/specs/render/plan-cat.md`)
are made from the phenotype. Two cats with the same genotype and
different seeds can differ, in what the core gives, only in the grade of
white of a cat with S, in the eyes of a cat made white by W, and in the
warmth of a coat that shows phaeomelanin.

Written on 1 December 2026. State: **revised** on 1 December 2026, after
the spec-reviewer and first-reader passes, and **approved** by the owner
on 1 December 2026; **revised and approved by the owner** on 1 December 2026, after the third to fifth revisions, for the removal of the genetic background. On 1 December 2026 the owner renamed the concepts: what this
spec called the individual, made by `realize`, is the phenotype, made by
`phenotype`; what it called the phenotype is the reaction norm; the
seed is the environment. **Amended by the owner's decision of 2
December 2026**: the environment also draws the warmth of the coat
(section 1, "The warmth of the coat"; sections 2 to 5), so that nearly
every cat leaves something to chance. **Amended by the owner's decision
of 3 December 2026**, and the amendment approved by the owner the same
day: the weights of the grade
of white are widened so that every amount of white allows one copy of S
and two (section 1, "The grade of white"; section 8, what the builder
draws differently), for the genotype finder
([`docs/designs/genotype-finder.md`](../../designs/genotype-finder.md),
section 11, point 1). It develops section 1 of
[`docs/architecture.md`](../../architecture.md) ("Environment" and
"Phenotype") and section 13 (what turns a seed
into a cat), and "The seeded generator" of
`.claude/skills/coding/core.md`. It depends on the approved
[`genotype-and-reaction-norm.md`](genotype-and-reaction-norm.md), whose
`ReactionNorm`, `Eyes` and `WhiteSpotting` it reads. Modules:
`src/core/rng.ts`, `src/core/phenotype.ts`; data:
`src/data/phenotype.json`.

The **grade of white** is the breeders' scale from 1, a few white hairs,
to 10, almost all white (domain spec, Stochastic traits).

**The eyes, by name.** The reaction norm says what decides the eyes
(approved spec, section 3, step 11): `forced`, TYR sets the colour;
`kitWhite`, the cat is white by W and TYR forces nothing, so the eyes
are drawn from the environment; `free`, no locus of the model decides.
The phenotype says what this cat's eyes are: `forced`, `fixed` (gold,
where no locus decides) or `drawnUnderW`. These six names are used in every spec of piece 1.

## 1. What the environment draws, and the eyes

Decided by the owner, or by the session within the owner's delegation,
on 1 December 2026, unless marked open.

### The grade of white

The reaction norm gives the range, the class of white spotting; the
environment draws the grade within it. Drawn for a coloured coat whose
white spotting is `spottingLow`
(S/w<sup>+</sup>, S/w<sup>g</sup>) or `spottingHigh` (S/S), from
overlapping distributions, one per class, as the research recommends:
the amount of white is "a noisy, overlapping function of genotype", from
pedigree data of about 45,000 Siberians without DNA genotypes (research,
section 4.5; R18). The research's shape is S/w<sup>+</sup> with its mode
at grades 2 to 4 and a tail to 7, and S/S with its mode at 6 to 9 and a
tail down to 3. The weights give that shape, with the tails widened on
3 December 2026 to every grade, and are **illustrative**: no study gives
the distribution of grades per genotype.

**The tails, widened by the owner's decision of 3 December 2026.** Each
row gives every grade a weight above zero, so that no amount of white
says one copy of S or two: S/S a small tail at grades 1 to 5, S/w<sup>+</sup>
one at grades 8 to 10. The research's data overlap further than the
shape above: in David et al. 2014, 2 of 42 S/S cats had no white
(research 11.2), and a harlequin, an assumed S/S, crossed with a cat
with no white gave 13.2% van or harlequin kittens in Górska et al. 2022,
where S/S would give none (research 4.5). Two constraints chose the new
weights, so that the cats a user has already seen change as little as
possible:
- **the S/S tail is taken from grades 1 to 5 alone**, 17 in all as
  before: grades 6 to 10 keep their weights, so every seed whose S/S cat
  had grade 6 or more keeps it;
- **the S/w<sup>+</sup> tail is taken from grades 6 and 7 alone**, 16 in
  all as before: grades 1 to 5 keep their weights, so every seed whose
  S/w<sup>+</sup> cat had grade 5 or less keeps it, and the shares of
  the three classes for names are unchanged.

Each grade also has a **target share** of the coat that is white, which
the drawing is calibrated to (`plan-cat.md`, section 3), and a **class
for the names**, from the three groups of Górska et al. 2022: under 25%
white (`low`), 25% to 50% (`bicolour`), 50% and over (`high`, van and
harlequin) (research, section 4.5). Piece 2 names the cat from the class;
this table is where it lives.

The shares and classes were set by the session within the owner's
delegation on 1 December 2026, and are illustrative. Two constraints
fixed them:
- **S/w<sup>+</sup> is mostly bicolour**, as the domain spec has it
  ("S/s ~0–50% white (bicolour)", Locus reference) and Górska's groups
  assume: with the weights below, 26% of S/w<sup>+</sup> cats are `low`,
  58% `bicolour` and 16% `high`; of S/S cats, 4% are `low`, 13%
  `bicolour` and 83% `high` (0%, 17% and 83% before 3 December 2026).
- **No grade whitens the top of the head or the tail**, which a van keeps
  (domain spec, Stochastic traits). On the artwork's map they lie at
  about 0.96 and 1.0, and a threshold of 0.95 whitens 80.6% of the coat
  (0.97: 82.8%; 1.00: 89.1%; measured by the spec review on 1 December
  2026). So grade 10 is 80%.

| grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| `spottingLow`, weight | 8 | 18 | 24 | 20 | 14 | 8 | 4 | 2 | 1 | 1 |
| `spottingHigh`, weight | 2 | 2 | 2 | 3 | 8 | 17 | 20 | 20 | 17 | 9 |
| target share of white, % | 8 | 18 | 28 | 37 | 46 | 54 | 61 | 67 | 74 | 80 |
| class for names | `low` | `low` | `bicolour` | `bicolour` | `bicolour` | `high` | `high` | `high` | `high` | `high` |

Each row of weights sums to 100, so a weight reads as a percentage. In
`spottingLow`, 62% of cats fall in grades 2 to 4; in `spottingHigh`, 74%
in grades 6 to 9; every grade is reached by both. Until 3 December 2026
the rows were `spottingLow` 8, 18, 24, 20, 14, 10, 6, 0, 0, 0 and
`spottingHigh` 0, 0, 3, 5, 9, 17, 20, 20, 17, 9, and only grades 3 to 7
were reached by both. The shares are illustrative too.

No grade is drawn for:
- `gloves` (w<sup>g</sup>/w<sup>g</sup>): white on the paws only, the
  same for every seed, decided by the owner on 1 December 2026;
- `none`;
- a white coat, whose spotting is masked by W or not seen under c/c.

### The eyes of a white cat by W

Drawn when the reaction norm's eyes are `kitWhite`. W hinders the
pigment cells on their way to the iris as it does on their way to the
skin, so whether an iris gets pigment is developmental noise, the
environment, within odds that the KIT pair sets. Blue eyes are much more
frequent in W/W cats than in W/w<sup>+</sup> cats: odds of blue irises
77 times those of a reference group for W/W, and 4.7 times for
W/w<sup>+</sup> (David et al. 2014, R17; research, executive summary,
item 15, and section 4.1). The research's rule is "W/W: mostly blue or
odd; W/w+: mostly gold/green, sometimes blue" (section 2.1, row 1).

The draw has three outcomes: both eyes blue, odd eyes (one blue), and
neither blue. The research does not say what the reference group of the
odds ratios is. If both ratios are against the same group, the odds of
a blue eye in W/W are 77 / 4.7 ≈ 16 times those in W/w<sup>+</sup>. The
weights below give 17 (any blue eye: 88% against 30%, odds 7.3 against
0.43), and are **illustrative**.

| KIT pair | both blue | odd | neither blue |
|---|---|---|---|
| W/W | 70 | 18 | 12 |
| W/S, W/w<sup>+</sup>, W/w<sup>g</sup> | 18 | 12 | 70 |

W/S and W/w<sup>g</sup> take the weights of W/w<sup>+</sup> (**Open 1**).
For odd eyes, which eye is blue is drawn, each side with weight 1. A
non-blue eye is gold, as below.

### The eyes where no locus decides

Gold, both eyes, when the reaction norm's eyes are `free`, and for a
non-blue eye under W. Iris colour outside the loci of the model, copper
to green, is polygenic (domain spec, Polygenic and unresolved traits;
research, table 2.2, "polygenic (gold, green, copper)"), and the model
does not include those genes, so it shows one colour and says so (the
builder's screen, its notes). Gold is the domain spec's default
(Colour palette, Eyes).

### The warmth of the coat

Decided by the owner on 2 December 2026. The warmth of the coat is how
red its yellow-red pigment, phaeomelanin, looks: from a cool, greyish
tone to a warm, reddish one. It shows in the two places a coat shows
phaeomelanin, the banded hairs of the ground of a tabby, and orange
(and cream). The domain spec calls it rufism, "Warmth of orange and
tabby ground tones. Polygenic", and proposed to leave it out or give it
a cosmetic slider (Polygenic and unresolved traits); the research
confirms that rufism is polygenic (section 7, problem 12). Since its
genes are not in the model, it belongs to the environment, as the
grade of white does, and is not a choice of the user, as the colour of
the eyes is not.

The **warmth** is a level from 1, the coolest, to 5, the warmest, drawn
with equal weights, 20 each, from the stream `"warmth"`. The five
levels and their equal weights are **illustrative**: no study measures
how rufism is distributed, so the levels only span the range, from a
cool grey-brown tabby to a warm rufous brown one, the two ends the
owner chose against two reference photographs on 2 December 2026. Level 3 is the colour of the domain
spec's palette. Which colour each level is belongs to the drawing
(`plan-cat.md`, section 2).

It is drawn for a coloured coat that shows phaeomelanin and has no
silver: a coat with an orange area, or a non-orange coat that is
agouti, its pattern shown or ticked. It is not drawn, and the
phenotype's warmth is `none`, for:
- a white coat;
- a non-orange a/a coat, which shows eumelanin alone;
- a coat with I, silver or smoke: silver acts more strongly on
  phaeomelanin, "so the red parts become very pale" (research, section
  2.1, row 7), and the warm tinge some silvers keep, "tarnish", is left
  out by the domain spec (Polygenic and unresolved traits).

The draw takes the first value of its own stream, so it leaves every
other draw as it was: for a seed already drawn, the grade of white, the
eyes, the patches and the edge of the white are the same as before the
warmth was added (section 2).

### Forced eyes

When the reaction norm's eyes are `forced`, both eyes take that colour:
blue for TYR class `point`, aqua for `mink`, pale blue for `albino`,
gold for `sepia` on a coloured cat (approved spec, section 3, step 11).


## 2. The seeded generator (`rng.ts`)

- **A seed** is an integer from 0 to 2³² − 1. It is not shown on the
  page since the owner's decision after phase 6 of the builder, 1
  December 2026: the four small cats under the builder's cat, each with
  a seed of its own, stand for it (the builder's screen spec, section 9,
  2 December 2026, in place of the re-roll button), and the link of the
  builder's piece 3 will carry the main cat's seed (corrected by the
  session after the reviews of the live builder, 1 December 2026). It is
  the whole environment, `Environment = { seed }`: what the model leaves
  to the seed, developmental noise and the genes it does not model.
- **The generator** is mulberry32 (domain spec, Stochastic traits),
  written with `Math.imul` and `>>>`. Its state is one 32-bit integer.
- **A stream** is a generator for one purpose. Its state is
  `fmix32((seed ^ fnv1a(purpose)) >>> 0)`: the 32-bit FNV-1a hash of the
  purpose's label (offset 0x811C9DC5, prime 0x01000193, over its
  characters, all ASCII), xor the seed, through the final mix of
  MurmurHash3 (shifts 16, 13, 16; multipliers 0x85EBCA6B, 0xC2B2AE35),
  so that neighbouring seeds give unrelated streams. A draw added to one
  purpose changes nothing that another stream gives (`core.md`, "A
  stream for each purpose").
- **The purposes, and every draw made from them**, in order:

  | purpose | draws | spec |
  |---|---|---|
  | `"whiteGrade"` | 1st value: the grade | here |
  | `"eyes"` | 1st value: the outcome; 2nd, for odd eyes: the blue side | here |
  | `"tortiePatches"` | the blobs of a tortoiseshell | `plan-cat.md` |
  | `"whiteEdge"` | 1st value: the noise seed of the edge of the white of a graded cat | `plan-cat.md` |
  | `"warmth"` | 1st value: the level of warmth (added on 2 December 2026) | here |
  | `"litter"` | the kittens of a cross | the cross, later |

- **A weighted draw** takes integer weights with total *T* and one value
  *r*, and gives the first index whose running sum of weights exceeds
  `Math.floor(r * T / 2**32)`. *r* × *T* stays below 2⁵³ for *T* up to
  2²⁰, and dividing by a power of two is exact, so every engine gives the
  same index. **An integer in [0, *n*)**, such as the noise seed with
  *n* = 10,000, is `Math.floor(r * n / 2**32)` the same way. No
  `Math.sin`, `exp`, `log` or `pow` lies on any path from a seed to an
  outcome (`core.md`).

```ts
/** A seed: an integer in [0, 2**32). */
export type Seed = number;
export function isSeed(n: number): n is Seed;

/** What a stream is used for; each gives values independent of the others. */
export type Purpose = "whiteGrade" | "eyes" | "tortiePatches" | "whiteEdge" | "warmth" | "litter";

/** A generator of 32-bit unsigned integers. Each call advances it. */
export interface Stream { next(): number }

/** The stream of a seed for one purpose. Throws on a value that is not a Seed: a defect. */
export function stream(seed: Seed, purpose: Purpose): Stream;

/** A number in [0, 1): the next value divided by 2**32. */
export function nextUnit(s: Stream): number;

/** An integer in [0, n), from the next value, without floating-point rounding. */
export function nextBelow(s: Stream, n: number): number;

/** The index drawn with integer weights; throws when no weight is positive. */
export function weightedIndex(s: Stream, weights: readonly number[]): number;
```

A `Stream` is the one mutable object of the core. It lives inside the
call that made it and is never stored or returned in a result.

## 3. The data file, `src/data/phenotype.json`

The tables of section 1, the ranges the environment draws from, with
their certainty and sources. They are data because they are
illustrative numbers to be tuned (`core.md`). Changing
any number gives another cat for a seed already shared, so the file has a
`version`, raised with each such change, which the link of piece 3 ties
to its own version `v` (`docs/architecture.md`, section 13).

```json
{
  "version": 3,
  "whiteGrade": {
    "certainty": "illustrative",
    "sources": ["R17", "R18", "research 4.5", "research 11.2"],
    "spottingLow":  [8, 18, 24, 20, 14, 8, 4, 2, 1, 1],
    "spottingHigh": [2, 2, 2, 3, 8, 17, 20, 20, 17, 9],
    "share":        [8, 18, 28, 37, 46, 54, 61, 67, 74, 80],
    "nameClass":    ["low", "low", "bicolour", "bicolour", "bicolour", "high", "high", "high", "high", "high"]
  },
  "eyesUnderW": {
    "certainty": "illustrative",
    "sources": ["R17", "research 2.1", "research 4.1"],
    "outcomes": ["bothBlue", "odd", "neitherBlue"],
    "byPartner": {
      "W":   [70, 18, 12],
      "S":   [18, 12, 70],
      "wwt": [18, 12, 70],
      "wg":  [18, 12, 70]
    }
  },
  "warmth": {
    "certainty": "illustrative",
    "sources": ["research 7"],
    "weights": [20, 20, 20, 20, 20]
  }
}
```

The `version` was 1 until the warmth was added, on 2 December 2026, and
2 until the tails of the grade of white were widened, on 3 December
2026.

`byPartner` is keyed by the second allele of the canonical KIT pair,
whose first is W. The file is read once by `readPhenotypeData(json):
Result<PhenotypeData, PhenotypeDataError>`, which refuses: a `version` that
is not a positive integer; a row of grades that is not ten non-negative
integers; a row of weights with no positive weight; shares that do not
rise from grade to grade, or fall outside 0 to 80; a class other than
the three; a `byPartner` without exactly the four KIT alleles; a row
of warmth weights that is not five non-negative integers with one
positive; a
certainty other than `"illustrative"`; a list of sources that is empty or
holds something other than a text. A refusal is a defect of the build,
found by the data test. That each source is in `sources.json` is checked
by the data test, `src/data/sources.test.ts`, and not by the reader, as
for `loci.json`: moved there on 1 December 2026 for the download budget,
since the reader's check put the whole of `sources.json`, 8.7 kB gzipped,
in the builder's first load (`docs/architecture.md`, section 14).

## 4. The phenotype (`phenotype.ts`)

```ts
/** Every colour an eye can have: blue, aqua, gold and pale blue. Gold is also the fixed colour. */
export type EyeColour = ForcedEyeColour;

/** What the model leaves to the seed: developmental noise and the genes it does not model. */
export interface Environment { readonly seed: Seed }

export type WhiteGrade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type WhiteNameClass = "low" | "bicolour" | "high";

/** The white spotting of this cat. `none` also for a white coat. */
export type PhenotypeWhite =
  | { readonly kind: "none" }
  | { readonly kind: "gloves" }
  | { readonly kind: "graded"; readonly grade: WhiteGrade;
      readonly share: number;              // target % of the coat, from the table
      readonly nameClass: WhiteNameClass;
      readonly certainty: "illustrative" };

/** The eyes of this cat; "left" is the viewer's left, as in the artwork. */
export type PhenotypeEyes =
  | { readonly kind: "forced"; readonly colour: ForcedEyeColour }
  | { readonly kind: "fixed"; readonly colour: "gold" }      // no locus decides
  | { readonly kind: "drawnUnderW";
      readonly outcome: "bothBlue" | "odd" | "neitherBlue";
      readonly left: EyeColour; readonly right: EyeColour;
      readonly certainty: "illustrative" };

export type WarmthLevel = 1 | 2 | 3 | 4 | 5;

/** The warmth of the phaeomelanin, 1 coolest to 5 warmest; `none` where the coat shows none. */
export type PhenotypeWarmth =
  | { readonly kind: "none" }
  | { readonly kind: "drawn"; readonly level: WarmthLevel;
      readonly certainty: "illustrative" };

export interface Phenotype {
  readonly norm: ReactionNorm;
  readonly environment: Environment;
  readonly white: PhenotypeWhite;
  readonly eyes: PhenotypeEyes;
  readonly warmth: PhenotypeWarmth;
}

/** One cat of this reaction norm in this environment. Pure; throws only on a seed that is not a Seed. */
export function phenotype(norm: ReactionNorm, environment: Environment): Phenotype;
```

`phenotype` reads the reaction norm alone, never the genotype
(`docs/architecture.md`, section 1). It returns the norm and the
environment it was given, unchanged, inside the phenotype, so that the names and `planCat` read the phenotype and
nothing else: `planCat` takes the seed of its geometry from
`phenotype.environment`. The page still holds the seed once, with the
genotype and the spare X, as what the user chose (`docs/architecture.md`, invariant
3); the phenotype is made from them on each change and never stored.

## 5. How it is verified

With Vitest, in node, at `stream`, `weightedIndex`, `nextBelow` and
`phenotype`.

**The generator, pinned.** Computed on 1 December 2026 by the session
and, independently, by the spec reviewer, with the definitions of
section 2:
- raw mulberry32 from state 1: 2693262067, 11749833, 2265367787;
- the first three values of `stream(1, purpose)`:

  | purpose | values |
  |---|---|
  | `whiteGrade` | 1690131144, 1996882351, 2470819177 |
  | `eyes` | 2469920746, 1997741575, 2787710548 |
  | `tortiePatches` | 2395068123, 1979679278, 3169222511 |
  | `whiteEdge` | 4033141382, 4005074341, 3542595689 |
  | `warmth` | 1665468388, 1957395770, 1264071409 |
  | `litter` | 2341493822, 1908160950, 278860851 |

A change to them is the owner's decision (`core.md`).

**The same seed gives the same phenotype.** For the reaction norms of S/S,
S/w<sup>+</sup>, W/W and W/w<sup>+</sup>, two calls with one seed give
equal results; for seeds 0, 1 and 2³² − 1, the results are written as
literals once the code runs, and pinned.

**Streams are independent.** For an S/w<sup>+</sup> cat, the grade for
a seed is the same as the grade drawn alone from its stream, whatever
else is drawn. Neighbouring seeds are
unrelated: over seeds 0 to 999, the grade of seed *s* equals the grade
of seed *s* + 1 in at most 25% of the 999 pairs (about 16% is expected
of independent draws from `spottingLow`, the sum of the squared
weights, 1,646 of 10,000; 183 of the 999 pairs, 18%, measured with the
weights of 3 December 2026).

**The shapes of the distributions**, over the fixed seeds 0 to 9,999,
so the test is deterministic:
- `spottingLow`: every grade in 1 to 10; the most frequent grade in 2 to
  4; each grade's frequency within 0.02 of its weight / 100;
- `spottingHigh`: every grade in 1 to 10; the most frequent in 6 to 9;
  each frequency within 0.02;
- under W: each outcome within 0.02 of its weight / 100; the share of
  cats with a blue eye higher for W/W than for W/w<sup>+</sup>; among
  odd eyes, the left eye blue in 45% to 55%;
- the warmth of the wild type: each level within 0.02 of 0.20.

The margin of 0.02 is four standard deviations or more of a frequency
estimated from 10,000 draws (at most 0.005), so a correct draw passes
and a wrong table or a biased draw does not.

**The cases, one test each:**

| reaction norm of | expected |
|---|---|
| wild type | white `none`; eyes `fixed` gold; warmth drawn, level 2 for seed 1 and 3 for seed 7; the norm and environment returned unchanged |
| a/a | warmth `none` |
| a/a O/Y, and a/a O/o in XX | warmth drawn |
| I/i (silver tabby), and I/i O/Y (cameo) | warmth `none` |
| W/w<sup>+</sup>, and c/c | warmth `none` |
| S/w<sup>+</sup>, seed 1 | the same grade with and without the warmth's draw: the warmth's stream leaves it alone |
| w<sup>g</sup>/w<sup>g</sup> | white `gloves` for seeds 0 to 99 |
| c<sup>s</sup>/c<sup>s</sup> | eyes `forced` blue |
| W/w<sup>+</sup>, c<sup>s</sup>/c<sup>s</sup> | eyes `forced` blue; white `none` |
| W/w<sup>+</sup>, c<sup>b</sup>/c<sup>s</sup> | eyes `forced` aqua |
| W/w<sup>+</sup> | eyes `drawnUnderW`; a non-blue eye is gold |
| W/w<sup>+</sup>, c<sup>b</sup>/c<sup>b</sup> | eyes `drawnUnderW`: not forced gold, drawn as under W (approved spec, decided point 4) |
| c/c, S/S | white `none`: the white coat hides the spotting |
| S/w<sup>g</sup> | white `graded`, from `spottingLow` |
| S/S, seed giving grade 7 | share 61, class `high` |
| S/w<sup>+</sup>, seed giving grade 3 | share 28, class `bicolour` |

**The data file**: `readPhenotypeData` accepts the file and refuses one
example of each refusal of section 3.

## 6. Open points

The colour of a non-blue eye under W, open in the first revision, is
settled by the owner's decision of the fixed gold.

1. **The eyes of W/S and W/w<sup>g</sup> cats.** The research gives the
   odds of blue eyes for W/W and W/w<sup>+</sup> only; for W/S it has six
   cats, and their hearing alone (section 4.1). Options: the weights of
   W/w<sup>+</sup>, one copy of W as in W/w<sup>+</sup>; or weights between
   W/w<sup>+</sup> and W/W for W/S, on the guess that S adds to the
   effect. Recommended, and done meanwhile: the weights of
   W/w<sup>+</sup>, since nothing supports the guess, with the help of
   piece 2 saying the data are for W/W and W/w<sup>+</sup>.
2. **The name of the type `Environment`.** The seed stands for chance
   and for genes the model leaves out, and the screen says "chance and
   genes we don't model"; "environment" can read as the weather or the
   home of the cat. Options: keep `Environment`, the term of phenotype =
   reaction norm + environment, explained in this spec; or rename it
   `Residual`, the term of quantitative genetics for what a model does
   not explain, which names both parts. The choice changes the names of
   the code and of the architecture, not what a user sees. Meanwhile:
   `Environment`.

## 7. Not in this spec

- Where the white and the tortoiseshell patches fall on the body, and the
  colours: `docs/specs/render/plan-cat.md`.
- How the screen says that a grade or the eyes are illustrative:
  `docs/specs/apps/builder/screen.md`.
- The names made from the class of white: piece 2.
- A temperature for the colourpoint, a later second part of the
  environment (`docs/architecture.md`, section 15, point 8).
- The seed in a link, and the link's version that the `version` of the
  data belongs to: piece 3, `docs/specs/core/genotype-link.md`.
- Deafness, which tracks blue eyes under W (research, section 4.1): a
  card of piece 2, not a trait of the phenotype.
- A page on eye colour and the coat genes, which explains the polygenic
  iris that the fixed gold stands for: a later piece.

## 8. The amendment of 3 December 2026: what the builder draws differently

The owner decided on 3 December 2026 that every amount of white allows
S/S, S/w<sup>+</sup> and S/w<sup>g</sup>, on the builder as on the
genotype finder, which reads these weights to say which genotypes an
amount of white allows (`docs/specs/core/inference.md`). The new
weights are in section 1. What a user sees change:

- **On the builder**, an S/S cat now has a few white hairs or a spot of
  white, grades 1 and 2, in 4 of 100 seeds, and grades 3 to 5 in 13
  (17 before); its other 83 keep grades 6 to 10, as before. An
  S/w<sup>+</sup> or S/w<sup>g</sup> cat is now mostly white, grades 8
  to 10, in 4 of 100 seeds, which before reached grade 7 at most. So
  among the four small cats under the main one, an S/S cat with little
  white, or an S/w<sup>+</sup> cat that looks like a van, can now
  appear. The note on the grade already says the ranges of the two
  overlap (`builder.note.grade`), and needs no change.
- **For a seed already seen**, the cat changes only where its draw fell
  in a tail: over seeds 0 to 9,999, the grade changes for 605
  S/w<sup>+</sup> cats (6.1%) and 696 S/S cats (7.0%), measured on 3
  December 2026 with the generator of section 2. Seeds 0, 1, 7 and 14
  keep their grades in both rows (S/w<sup>+</sup> 2, 3, 2, 3; S/S 6, 7,
  6, 6), so the cats of the gene pages (`KIT.json`, `interactions.json`,
  seeds 1, 7 and 14) and the classes of the cross, drawn with seed 7,
  are unchanged. Seed 2³² − 1 gives S/w<sup>+</sup> grade 8
  instead of 7, so its pinned literal of section 5 changes
  (`phenotype.test.ts`); seed 2, not pinned, gives S/S grade 3 instead
  of 4.
- **The names**: the class for names of an S/S cat can now be `low`, a
  name of white spotting of less than a quarter of the coat, which the
  names of piece 2 read from the grade, not from the genotype.
- **A link**: the builder's link, not yet built, ties its `v` to this
  file's `version`, now 3 (section 3).

The screenshots of the builder that show a cat with S and a seed whose
grade changed are taken again; the tests of section 5 change as said
there. One sentence elsewhere went stale: `cross.md`, section 1, the row
of the white spotting, said the two distributions "share grades 3 to
7"; they now share every grade, and the row says so since 3 December
2026, when this branch was rebased on `main` with the cross simulator.

