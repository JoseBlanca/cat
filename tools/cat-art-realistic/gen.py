"""Generator for assets/cat-realistic/cat-*.svg.

    uv run -q --with skia-pathops --with fonttools --with numpy --with scipy --with pillow --with skia-python \
        python gen.py POSE STYLE OUT.svg

POSE is a geometry module: `front` (geom.py, sitting, facing the viewer) or `side`
(side.py, three-quarter body, head turned to the viewer). STYLE is `A` (vector: form
gradients, contact shadows, fur strokes) or `B` (hybrid: one grayscale fur and shading
image, blended with mix-blend-mode: hard-light; made by furmap.py).
"""
import importlib
import math
import os
import random
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

POSES = {'front': 'geom', 'side': 'side', 'side2': 'side2'}


def point_in(polys, x, y):
    inside = False
    for poly in polys:
        n = len(poly)
        j = n - 1
        for i in range(n):
            xi, yi = poly[i]
            xj, yj = poly[j]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                inside = not inside
            j = i
    return inside


def face_form(G):
    """Blurred light and dark shapes that model the face (head coordinates)."""
    light = ''.join(e for k, e in G.FACE_FORM if k == 'light')
    dark = ''.join(e for k, e in G.FACE_FORM if k == 'dark')
    return (f'<g transform="{G.HEAD_TF_STR}" filter="url(#f-soft)">'
            f'<g fill="#fff" opacity="0.2">{light}</g>'
            f'<g fill="var(--shade, #2A1A12)" opacity="0.22">{dark}</g></g>' + body_form(G))


def body_form(G):
    """Blurred light and dark accents of the anatomy (page coordinates), if the pose has them."""
    form = getattr(G, 'BODY_FORM', None)
    if not form:
        return ''
    light = ''.join(e for k, e in form if k == 'light')
    dark = ''.join(e for k, e in form if k == 'dark')
    return (f'<g filter="url(#f-soft-body)"><g fill="#fff" opacity="0.16">{light}</g>'
            f'<g fill="var(--shade, #2A1A12)" opacity="0.26">{dark}</g></g>')


def form_shading(G):
    """Per-part radial gradients (form) and blurred contact shadows."""
    g = G
    defs, body = [], []
    parts = g.PARTS
    for i, (name, path) in enumerate(parts):
        above = g.U(*[p for _, p in parts[i + 1:]]) if i + 1 < len(parts) else None
        vis = g.SUB(path, above) if above is not None else path
        x0, y0, x1, y1 = path.bounds
        w, h = x1 - x0, y1 - y0
        cx, cy = x0 + w * 0.42, y0 + h * 0.36
        rx, ry = w * 0.62, h * 0.66
        gid = f'g-form-{name}'
        defs.append(
            f'<radialGradient id="{gid}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" '
            f'gradientTransform="translate({g.fmt(cx)} {g.fmt(cy)}) scale({g.fmt(rx)} {g.fmt(ry)})">'
            f'<stop offset="0" stop-color="#fff" stop-opacity="0.13"/>'
            f'<stop offset="0.45" stop-color="#fff" stop-opacity="0"/>'
            f'<stop offset="0.8" stop-color="var(--shade, #2A1A12)" stop-opacity="0.12"/>'
            f'<stop offset="1" stop-color="var(--shade, #2A1A12)" stop-opacity="0.38"/></radialGradient>')
        body.append(f'<path d="{g.D(vis)}" fill="url(#{gid})"/>')
        if name in getattr(g, 'FAR', ()):
            body.append(f'<path d="{g.D(vis)}" fill="var(--shade, #2A1A12)" opacity="0.3"/>')
    # contact shadows: each part casts a soft shadow down and to the right on the parts behind it
    sh = []
    for i, (name, path) in enumerate(parts):
        lower = [p for _, p in parts[:i]]
        if not lower or name == 'ears' or name in getattr(g, 'FAR', ()):
            continue
        cast = g.SUB(g.T(g.dilate(path, 1.5), 2.5, 5), path)
        sh.append(g.AND(cast, g.U(*lower)))
    body.append(f'<path d="{g.D(g.U(*sh))}" fill="var(--shade, #2A1A12)" opacity="0.45" filter="url(#f-soft)"/>')
    return defs, body


def fur_strokes(G, seed=11):
    """Short strokes along the fur direction, dark and light, over the long silhouette."""
    rnd = random.Random(seed)
    polys_long = G.contours(G.LONG, 2.5)
    polys_short = G.contours(G.SHORT, 2.5)
    x0, y0, x1, y1 = G.LONG.bounds
    dark, light, dark_l, light_l = [], [], [], []
    step = 4.2
    y = y0
    row = 0
    while y < y1:
        x = x0 + (step / 2 if row % 2 else 0)
        while x < x1:
            px, py = x + rnd.uniform(-1.6, 1.6), y + rnd.uniform(-1.6, 1.6)
            if point_in(polys_long, px, py):
                short = point_in(polys_short, px, py)
                dx, dy = G.fur_dir(px, py)
                a = rnd.uniform(-0.18, 0.18)
                dx, dy = dx * math.cos(a) - dy * math.sin(a), dx * math.sin(a) + dy * math.cos(a)
                L = G.fur_len(px, py) * rnd.uniform(0.7, 1.25)
                if not short:
                    L *= 1.8
                bend = rnd.uniform(-0.12, 0.12) * L
                qx, qy = dx * L * 0.5 - dy * bend, dy * L * 0.5 + dx * bend
                d = f'M{G.fmt(px)},{G.fmt(py)}q{G.fmt(qx)},{G.fmt(qy)} {G.fmt(dx * L)},{G.fmt(dy * L)}'
                r = rnd.random()
                tgt = (dark if r < 0.55 else light) if short else (dark_l if r < 0.55 else light_l)
                tgt.append(d)
            x += step
        y += step * 0.87
        row += 1
    out = (f'<g id="fur" fill="none" stroke-linecap="round">'
           f'<path d="{"".join(dark)}" stroke="var(--shade, #2A1A12)" stroke-opacity="0.26" stroke-width="0.9"/>'
           f'<path d="{"".join(light)}" stroke="#fff" stroke-opacity="0.2" stroke-width="0.75"/>'
           f'<path d="{"".join(dark_l)}" stroke="var(--shade, #2A1A12)" stroke-opacity="0.26" stroke-width="1"/>'
           f'<path d="{"".join(light_l)}" stroke="#fff" stroke-opacity="0.2" stroke-width="0.8"/></g>')
    return out, len(dark) + len(light) + len(dark_l) + len(light_l)


def build(pose, style, out):
    G = importlib.import_module(POSES[pose])
    s = G.subs()
    s['STYLE'] = {'A': 'A, vector', 'B': 'B, hybrid'}[style]
    G.HEAD_TF_STR = s['HEAD_TF']
    if style == 'A':
        defs, body = form_shading(G)
        fur, n = fur_strokes(G)
        print('fur strokes', n)
        s['FUR_DEFS'] = '    ' + '\n    '.join(defs)
        s['FUR'] = '      ' + '\n      '.join(body + [face_form(G), fur])
    else:
        import furmap
        uri = furmap.make(G)
        s['FUR_DEFS'] = ''
        s['FUR'] = (f'      <image id="fur-map" href="{uri}" x="0" y="0" width="{G.W}" height="{G.H}" '
                    f'preserveAspectRatio="none" style="mix-blend-mode: hard-light"/>\n      ' + face_form(G))
    tmpl = open(os.path.join(HERE, getattr(G, 'TEMPLATE', 'cat.tmpl.svg'))).read()
    for k, v in s.items():
        tmpl = tmpl.replace('{{' + k + '}}', str(v))
    assert '{{' not in tmpl, tmpl[tmpl.index('{{'):tmpl.index('{{') + 40]
    open(out, 'w').write(tmpl)
    print('wrote', out, len(tmpl))


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2], sys.argv[3])
