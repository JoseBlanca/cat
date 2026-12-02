# Module spec: the plan of the drawing (`planCat`) and the palette

`planCat` turns a phenotype, one cat with its environment, into a
**plan**: which layers
of the artwork show, the value of each colour, the tortoiseshell patches
and the edge of the white. The component of `src/ui` that draws a cat
applies the plan to its own copy of the artwork. If the plan is wrong, a
student sees stripes on a solid black, a white cat with a pattern under
its white in the exported file, or a calico whose patches fall
differently in Safari than in Chrome.

Written on 1 December 2026. State: **revised** on 1 December 2026, after
the spec-reviewer and first-reader passes, and **approved** by the owner on 1
December 2026; **revised and approved by the owner** on 1 December 2026, after the third to fifth revisions, for the eye colours, once the genetic background was removed
(`docs/specs/core/phenotype.md`). On 1 December 2026 the owner renamed the concepts
(`docs/architecture.md`, section 1): what this spec called the
individual is the phenotype, and what it called the phenotype is the
reaction norm, which the phenotype carries; `planCat` now takes the
phenotype alone, and reads the seed from its environment. Built by the
builder's first piece and published on 1 December 2026, in
`src/render/planCat.ts`, `src/render/palette.ts` and `src/ui/cat/Cat.tsx`
(corrected by the session after the reviews of the live builder, 1
December 2026, where this line said "No code yet").
It develops section 1 ("CatPlan") and section 9 of
[`docs/architecture.md`](../../architecture.md) and
`.claude/skills/coding/render.md`, against the contract of the artwork,
[`assets/cat/README.md`](../../../assets/cat/README.md) (three-quarter
pose, `viewBox` `0 0 520 420`), whose ids and custom properties it does
not repeat, and to which it adds one mask (section 3). A **custom
property** is a named colour value set on the cat's root `<svg>`, such
as `--ground`, that the layers read. It depends on
[`docs/specs/core/phenotype.md`](../core/phenotype.md) and the approved
[`docs/specs/core/genotype-and-reaction-norm.md`](../core/genotype-and-reaction-norm.md).
Modules: `src/render/planCat.ts`, `src/render/palette.ts`,
`src/ui/cat/Cat.tsx`; data: `src/data/palette.json`.

**Amended by the owner's decisions of 2 December 2026**: the warmth of
the coat, which the phenotype now draws, sets the tan of the tabby
ground and the orange and cream (section 2, "The warmth"), and is a
seeded part (section 5); and the map of the white is drawn so that the
white of S runs from the chest along the belly and down the legs without
a break (section 3, "The map of the white").

## 1. What the plan shows

The plan reads, all from the phenotype, the coat and the areas of its
reaction norm (`areas(coat)`, one area, or two for a tortoiseshell with
the orange one first), the phenotype's white, eyes and warmth, and the
seed of its environment. It holds no rule of genetics of its own
(`docs/architecture.md`, invariant 10: names and steps are made from
the reaction norm or the phenotype, never from the genotype, and so is
the drawing).

| part of the artwork | shown when |
|---|---|
| `#silhouette-long` and `#outline-long`, else the short ones | `longHair` |
| `#layer-base` | always; for a white coat, filled with the white |
| `#layer-pattern`, `#use-pattern` naming the group | coloured coat, the non-orange area (or the only area) has `patternVisible`, and the pattern is not `ticked` |
| `#layer-tortie`, `#use-tortie-pattern` | orange `tortie`; its pattern hidden for `ticked` |
| `#layer-smoke` | silver `smoke` |
| `#layer-point`, `--point-k` 0.85 / 0.55 / 0.25 | `tyr` `point` / `mink` / `sepia` (domain spec, Colour palette) |
| `#layer-white`, masked by `#mask-white` | white `graded` |
| `#layer-white`, masked by `#mask-gloves` | white `gloves` |

- **A full orange coat** is drawn in the base stack with the orange
  colours, not in `#layer-tortie`.
- **The pattern group**: `mackerel`, `blotched` and `spotted` name their
  groups. `tickedResidual`, a cat with one Ti<sup>A</sup>
  (Ti<sup>A</sup>/Ti<sup>+</sup>), ticked on the body with thin bars left
  on the legs and tail, names `#pattern-ticked-residual`. `ticked`
  (Ti<sup>A</sup>/Ti<sup>A</sup>) shows no group (README).
  `#pattern-ghost` is never used: ghost markings in smokes are a
  breeders' observation marked UNVERIFIED (research, section 2.1, row
  6).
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
Colours are mixed per channel in sRGB with integer arithmetic, so that no
value falls on a rounding edge: with the share *s* written as a whole
percentage, `mix(a, b, s)` is ⌊(*s*·*a* + (100 − *s*)·*b* + 50) / 100⌋
for each channel. **Lightened** by *s* is mix(white `#FFFFFF`, *p*, *s*);
**darkened** by *s* is mix(black `#000000`, *p*, *s*).

**The base colours** are the domain spec's (Colour palette): eumelanin
black, chocolate, cinnamon, dense and dilute; phaeomelanin red and
cream.

**The seal or sable shift.** Under every restriction, `sepia`, `mink` and
`point`, eumelanin is drawn as if the enzyme were weaker even in the
cool points (domain spec, Colour palette, Seal; research, section 2.1,
row 11). The domain spec gives one value, black → seal `#3A2920`. This
spec extends it to the other five eumelanins by adding the same
difference to each channel, (+27, +14, +6), clamped at 255: blue
`#6F7A86` becomes `#8A888C`. Phaeomelanin is not shifted. The words,
seal, sable, natural, are the names' (piece 2). This extension is the
session's, a heuristic of drawing to be tuned by eye, and lives in the
palette as the shift.

**The derived colours of an area**, with *e* the (shifted) eumelanin and
*p* the phaeomelanin. The shares are named constants of the palette,
each with its source:

| area | `--ground` (or `--tortie-ground`) | `--pattern` (or `--tortie-pattern`) | source |
|---|---|---|---|
| non-orange, agouti | mix(*e*, tan `#C9A06A`, 35) | *e* | domain spec, Tabby ground |
| non-orange, agouti, silver | mix(*e*, near-white `#E4E4E1`, 35) | *e* | domain spec, Silver ground |
| non-orange, a/a (smoke too) | *e* | — | domain spec, Rendering, layer 2 |
| orange | *p* lightened 15 | *p* darkened 25 | domain spec, Orange tabby |
| orange, silver with A (cameo tabby) | mix(*p*, near-white, 20) | *p* | domain spec, Cameo; research 2.1, row 7 |
| orange, smoke (red smoke) | as orange | as orange | research 2.1, row 7 |

Worked by hand: red `#D9822B` gives the ground `#DF954B` and the pattern
`#A36220`; cream `#EFCF9E` gives `#F1D6AD` and `#B39B77`. These are the
colours of warmth 3, below. With smoke,
`--smoke-undercoat` is white and `#layer-smoke` shows. The silver share
35 is the domain spec's text read literally ("replace the warm tan"); if
it draws a silver tabby too dark, the share is tuned in the palette, not
in the code.

**The warmth** (added on 2 December 2026). The phenotype's warmth, a
level from 1, cool, to 5, warm (`phenotype.md`, section 1), chooses the
tan of the non-orange agouti ground and the phaeomelanin of an orange
area, red or cream, from a row of five colours each in the palette.
Level 3 is the domain spec's colour, tan `#C9A06A`, red `#D9822B` and
cream `#EFCF9E`, so a cat of level 3 has the colours worked above. Level
1 is a cool, greyish tan and a yellowish orange, and level 5 a rufous
tan and a deep red orange: the ground of level 1 (`#7A6C5C` on black)
is a cool grey-brown tabby, and that of level 5 (`#9A6A3E`) a warm
rufous brown one, the two ends the owner chose against two reference
photographs on 2 December 2026. The ten colours other than
level 3 are the session's, tuned by eye, and illustrative. A coat whose
warmth is `none` takes level 3 where it needs a phaeomelanin, a cameo or
a red smoke, which the inhibitor pales, and needs no tan. The mixing
rules of the table above are unchanged: they take the tan and *p* of
the level.

**The other properties.** `--eye-left` and `--eye-right` from the
phenotype's eyes. `--nose`, `--face-line` and `--whisker` from a small
table keyed by the colour of the non-orange area (the six eumelanins),
`orange` for a full orange coat, and `white` for a white coat, as the
domain spec asks (Rendering, tips: black cats pink-grey to black, orange
pink, blue slate). `--point-body` is the ivory `#F1E6D3`; `--white`,
`--outline`, `--shade`, `--pupil`, `--inner-ear`, `--blush` and
`--shadow` are constants of the palette, starting from the README's
defaults.

**The eyes.** Four colours, those an eye of the phenotype can have
(`EyeColour` of `phenotype.md`): blue `#6FA8DC`, aqua `#6FB7A8` and gold
`#C9962E`, the domain spec's, and pale blue `#B9D3E6`, new, chosen by
the session and tuned by eye. Gold is also the fixed colour of eyes that
no locus decides. Copper, green and hazel, the colours of the genetic
background the user once chose, were removed with it on 1 December
2026.

**Not the theme's.** A black cat is black in the dark theme too; only
the stage behind the cat follows the theme, and `--outline` keeps 3:1
contrast against the stage in both (`css.md`).

## 3. The parts drawn from the seed, and the white

These parts are the environment's: the seed of the phenotype's
environment, `phenotype.environment.seed`, gives their streams.

**The tortoiseshell patches**, from the stream `"tortiePatches"`
(`phenotype.md`, section 2), when the orange state is `tortie`. Where
they fall stands for the random inactivation of one X in each line of
pigment cells (research, section 1.2, O). The patch size comes from the
reaction norm, `small` or `large` (larger with white
spotting, S/w<sup>+</sup>, S/w<sup>g</sup> or S/S, a claim marked
UNVERIFIED, research, executive summary, item 18), and `planCat` only
reads it.

The **patch field** is a few ellipses laid on the README's landmarks
that together cover the long-hair silhouette, the locks and the plume of
the tail included, and so the short one too. Each blob has:
- a centre drawn uniformly in the field, by rejection (a point is inside
  an ellipse by `+`, `*` and comparisons only);
- a radius drawn uniformly between the size's minimum and maximum;
- eight vertices at fixed angles 45° apart, whose unit vectors are
  written as literals (no `Math.cos`), each at the radius times a factor
  drawn in [0.75, 1.25];
- a closed path of quadratic Béziers through the midpoints of the
  vertices, numbers rounded to 0.1.

The **coverage** of a set of blobs is the share of the points of a grid
of 4 units, inside the field, that fall in a blob; what spills past the
field counts for nothing. The counts and radii are set, in the palette,
so that the mean coverage over seeds 0 to 199 is between 0.45 and 0.55
for both sizes, about half of the body (domain spec, Stochastic traits),
with each `large` blob over three times the mean area of a `small` one.
The starting values, before that calibration, are 16 blobs of radius 18
to 34 for `small` and 7 of radius 40 to 70 for `large`. Under a white
coat no patches are made.

**The map of the white** (amended on 2 December 2026, decided by the
owner). The white of S runs from the chest along the belly and down the
legs without a break, like a mackerel tabby with a white chest, belly
and legs, which the owner chose as the model from a reference
photograph on 2 December 2026. So the map of the white, `#map-white` of the artwork,
which a grade cuts at its threshold, grows steadily lighter from the
underside up, and at every grade:
- grade 1 is the paws and a spot on the chest, a locket;
- from grade 2 the white is one region, joined from the paws through
  the legs to the belly and the chest: no coloured band across the belly
  between the chest and the belly, and no coloured spot inside the
  white. The belly between the legs whitens at the same grade as the
  upper legs, so an S/w<sup>+</sup> cat of grade 2 to 4 shows a white
  belly between its front and hind legs, as the description "from the
  belly and paws up" says, and not a thin strip;
- the flank and the shoulder whiten from below as the grade rises, and
  the head top and the tail stay coloured to grade 10;
- no grade leaves a strip of coat thinner than a stripe of the
  pattern: at grade 9 the back keeps a coloured patch about 30 units
  deep under its outline, and at grade 10 the back is white whole
  (amended on 2 December 2026, after the render review found a strip
  about 19 px deep under the back of an S/S cat of grade 9, filled by
  the back stripe of the mackerel).

Before this amendment the map drew the belly as a narrow ellipse that
the gradient of the body, painted after it, covered in part, and a
lighter ridge lay between the chest and the belly: a calico of grade 3
(O/o a/a S/w<sup>+</sup>, seed 1) showed a coloured band across its
belly. The edge of the white is made as smooth as the generator allows,
with no step a pixel high along it. The map is made by the generator
(`tools/cat-art/`), not by editing `cat.svg`, so that it can be made
again.

**The white of a graded cat**, with `#mask-white`: the threshold *t*
comes from the grade by a table of the palette, and the plan gives
`intercept` = 25 × *t* with two decimals, for `#white-threshold-func`,
and the noise seed, `nextBelow(stream(seed, "whiteEdge"), 10000)` with
the seed of the environment, for
`#white-noise` (README, Masks and maps). The table is **calibrated** so
that each grade draws its target share of white (`phenotype.md`, section
1), measured on the artwork: the share is the white pixels over the coat
pixels of the short-haired cat, drawn at a fixed size with every other
layer hidden. The targets of the grades are defined on the short-haired
coat. On the long-haired coat the plume of the tail, which a van keeps
coloured, doubles the tail's area, so the same *t* draws less white
there: its drawn share must rise with the grade and stay within 6
points below the short-haired share at every grade, 6 being the
smallest gap between two grades (decided by the session on 1 December
2026; measured that day, 0 to 5 points below). With the map of 2
December 2026 the table is calibrated again, to the same targets, and
the long-haired share may also lie up to 2 points above the short one:
the belly fringe and the chest ruff grow from the belly and the chest
and whiten with them, so at grade 3 the long coat drew 1.3 to 1.5 points
more white than the short one, in Chromium 153 and WebKit 26.6 at 352
px (decided by the session on 2 December 2026; the earlier rule allowed
half a point above, for the noise of the edge). The
starting values, before the first calibration, were the README's
ranges raised to the shares of `phenotype.md`:

| grade | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| *t* | 0.20 | 0.35 | 0.45 | 0.52 | 0.60 | 0.66 | 0.72 | 0.80 | 0.88 | 0.95 |

Grade 10 stays at or below 0.95, where the head top and the tail keep
their colour (`phenotype.md`, section 1).

**Gloves**, with `#mask-gloves`, a new mask of the artwork: white shapes
over the four paws, up to the top of the paw, fixed, for both
silhouettes. This piece changes the artwork to add it: the generator in
`tools/cat-art/` draws it, `cat.svg` is generated again, and the
contract, `assets/cat/README.md`, lists it in its table of masks; its
render stack's line for `#layer-white` then reads "mask=#mask-white or
#mask-gloves", each with the cat's suffix once on the page. Gloves use no threshold and no stream: the same paws for
every seed.

The patch parameters, the threshold table, the map of the white, the
colours of the warmth and the gloves' mask give another cat for a seed
already shared when they change, so
`palette.json` has a `version`, raised with each such change, which the
link of piece 3 ties to its own version `v` (`docs/architecture.md`,
section 13).

## 4. The palette file, `src/data/palette.json`

Everything `src/render` tunes by eye, in one file: its `version`, the
base colours, the shift, the mixing shares, the colours of the five
levels of warmth, the eyes, the table of the details, the constants of
the artwork, the threshold table and the patch parameters. Each colour from the domain spec names it as its
source; each value chosen here says `"source": "plan-cat spec, tuned by
eye"`. It is read once by `readPalette(json): Result<Palette,
PaletteError>`, which refuses a colour that is not `#rrggbb`, a share
that is not a whole number from 0 to 100, a threshold table that does
not rise from grade to grade, a row of warmth that is not five colours
or whose level 3 is not the tan, red or cream of the palette, and a
missing key. The data test checks
that every eumelanin, phaeomelanin, eye colour (`EyeColour` of
`phenotype.md`) and restriction the core can give has its value.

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
export type SeededPart = "whiteGrade" | "whiteEdge" | "eyes" | "tortiePatches" | "warmth";

/** The white layer: its mask, and for a graded cat the filter's values. */
export type WhitePlan =
  | { readonly kind: "graded"; readonly intercept: string; readonly noiseSeed: number }
  | { readonly kind: "gloves" };

export interface CatPlan {
  readonly hair: "short" | "long";
  readonly shown: { readonly [L in ToggledLayer]: boolean };
  readonly pattern: PatternGroup | null;
  readonly tortiePattern: PatternGroup | null;
  readonly properties: { readonly [P in CatProperty]: string };
  /** Path data of the blobs of #tortie-blobs; empty unless tortie. */
  readonly tortieBlobs: readonly string[];
  /** Null when #layer-white is hidden. */
  readonly white: WhitePlan | null;
  readonly seeded: readonly SeededPart[];
}

/** The plan of one cat; the seed comes from phenotype.environment. Pure, no DOM; tested in node. */
export function planCat(phenotype: Phenotype, palette: Palette): CatPlan;
```

Two plans are compared by `samePlan(a, b): boolean`, a pure function of
`src/render` that compares them field by field, tested in node: equal
plans for two genotypes that differ at a masked locus, unequal for a
change of seed on a calico. The screen uses it to say that the cat looks
the same.

`seeded` lets the screen show the row of four small cats only when
another seed can change something (the builder's screen spec, section
9), and name what the seed decided in each: the wild type and a gloved
tabby give `["warmth"]`, a calico `["whiteGrade", "whiteEdge",
"tortiePatches", "warmth"]`, a W/w<sup>+</sup> white `["eyes"]`, and a
solid black a/a, a silver tabby and a gloved a/a black `[]` (amended on
2 December 2026, when the warmth was added). The ids in the
plan, `#pattern-mackerel` and the others, are the artwork's own; the
component gives them the cat's suffix wherever it writes them.

## 6. On the page: `Cat` in `src/ui/cat/`

`<Cat plan={plan} name={…} description={…} />`, where the name and the
description are texts already in the page's language, made by the
screen (`render.md` is aligned with this in the same branch). A cat
drawn inside a button, a small cat of the builder's row, is
`<Cat plan={plan} inButton />` (added on 2 December 2026 by the
builder's screen spec, section 9): it has no name and no description of
its own, its `<title>` and `<desc>` stay empty, and its root `<svg>` is
`aria-hidden` with no `role`, since the button names it. Each small cat
has its own copy of the artwork, with its own suffix.

- **The artwork** is imported as text (`cat.svg?raw`) and parsed once per
  page into a template.
- **Each mounted cat** makes one copy and gives every id, and every
  `url(#…)` and `href="#…"` that names one, a suffix from a counter in
  `src/render/` (`-c1`, `-c2`; not React's `useId`, whose characters a
  `url(#…)` must escape), so that a second cat on the page is not cut by
  the first one's masks (`docs/architecture.md`, section 9). Every id
  the component writes later, the `href` of a pattern, a `mask`, a
  `clip-path`, gets the same suffix. The copy is inserted by an effect,
  the code React runs to keep something outside it in step, and removed
  by the effect's cleanup.
- **A new plan changes attributes on the same copy**: `style.setProperty`
  for each property; `display` of each toggled layer; `href` of the two
  `<use>`; the `clip-path` of `#coat` and the outline shown; the children
  of `#tortie-blobs`, replaced; the `mask` of `#layer-white`; the
  `intercept` and `seed` of the white's filter. After a change of the
  filter, the component removes the `mask` attribute of `#layer-white`,
  reads the layout of that layer (`getBoundingClientRect`), and sets the
  attribute again. WebKit 26.6 (Safari's engine, in Playwright 1.63)
  keeps drawing the old mask otherwise: removing and setting it in the
  same task without the read does not redraw it, and waiting a frame
  instead shows the coat all white for that frame (found by the spec
  review on 1 December 2026). The artwork is never parsed again, and nothing from
  outside is written into its markup.
- **For a screen reader** the component adds to the root `<svg>` a
  `<title>` and a `<desc>` with ids of their own, and gives the `<svg>`
  `role="img"` (it is read as one picture), `aria-labelledby` naming the
  title (the short name) and `aria-describedby` naming the description,
  which a user reads on demand. The groups inside are not announced.
- **Size** comes from CSS: the container's width and `aspect-ratio:
  520 / 420`, the `viewBox`.

## 7. How it is verified

**In Vitest, under node, at `planCat`**, with the palette of the file:
- the first test: the wild-type phenotype of warmth 3 (seed 7) gives
  the short hair, `#pattern-mackerel`, only `layer-pattern` shown among
  the toggled layers, `--ground` mix(black, tan, 35) = `#8E714E` worked
  by hand, `--pattern` `#1F1B1A`, eyes gold `#C9962E` on both, `seeded`
  `["warmth"]`;
- the warmth: the wild type of warmth 2 (seed 1) gives `--ground`
  mix(black, the tan of level 2, 35), and O/Y of warmth 2 the ground and
  pattern of the red of level 2, worked by hand from the palette; a/a
  black gives `seeded` `[]`; a silver tabby and a cameo the same colours
  for every seed;
- one test per row of the table of section 1 and of the table of derived
  colours, with the values worked by hand: c<sup>s</sup>/c<sup>s</sup>
  black gives `--pattern` `#3A2920` and `--point-k` 0.85; a/a black
  hides `layer-pattern`; O/Y red shows the pattern, `--ground`
  `#DF954B`, `--pattern` `#A36220`;
- a white coat (W/w<sup>+</sup>; c/c; both, with S/S and O/o under the
  white) shows no toggled layer, no blobs, `white` null, `--ground` the
  white;
- w<sup>g</sup>/w<sup>g</sup> gives `white` `{ kind: "gloves" }` for
  seeds 0 to 99, and `seeded` `["warmth"]` on a tabby, `[]` on an a/a
  black;
- a calico with seed 1: its blobs and noise seed written as literals once
  the code runs, and pinned; seed 2 gives other blobs; the phenotypes
  from O/o and from o/O, with the same environment, give equal plans;
- the patch sizes: over seeds 0 to 199, the coverage and the ratio of
  areas of section 3;
- grade 10 gives the intercept of its calibrated *t*;
- `samePlan`, as in section 5.

**In Vitest, under jsdom, at `Cat`**: two cats in one document have no id
in common, and every `url(#…)` and `href="#…"` resolves inside its own
cat, after the first plan and again after a second one; a second plan
changes attributes without replacing the root `<svg>`; the title and
description are in place and named by `aria-labelledby` and
`aria-describedby`.

**In Vitest, at the artwork**: every id the plan names exists in
`cat.svg`, `mask-gloves` among them (`render.md`).

**In Playwright, in Chromium and WebKit** on the owner's Mac, and in
Firefox too on GitHub (`.claude/skills/coding/testing.md`). The flows
open the builder with the browser's random source fixed by an init
script, so the seed is known.
- **Screenshots of named cats**: the wild type; black a/a; chocolate;
  lilac; red O/Y; tortoiseshell XX O/o a/a; calico O/o a/a
  S/w<sup>+</sup>; van S/S; gloves; seal point; blue mink; sepia; silver
  tabby; black smoke; long-haired blotched; spotted; ticked;
  Ti<sup>A</sup>/Ti<sup>+</sup>; white W/w<sup>+</sup>; albino; XXY O/o.
  The session and the owner look at them: the masks line up with both
  silhouettes, nothing shows past the outline.
- **The same seed, the same cat**: for the calico, the path data of the
  blobs and the white's `intercept` and `seed` read from the page equal
  the literals of the node test, in every engine. The pixels of the
  white's edge may differ by one between engines (`docs/architecture.md`,
  invariant 4); they are compared by eye, each engine with itself.
- **The map of the white**: screenshots of an S/w<sup>+</sup> tabby at
  grades 1 to 5, of the calico O/o a/a S/w<sup>+</sup> of seed 1,
  and of an S/S tabby at grades 8 to 10, looked at by the session and
  the owner: one white region from the paws to the chest from grade 2,
  no coloured band across the belly, no strip of coat thinner than a
  stripe.
- **The calibration of the white**: for each grade, with a fixed noise
  seed, the drawn share of white, measured as in section 3, is within 2
  points of its target share, less than half the smallest gap between
  two grades (6 points), so a grade drawn as its neighbour, or grade 1
  drawn with no white, fails.
- **A swap and "Four other cats" redraw the white** (the re-roll's
  test until 2 December 2026, carried over to the row of four small
  cats): on one page, an S/S cat swapped with a small cat of another
  grade, and a small cat redrawn by "Four other cats" at a seed of
  another grade, each look as on a page opened directly at that seed:
  their screenshots, untouched, differ in under 0.5% of the pixels, and
  their shares of white within 1 point. In WebKit 26.6 the screenshots
  differ in 8.7% of the pixels without the re-setting of the mask,
  measured on 2 December 2026. The share alone does not show it: to
  measure it the flow changes the cat's styles, which makes WebKit draw
  the cat again, and the swap's flow with the share alone, as the
  re-roll's was, passed with the defect present.

## 8. Not in this spec

- The export as SVG and PNG: a later piece.
- The words of the name and the description: the screen spec; the
  registry name: piece 2.
- The lower contrast of red a/a cats, and ghost markings: left out
  (section 1).
- The temperature of the colourpoint (`docs/architecture.md`, section
  15, point 8).
