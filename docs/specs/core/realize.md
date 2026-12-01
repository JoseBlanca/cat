# Module spec: the individual (`realize`) and the seeded generator

`realize` turns a phenotype into one cat, an **individual**, by drawing
from a seed what the genotype leaves to chance, and by taking the colour
of the eyes the user chose where no locus decides it. The names (piece
2) and the drawing (`docs/specs/render/plan-cat.md`) are made from the
individual. Two cats with the same genotype and different seeds can
differ, in what the core gives, only in the grade of white of a cat with
S and in the eyes of a cat made white by W.

Written on 1 December 2026. State: **revised** on 1 December 2026, after
the spec-reviewer and first-reader passes. No code yet. It develops
section 1 of [`docs/architecture.md`](../../architecture.md)
("Individual") and section 13 (what turns a seed into a cat), and "The
seeded generator" of `.claude/skills/coding/core.md`. It depends on the
approved [`genotype-and-resolve.md`](genotype-and-resolve.md), whose
`Phenotype`, `Eyes` and `WhiteSpotting` it reads. Modules:
`src/core/rng.ts`, `src/core/realize.ts`; data: `src/data/realize.json`.

The **grade of white** is the breeders' scale from 1, a few white hairs,
to 10, almost all white (domain spec, Stochastic traits).

**The eyes, by name.** The phenotype says what decides the eyes
(approved spec, section 3, step 11): `forced`, TYR sets the colour;
`kitWhite`, the cat is white by W and TYR forces nothing, so the eyes
are drawn; `free`, nothing in the genotype decides. The individual says
what this cat's eyes are: `forced`, `chosen` (the user's choice) or
`drawnUnderW`. These six names are used in every spec of piece 1.

## 1. What is drawn, and what is chosen

Decided by the owner, or by the session within the owner's delegation,
on 1 December 2026, unless marked open.

### The grade of white

Drawn for a coloured coat whose white spotting is `spottingLow`
(S/w<sup>+</sup>, S/w<sup>g</sup>) or `spottingHigh` (S/S), from
overlapping distributions, one per class, as the research recommends:
the amount of white is "a noisy, overlapping function of genotype", from
pedigree data of about 45,000 Siberians without DNA genotypes (research,
section 4.5; R18). The research's shape is S/w<sup>+</sup> with its mode
at grades 2 to 4 and a tail to 7, and S/S with its mode at 6 to 9 and a
tail down to 3. The weights give that shape and are **illustrative**: no
study gives the distribution of grades per genotype.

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
  58% `bicolour` and 16% `high`; 83% of S/S cats are `high`.
- **No grade whitens the top of the head or the tail**, which a van keeps
  (domain spec, Stochastic traits). On the artwork's map they lie at
  about 0.96 and 1.0, and a threshold of 0.95 whitens 80.6% of the coat
  (0.97: 82.8%; 1.00: 89.1%; measured by the spec review on 1 December
  2026). So grade 10 is 80%.

| grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| `spottingLow`, weight | 8 | 18 | 24 | 20 | 14 | 10 | 6 | 0 | 0 | 0 |
| `spottingHigh`, weight | 0 | 0 | 3 | 5 | 9 | 17 | 20 | 20 | 17 | 9 |
| target share of white, % | 8 | 18 | 28 | 37 | 46 | 54 | 61 | 67 | 74 | 80 |
| class for names | `low` | `low` | `bicolour` | `bicolour` | `bicolour` | `high` | `high` | `high` | `high` | `high` |

Each row of weights sums to 100, so a weight reads as a percentage. In
`spottingLow`, 62% of cats fall in grades 2 to 4; in `spottingHigh`, 74%
in grades 6 to 9; grades 3 to 7 are reached by both. The shares are
illustrative too.

No grade is drawn for:
- `gloves` (w<sup>g</sup>/w<sup>g</sup>): white on the paws only, the
  same for every seed, decided by the owner on 1 December 2026;
- `none`;
- a white coat, whose spotting is masked by W or not seen under c/c.

### The eyes of a white cat by W

Drawn when the phenotype's eyes are `kitWhite`. Blue eyes are much more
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

W/S and W/w<sup>g</sup> take the weights of W/w<sup>+</sup> (**Open 2**).
For odd eyes, which eye is blue is drawn, each side with weight 1. A
non-blue eye takes the colour the user chose (**Open 1**).

### The colour the user chose

One of copper, gold, green and hazel, default gold, decided on 1
December 2026. Iris colour outside the loci of the model is polygenic
(domain spec, Polygenic and unresolved traits; research, table 2.2,
"polygenic (gold, green, copper)"), so it is a choice and not a draw.
Hazel, a green iris with a gold ring, is in neither document's list; it
was added by the owner's decision as a fourth point on the same
continuum. It is used when the phenotype's eyes are `free`, and for a
non-blue eye under W.

### Forced eyes

When the phenotype's eyes are `forced`, both eyes take that colour: blue
for TYR class `point`, aqua for `mink`, pale blue for `albino`, gold for
`sepia` on a coloured cat (approved spec, section 3, step 11). The
choice is ignored and kept.

## 2. The seeded generator (`rng.ts`)

- **A seed** is an integer from 0 to 2³² − 1, shown on the page.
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
export type Purpose = "whiteGrade" | "eyes" | "tortiePatches" | "whiteEdge" | "litter";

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

## 3. The data file, `src/data/realize.json`

The tables of section 1, with their certainty and sources. They are data
because they are illustrative numbers to be tuned (`core.md`). Changing
any number gives another cat for a seed already shared, so the file has a
`version`, raised with each such change, which the link of piece 3 ties
to its own version `v` (`docs/architecture.md`, section 13).

```json
{
  "version": 1,
  "whiteGrade": {
    "certainty": "illustrative",
    "sources": ["R18", "research 4.5"],
    "spottingLow":  [8, 18, 24, 20, 14, 10, 6, 0, 0, 0],
    "spottingHigh": [0, 0, 3, 5, 9, 17, 20, 20, 17, 9],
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
  }
}
```

`byPartner` is keyed by the second allele of the canonical KIT pair,
whose first is W. The file is read once by `readRealizeData(json):
Result<RealizeData, RealizeDataError>`, which refuses: a `version` that
is not a positive integer; a row of grades that is not ten non-negative
integers; a row of weights with no positive weight; shares that do not
rise from grade to grade, or fall outside 0 to 80; a class other than
the three; a `byPartner` without exactly the four KIT alleles; a
certainty other than `"illustrative"`; a source not in `sources.json`. A
refusal is a defect of the build, found by the data test.

## 4. The individual (`realize.ts`)

```ts
export const FREE_EYE_COLOURS = ["copper", "gold", "green", "hazel"] as const;
export type FreeEyeColour = (typeof FREE_EYE_COLOURS)[number];
/** Every colour an eye can have; gold is both a choice and forced by sepia. */
export type EyeColour = FreeEyeColour | ForcedEyeColour;

/** What the user chose that the genotype does not decide. */
export interface Choices { readonly eyeColour: FreeEyeColour }
export const DEFAULT_CHOICES: Choices = { eyeColour: "gold" };

export type WhiteGrade = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type WhiteNameClass = "low" | "bicolour" | "high";

/** The white spotting of this cat. `none` also for a white coat. */
export type IndividualWhite =
  | { readonly kind: "none" }
  | { readonly kind: "gloves" }
  | { readonly kind: "graded"; readonly grade: WhiteGrade;
      readonly share: number;              // target % of the coat, from the table
      readonly nameClass: WhiteNameClass;
      readonly certainty: "illustrative" };

/** The eyes of this cat; "left" is the viewer's left, as in the artwork. */
export type IndividualEyes =
  | { readonly kind: "forced"; readonly colour: ForcedEyeColour }
  | { readonly kind: "chosen"; readonly colour: FreeEyeColour }
  | { readonly kind: "drawnUnderW";
      readonly outcome: "bothBlue" | "odd" | "neitherBlue";
      readonly left: EyeColour; readonly right: EyeColour;
      readonly certainty: "illustrative" };

export interface Individual {
  readonly phenotype: Phenotype;
  readonly white: IndividualWhite;
  readonly eyes: IndividualEyes;
}

/** One cat of this phenotype, drawn from the seed. Pure; throws only on a seed that is not a Seed. */
export function realize(phenotype: Phenotype, seed: Seed, choices: Choices): Individual;
```

`realize` reads the phenotype alone, never the genotype
(`docs/architecture.md`, section 1), and returns the phenotype it was
given as `individual.phenotype`, unchanged. The seed is not part of the
individual: the page holds it once, and `planCat` takes it as an
argument.

## 5. How it is verified

With Vitest, in node, at `stream`, `weightedIndex`, `nextBelow` and
`realize`.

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
  | `litter` | 2341493822, 1908160950, 278860851 |

A change to them is the owner's decision (`core.md`).

**The same seed gives the same individual.** For the phenotypes of S/S,
S/w<sup>+</sup>, W/W and W/w<sup>+</sup>, two calls with one seed give
equal results; for seeds 0, 1 and 2³² − 1, the results are written as
literals once the code runs, and pinned.

**Streams are independent.** For an S/w<sup>+</sup> cat, the grade for
a seed is the same whatever the eye choice. Neighbouring seeds are
unrelated: over seeds 0 to 999, the grade of seed *s* equals the grade
of seed *s* + 1 in at most 25% of the 999 pairs (about 17% is expected
of independent draws from `spottingLow`, the sum of the squared
weights).

**The shapes of the distributions**, over the fixed seeds 0 to 9,999,
so the test is deterministic:
- `spottingLow`: every grade in 1 to 7; the most frequent grade in 2 to
  4; each grade's frequency within 0.02 of its weight / 100;
- `spottingHigh`: every grade in 3 to 10; the most frequent in 6 to 9;
  each frequency within 0.02;
- under W: each outcome within 0.02 of its weight / 100; the share of
  cats with a blue eye higher for W/W than for W/w<sup>+</sup>; among
  odd eyes, the left eye blue in 45% to 55%.

The margin of 0.02 is four standard deviations or more of a frequency
estimated from 10,000 draws (at most 0.005), so a correct draw passes
and a wrong table or a biased draw does not.

**The cases, one test each:**

| phenotype from | expected |
|---|---|
| wild type, choice copper | white `none`; eyes `chosen` copper |
| w<sup>g</sup>/w<sup>g</sup> | white `gloves` for seeds 0 to 99 |
| c<sup>s</sup>/c<sup>s</sup>, choice green | eyes `forced` blue |
| W/w<sup>+</sup>, c<sup>s</sup>/c<sup>s</sup> | eyes `forced` blue; white `none` |
| W/w<sup>+</sup>, c<sup>b</sup>/c<sup>s</sup> | eyes `forced` aqua |
| W/w<sup>+</sup> | eyes `drawnUnderW`; a non-blue eye has the chosen colour |
| W/w<sup>+</sup>, c<sup>b</sup>/c<sup>b</sup> | eyes `drawnUnderW`, not gold (approved spec, decided point 4) |
| c/c, S/S | white `none`: the white coat hides the spotting |
| S/w<sup>g</sup> | white `graded`, from `spottingLow` |
| S/S, seed giving grade 7 | share 61, class `high` |
| S/w<sup>+</sup>, seed giving grade 3 | share 28, class `bicolour` |

**The data file**: `readRealizeData` accepts the file and refuses one
example of each refusal of section 3.

## 6. Open points

1. **The colour of a non-blue eye under W.** The research gives blue or
   not blue; which non-blue colour is polygenic, as in a coloured cat.
   Options: (a) the user's choice, so the choice stays on the screen
   under W, where it changes nothing when both eyes come out blue; (b) a
   second draw among the four colours, so the choice is hidden under W
   and the screen is simpler, at the cost of drawing a polygenic trait
   with weights no source gives. Recommended, and done meanwhile: (a),
   one rule for every polygenic iris. Affects the builder's screen.
2. **The eyes of W/S and W/w<sup>g</sup> cats.** The research gives the
   odds of blue eyes for W/W and W/w<sup>+</sup> only; for W/S it has six
   cats, and their hearing alone (section 4.1). Options: the weights of
   W/w<sup>+</sup>, one copy of W as in W/w<sup>+</sup>; or weights between
   W/w<sup>+</sup> and W/W for W/S, on the guess that S adds to the
   effect. Recommended, and done meanwhile: the weights of
   W/w<sup>+</sup>, since nothing supports the guess, with the help of
   piece 2 saying the data are for W/W and W/w<sup>+</sup>.

## 7. Not in this spec

- Where the white and the tortoiseshell patches fall on the body, and the
  colours: `docs/specs/render/plan-cat.md`.
- How the screen says that a grade or the eyes are illustrative:
  `docs/specs/apps/builder/screen.md`.
- The names made from the class of white: piece 2.
- A temperature for the colourpoint, a later choice
  (`docs/architecture.md`, section 15, point 8).
- The seed in a link, and the link's version that the `version` of the
  data belongs to: piece 3, `docs/specs/core/genotype-link.md`.
- Deafness, which tracks blue eyes under W (research, section 4.1): a
  card of piece 2, not a trait of the individual.
