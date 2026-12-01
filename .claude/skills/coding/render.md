# The drawing of the cat: `src/render` and `assets/cat/`

How the cat is drawn: the artwork, the plan of the drawing that
`src/render` makes from a phenotype, one cat with its environment, the
component of `src/ui`
that puts it on the screen, and the export. Read it before changing any
of these. `core.md`, beside this file, says what the phenotype and the
reaction norm it carries hold;
`react.md` how a component mounts; `css.md` the styles of the page
around the cat.

Written on 1 December 2026, from the domain spec, sections "Rendering"
and "Stochastic traits", and from the artwork as it stood that day,
`assets/cat/cat.svg` with its contract `assets/cat/README.md`, drawn by
another session. The README is the contract of the artwork, its ids, its
layers and its custom properties, and is not repeated here; this file
adds what the code must do with it. Where the two disagree, the session
that finds it tells the owner, and neither is changed in silence.

## The principle: the artwork drawn once, recoloured and switched

The cat is one SVG, made once by the generator in `tools/cat-art/`, a stack of layers each tied to one step
of the chain. A phenotype only chooses which layers and which pattern
show, which masks cut them, and the values of the custom properties that
colour them. No code of ours reads or writes a pixel: no canvas whose
pixels are read, no image made in JavaScript. The reasons are those of
the domain spec, a flat drawing recolours cleanly, and two more: the cat
exports as a file a teacher can put in a slide at any size; and a layer
tied to a step lets the screen say which step drew which part of the
cat.

The artwork does use the browser's SVG filters in three places: the
grayscale maps of the white and of the points are blurred, and the map
of the white is thresholded, with a seeded turbulence that roughens its
edge, into the mask of the white (README, "Masks and maps"). The browser
draws them, not our code, so the principle holds; but a filter is drawn
in pixels by each engine, and that has two costs this file keeps in
sight, below: the same seed may give an edge of white that differs by a
pixel between engines, and a program that is not a browser may draw the
exported file otherwise. Whether the white stays a filtered map, or
becomes nested vector shapes, one per grade, is a question for the owner
when the first piece that draws the white is specified.

## The artwork, `assets/cat/`

What the code relies on, from the README:

- **One `viewBox`, `0 0 520 420`**, for every layer, mask and map.
- **The ids** of the silhouettes, the pattern groups, the layers, the
  masks and maps, the details and the outlines, as the README lists them.
  The list the code uses is an `as const` array in `src/render/`, and a
  test checks that the artwork has each of those ids, so that an id
  renamed in the drawing fails a test and not a cat.
- **The custom properties** the README lists, `--ground`, `--pattern`,
  `--tortie-ground`, `--point-k`, `--eye-left` and the others, each with
  its fallback in the artwork. They are the cat's own, set on the root
  `<svg>` of each cat. The page's tokens are named by role with a prefix,
  `--color-…`, `--space-…` (`css.md`), and never use a name of the cat's,
  so that neither reaches the other.
- **Nothing that breaks the export or reaches outside**: no
  `<foreignObject>`, which taints the canvas of the PNG in Safari and
  makes the export throw; no `<image>`, no link to another file, no font;
  no `<script>` and no event attribute. A test checks the file for them.

The artwork is ours and trusted. Whatever way it reaches the page,
inlined by Vite as text or turned at build time into a module, which
`docs/architecture.md` decides, nothing that comes from a link or from a
user is ever written into its markup.

## The layers and the steps

From the bottom up, as the README's render stack has them, with the step
of the chain that decides each:

| layer | decided by |
|---|---|
| the clip of the coat, `#silhouette-short` or `#silhouette-long`, and the outline that goes with it | L |
| `#layer-base`, the ground of a tabby, the solid eumelanin of a/a, or the phaeomelanin | A, B, D, O, I |
| `#layer-pattern`, the pattern group named by `#use-pattern` | Ti, T, Sp; shown or hidden by A |
| `#layer-tortie`, the orange stack inside the patches of `#mask-tortie` | O |
| `#layer-smoke`, the pale undercoat | I with a/a |
| `#layer-point`, the body paled toward ivory by `--point-k` | C, on both pigments (research, section 2.1, row 9) |
| `#layer-white`, through `#mask-white` | KIT, and the white of W or c/c |
| `#details`, the eyes, the nose leather, the pads, the whiskers | C and KIT for the eyes; the pigments for the nose |

- **The tortoiseshell is two whole stacks**, the coloured one and the
  orange one, the second cut by the mask of the patches, as the domain
  spec advises and the artwork draws it: exact at every edge, where
  patches recoloured one by one would leave seams.
- **A step hidden by an earlier one shows nothing.** A hidden layer has
  `display="none"` in the artwork; the plan sets it on every layer its
  step does not show, and the export removes every element so hidden
  (below). A layer covered by the white rather than hidden would still be
  in the exported file, and a student who opens a white cat in Inkscape
  would find stripes under the white of a cat whose explanation says it
  has none showing.

## The plan of the drawing

`planCat(phenotype, palette): CatPlan`, in `src/render`, is a pure
function with no DOM, as the core's are, and is tested in node. It reads
the phenotype alone, and takes the seed of its streams from the
phenotype's environment, `phenotype.environment`. It gives, as data:

- which layers show, which pattern `#use-pattern` and
  `#use-tortie-pattern` name, which silhouette clips the coat and which
  outline shows;
- the value of each custom property, written out, `#4b2e22`, and
  `--point-k` as a number;
- the seeded parts: the path data of the patches of a tortoiseshell for
  `#tortie-blobs`, and the threshold and the seed of the turbulence of
  the white, for `#white-threshold-func` and `#white-noise`;
- the list of what the seed changed in this cat, so that a screen can
  say when another seed would change nothing.

The texts that name and describe the cat as an image are made by the
screen from the phenotype and the plan, in the page's language, and
given to the component with the plan (`docs/specs/render/plan-cat.md`,
section 6; revised on 1 December 2026 by the builder's first piece).

The component of `src/ui` that draws the cat takes the plan and nothing
else, and holds no rule of its own about what a phenotype shows; it sets
the attributes and the properties the plan gives on its own copy of the
artwork. So the builder, the litter of the cross and a problem for class
draw the same cat from the same phenotype. The README's
`preview.html` does the same by hand, and is a demonstration, not code
of the site.

### The colours of the fur are data

- **The palette is `src/data/palette.json`**: the six colours of
  eumelanin and the two of phaeomelanin of the domain spec, "Colour
  palette", the eyes, the nose leather and the pads, the outline and the
  lines of the face, and the colours the derived ones are mixed toward,
  the warm tan, the near white of silver, the ivory of the points. The
  domain spec calls its values illustrative, starting points to be tuned
  by eye against photographs; they are tuned in that file, never in the
  code and never in the artwork, whose fallbacks only make the bare file
  a brown mackerel tabby.
- **The derived colours are mixed by the plan**, in one function over
  the channels of sRGB, from the proportions the domain spec gives, 35%
  of eumelanin in the ground of a tabby, the pattern of a red darkened by
  a quarter, each a named constant with its source. Not with
  `color-mix()` in CSS: the exported file and the tests need the value
  written out, and a program that opens the SVG does not know CSS.
- **The grade of white is mapped to the threshold of the map** by a
  table in the data, from the README's values, about 0.1 to 0.2 for the
  lowest grades up to 0.9 to 0.95 for a van and above 1.05 for all white.
  The grade itself is drawn by the core (`core.md`, "The chain") and is
  illustrative (research, section 4.5), which the screen says.
- **The cat's colours are not the theme's.** A black cat is black in the
  dark theme too; the theme reaches the stage around the cat and nothing
  inside it (`css.md`).
- **A test checks the palette against the core**: every colour of
  eumelanin, of phaeomelanin, of the eyes and of the restriction that the
  chain can give has its value.

### What is drawn at random

What the drawing draws is the environment's, as the core's draws are:
what the model leaves to the seed, from the seed of the phenotype's
environment. For the patches of a tortoiseshell that is chance alone,
the random inactivation of an X.

- **The patches of a tortoiseshell** are seeded blobs over the body,
  where the random inactivation of an X put each line of pigment cells,
  covering about half of it (domain spec, Stochastic traits), from the
  stream `"tortiePatches"` of the core's generator (`core.md`, "The
  seeded generator"). Their size is not the drawing's to decide: the
  reaction norm gives it, larger for a calico than for a tortoiseshell as
  the domain spec asks, marked UNVERIFIED as the research does
  (executive summary, item 18), and the plan only reads it
  (`docs/architecture.md`, section 1).
- **The seed of the turbulence of the white** is an integer from the
  stream `"whiteEdge"`.
- **The rule of the core holds here**: integer draws, and the geometry of
  the patches reached from them by `+`, `-`, `*`, `/` and `Math.sqrt`
  only. A path computed through `Math.sin` or `Math.cos` may differ in its
  last bit between engines, and a point of a patch on the edge of a leg
  may then fall inside it in one browser and outside in another. Where a
  curve is needed, it is a Bézier of the path, drawn by the browser from
  control points computed so.
- **Numbers of a path are rounded** to a tenth of a unit of the
  `viewBox`, so that the exported file stays small and two engines write
  the same text.
- **What the filters draw is the engine's.** The plan gives the same
  threshold and the same seed of turbulence in every engine, which a test
  in node pins; how each engine rasterises the turbulence, the blur and
  the threshold is not ours, and may move the edge of the white by a
  pixel. It is checked by eye, the screenshots of one cat with white in
  the three engines side by side, and said in the report.

## On the screen

- **Each cat has its own ids.** Every id of the artwork and every
  `url(#…)` and `href="#…"` that names one is given a suffix for that
  cat, from a counter in `src/render/`, as the README's `instantiate()`
  does. The litter of the cross draws several cats in one page, and
  `mask="url(#mask-tortie)"` looks its id up in the whole document: with
  two cats, the second would be cut by the first one's patches. React's
  `useId` is not used for it, since the ids it makes hold characters that
  a `url(#…)` must escape.
- **A new plan changes attributes**, the custom properties, the
  `display` of the layers, the `href` of the pattern, the blobs, and is
  not a new copy of the artwork, which would cost a parse and lose the
  focus inside it.
- **The size of the cat comes from CSS**, a width from its container and
  the `aspect-ratio` of the `viewBox` (`css.md`); the drawing never sets
  it.
- **The cat is an image to a screen reader**: `role="img"` on the root
  SVG, with `aria-labelledby` naming a `<title>`, the name of the cat,
  and `aria-describedby` naming a `<desc>`, what is drawn in plain words,
  both in the page's language;
  the groups inside are not announced. The steps of the explanation,
  beside it, are what a user who cannot see the cat reads to learn the
  same.
- **A change of the cat is announced** in the status region of the page,
  by its new name, and the focus stays where it was (`react.md`,
  "Announcements").
- **Motion**: a re-roll may fade the patches in, with the durations of
  `css.md`, and none under reduced motion.

## The export

A teacher takes the cat into a slide (domain spec, Rendering). The
export gives an SVG and a PNG, as popnei_web's plots did, with what it
learnt:

- **The SVG stands alone.** It is made from a clone of the drawn cat:
  every element with `display="none"` removed, with what it holds; every
  `var(--…)` replaced by its value from the plan, since Inkscape and
  Illustrator do not read custom properties; the title and the
  description kept; nothing of the page. `XMLSerializer` writes it. The
  filters stay, and a program that is not a browser may draw the white
  and the points otherwise, as the README warns; the export's spec says
  whether the file is offered as it is, or the PNG alone.
- **The PNG is that SVG drawn on a canvas**, at 2 or 3 times its size, as
  popnei_web's `export.ts` does: an `Image` of a blob URL, `decode()`,
  `drawImage`, `toBlob`, and the blob URL revoked in a `finally`. It is
  refused before anything is drawn when a side would pass 4,096 pixels,
  the limit of a canvas on iOS, above which the canvas draws nothing and
  says nothing.
- **No text in the exported cat**: a text needs a font that the image of
  an SVG cannot load, and would be drawn in another. The name goes in the
  file's name.
- **The background**, transparent or the stage's, is the export's spec's
  to decide.

## Not here yet

The bar chart of the cross simulator. It is a module the architecture
does not have yet, and its library, if any, is a dependency
(`designing` skill); until then nothing in `src/render` draws anything
but cats.

## Testing the drawing

- **The artwork, in Vitest under node**, read as text: every id the code
  names is there, and nothing of the list "Nothing that breaks the
  export" is.
- **The plan, in Vitest under node**: the layers shown for each kind of
  phenotype, a white cat with no pattern shown among them; the values of
  the custom properties from a palette given by the test; the same seed
  giving the same patches and the same seed of turbulence, as literals,
  and another seed other ones.
- **The markup, in Vitest under jsdom**, when the project takes it: ids
  unique across two cats drawn in one document, the title and the
  description in place, no `var(` and nothing hidden left in the
  exported SVG.
- **The drawn cat, in Playwright, in Chromium, Firefox and WebKit**: the
  masks lined up on both silhouettes, the patches and the white where the
  plan puts them, the PNG of the size asked, and the states of each kind
  of cat in `e2e/screens.spec.ts`, which the session and the owner look
  at, in the three engines for a cat with white (`testing.md`).

## Sources

- `assets/cat/README.md`, the contract of the artwork.
- The domain spec, sections "Rendering", "Colour palette" and
  "Stochastic traits".
- The charts.md of popnei_web, sections "Colours, themes and the
  exported file" and "PNG", for the export and its limits.
- MDN Web Docs, `<mask>`, `<clipPath>`, `<feTurbulence>`,
  `XMLSerializer`, `HTMLCanvasElement.toBlob`.
- ECMAScript, the functions of `Math` whose results are approximations
  left to the implementation: https://tc39.es/ecma262/#sec-function-properties-of-the-math-object
