# Realistic alternative cat

`cat.svg` is a realistic version of the cat, kept as an alternative to the kawaii cat of
`assets/cat/cat.svg`. **The app does not use it.** It has the same layer contract as
`assets/cat/README.md`: the same ids, CSS custom properties, layer order, masks, maps and
long-hair switch, in the same three-quarter pose and the same `viewBox="0 0 520 420"`. So the
app could draw it instead of the kawaii cat by importing this file in its place, with the
differences listed below. `preview.html` shows it as ten phenotypes; it works from `file://`.

It came out of an experiment of 1 December 2026, which tried two techniques and two poses.
The owner chose this one, called "A v2" in that work, as the realistic option; the other
versions are in the git history.

## What it is

The body stands side-on, facing the viewer's left, with a deep chest, the shoulder blade
and hip marked, a tucked waist, legs with elbow, wrist, stifle and hock, and a tail that
grows out of the croup. The head is made for the pose: the frontal head design is laid on a
3-D head, an ellipsoid with a muzzle, turned 30° toward the cat's facing side and projected,
so the far eye is foreshortened. The flank patterns follow the body: mackerel stripes run
down and bow over the ribs, the classic bullseye sits on the ribcage, and bands wrap the
thigh.

It is all vector. The colour layers stay flat, and `#shading` lies on top of them. It holds
a radial gradient on each body part, light at the upper left and darker at the edges. Over
these come blurred contact shadows, blurred light and dark accents of the face and the
anatomy, and about 4,400 short fur strokes along the direction the hair grows. The dark
strokes use `--shade` and the light ones are white at low opacity, so every genotype keeps
its colour. A small displacement filter gives the pattern markings and the tortie patches a
ragged, furry edge.

Landmarks: head centre (150, 152), withers (214, 188), croup (345, 186), tail base
(398, 202), elbow (196, 304), near front paw (158, 398), hock (410, 346), near hind paw
(380, 398), flank centre (282, 242), tail tip (476, 72). The floor is at y = 404.

## Differences from the contract of `assets/cat/README.md`

- **New ids**, internal; no code needs them: `#f-fur-edge` (the furry-edge filter),
  `#f-soft` and `#f-soft-body` (blurs of the shading), `#fur` (the strokes), `#follicles`,
  `#c-eye-left` and `#c-eye-right` (clips), `#sil-short-path`, `#sil-long-path`,
  `#r-head-path` and `#r-legs-path` (paths reused by `<use>`), `g-form-*`, `g-white-body`
  and a few gradients.
- **Filters on contract elements.** `#use-pattern`, `#use-tortie-pattern` and
  `#tortie-blobs` carry `filter="url(#f-fur-edge)"`. The app still sets `href` on the two
  `<use>` elements and appends paths to `#tortie-blobs`.
- **Eyes.** The irises and pupils are paths, not circles. `#iris-left` and `#iris-right`
  keep their ids and their fill of `--eye-left` and `--eye-right`, and the pupils keep the
  class `pupil`.
- **`#shading`** has no `fill` of `--shade`. It holds the form, the shadows and the fur;
  `--shade` sets the colour of the shadows and the dark strokes.
- **Fallbacks.** `--whisker` falls back to near white (`#F6F2EC`) instead of `--face-line`,
  because real whiskers are white on almost every cat. `--nose` falls back to `#C27A6E`,
  `--inner-ear` to `#E7A9A0` and `--outline` to `#2A201C`.
- **`#blush`** is kept at opacity 0, because a real cat has no blush. **`#pads`** is empty.
- **`#outline`** is a faint edge at 0.25 to 0.3 opacity, not a cartoon line.
  `#inner-lines` is clipped to the long silhouette.
- **Maps** have the same meaning as in the kawaii cat and are drawn for this body. In
  `#map-white` the paws, belly and chest turn white first, then the legs, the muzzle and
  chin, the blaze and the cheeks; the head top, the ears and the tail last. In `#map-point`
  the ears, face mask, tail and lower legs are the points.

## Size and draw time

| File | Raw | Gzipped (level 9) |
| --- | ---: | ---: |
| `assets/cat/cat.svg` (kawaii, the app's) | 126,994 | 32,114 |
| `cat.svg` (this one) | 322,901 | 102,892 |

The fur strokes and the form gradients account for most of the difference.

Draw time from `tools/cat-art/bench.cjs`: headless Playwright on a Mac with Apple silicon,
1 December 2026, with the machine under load (load average about 9.6), cats 300 px wide,
median of 7 fresh pages. The time runs from inserting the inline SVGs until a screenshot
returns. The six cats have white spotting at t = 0.6, each with its own seed.

| Engine | File | One cat | Six cats with white |
| --- | --- | ---: | ---: |
| Chromium | kawaii | 8 ms | 30 ms |
| Chromium | realistic | 29 ms | 96 ms |
| WebKit | kawaii | 9 ms | 74 ms |
| WebKit | realistic | 31 ms | 187 ms |

Between two runs on the same day, the Chromium figures varied by up to a factor of two:
17 against 29 ms for one realistic cat, 13 against 30 ms for six kawaii cats.

## Limits

- The head is a simple 3-D shape; cheeks, brow and jaw are approximate, and the face
  markings and whiskers are a flat design bent onto it.
- The neck and chest read a little like a column, and the legs are thin and rather
  straight at the wrist.
- The long-hair edge is made of regular tufts, so long hair looks spiky.
- SVG cannot give a hair two colours, so the edges of stripes are softened by a filter and
  agouti ticking is only suggested by the strokes.
- Only Chromium and WebKit were checked, not Firefox or the oldest browsers the app
  supports.

## Rebuilding

The generator is in `tools/cat-art-realistic/`: `pose.py` (geometry, projected head,
patterns, maps), `geom.py` (helpers and the frontal head design), `gen.py` (the shading and
fur), `cat.tmpl.svg` (the layer skeleton) and `build_preview.py` with `preview.tmpl.html`.

    cd tools/cat-art-realistic
    uv run -q --with skia-pathops --with fonttools python gen.py ../../assets/cat-alternatives/realistic/cat.svg
    python3 build_preview.py
