# Cat artwork generator

`assets/cat/cat.svg` is generated, not hand-edited. It is the kawaii cat in the
three-quarter pose: the body side-on, the head facing the viewer.

| File | What it holds |
| --- | --- |
| `gen.py` | The body, the four legs, the tail, the patterns of the flank, legs and tail, the long-hair silhouette, the two grayscale maps and the contact shadows. It writes `cat.svg`. |
| `kawaii_head.py` | The head of the first, frontal cat: outline, ears, inner ears, face markings and the long-hair ruff line. `gen.py` places it on the body with a transform. |
| `shapes.py` | Path helpers: boolean operations (skia-pathops), ellipses, curves, tapered brush strokes, blobs, and the fur edges of the silhouettes. |
| `cat.tmpl.svg` | The layer skeleton: defs, filters, groups, eyes, nose and mouth. |
| `preview.tmpl.html` | The page `assets/cat/preview.html` is built from. |
| `bench.cjs` | Measures how long the cat takes to draw (see below). |

Rebuild the SVG (from this directory):

    uv run -q --with skia-pathops --with fonttools python gen.py ../../assets/cat/cat.svg

Then re-embed it in the preview, which works from `file://` only with an inline copy:

    python3 -c "s=open('preview.tmpl.html').read(); svg=open('../../assets/cat/cat.svg').read(); open('../../assets/cat/preview.html','w').write(s.replace('<!--EMBED-->', svg.strip()))"

Measure the draw time in headless Chromium and WebKit, with Playwright from any
`node_modules` that has it:

    node bench.cjs /path/to/node_modules/playwright

`bench.cjs` times one cat, and six cats with white spotting, from inserting the inline
SVGs until a screenshot returns, minus the time of a screenshot of the empty page. It
also measures the realistic alternative of `assets/cat-alternatives/realistic/`.

See `assets/cat/README.md` for the ids, CSS variables and layer order.
