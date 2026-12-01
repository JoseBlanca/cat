# Realistic cat artwork (experiment)

This folder holds an experiment for a more realistic cat, to compare with the kawaii cat of
`assets/cat/`. The cats keep the layer contract of `assets/cat/README.md`: the same ids, the
same CSS custom properties, the same layer order, masks and maps. The app could swap one of
these files in for `cat.svg` without changing its code. The exceptions are listed under
"Changes to the contract".

The owner chose the three-quarter pose (the body side-on, the face to the viewer) and
approach A (vector). Approach B and the frontal pose were dropped. Their files stay here for
the record and appear in the preview only when named in `?only=`.

| File | What it is |
| --- | --- |
| `cat-a.svg` | **A v3**, the current version (see "A v3"). |
| `cat-a-v2.svg` | A v2, kept for comparison (see "A v2"). |
| `cat-a-v1.svg` | A v1, the first three-quarter version, kept for comparison. |
| `cat-b.svg` | Dropped: approach B, hybrid, three-quarter pose of v1. |
| `cat-a-front.svg`, `cat-b-front.svg` | Dropped: A and B in the first pose, sitting and facing the viewer, viewBox `0 0 440 460`. |
| `../cat-kawaii-side/cat.svg` | The kawaii cat redrawn in the three-quarter pose (see its README). |
| `preview.html` | Five rows: the kawaii cat (frontal), the kawaii cat in the three-quarter pose v1 and v2, and A v2 and v3. Each row shows the same eight phenotypes as `assets/cat/preview.html`, plus a long-haired silver classic tabby and a van. It works from `file://`. Options: `?only=kawaii,a-v3` picks rows, `?only=a-v3&cat=2` shows one cat large, and `?maps` adds the two grayscale maps. A v1 and the dropped files show only when named in `only`. |

The generator is in `tools/cat-art-realistic/`. Rebuild A v2 and the preview with:

    cd tools/cat-art-realistic
    uv run -q --with skia-pathops --with fonttools --with numpy --with scipy --with pillow --with skia-python \
        python build_all.py            # add: side front, to rebuild the v1 and dropped files

`geom.py` holds the frontal geometry and the frontal head. `side.py` is the v1 three-quarter
pose, which scales the frontal head onto the body. `side2.py` is the v2 pose, with its own
template `cat2.tmpl.svg`. `gen.py` builds A or B for any pose. `furmap.py` paints B's
grayscale map. `build_preview.py` embeds the files in `preview.html`, and `bench.cjs`
measures the draw times.

## A v3

The owner judged v2 "quite OK, we could improve on that". v3 works on the four weak points
v2 left, again in `side2.py` (v2 is kept as `cat-a-v2.svg`):

- **Head, less doll-like.** The head is turned further (36° instead of 30°) and is smaller
  for the body. The muzzle and chin stand out more, and a slight stop sits between the eyes.
  The eyes are 16 % smaller and set wider apart. Each ear is turned outward on its own, so the
  far ear is seen more edge-on. The head sits lower and further forward, so it hangs in front
  of the shoulders.
- **Neck and chest.** The neck slants forward from the withers to the back of the skull. The
  throat runs down to a chest that meets the front leg in one line, not a column.
- **Legs.** The forelegs are thicker. They have a muscled upper arm, an elbow behind, a
  forearm that narrows to the wrist, a carpal bump and a longer paw. The hind legs have a
  heavier thigh, a pointed hock and a longer foot. The far legs stand 30 units behind the
  near ones, so all four read as separate legs.
- **Long hair, now soft** (shared with the kawaii cat, `geom.soft_tufted`). The edge is made
  of irregular locks that lean along the fur direction and curl a little at the tip, with a
  second, shorter layer between them. Bigger base shapes give a cheek ruff, a chest ruff,
  britches on the hind legs and a plume tail. Stray slivers left by the boolean union are
  removed.

## A v2

v1 had two weak points: its anatomy, and a frontal head pasted onto a side body. v2 fixes
both, in `side2.py`:

- **Body.** The body is shorter, about 1.3 times the height at the withers. The chest is
  deep, about half that height, and the waist tucks up behind the ribs. The back line marks
  the withers (the top of the shoulder blade), dips a little at mid-back and rises to the
  croup. The tail grows out of the croup through a fillet, not from a joint.
- **Legs.** The forelegs have an upper arm and an elbow at the bottom of the chest, then a
  straight forearm, a wrist, an angled pastern and a paw that points forward. The hind legs
  have a muscular thigh, a stifle at the level of the belly, a lower thigh slanting back to
  a pointed hock, a near-vertical foot and a paw. The far legs sit behind and are shaded
  darker.
- **Head.** The head is made for this pose. The frontal head of `geom.py` is laid on a 3-D
  head: an ellipsoid with a muzzle bump and shallow eye sockets. It is turned 30° toward
  the cat's facing side, tilted 4° on the vertical axis, and projected. Everything on the face is projected
  the same way: the eyes, iris and pupils, the nose and mouth, the ears and inner ears, the
  whisker follicles, the face markings and the whiskers. So the far eye is foreshortened and
  the muzzle sits toward the near side. The outline of the head is computed from the
  projected surface, and the neck runs up behind it.
- **Patterns follow the form.** Mackerel stripes run from the spine down the ribs. They lean
  forward toward the belly and bow back over the widest part of the ribcage. Over the
  shoulder they follow the shoulder blade, and on the croup they bend back round the thigh.
  The thigh has bands that wrap round it. The classic bullseye sits on the ribcage,
  squashed by its curve, with a swirl round the thigh and the butterfly band over the
  shoulder. The spots follow the mackerel lines and are smaller where the body turns away.
- **Form.** A v1 had a gradient per body part and the contact shadows. v2 keeps them and
  adds blurred light and dark accents of the anatomy: the shoulder blade, the ribcage, the
  hip, the waist, the back of the elbow, the front of the thigh and under the jaw. It also
  models the face: the far side of the head turned away, the temple, the forehead and the
  near cheek. The fur strokes are kept.

The contract is the same as v1's, with the changes listed below. v2 adds one filter,
`#f-soft-body`. Its eyes, iris and pupils are paths, not circles: `#iris-left` and
`#iris-right` keep their ids and their `fill` of `--eye-left` and `--eye-right`, and the
pupils keep the class `pupil`.

## Numbers, round 3

Measured the same way as round 2. Because of machine load, this run gave somewhat higher
draw times for the same files than round 2. Compare within a table, not across rounds.

| File | Raw | Gzipped |
| --- | ---: | ---: |
| `assets/cat/cat.svg` (kawaii, frontal) | 90,942 | 26,424 |
| `assets/cat-kawaii-side/cat-v1.svg` | 103,282 | 28,011 |
| `assets/cat-kawaii-side/cat.svg` (kawaii side v2) | 126,994 | 32,114 |
| `cat-a-v2.svg` | 322,896 | 102,893 |
| `cat-a.svg` (A v3) | 338,481 | 107,460 |

| Engine | File | One cat | Six cats with white |
| --- | --- | ---: | ---: |
| Chromium | kawaii, frontal | 13 ms | 36 ms |
| Chromium | kawaii side v1 | 13 ms | 34 ms |
| Chromium | kawaii side v2 | 13 ms | 34 ms |
| Chromium | A v2 | 19 ms | 92 ms |
| Chromium | A v3 | 34 ms | 92 ms |
| WebKit | kawaii, frontal | 9 ms | 85 ms |
| WebKit | kawaii side v1 | 10 ms | 75 ms |
| WebKit | kawaii side v2 | 11 ms | 77 ms |
| WebKit | A v2 | 30 ms | 197 ms |
| WebKit | A v3 | 30 ms | 209 ms |

The one-cat times in Chromium vary most between runs, from 13 to 35 ms for the same file.

Limits of v3: the head is still a simple 3-D shape and the face is still a flat design bent
onto it. The long-hair edge is softer but still a cut-out silhouette, not hair over hair.
The fur strokes in the long coat are straight lines. The anatomy is drawn by eye, not from a
skeleton.

## Numbers, round 2

Measured the same way as below (`bench.cjs`, headless Playwright, Mac with Apple silicon,
1 December 2026, cats 300 px wide, median of 7 fresh pages).

| File | Raw | Gzipped |
| --- | ---: | ---: |
| `assets/cat/cat.svg` (kawaii, frontal) | 90,942 | 26,424 |
| `assets/cat-kawaii-side/cat.svg` (kawaii, three-quarter) | 103,282 | 28,008 |
| `cat-a-v1.svg` | 299,862 | 100,592 |
| `cat-a.svg` (A v2) | 322,896 | 102,890 |

| Engine | File | One cat | Six cats with white |
| --- | --- | ---: | ---: |
| Chromium | kawaii, frontal | 9 ms | 30 ms |
| Chromium | kawaii, three-quarter | 8 ms | 27 ms |
| Chromium | A v1 | 28 ms | 91 ms |
| Chromium | A v2 | 26 ms | 86 ms |
| WebKit | kawaii, frontal | 9 ms | 76 ms |
| WebKit | kawaii, three-quarter | 8 ms | 68 ms |
| WebKit | A v1 | 27 ms | 171 ms |
| WebKit | A v2 | 28 ms | 172 ms |

Run to run, the figures vary by about ±20 %.

Limits of v2:

- The 3-D head is a simple ellipsoid with a muzzle bump. The cheeks, the brow and the jaw
  are approximate, and the muzzle does not break the outline at this angle.
- The face markings and the whiskers are projected flat designs, not drawn for the turn.
- The neck and chest read a little like a column, and the legs are thin and rather straight
  at the wrist.
- The long-hair tufts are regular, so long hair looks spiky rather than soft.
- The size is about 4 times the kawaii cat gzipped, and drawing six cats with white spotting
  takes about 3 times as long in Chromium and 2.5 times in WebKit.

## First round: the two approaches

The rest of this README describes the first round, which compared A and B, and the contract
changes. They still apply to A v2.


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

## Numbers, first round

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
