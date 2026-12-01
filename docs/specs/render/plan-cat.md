# Module spec: the plan of the drawing (`planCat`) and the palette

`planCat` turns an individual and its seed into a **plan**: which layers
of the artwork show, the value of each colour, the tortoiseshell patches
and the edge of the white. The component of `src/ui` that draws a cat
applies the plan to its own copy of the artwork. If the plan is wrong, a
student sees stripes on a solid black, a white cat with a pattern under
its white in the exported file, or a calico whose patches fall
differently in Safari than in Chrome.

Written on 1 December 2026. State: **draft**. No code yet. It develops
section 1 ("CatPlan") and section 9 of
[`docs/architecture.md`](../../architecture.md) and
`.claude/skills/coding/render.md`, against the contract of the artwork,
[`assets/cat/README.md`](../../../assets/cat/README.md) (three-quarter
pose, `viewBox` `0 0 520 420`), whose ids and custom properties it does
not repeat. A **custom property** is a named colour value set on the
cat's root `<svg>`, such as `--ground`, that the layers read. It depends
on [`docs/specs/core/realize.md`](../core/realize.md) and the approved
[`docs/specs/core/genotype-and-resolve.md`](../core/genotype-and-resolve.md).
Modules: `src/render/planCat.ts`, `src/render/palette.ts`,
`src/ui/cat/Cat.tsx`; data: `src/data/palette.json`.

## 1. What the plan shows

The plan reads the coat and the areas of the phenotype (`areas(coat)`,
one area or two for a tortoiseshell, the orange one first) and holds no
rule of genetics of its own (`docs/architecture.md`, invariant 10).

| part of the artwork | shown when |
|---|---|
| `#silhouette-long` and `#outline-long`, else the short ones | `longHair` |
| `#layer-base` | always; for a white coat, filled with the white |
| `#layer-pattern`, `#use-pattern` naming the group | coloured coat, the non-orange area (or the only area) has `patternVisible`, and the pattern is not `ticked` |
| `#layer-tortie`, `#use-tortie-pattern` | orange `tortie`; its pattern hidden for `ticked` |
| `#layer-smoke` | silver `smoke` |
| `#layer-point`, `--point-k` 0.85 / 0.55 / 0.25 | `tyr` `point` / `mink` / `sepia` (domain spec, Colour palette) |
| `#layer-white` | white `gloves` or `graded` |

- **A full orange coat** is drawn in the base stack with the orange
  colours, not in `#layer-tortie`.
- **The pattern group**: `mackerel`, `blotched`, `spotted` name their
  groups; `tickedResidual` names `#pattern-ticked-residual`; `ticked`
  shows none (README). `#pattern-ghost` is never used: ghost markings in
  smokes are a breeders' observation marked UNVERIFIED (research, section
  2.1, row 6).
- **A red a/a cat** shows its pattern at full contrast. The domain
  spec's halved contrast is breeders' lore, left out by the approved
  spec (decided point 5).
- **A white coat**, by W, c/c or both, shows `#layer-base` alone, with
  `--ground` set to the white, and every other coat layer hidden with
  `display="none"`, so that the exported file holds nothing under the
  white (`render.md`). The eyes and the details still show. Drawing it
  without the white's filter also makes it identical in every engine.

## 2. The colours

Every colour is written out, `#4b2e22`, never `color-mix()` or `var()`
inside a value: the export and the tests need the value (`render.md`).
Colours are mixed per channel in sRGB with integer arithmetic, so that
no value falls on a rounding edge: with the share *s* written as a whole
percentage, `mix(a, b, s)` is ⌊(*s*·*a* + (100 − *s*)·*b* + 50) / 100⌋
for each channel. Below, 0.35 means 35.

**The base colours** are the domain spec's (Colour palette): eumelanin
black, chocolate, cinnamon, dense and dilute; phaeomelanin red and
cream.

**The seal or sable shift.** Under every restriction, `sepia`, `mink` and
`point`, eumelanin is drawn as if the enzyme were weaker even in the cool
points (domain spec, Colour palette, Seal; research, section 2.1, row
11). The domain spec gives one value, black → seal `#3A2920`. This spec
extends it to the other five eumelanins by adding the same difference to
each channel, (+27, +14, +6), clamped at 255: blue `#6F7A86` becomes
`#8A888C`. Phaeomelanin is not shifted. The words, seal, sable, natural,
are the names' (piece 2). This extension is the session's, a rendering
heuristic to be tuned by eye, and lives in the palette as the shift.

**The derived colours of an area**, with *e* the (shifted) eumelanin and
*p* the phaeomelanin. The proportions are named constants of the palette,
each with its source:

| area | `--ground` (or `--tortie-ground`) | `--pattern` (or `--tortie-pattern`) | source |
|---|---|---|---|
| non-orange, agouti | mix(*e*, tan `#C9A06A`, 0.35) | *e* | domain spec, Tabby ground |
| non-orange, agouti, silver | mix(*e*, near-white `#E4E4E1`, 0.35) | *e* | domain spec, Silver ground |
| non-orange, a/a (smoke too) | *e* | — | domain spec, Rendering, layer 2 |
| orange | *p* lightened 15% | *p* darkened 25% | domain spec, Orange tabby |
| orange, silver with A (cameo tabby) | mix(*p*, near-white, 0.2) | *p* | domain spec, Cameo; research 2.1, row 7 |
| orange, smoke (red smoke) | as orange | as orange | research 2.1, row 7 |

Lightened by *s* is mix(white `#FFFFFF`, *p*, *s*); darkened by *s* is
mix(black `#000000`, *p*, *s*). With smoke, `--smoke-undercoat` is white
and `#layer-smoke` shows. The silver share 0.35 is the domain spec's text
read literally ("replace the warm tan"); if it draws a silver tabby too
dark, the share is tuned in the palette, not the code.

**The other properties.** `--eye-left` and `--eye-right` from the
individual's eyes. `--nose`, `--face-line` and `--whisker` from a small
table keyed by the colour of the non-orange area (the six eumelanins),
`orange` for a full orange coat, and `white` for a white coat, as the
domain spec asks (Rendering, tips: black cats pink-grey to black, orange
pink, blue slate). `--point-body` is the ivory `#F1E6D3`; `--white`,
`--outline`, `--shade`, `--pupil`, `--inner-ear`, `--blush` and
`--shadow` are constants of the palette, starting from the README's
defaults.

**The eyes.** Blue `#6FA8DC`, aqua `#6FB7A8`, green `#7FA65A` and gold
`#C9962E` are the domain spec's. The domain spec gives copper and gold
one value; copper `#B8692E`, hazel `#9A8A45` and pale blue `#B9D3E6` are
new, chosen by the session to be told apart at the size of the eye, and
tuned by eye.

**Not the theme's.** A black cat is black in the dark theme too; only the
stage behind the cat follows the theme, and `--outline` keeps 3:1
contrast against the stage in both (`css.md`).

## 3. The seeded parts

**The tortoiseshell patches**, from the stream `"tortiePatches"`
(`realize.md`, section 2), when the orange state is `tortie`. The patch
size comes from the phenotype, `small` or `large` (larger with white
spotting, a claim marked UNVERIFIED, research, executive summary, item
18), and `planCat` only reads it. Each blob:
- a centre drawn uniformly in the **patch field**, a few ellipses over
  the head, the body, the legs and the tail laid on the README's
  landmarks, by rejection (point-in-ellipse uses `+`, `*` and
  comparisons only);
- a radius drawn uniformly between the size's minimum and maximum;
- eight vertices at fixed angles 45° apart, whose unit vectors are
  written as literals (no `Math.cos`), each at the radius times a factor
  drawn in [0.75, 1.25];
- a closed path of quadratic Béziers through the midpoints of the
  vertices, numbers rounded to 0.1.

| size | blobs | radius (viewBox units) |
|---|---|---|
| `small` | 16 | 18 to 34 |
| `large` | 7 | 40 to 70 |

These starting values are meant to cover about half of the field
(domain spec, Stochastic traits) and are tuned by eye. Under a white
coat no patches are made.

**The white.** For `graded`, the threshold *t* comes from the grade by a
table of the palette; for `gloves`, from its own entry, small enough
that only the paws, which the map holds at 0, turn white. The starting
values follow the README (low grades 0.1–0.2, mitted and bicolour
0.35–0.5, harlequin 0.6–0.7, van 0.9–0.95):

| grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | gloves |
|---|---|---|---|---|---|---|---|---|---|---|---|
| *t* | 0.12 | 0.18 | 0.30 | 0.38 | 0.45 | 0.55 | 0.65 | 0.75 | 0.88 | 0.95 | 0.04 |

The plan gives `intercept` = 25 × *t* with two decimals, for
`#white-threshold-func`, and the noise seed, an integer in [0, 9999]
from the stream `"whiteEdge"`, for `#white-noise`.

Like the tables of `realize.json`, the patch parameters and the
thresholds give another cat for a seed already shared when they change,
which raises the version of the link (`docs/architecture.md`, section
13).

## 4. The palette file, `src/data/palette.json`

Everything `src/render` tunes by eye, in one file: the base colours, the
shift, the mixing constants, the eyes, the details table, the constants
of the artwork, the threshold table and the patch parameters. Each
colour from the domain spec names it as source; each value chosen here
says `"source": "plan-cat spec, tuned by eye"`. It is read once by
`readPalette(json): Result<Palette, PaletteError>`, which refuses a
colour that is not `#rrggbb`, a share that is not a whole number from 0 to 100, a threshold table
that is not increasing, and a missing key. The data test checks that
every eumelanin, phaeomelanin, eye colour (`EyeColour` of `realize.md`)
and restriction the core can give has its value.

## 5. The interface

```ts
/** A pattern group of the artwork. */
export type PatternGroup = "pattern-mackerel" | "pattern-blotched" | "pattern-spotted" | "pattern-ticked-residual";

/** The layers whose display the plan sets. */
export type ToggledLayer = "layer-pattern" | "layer-tortie" | "use-tortie-pattern"
  | "layer-smoke" | "layer-point" | "layer-white";

/** The custom properties of the artwork, as the README lists them. */
export type CatProperty = "--ground" | "--pattern" | "--tortie-ground" | "--tortie-pattern"
  | "--smoke-undercoat" | "--point-body" | "--point-k" | "--white" | "--shade"
  | "--eye-left" | "--eye-right" | "--pupil" | "--nose" | "--inner-ear" | "--blush"
  | "--outline" | "--face-line" | "--whisker" | "--shadow";

/** What a seed changed in this cat: empty when the seed changes nothing. */
export type SeededPart = "whiteGrade" | "whiteEdge" | "eyes" | "tortiePatches";

export interface CatPlan {
  readonly hair: "short" | "long";
  readonly shown: { readonly [L in ToggledLayer]: boolean };
  readonly pattern: PatternGroup | null;
  readonly tortiePattern: PatternGroup | null;
  readonly properties: { readonly [P in CatProperty]: string };
  /** Path data of the blobs of #tortie-blobs; empty unless tortie. */
  readonly tortieBlobs: readonly string[];
  /** The white map's threshold and noise seed; null when #layer-white is hidden. */
  readonly white: { readonly intercept: string; readonly noiseSeed: number } | null;
  readonly seeded: readonly SeededPart[];
}

/** The plan of one cat. Pure, no DOM; tested in node. */
export function planCat(individual: Individual, seed: Seed, palette: Palette): CatPlan;
```

`seeded` lets the screen say when a re-roll can change nothing: the wild
type gives `[]`, a calico `["whiteGrade", "whiteEdge", "tortiePatches"]`,
a W/w<sup>+</sup> white `["eyes"]`.

## 6. On the page: `Cat` in `src/ui/cat/`

`<Cat plan={plan} title={…} description={…} />`, where the title and the
description are messages already in the page's language.

- **The artwork** is imported as text (`cat.svg?raw`) and parsed once per
  page into a template.
- **Each mounted cat** makes one copy, gives every id and every
  `url(#…)` and `href="#…"` a suffix from a counter in `src/render/`
  (`-c1`, `-c2`; not React's `useId`, whose characters a `url(#…)` must
  escape), so that a second cat on the page is not cut by the first
  one's masks (`docs/architecture.md`, section 9). The copy is inserted
  by an effect, the one synchronizing with something outside React, and
  removed by its cleanup.
- **A new plan changes attributes on the same copy**: `style.setProperty`
  for each property; `display` of each toggled layer; `href` of the two
  `<use>`; the `clip-path` of `#coat` and the outline shown; the children
  of `#tortie-blobs`, replaced; `intercept` and `seed` of the white's
  filter. The artwork is never parsed again, and nothing from outside is
  written into its markup.
- **For a screen reader** the root `<svg>` has `role="img"` and
  `aria-labelledby` naming its `<title>` and `<desc>`, filled with the
  title and the description; the groups inside are not announced.
- **Size** comes from CSS: the container's width and `aspect-ratio:
  520 / 420`, the `viewBox`.

## 7. How it is verified

**In Vitest, under node, at `planCat`**, with the palette of the file:
- the first test: the wild-type individual gives the short hair,
  `#pattern-mackerel`, only `layer-pattern` shown among the toggled
  layers, `--ground` mix(black, tan, 35) = `#8E714E` worked by hand,
  `--pattern` `#1F1B1A`, eyes gold `#C9962E` on both, `seeded` `[]`;
- one test per row of the table of section 1, and per row of the table
  of derived colours, with values worked by hand: c<sup>s</sup>/c<sup>s</sup>
  black gives `--pattern` `#3A2920` and `--point-k` 0.85; a/a black hides
  `layer-pattern`; O/Y red shows the pattern with `--pattern` = red
  darkened 25%;
- a white coat (W/w<sup>+</sup>; c/c; both, with S/S and O/o under the
  white) shows no toggled layer, no blobs, `white` null, `--ground` the
  white;
- a calico with seed 1: its blobs and noise seed written as literals once
  the code runs, and pinned; seed 2 gives other blobs; the same
  phenotype from O/o and from o/O gives equal plans;
- the patch sizes: over seeds 0 to 199, the mean area of a `large` blob
  is over three times that of a `small` one, and the mean covered share
  of the field, sampled on a grid of 4 units, is between 0.35 and 0.65
  for both sizes;
- `gloves` gives intercept `1.00` for every seed; grade 10 gives `23.75`.

**In Vitest, under jsdom, at `Cat`**: two cats in one document have no
id in common and every reference resolves inside its own cat; a second
plan changes attributes without replacing the root `<svg>`; the title
and description are in place.

**In Vitest, at the artwork**: every id the plan names exists in
`cat.svg` (`render.md`).

**In Playwright, in Chromium and WebKit** on the owner's Mac, and in
Firefox too on GitHub (`.claude/skills/coding/testing.md`): screenshots
of named cats, opened in the builder with a fixed seed (the flow fixes
the browser's random source with an init script, so the builder's first
seed is known): the wild type; black a/a; chocolate; lilac; red O/Y;
tortoiseshell XX O/o a/a; calico O/o a/a S/w<sup>+</sup>; van S/S;
gloves; seal point; blue mink; sepia; silver tabby; black smoke;
long-haired blotched; spotted; ticked; ticked residual; white
W/w<sup>+</sup>; albino; XXY O/o. The session and the owner look at
them; the masks must line up with both silhouettes, and nothing must
show past the outline. For the calico, a flow also reads the path data
of the blobs and the white's `intercept` and `seed` from the page and
compares them with the literals of the node test: the same seed gives
the same cat in every engine. The pixels of the white's edge may differ
by one between engines (`docs/architecture.md`, invariant 4); they are
compared by eye, each engine with itself.

## 8. Not in this spec

- The export as SVG and PNG: a later piece.
- The words of the title and the description: the screen spec; the
  registry name in the title: piece 2.
- The lower contrast of red a/a cats, and ghost markings: left out
  (section 1).
- The temperature of the colourpoint (`docs/architecture.md`, section
  15, point 8).
