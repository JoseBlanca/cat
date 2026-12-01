# Module spec: the individual (`realize`) and the seeded generator

`realize` turns a phenotype into one cat, an **individual**, by drawing
from a seed what the genotype leaves to chance, and by taking the colour
of the eyes the user chose where no locus decides it. The names (piece
2) and the drawing (`docs/specs/render/plan-cat.md`) are made from the
individual. Two cats with the same genotype and different seeds can
differ in the grade of white of a cat with S and in the eyes of a white
cat, and in nothing else that the core gives.

Written on 1 December 2026. State: **draft**. No code yet. It develops
section 1 of [`docs/architecture.md`](../../architecture.md) ("Individual")
and section 13 (what turns a seed into a cat), and the "seeded generator"
of `.claude/skills/coding/core.md`. It depends on the approved
[`genotype-and-resolve.md`](genotype-and-resolve.md), whose `Phenotype`,
`Eyes` and `WhiteSpotting` it reads. Modules: `src/core/rng.ts`,
`src/core/realize.ts`; data: `src/data/realize.json`.

The **grade of white** is the breeders' scale from 1, a few white hairs,
to 10, almost all white (domain spec, Stochastic traits).

## 1. What is drawn, and what is chosen

Decided by the owner, or by the session within the owner's delegation,
on 1 December 2026, unless marked open.

**The grade of white**, for a coloured coat whose white spotting is
`spottingLow` (S/w<sup>+</sup>, S/w<sup>g</sup>) or `spottingHigh` (S/S).
It is drawn from overlapping distributions, one per class, as the
research recommends: the amount of white is "a noisy, overlapping
function of genotype", from pedigree data of about 45,000 Siberians
without DNA genotypes (research, section 4.5; R18). The research's shape
is S/w<sup>+</sup> with its mode at grades 2 to 4 and a tail to 7, and
S/S with its mode at 6 to 9 and a tail down to 3. The numbers below give
that shape and are **illustrative**: no study gives the distribution of
grades per genotype.

| grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| `spottingLow`, weight | 8 | 18 | 24 | 20 | 14 | 10 | 6 | 0 | 0 | 0 |
| `spottingHigh`, weight | 0 | 0 | 3 | 5 | 9 | 17 | 20 | 20 | 17 | 9 |

Each row sums to 100, so a weight reads as a percentage. In
`spottingLow`, 62% fall in grades 2 to 4; in `spottingHigh`, 74% in
grades 6 to 9; grades 3 to 7 are reachable by both.

No grade is drawn for:
- `gloves` (w<sup>g</sup>/w<sup>g</sup>): white on the paws only, decided
  by the owner on 1 December 2026, the same for every seed;
- `none`;
- a white coat, whose spotting is masked by W or not drawn under c/c.

**The eyes of a white cat by W**, when TYR forces no colour (phenotype
`eyes.kind === "kitWhite"`). Blue eyes are much more frequent in W/W cats
than in W/w<sup>+</sup> cats: odds of blue irises 77 times those of other
genotypes for W/W and 4.7 times for W/w<sup>+</sup> (David et al. 2014,
R17; research, executive summary, item 15, and section 2.1, row 1). The
research's rule is "W/W: mostly blue or odd; W/w+: mostly gold/green,
sometimes blue". The draw has three outcomes: both eyes blue, odd eyes
(one blue), neither blue. The weights are **illustrative**, set to that
rule; the odds ratios cannot be turned into frequencies without the
frequencies of the comparison group, which the paper's summary in the
research does not give.

| KIT pair | both blue | odd | neither blue |
|---|---|---|---|
| W/W | 60 | 25 | 15 |
| W/S, W/w<sup>+</sup>, W/w<sup>g</sup> | 20 | 15 | 65 |

W/S and W/w<sup>g</sup> take the weights of W/w<sup>+</sup> (**Open 2**).
For odd eyes, which eye is blue is drawn, each side with weight 1. A
non-blue eye takes the colour the user chose (**Open 1**).

**The colour the user chose**, one of copper, gold, green and hazel,
default gold, decided on 1 December 2026. Iris colour outside the loci of
the model is polygenic (domain spec, Polygenic and unresolved traits;
research, table 2.2, "polygenic (gold, green, copper)"), so it is a
choice and not a draw. Hazel, a green iris with a gold ring, is in
neither document's list; it was added by the owner's decision as a
fourth point on the same continuum. It is used when `eyes.kind` is
`free`, and for the non-blue eyes under W.

**Forced eyes**: when `eyes.kind` is `forced`, both eyes take that colour
(blue, aqua, gold or pale blue), and the choice is ignored.

## 2. The seeded generator (`rng.ts`)

- **A seed** is an integer from 0 to 2³² − 1, shown on the page.
- **The generator** is mulberry32 (domain spec, Stochastic traits),
  written with `Math.imul` and `>>>`. Its state is one 32-bit integer.
- **A stream** is a generator for one purpose. Its state is
  `fmix32(seed ^ fnv1a(purpose))`: the 32-bit FNV-1a hash of the
  purpose's label, xor the seed, through the final mix of MurmurHash3, so
  that neighbouring seeds give unrelated streams. A draw added to one
  purpose changes nothing that another stream gives (`core.md`, "A
  stream for each purpose"). The purposes, now and later:
  `"whiteGrade"` and `"eyes"` (here), `"tortiePatches"` and `"whiteEdge"`
  (`plan-cat.md`), `"litter"` (the cross).
- **A weighted draw** takes integer weights with total *T* and one value
  *r* of the stream, and gives the first index whose running sum exceeds
  `Math.floor(r * T / 2**32)`. *r* × *T* stays below 2⁵³ for *T* up to
  2²⁰, and the division by a power of two is exact, so every engine gives
  the same index. No `Math.sin`, `exp`, `log` or `pow` on any path from a
  seed to an outcome (`core.md`).
- **Drawing order**: the grade takes the first value of its stream; the
  eyes take the first value of theirs for the outcome and, for odd eyes,
  the second for the side.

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

/** The index drawn with integer weights; throws when no weight is positive. */
export function weightedIndex(s: Stream, weights: readonly number[]): number;
```

A `Stream` is the one mutable object of the core. It lives inside the
call that made it and is never stored or returned in a result.

## 3. The data file, `src/data/realize.json`

The two tables of section 1, with their certainty and sources. They are
data because they are illustrative numbers to be tuned (`core.md`).
Changing any number gives another cat for a seed already shared, so a
change raises the version of the link (`docs/architecture.md`, section
13).

```json
{
  "whiteGrade": {
    "certainty": "illustrative",
    "sources": ["R18", "research 4.5"],
    "spottingLow":  [8, 18, 24, 20, 14, 10, 6, 0, 0, 0],
    "spottingHigh": [0, 0, 3, 5, 9, 17, 20, 20, 17, 9]
  },
  "eyesUnderW": {
    "certainty": "illustrative",
    "sources": ["R17", "research 2.1", "research 4.1"],
    "outcomes": ["bothBlue", "odd", "neitherBlue"],
    "byPartner": {
      "W":   [60, 25, 15],
      "S":   [20, 15, 65],
      "wwt": [20, 15, 65],
      "wg":  [20, 15, 65]
    }
  }
}
```

`byPartner` is keyed by the second allele of the canonical KIT pair,
whose first is W. It is read once by `readRealizeData(json):
Result<RealizeData, RealizeDataError>`, which refuses: a row of grades
that is not ten non-negative integers; a row with no positive weight; a
row of `spottingLow` with weight above grade 7 or of `spottingHigh` below
grade 3 (the research's tails); a `byPartner` without exactly the four
KIT alleles; a certainty other than `"illustrative"`; a source not in
`sources.json`. A refusal is a defect of the build, found by the data
test.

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

/** The white spotting of this cat. `none` also for a white coat. */
export type IndividualWhite =
  | { readonly kind: "none" }
  | { readonly kind: "gloves" }
  | { readonly kind: "graded"; readonly grade: WhiteGrade; readonly certainty: "illustrative" };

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

With Vitest, in node, at `stream`, `weightedIndex` and `realize`.

**The generator, pinned.** Raw mulberry32 from state 1 gives 2693262067,
11749833, 2265367787 (computed with the reference function on 1 December
2026). The first three values of `stream(1, p)` for each purpose are
written as literals when the code is first run, and pinned from then on;
a change to them is the owner's decision (`core.md`).

**The same seed gives the same individual.** For the phenotypes of S/S,
S/w<sup>+</sup>, W/W and W/w<sup>+</sup>, `realize` twice with one seed
gives equal results; and for seed 0, seed 1 and seed 2³² − 1, the
results are written as literals.

**Streams are independent.** For an S/w<sup>+</sup> cat, the grade for a
seed is the same whatever the eye choice. Seeds that differ by 1 do not
give the same sequence of grades over seeds 0 to 99.

**The shapes of the distributions**, over the fixed seeds 0 to 9,999
(so the test is deterministic):
- `spottingLow`: every grade in 1 to 7; the most frequent grade in 2 to
  4; each grade's frequency within 0.02 of its weight / 100;
- `spottingHigh`: every grade in 3 to 10; the most frequent in 6 to 9;
  each frequency within 0.02;
- under W: the frequency of both blue is higher for W/W than for
  W/w<sup>+</sup>; each outcome within 0.02 of its weight; among odd
  eyes, the left eye is blue in 45% to 55%.

The margin of 0.02 is more than four standard deviations of a frequency
estimated from 10,000 draws (at most 0.005), so a correct draw passes
and a wrong table or a biased draw does not.

**The cases, one test each:**

| phenotype from | expected |
|---|---|
| wild type, choice copper | white `none`; eyes `chosen` copper |
| w<sup>g</sup>/w<sup>g</sup> | white `gloves` for seeds 0 to 99 |
| c<sup>s</sup>/c<sup>s</sup>, choice green | eyes `forced` blue |
| W/w<sup>+</sup>, c<sup>s</sup>/c<sup>s</sup> | eyes `forced` blue; white `none` |
| W/w<sup>+</sup> | eyes `drawnUnderW`; a non-blue eye has the chosen colour |
| W/w<sup>+</sup>, c<sup>b</sup>/c<sup>b</sup> | eyes `drawnUnderW` (approved spec, decided point 4) |
| c/c, S/S | white `none`: the white coat hides the spotting |
| S/w<sup>g</sup> | white `graded`, from `spottingLow` |

**The data file**: `readRealizeData` accepts the file and refuses one
example of each refusal of section 3.

## 6. Open points

1. **The colour of a non-blue eye under W.** The research gives blue or
   not blue; which non-blue colour is polygenic, as in a coloured cat.
   Options: (a) the user's choice, so a gold-eyed white is gold because
   the user chose gold, and the choice stays on the screen under W, where
   it changes nothing when both eyes come out blue; (b) a second draw
   among the four colours, so the choice is hidden under W and the screen
   is simpler, at the cost of drawing a polygenic trait with weights no
   source gives. Recommended, and done meanwhile: (a), since it keeps one
   rule for every polygenic iris.
2. **W/S and W/w<sup>g</sup> eyes.** The research gives the odds of blue
   eyes for W/W and W/w<sup>+</sup> only; for W/S it has six cats, and
   their hearing alone (section 4.1). Options: the weights of
   W/w<sup>+</sup>, one W copy as in W/w<sup>+</sup>; or weights between
   W/w<sup>+</sup> and W/W for W/S, on the guess that S adds to the
   effect. Recommended, and done meanwhile: the weights of
   W/w<sup>+</sup>, since nothing supports the guess, with the help
   saying the data are for W/W and W/w<sup>+</sup>.

## 7. Not in this spec

- Where the white and the tortoiseshell patches fall on the body, and
  the colours: `docs/specs/render/plan-cat.md`.
- How the screen says that a grade or the eyes are illustrative:
  `docs/specs/apps/builder/screen.md`.
- A temperature for the colourpoint, a later choice
  (`docs/architecture.md`, section 15, point 8).
- The seed in a link, and the version of the link that the numbers above
  belong to: piece 3, `docs/specs/core/genotype-link.md`.
- Deafness, which tracks blue eyes under W (research, section 4.1): a
  card of piece 2, not a trait of the individual.
- The litter of the cross, which draws one seed per kitten from
  `"litter"`.
