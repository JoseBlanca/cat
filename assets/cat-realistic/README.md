# Realistic cat artwork (experiment)

This folder holds an experiment for a more realistic cat, to compare with the kawaii cat of
`assets/cat/`. The cats keep the layer contract of `assets/cat/README.md`: the same ids, the
same CSS custom properties, the same layer order, masks and maps. The app could swap one of
these files in for `cat.svg` without changing its code. The exceptions are listed under
"Changes to the contract".

| File | What it is |
| --- | --- |
| `cat-a.svg` | Approach A, vector. Three-quarter pose: the body stands in side view and the head is turned to the viewer. |
| `cat-b.svg` | Approach B, hybrid. Same pose and geometry as A. |
| `cat-a-front.svg`, `cat-b-front.svg` | Kept as a fallback: the same two approaches in the first pose, sitting and facing the viewer, viewBox `0 0 440 460`. |
| `preview.html` | The kawaii cat and the four files, each as the same eight phenotypes as `assets/cat/preview.html`. It works from `file://`. Options: `?only=kawaii,a-side,b-side` picks rows, `?only=b-side&cat=2` shows one cat large, and `?extras` adds long hair, a van and the two grayscale maps. |

The generator is in `tools/cat-art-realistic/`. Rebuild everything with:

    cd tools/cat-art-realistic
    uv run -q --with skia-pathops --with fonttools --with numpy --with scipy --with pillow --with skia-python \
        python build_all.py

`geom.py` holds the frontal geometry and the head, and `side.py` holds the three-quarter pose,
which reuses the head through a transform. `gen.py` builds A or B for either pose from
`cat.tmpl.svg`. `furmap.py` paints the grayscale map of B. `build_preview.py` embeds the files
in `preview.html`, and `bench.cjs` measures the draw times.

## The two approaches

The two approaches share everything except what lies on top of the colour layers in `#shading`.
They share the silhouettes, the patterns, the maps and the face. The face has an almond eye with
a black rim, an iris with radial fibres and a darker limbal ring, a lid shadow and a soft
highlight. It also has a nose leather with nostrils, a mouth, follicle dots on the whisker pads,
and tapered whiskers drawn as filled shapes.

**A, vector.** Every part of the body (torso, each leg and paw, tail, head, ears) gets its own
radial gradient: a light upper left, then darker toward the edges. Each gradient is drawn only
where no part in front covers it. A blurred contact shadow falls where a part sits in front of
another. Then about 5,000 short fur strokes run along a fur-direction field. They come in a dark
and a light set, over the whole long-hair silhouette, and are longer outside the short one.
The darks use `--shade` and the lights are white at low opacity, so the coat keeps its colour
whatever the genotype.

**B, hybrid.** The colour layers stay flat. Over them sits one grayscale image, `#fur-map`,
780 × 630 px, WebP, about 27 KB, as a data URI. It is blended with `mix-blend-mode: hard-light`.
50 % grey leaves the colour as it is, darker values multiply it and lighter values screen it.
Unlike overlay or soft-light, hard-light also textures pure white and pure black, so white
spotting and black cats get fur too. The generator paints the image. Each part is a dome lit
from the upper left (from its distance transform), and the parts are drawn back to front, the
far legs darker. Contact shadows are added, and the fur comes from a line-integral convolution
of noise along the same fur-direction field, with sparse longer strands.

Both approaches give the pattern markings and the tortie patches a ragged, furry edge with a
small displacement filter, `#f-fur-edge`. The white spotting edge gets a second, fine
displacement inside `#f-white-threshold`.

## Changes to the contract

- **viewBox.** The three-quarter pose uses `viewBox="0 0 520 420"`, the floor at y = 404 and
  the cat facing the viewer's left. The landmarks are in the docstring of
  `tools/cat-art-realistic/side.py`. The frontal fallbacks keep `0 0 440 460`. An app that
  reads the size from the file's `viewBox` needs no change. One that hard-codes 440 × 460
  must change, and so must the placement of the seeded tortie blobs, which should cover the
  new body.
- **New ids** (internal, no code needs them): `#f-fur-edge` (filter), `#f-soft` (blur of the
  shading), `#fur` (A: the strokes inside `#shading`), `#fur-map` (B: the image inside
  `#shading`), `#follicles`, `#c-eye-left` and `#c-eye-right` (clips), `#sil-short-path`,
  `#sil-long-path`, `#r-head-path` and `#r-legs-path` (paths reused by `<use>`), `g-form-*`,
  `g-white-body` and a few gradients.
- **Filters on contract elements.** `#use-pattern`, `#use-tortie-pattern` and `#tortie-blobs`
  carry `filter="url(#f-fur-edge)"`. The app sets `href` on the two `<use>` elements and
  appends paths to `#tortie-blobs` as before.
- **`#shading`** no longer has a `fill` of `--shade`. It holds the form, the shadows and the fur.
  `--shade` still sets the colour of the shadows and the dark strokes.
- **Fallbacks that changed.** `--whisker` falls back to near white (`#F6F2EC`) instead of
  `--face-line`, because real whiskers are white on almost every cat. Set `--whisker` to
  change them. `--nose` falls back to `#C27A6E`, `--inner-ear` to `#E7A9A0` and `--outline` to
  `#2A201C`.
- **`#blush`** is kept but has opacity 0, because a real cat has no blush. **`#pads`** is kept
  empty: pads cannot be seen in either pose.
- **`#outline`** is a faint edge at 0.25 to 0.3 opacity, not a cartoon line. `#outline-short`
  and `#outline-long` still switch with the hair length. `#inner-lines` is clipped to the long
  silhouette.
- **Maps.** `#map-white` and `#map-point` have been redrawn for the new pose, with the same
  meaning. In `#map-white` the paws, belly and chest turn white first (a vertical gradient runs
  from the back to the belly), then the legs, the muzzle and chin, the blaze and the cheeks.
  The head top, the ears and the tail turn white last. In `#map-point` the ears, the face
  mask, the tail and the lower legs are the points, and the thigh is slightly shaded. The
  thresholds of the README (`intercept = 25 × t`) work as before. Long hair, smoke, van,
  colourpoint, tortie and calico were checked in the renders.

## Numbers

Sizes are raw and gzipped at level 9, measured with `wc -c` and `gzip -9c`.

| File | Raw | Gzipped |
| --- | ---: | ---: |
| `assets/cat/cat.svg` (kawaii) | 90,942 | 26,424 |
| `cat-a.svg` (A, three-quarter) | 299,862 | 100,589 |
| `cat-b.svg` (B, three-quarter) | 178,790 | 75,558 |
| `cat-a-front.svg` | 305,007 | 100,664 |
| `cat-b-front.svg` | 173,277 | 74,552 |

In B, the WebP image is about 27 KB, or 36 KB as base64. It does not compress further, so it
is almost half of the gzipped file. In A, the fur strokes and the form gradients make up
about 155 KB raw, the difference between A and B once the image is taken out.

Draw time comes from `node tools/cat-art-realistic/bench.cjs <playwright dir>`, in headless
Playwright on a Mac with Apple silicon, on 1 December 2026. The cats are drawn 300 px
wide. The time runs from inserting the inline SVGs until a screenshot returns, so it includes
style, layout, the filters, paint and raster. The time of a screenshot of the empty page is
subtracted. Each figure is the median of 7 fresh pages. The six cats have white spotting at
t = 0.6, each with its own seed.

| Engine | File | One cat | Six cats with white |
| --- | --- | ---: | ---: |
| Chromium | kawaii | 9 ms | 23 ms |
| Chromium | A, three-quarter | 27 ms | 87 ms |
| Chromium | B, three-quarter | 16 ms | 80 ms |
| Chromium | A, front | 31 ms | 123 ms |
| Chromium | B, front | 18 ms | 104 ms |
| WebKit | kawaii | 8 ms | 74 ms |
| WebKit | A, three-quarter | 26 ms | 169 ms |
| WebKit | B, three-quarter | 23 ms | 143 ms |
| WebKit | A, front | 28 ms | 181 ms |
| WebKit | B, front | 27 ms | 152 ms |

These are draws from nothing. Changing the colours of a cat already on the page only changes
custom properties. Treat the figures as orders of magnitude: they vary by about ±20 % from
run to run.

## Limits

- **SVG cannot paint fur that follows the colour.** Fur is drawn on top as light and dark
  strokes or texture, so a stripe edge is softened by a filter, not made of real hairs of two
  colours. Agouti ticking, the banded hairs of a ticked tabby, can only be suggested by the
  texture.
- **No soft, per-pixel shading without a raster or filters.** SVG has no mesh gradients, so A
  shades each part with one radial gradient and blurred shadows. B gets per-pixel form from the
  image, but the image is drawn for one pose and one silhouette. Change the geometry and it must
  be painted again by `furmap.py`.
- **The image of B has a fixed resolution** (1.5 pixels per user unit). Drawn much larger
  than about 800 px wide, it starts to show its pixels, and a larger image adds bytes that
  gzip cannot compress.
- **Long hair** is a tufted silhouette over the same fur. It reads as fluffy, but it is not a
  long-haired coat.
- **The pose is fixed** to one drawing, and the head is the frontal head scaled onto the body.
  Anatomy is approximate: the hind leg's hock and the shoulder are simplified.
- **`mix-blend-mode`** (B) and the filters were checked in Chromium and WebKit (Playwright).
  Firefox and the floor browsers of the architecture were not checked. A rasteriser outside
  the browser (resvg, librsvg) may ignore the blend mode. Export to PNG through a canvas
  should work, because the image is a `data:` URI, but it was not tried.
