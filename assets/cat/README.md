# Cat artwork (layered SVG)

`cat.svg` is one kawaii-style sitting cat, drawn as a stack of layers that follows the
**Rendering** section of `docs/specs/cat-coat-genetics-spec.md`. Each locus maps to one
layer, and all colours come from CSS custom properties. `preview.html` shows the same
file recoloured as a dozen phenotypes, plus the two grayscale maps.

| File | What it is |
| --- | --- |
| `cat.svg` | The artwork. Every layer, mask and map, with named ids. |
| `preview.html` | Standalone demo page. Serve the folder (`python3 -m http.server`) to load the live `cat.svg`. Opened from `file://`, it uses the embedded copy in `<script id="cat-svg-embedded">`, which you must re-paste after editing `cat.svg`. |
| `README.md` | This contract. |

## Coordinates

- `viewBox="0 0 440 460"`. Every group, mask and map uses these user-space coordinates, so
  layers can be stacked, swapped or exported separately without offsets.
- The centre line is **x = 200**, and the face and body are mirror-symmetric about it. The
  tail is on the viewer's right, reaching x ≈ 432 when long-haired. The paws rest on
  y ≈ 442, and the floor shadow sits at y = 442.
- Landmarks: head centre (200, 151); eyes (150, 170) and (250, 170); nose (200, 198);
  front paws (176, 426) and (224, 426); haunches (118, 370) and (282, 370); hind feet
  (98, 426) and (302, 426); tail tip ≈ (346, 250).

## Render stack (bottom to top)

```
#shadow                      floor shadow (outside the clip)
#coat  clip-path=#silhouette-short | #silhouette-long
  #layer-base     > #base               ground / solid colour            var(--ground)
  #layer-pattern  > <use #use-pattern>  one of the #pattern-* groups     var(--pattern)
  #layer-tortie   mask=#mask-tortie     orange sub-stack (base + pattern) var(--tortie-ground/-pattern)
  #layer-smoke    (display=none)        pale undercoat gradient          var(--smoke-undercoat)
  #layer-point    mask=#mask-point-body (display=none) colourpoint body pale-out
  #layer-white    mask=#mask-white      (display=none) white spotting    var(--white)
  #shading                              soft contact shadows (form only)  var(--shade)
#details   inner ears, blush, eyes, nose, mouth, whiskers, paw pads
#outline   #outline-short | #outline-long, #inner-lines            var(--outline)
```

Hidden layers carry `display="none"`. To show one, remove the attribute (or set it to
`inline`).

## Ids

### Silhouettes (`<clipPath>`)

| id | |
| --- | --- |
| `silhouette-short` | One closed path: head, ears, body, haunches, legs, paws, hind feet and tail. |
| `silhouette-long` | One closed path with the same landmarks: cheek ruff, ear tufts, fluffy flanks, britches and a wider fluffy tail. It contains the short silhouette, so every pattern, mask and map also covers it. |

### Pattern groups (in `<defs>`, all single-colour)

All are drawn with `fill: var(--pattern)` (the tail rings use `stroke`) and pre-clipped to
the right body regions. Patterns never spill past the silhouette, because `#coat` clips them.

| id | Contents |
| --- | --- |
| `pattern-mackerel` | Forehead "M" and crown stripes, cheek lines, thin necklace, leg bars, hind-leg bars, tail rings and dark tip, narrow flank stripes and arcs round the haunches. |
| `pattern-blotched` | Same face, legs and tail; thick necklace; oyster blot inside an open ring on each haunch; broad swirl band on each flank. |
| `pattern-spotted` | Same face, legs and tail; broken (dotted) necklace; spots on flanks and haunches. |
| `pattern-ticked-residual` | Ti^A/+: thin face lines, thin bars on the lower front legs, thin tail rings and dark tip. No body pattern. For Ti^A/Ti^A, show **no** pattern group (`#layer-pattern` hidden). Optionally show this group at low opacity to suggest the faint face markings of an Abyssinian. |
| `pattern-ghost` | Faint kitten / smoke "ghost" markings: the thin face, leg and tail set at `opacity="0.28"`. |

The shared building blocks are `tabby-face`, `tabby-face-thin`, `tabby-necklace`,
`tabby-necklace-thick`, `tabby-necklace-broken`, `tabby-legs`, `tabby-legs-thin`,
`tabby-tail` and `tabby-tail-thin`. Edit those to change every pattern at once. The
`r-*` and `c-*` clipPaths are internal helper regions (head, chest, flank body, leg
columns, hind legs, visible tail, and the clips for the inner outline strokes).

### Masks and maps

| id | Kind | Meaning |
| --- | --- | --- |
| `map-white` | `<g>` (in defs, blurred) | **Whiteness priority map**, grayscale. Dark = turns white first. Paws and belly ≈ 0, chest ≈ 0.12, legs 0.07–0.33 (darker toward the paws), muzzle and chin ≈ 0.23, hind feet ≈ 0.04, lower haunch ≈ 0.35, inverted-V blaze ≈ 0.46, cheeks ≈ 0.54, haunches ≈ 0.55, flanks ≈ 0.63, head ≈ 0.85, head top and ears ≈ 0.96, tail = 1.0. |
| `f-white-threshold` | `<filter>` | Turns the map into a hard-edged white mask: alpha = clamp(25·(t − L)). It has two attributes for code to set: `#white-threshold-func` `intercept = 25 × t`, and `#white-noise` `seed` (an integer, which wobbles the edges). |
| `mask-white` | `<mask>` | `<use href="#map-white" filter="url(#f-white-threshold)">`. Used by `#layer-white`. |
| `map-point` | `<g>` (in defs, blurred) | **Colourpoint map**, grayscale. White = point (keeps full colour): ears, face mask, tail, paws and lower legs, with a fade up the legs and slight shading on the haunches. Black = warm body. |
| `mask-point` | `<mask>` | `map-point` as is: opaque on the points. Use it if you composite a point-coloured stack over a pale body. |
| `mask-point-body` | `<mask>` | The inverse (white = body). Used by `#layer-point`, which paints `--point-body` at opacity `--point-k` over everything below. |
| `mask-tortie` | `<mask>` | Contains the empty `<g id="tortie-blobs" fill="#fff">`. Code appends seeded blob `<path>`s. White = orange patch. |

### Details and outline

| id | |
| --- | --- |
| `inner-ears` | Pink inner-ear shapes (`--inner-ear`). |
| `blush` | Cheek blush ovals (`--blush`, opacity 0.4). Hide it for a plainer look. |
| `eye-left`, `eye-right` | Each eye group: iris (`#iris-left` / `#iris-right`, filled with `--eye-left` / `--eye-right`), rim shading, pupil (`.pupil`, `--pupil`), outline and upper lash line, and two highlights (`.highlight`). "Left" means the viewer's left. |
| `nose` | Nose leather (`--nose`). |
| `mouth` | Small ω mouth (`--face-line`). |
| `whiskers` | Two per side (`--whisker`). |
| `pads` | Toe beans on the front paws and hind feet (`--pads`). |
| `outline-short` / `outline-long` | Silhouette stroke and chin line for each hair length. The long version has a fluffy chin ruff and ear-furnishing strokes. Show exactly one. |
| `inner-lines` | Leg edges, paw tops, haunch and hind-foot contours, and the haunch edge over the tail root. Shared by both hair lengths. |

## CSS custom properties

Set them on the `<svg>` or any ancestor. Each attribute has a fallback, so the bare file
renders as a brown mackerel tabby with gold eyes.

| Variable | Default | Used by |
| --- | --- | --- |
| `--ground` | `#9A7A55` | `#base`: tabby ground, solid eumelanin (a/a), or orange. |
| `--pattern` | `#3B2E25` | All `#pattern-*` groups. |
| `--tortie-ground` | `#D9822B` | `#layer-tortie` base (it overrides `--ground` inside the tortie sub-stack). |
| `--tortie-pattern` | `#A3601F` | `#layer-tortie` pattern (it overrides `--pattern`). |
| `--smoke-undercoat` | `#F4F2EE` | `#layer-smoke` radial gradient. |
| `--point-body` | `#F1E6D3` | `#layer-point` fill (the spec's ivory). |
| `--point-k` | `0.85` | `#layer-point` fill-opacity: 0.85 point, 0.55 mink, 0.25 sepia. |
| `--white` | `#FBF8F2` | `#layer-white`. |
| `--shade` | `#2A1A12` | `#shading` (fixed low opacity). |
| `--eye-left`, `--eye-right` | `#C9962E` | Irises: copper, gold, green, blue, aqua, or two values for odd eyes. |
| `--pupil` | `#1C1515` | Pupils. |
| `--nose` | `#E58F8F` | Nose leather. |
| `--pads` | `#E58F8F` | Paw pads. |
| `--inner-ear` | `#F2AFA8` | Inner ears. |
| `--blush` | `#F48C8C` | Blush. |
| `--outline` | `#3A2A26` | Silhouette, inner lines, eye outlines and nose outline. |
| `--face-line` | falls back to `--outline` | Mouth. Set it lighter on black or dark cats, where the outline colour disappears. |
| `--whisker` | falls back to `--face-line` | Whiskers. Pale whiskers look good on dark coats. |
| `--shadow` | `#000` | Floor shadow (opacity 0.1). |

## How the app should use it

1. **Inline the SVG, once per cat, with unique ids.** `url(#…)` and `href="#…"` references
   are document-global, so two inline copies collide. Suffix every id and reference (see
   `instantiate()` in `preview.html`, which is three regex replaces). An `<img>` or
   `<object>` will not do, because CSS variables do not reach into it.
2. **Colours.** Compute the phenotype colours (spec, "Colour palette") and set the
   variables with `svg.style.setProperty('--ground', …)`. Re-rendering is just changing
   variables and attributes.
3. **Pattern (A, Ti, Mc, Sp).** Set `#use-pattern`'s `href` to `#pattern-mackerel`,
   `#pattern-blotched`, `#pattern-spotted`, `#pattern-ticked-residual` or `#pattern-ghost`.
   Hide `#layer-pattern` when no pattern shows (a/a on eumelanin, Ti^A/Ti^A). For a/a on
   orange, keep the pattern but lower its contrast via `--pattern`.
4. **Tortie (O/o).** Append seeded blob paths to `#tortie-blobs` (white fill) and set
   `#use-tortie-pattern`'s `href` (or hide it for a/a orange with no visible pattern).
   Inside `#layer-tortie`, `--ground` and `--pattern` are remapped to `--tortie-ground`
   and `--tortie-pattern`. With white spotting, use fewer and larger blobs (the calico
   effect).
5. **Silver / smoke (I).** Silver is just a near-white `--ground`. Smoke: remove
   `display` from `#layer-smoke`, and optionally show `#pattern-ghost`.
6. **Colourpoint (C).** Set `--ground` and `--pattern` to the seal-shifted point colours,
   remove `display` from `#layer-point`, and set `--point-k` (0.85 / 0.55 / 0.25). The body
   colour is then ground mixed toward ivory by k, as the spec requires, and the points keep
   full colour. Tabby points work automatically, because the pattern sits underneath.
7. **White spotting (S).** Draw the grade from the seed, map it to t (≈0.1–0.2 for low grades: paws, belly and chest;
   0.35–0.5 for mitted or bicolour, 0.6–0.7 for high bicolour or harlequin, 0.9–0.95 for
   van, ≥1.05 for all white), then set `#white-threshold-func`
   `intercept = (25 * t).toFixed(2)` and `#white-noise` `seed` = an integer from the seed.
   Remove `display` from `#layer-white`. The same seed always gives the same edge.
8. **Long hair (l/l).** Set `#coat`'s `clip-path` to `url(#silhouette-long)`, hide
   `#outline-short` and show `#outline-long`.
9. **Dominant white / albino.** Show `#layer-white` with t = 1.1 (or set `--ground` to
   white and hide the pattern) and set the forced eye colours.
10. **PNG export.** Serialise the instance with its computed variables, and draw it to a
    canvas through an `Image`. Inline the variable values first, or use
    `getComputedStyle`, because a detached SVG image cannot see page CSS.

### Notes

- The layer order is the spec's: base → pattern → tortie → (silver/smoke) → point →
  white → details → outline. Point sits above tortie, so red points come out right.
  White sits above point.
- Masks and maps use blur and turbulence filters. They work in Chromium, Firefox and
  Safari. For a non-browser rasteriser (resvg or librsvg), check `feDisplacementMap` and
  `var()` support, or pre-resolve the variables.
- Presentation attributes such as `fill="var(--ground, …)"` work in current browsers.
  Only `#layer-point` uses an inline `style`, because `fill-opacity` is driven by a
  variable.
