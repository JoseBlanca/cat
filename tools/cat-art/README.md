# Cat artwork generator

`assets/cat/cat.svg` is generated, not hand-edited. Geometry lives in `gen.py`;
`cat.tmpl.svg` holds the layer skeleton (defs, filters, groups).

Rebuild the SVG (from this directory):

    uv run -q --with skia-pathops --with fonttools python gen.py ../../assets/cat/cat.svg cat.tmpl.svg

Then re-embed it in the preview, which works from `file://` only with an inline copy:

    python3 -c "s=open('preview.tmpl.html').read(); svg=open('../../assets/cat/cat.svg').read(); open('../../assets/cat/preview.html','w').write(s.replace('<!--EMBED-->', svg.strip()))"

See `assets/cat/README.md` for the ids, CSS variables and layer order.
