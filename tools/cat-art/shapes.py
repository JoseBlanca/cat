"""Shape helpers for the cat artwork generator: boolean path operations (skia-pathops),
ellipses, Catmull-Rom curves, tapered brush strokes, blobs, and the fur edges of the
silhouettes (`tufted` for short tufts, `soft_tufted` for the locks of the long coat).
All in the user units of the artwork's viewBox.
"""
import math
import random

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path

CX = 200
K = 0.5523


# ------------------------------------------------------------------ helpers
def fmt(v):
    s = '%.1f' % v
    if s.endswith('.0'):
        s = s[:-2]
    return '0' if s in ('-0', '-0.0') else s


def P(d):
    p = pathops.Path()
    parse_path(d, p.getPen())
    return p


def D(p):
    pen = SVGPathPen(None, ntos=fmt)
    p.draw(pen)
    return pen.getCommands()


def U(*ps):
    out = pathops.Path()
    for p in ps:
        out = pathops.op(out, p, pathops.PathOp.UNION)
    return out


def SUB(a, *bs):
    for b in bs:
        a = pathops.op(a, b, pathops.PathOp.DIFFERENCE)
    return a


def AND(a, *bs):
    for b in bs:
        a = pathops.op(a, b, pathops.PathOp.INTERSECTION)
    return a


def stroked(p, w):
    s = pathops.Path(p)
    s.stroke(w, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads()
    return U(s)


def dilate(p, r):
    return U(p, stroked(p, 2 * r)) if r > 0 else U(p)


def T(p, dx, dy):
    return pathops.Path(p).transform(1, 0, 0, 1, dx, dy)


def ell_d(cx, cy, rx, ry):
    kx, ky = rx * K, ry * K
    return (f'M{fmt(cx)},{fmt(cy-ry)} C{fmt(cx+kx)},{fmt(cy-ry)} {fmt(cx+rx)},{fmt(cy-ky)} {fmt(cx+rx)},{fmt(cy)} '
            f'C{fmt(cx+rx)},{fmt(cy+ky)} {fmt(cx+kx)},{fmt(cy+ry)} {fmt(cx)},{fmt(cy+ry)} '
            f'C{fmt(cx-kx)},{fmt(cy+ry)} {fmt(cx-rx)},{fmt(cy+ky)} {fmt(cx-rx)},{fmt(cy)} '
            f'C{fmt(cx-rx)},{fmt(cy-ky)} {fmt(cx-kx)},{fmt(cy-ry)} {fmt(cx)},{fmt(cy-ry)} Z')


def E(cx, cy, rx, ry):
    return P(ell_d(cx, cy, rx, ry))


def cub(seg, t):
    (x0, y0), (x1, y1), (x2, y2), (x3, y3) = seg
    u = 1 - t
    x = u**3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t**3 * x3
    y = u**3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t**3 * y3
    dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2)
    dy = 3 * u * u * (y1 - y0) + 6 * u * t * (y2 - y1) + 3 * t * t * (y3 - y2)
    n = math.hypot(dx, dy) or 1
    return x, y, dx / n, dy / n


def seg_d(segs):
    s = f'M{fmt(segs[0][0][0])},{fmt(segs[0][0][1])}'
    for seg in segs:
        s += ' C' + ' '.join(f'{fmt(x)},{fmt(y)}' for x, y in seg[1:])
    return s


def smooth_closed(pts):
    """Closed Catmull-Rom spline through pts, as a path d."""
    n = len(pts)
    d = f'M{fmt(pts[0][0])},{fmt(pts[0][1])}'
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{fmt(c1[0])},{fmt(c1[1])} {fmt(c2[0])},{fmt(c2[1])} {fmt(p2[0])},{fmt(p2[1])}'
    return d + ' Z'


def smooth_open(pts):
    """Open Catmull-Rom spline through pts, as a list of cubic segments."""
    n = len(pts)
    segs = []
    for i in range(n - 1):
        p0 = pts[max(i - 1, 0)]
        p1, p2 = pts[i], pts[i + 1]
        p3 = pts[min(i + 2, n - 1)]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        segs.append([p1, c1, c2, p2])
    return segs


def mirror_pts(pts):
    return [(2 * CX - x, y) for x, y in pts]


def mirror_d(d):
    return D(P(d).transform(-1, 0, 0, 1, 2 * CX, 0))


def polyline_samples(segs, n_per=16):
    out = []
    for k, seg in enumerate(segs):
        for i in range(n_per + (1 if k == len(segs) - 1 else 0)):
            out.append(cub(seg, i / n_per))
    return out


def brush_pts(pts, w0, w1, bump=0.0, jitter=0.0, seed=0, taper=(0.0, 0.0)):
    """Tapered, slightly irregular brush stroke through points (Catmull-Rom); path d."""
    rnd = random.Random(seed)
    samples = polyline_samples(smooth_open(pts), 6)
    n = len(samples) - 1
    ph = rnd.random() * 6.28
    left, right = [], []
    for i, (x, y, tx, ty) in enumerate(samples):
        t = i / n
        w = w0 + (w1 - w0) * t + bump * math.sin(math.pi * t)
        w *= 1 + jitter * (0.6 * math.sin(ph + t * 9.0) + 0.4 * math.sin(ph * 2 + t * 23.0))
        if taper[0] and t < taper[0]:
            w *= 0.25 + 0.75 * t / taper[0]
        if taper[1] and t > 1 - taper[1]:
            w *= 0.25 + 0.75 * (1 - t) / taper[1]
        w = max(w, 0.3) / 2
        nx, ny = -ty, tx
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    poly = left + right[::-1]
    return 'M' + ' L'.join(f'{fmt(x)},{fmt(y)}' for x, y in poly) + ' Z'


def brush_m(pts, *a, **k):
    return [brush_pts(pts, *a, **k), brush_pts(mirror_pts(pts), *a, **k)]


def blob(cx, cy, r, seed, n=8, irr=0.3):
    rnd = random.Random(seed)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n + rnd.random() * 0.3
        rr = r * (1 - irr / 2 + irr * rnd.random())
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a) * 0.9))
    return smooth_closed(pts)


def contours(path, step=3.0):
    """Flatten a pathops path into closed polylines with roughly `step` spacing."""
    out, cur, last = [], [], None
    for verb, pts in path:
        name = verb.name
        if name == 'MOVE':
            if cur:
                out.append(cur)
            cur = [pts[0]]
            last = pts[0]
        elif name == 'LINE':
            a, b = last, pts[0]
            n = max(1, int(math.dist(a, b) / step))
            cur += [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(1, n + 1)]
            last = b
        elif name == 'CUBIC':
            seg = [last] + list(pts)
            ln = math.dist(seg[0], seg[1]) + math.dist(seg[1], seg[2]) + math.dist(seg[2], seg[3])
            n = max(2, int(ln / step))
            cur += [cub(seg, i / n)[:2] for i in range(1, n + 1)]
            last = pts[-1]
        elif name == 'QUAD':
            a, c, b = last, pts[0], pts[1]
            ln = math.dist(a, c) + math.dist(c, b)
            n = max(2, int(ln / step))
            for i in range(1, n + 1):
                t = i / n
                cur.append(((1 - t)**2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
                            (1 - t)**2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]))
            last = b
        elif name == 'CLOSE':
            if cur:
                out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def resample(poly, spacing):
    """Resample a closed polyline at an even arc-length spacing."""
    pts = poly + [poly[0]]
    total = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
    n = max(3, int(total / spacing))
    step = total / n
    out, acc, i, need = [], 0.0, 0, 0.0
    seglen = [math.dist(pts[k], pts[k + 1]) for k in range(len(pts) - 1)]
    for k in range(n):
        target = k * step
        while i < len(seglen) - 1 and acc + seglen[i] < target:
            acc += seglen[i]
            i += 1
        f = (target - acc) / (seglen[i] or 1)
        a, b = pts[i], pts[i + 1]
        out.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
    return out


def area(poly):
    return sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1]
               for i in range(len(poly))) / 2


def safe_union(base, parts):
    """Union shapes one at a time, skipping any that trips pathops (it can drop geometry
    on tiny self-intersecting shapes)."""
    out = U(base)
    for t in parts:
        try:
            t = pathops.simplify(t)
            nxt = pathops.op(out, t, pathops.PathOp.UNION)
        except Exception:
            continue
        b0, b1 = out.bounds, nxt.bounds
        if b1[0] <= b0[0] + 0.01 and b1[1] <= b0[1] + 0.01 and b1[2] >= b0[2] - 0.01 and b1[3] >= b0[3] - 0.01 \
                and len(contours(nxt, 50)) <= len(contours(out, 50)) + 1:
            out = nxt
    return out


def soft_tufted(path, fn, spacing=12.0, seed=1):
    """Long, soft locks of hair along every contour of `path`.

    fn(x, y, nx, ny) -> (length, dx, dy): the lock length and the fur direction there.
    Locks have irregular widths and lengths, lean along the fur direction and curl a
    little at the tip; a second, shorter layer sits between them, so the edge reads as
    hair, not as a zigzag.
    """
    rnd = random.Random(seed)
    locks = []
    for poly in contours(path, 2.0):
        if len(poly) < 12:
            continue
        sgn = 1 if area(poly) > 0 else -1
        pts = resample(poly, 2.0)
        n = len(pts)
        for layer, (lf, sf) in enumerate(((1.0, 1.0), (0.6, 0.7))):
            i = rnd.randint(0, 4) + (int(spacing / 4) if layer else 0)
            while i < n - 1 + (0 if layer else 0):
                step = max(3, int(spacing * sf * rnd.uniform(0.6, 1.4) / 2.0))
                a, b = pts[i % n], pts[(i + step) % n]
                i += step
                mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
                tx, ty = b[0] - a[0], b[1] - a[1]
                m = math.hypot(tx, ty) or 1
                tx, ty = tx / m, ty / m
                nx, ny = (ty, -tx) if sgn > 0 else (-ty, tx)
                L, fx, fy = fn(mx, my, nx, ny)
                L *= lf * rnd.uniform(0.55, 1.35)
                if L < 1.5:
                    continue
                dot = fx * nx + fy * ny
                if dot < 0:                            # fur points inward here: lay it along the edge
                    fx, fy = fx - dot * nx, fy - dot * ny
                dx, dy = nx * 0.6 + fx, ny * 0.6 + fy
                dm = math.hypot(dx, dy) or 1
                dx, dy = dx / dm, dy / dm
                curl = rnd.uniform(-0.35, 0.35) * L
                px, py = -dy, dx
                tip = (mx + dx * L + px * curl, my + dy * L + py * curl)
                c1 = (a[0] + nx * L * 0.3 + dx * L * 0.15, a[1] + ny * L * 0.3 + dy * L * 0.15)
                c2 = (tip[0] - dx * L * 0.4 + (a[0] - mx) * 0.55, tip[1] - dy * L * 0.4 + (a[1] - my) * 0.55)
                c3 = (tip[0] - dx * L * 0.45 + (b[0] - mx) * 0.5, tip[1] - dy * L * 0.45 + (b[1] - my) * 0.5)
                c4 = (b[0] + nx * L * 0.15, b[1] + ny * L * 0.15)
                ia = (a[0] - nx * 3, a[1] - ny * 3)
                ib = (b[0] - nx * 3, b[1] - ny * 3)
                locks.append(P(f'M{fmt(ia[0])},{fmt(ia[1])} L{fmt(a[0])},{fmt(a[1])} '
                               f'C{fmt(c1[0])},{fmt(c1[1])} {fmt(c2[0])},{fmt(c2[1])} {fmt(tip[0])},{fmt(tip[1])} '
                               f'C{fmt(c3[0])},{fmt(c3[1])} {fmt(c4[0])},{fmt(c4[1])} {fmt(b[0])},{fmt(b[1])} '
                               f'L{fmt(ib[0])},{fmt(ib[1])} Z'))
    return drop_small(safe_union(path, locks))


def drop_small(path, min_area=40.0):
    """Remove tiny stray contours (slivers left by the boolean union)."""
    out = pathops.Path()
    pen = out.getPen()
    cur = []
    for verb, pts in path:
        cur.append((verb.name, pts))
        if verb.name == 'CLOSE':
            poly = contours(_rebuild(cur), 3.0)
            if poly and abs(area(poly[0])) >= min_area:
                for name, p in cur:
                    if name == 'MOVE':
                        pen.moveTo(p[0])
                    elif name == 'LINE':
                        pen.lineTo(p[0])
                    elif name == 'QUAD':
                        pen.qCurveTo(*p)
                    elif name == 'CUBIC':
                        pen.curveTo(*p)
                    elif name == 'CLOSE':
                        pen.closePath()
            cur = []
    return out


def _rebuild(cmds):
    p = pathops.Path()
    pen = p.getPen()
    for name, pts in cmds:
        if name == 'MOVE':
            pen.moveTo(pts[0])
        elif name == 'LINE':
            pen.lineTo(pts[0])
        elif name == 'QUAD':
            pen.qCurveTo(*pts)
        elif name == 'CUBIC':
            pen.curveTo(*pts)
        elif name == 'CLOSE':
            pen.closePath()
    return p


def tufted(path, length_fn, spacing=8.0, seed=1, inset=2.5):
    """Add pointed fur tufts along every contour of `path`.

    length_fn(x, y, nx, ny) -> (length, bias_x, bias_y): tuft length and a direction
    bias (the fur direction) mixed into the outward normal.
    """
    rnd = random.Random(seed)
    parts = [path]
    for poly in contours(path, 2.0):
        if len(poly) < 6:
            continue
        sgn = 1 if area(poly) > 0 else -1
        pts = resample(poly, spacing)
        n = len(pts)
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]
            mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
            tx, ty = b[0] - a[0], b[1] - a[1]
            m = math.hypot(tx, ty) or 1
            tx, ty = tx / m, ty / m
            nx, ny = (ty, -tx) if sgn > 0 else (-ty, tx)
            L, bx, by = length_fn(mx, my, nx, ny)
            if L < 0.6:
                continue
            L *= 0.7 + 0.6 * rnd.random()
            dx, dy = nx + bx, ny + by
            dm = math.hypot(dx, dy) or 1
            dx, dy = dx / dm, dy / dm
            tipx, tipy = mx + dx * L, my + dy * L
            ia = (a[0] - nx * inset, a[1] - ny * inset)
            ib = (b[0] - nx * inset, b[1] - ny * inset)
            c1 = (a[0] + dx * L * 0.45, a[1] + dy * L * 0.45)
            c2 = (b[0] + dx * L * 0.15, b[1] + dy * L * 0.15)
            parts.append(P(f'M{fmt(ia[0])},{fmt(ia[1])} L{fmt(a[0])},{fmt(a[1])} '
                           f'Q{fmt(c1[0])},{fmt(c1[1])} {fmt(tipx)},{fmt(tipy)} '
                           f'Q{fmt(c2[0])},{fmt(c2[1])} {fmt(b[0])},{fmt(b[1])} L{fmt(ib[0])},{fmt(ib[1])} Z'))
    # union one tuft at a time, skipping any that trips pathops (it can drop geometry
    # on tiny self-intersecting shapes)
    out = U(parts[0])
    for t in parts[1:]:
        try:
            t = pathops.simplify(t)
            nxt = pathops.op(out, t, pathops.PathOp.UNION)
        except Exception:
            continue
        b0, b1 = out.bounds, nxt.bounds
        if b1[0] <= b0[0] + 0.01 and b1[1] <= b0[1] + 0.01 and b1[2] >= b0[2] - 0.01 and b1[3] >= b0[3] - 0.01 \
                and len(contours(nxt, 50)) <= len(contours(out, 50)) + 1:
            out = nxt
    return out




def g(*ds, extra=''):
    """Path elements, one per line, for a template."""
    return '\n'.join(f'        <path d="{d}"{extra}/>' for d in ds)
