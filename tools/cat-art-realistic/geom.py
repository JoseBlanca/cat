"""Shared geometry of the realistic cat (approaches A and B).

Everything here is in the user space of viewBox 0 0 440 460, centre line x = 200,
mirror-symmetric except the tail, which lies on the floor on the viewer's right.
The module builds the silhouettes, the helper clip regions, the pattern pieces,
the grayscale maps and the face details, and returns them as template
substitutions (see `subs()`). gen.py adds the fur and shading of each approach.
"""
import math
import random

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path

W, H = 440, 460
CX = 200
K = 0.5523
FLOOR = 444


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


# ------------------------------------------------------------ body parts
# Landmarks (see README): head centre (200,118), eyes (168,112) and (232,112), nose (200,141),
# chin (200,179), front paws (180,434) and (220,434), haunches (126,382) and (274,382),
# hind feet (124,438) and (276,438), tail lying on the floor to the right, tip near (404,382).
HEAD_PTS_L = [(200, 50), (176, 52), (153, 60), (135, 76), (124, 96), (118, 116), (114, 134),
              (116, 148), (126, 160), (144, 170), (170, 177)]
HEAD_PTS = HEAD_PTS_L + [(200, 179)] + mirror_pts(HEAD_PTS_L)[::-1][:-1]
HEAD_D = smooth_closed(HEAD_PTS)
HEAD = P(HEAD_D)

EAR_L_D = 'M122,104 C118,76 124,46 135,28 Q140,20 147,25 C163,36 178,48 190,62 Z'
EAR_R_D = mirror_d(EAR_L_D)
EARS = U(P(EAR_L_D), P(EAR_R_D))
INNER_EAR_L_D = 'M133,96 C130,74 135,51 142,37 Q145,31 150,35 C161,45 171,55 180,66 C164,72 148,82 133,96 Z'
INNER_EAR_R_D = mirror_d(INNER_EAR_L_D)

TORSO_D = ('M150,160 C128,188 117,226 113,268 C110,300 108,330 105,362 L105,440 L295,440 '
           'L295,362 C292,330 290,300 287,268 C283,226 272,188 250,160 Z')
TORSO = P(TORSO_D)
HAUNCH_L = E(126, 382, 48, 58)
HAUNCH_R = E(274, 382, 48, 58)
HAUNCHES = U(HAUNCH_L, HAUNCH_R)
FOOT_L = E(124, 437, 28, 8)
FOOT_R = E(276, 437, 28, 8)
FEET = U(FOOT_L, FOOT_R)
LEG_L_D = 'M157,250 C155,310 161,376 162,428 L198,428 C198,376 199,310 199,252 Z'
LEG_R_D = mirror_d(LEG_L_D)
LEGS = U(P(LEG_L_D), P(LEG_R_D))
PAW_L = E(180, 434, 20, 10)
PAW_R = E(220, 434, 20, 10)
PAWS = U(PAW_L, PAW_R)

TAIL_SEGS = [
    [(288, 424), (330, 440), (384, 440), (408, 420)],
    [(408, 420), (422, 408), (420, 388), (404, 382)],
]
TAIL_D = seg_d(TAIL_SEGS)


def tail_shape(w0, w1):
    samples = polyline_samples(TAIL_SEGS, 20)
    n = len(samples) - 1
    left, right = [], []
    for i, (x, y, tx, ty) in enumerate(samples):
        t = i / n
        w = (w0 + (w1 - w0) * t) / 2
        left.append((x - ty * w, y + tx * w))
        right.append((x + ty * w, y - tx * w))
    x, y, tx, ty = samples[-1]
    w = w1 / 2
    cap = [(x + tx * w * math.sin(a) - ty * w * math.cos(a), y + ty * w * math.sin(a) + tx * w * math.cos(a))
           for a in [math.pi * k / 8 for k in range(1, 8)]]
    poly = left + cap + right[::-1]
    return P('M' + ' L'.join(f'{fmt(a)},{fmt(b)}' for a, b in poly) + ' Z')


TAIL = tail_shape(26, 18)
TIP_X, TIP_Y = cub(TAIL_SEGS[1], 1)[:2]

BODY_SHORT = U(HEAD, EARS, TORSO, HAUNCHES, FEET, LEGS, PAWS, TAIL)


def short_len(x, y, nx, ny):
    """Short coat: tiny tufts on the cheeks, chest and haunches only."""
    if y < 104:                              # head top and ears stay smooth
        return 0, 0, 0
    if y < 182 and abs(x - CX) > 60:         # cheek ruff
        return 4.5, 0, 0.7
    if 180 < y < 300 and abs(x - CX) > 70:   # chest sides / shoulders
        return 2.5, 0, 1.2
    if y > 300 and (abs(x - CX) > 110) and y < 430:
        return 2.0, 0, 1.4
    return 0, 0, 0


def long_len(x, y, nx, ny):
    """Long coat: ruff, ear tufts, fluffy flanks, britches, plume tail."""
    in_tail = x > 296 and y > 376
    if in_tail:
        return 11, 0, 0
    if y < 100:
        return 3, 0, -0.5
    if y < 190:
        return 15 if abs(x - CX) > 40 else 9, 0, 0.9
    if y < 300:
        return 12, 0, 1.3
    if y < 426:
        return 10 if abs(x - CX) > 70 else 4, 0, 1.4
    return 0, 0, 0


SHORT = tufted(BODY_SHORT, short_len, spacing=6, seed=3)
LONG_BASE = U(dilate(BODY_SHORT, 4), tail_shape(40, 30),
              P('M135,30 C132,18 131,10 130,2 C138,10 144,18 148,25 Z'),
              P(mirror_d('M135,30 C132,18 131,10 130,2 C138,10 144,18 148,25 Z')))
LONG = U(tufted(LONG_BASE, long_len, spacing=9, seed=5), SHORT)
# clip the long silhouette above the floor so the fluff does not hang below the paws
LONG = AND(LONG, P(f'M-20,-20 L{W+20},-20 L{W+20},{FLOOR+4} L-20,{FLOOR+4} Z'))
LONG = U(LONG, SHORT)

FULL = P(f'M-20,-20 L{W+20},-20 L{W+20},{H+20} L-20,{H+20} Z')

# ---- helper regions
R_HEAD = U(HEAD, EARS, AND(LONG, dilate(U(HEAD, EARS), 18), P('M0,0 L440,0 L440,168 L0,168 Z')))
R_FRONT = U(LEGS, PAWS)
R_LEGS = SUB(LEGS, PAWS)
R_CHEST = SUB(AND(dilate(TORSO, 16), LONG), HEAD, HAUNCHES, R_FRONT, FEET)
R_BODY = SUB(AND(dilate(U(TORSO, HAUNCHES), 22), LONG), HEAD, R_FRONT, FEET, TAIL)
R_TAIL = SUB(AND(tail_shape(70, 60), LONG), HAUNCHES, FEET, TORSO)
R_HIND = SUB(AND(dilate(U(HAUNCHES, FEET), 14), LONG), R_FRONT, TAIL, P('M0,0 L440,0 L440,300 L0,300 Z'))
CLIP_CHIN = U(TORSO, R_FRONT)


# -------------------------------------------------------------- patterns
def g(*ds, extra=''):
    return '\n'.join(f'        <path d="{d}"{extra}/>' for d in ds)


# Face: forehead "M", crown lines, mascara lines from the outer eye corners, cheek bars.
FACE = []
FACE += brush_m([(166, 96), (170, 86), (176, 74), (184, 64)], 2.4, 1.2, bump=1.8, jitter=0.2, seed=1, taper=(0.15, 0.4))
FACE += brush_m([(188, 94), (190, 80), (191, 66), (192, 56)], 2.6, 1.0, bump=1.5, jitter=0.25, seed=2, taper=(0.2, 0.4))
FACE.append(brush_pts([(200, 92), (199, 76), (200, 62), (200, 51)], 2.8, 1.2, bump=1.5, jitter=0.2, seed=3, taper=(0.2, 0.3)))
FACE += brush_m([(150, 100), (156, 88), (160, 78), (164, 66)], 1.6, 0.8, bump=1.4, jitter=0.2, seed=4, taper=(0.3, 0.4))
FACE += brush_m([(178, 98), (181, 90), (182, 82)], 1.6, 0.8, bump=0.8, jitter=0.2, seed=5, taper=(0.3, 0.4))
FACE += brush_m([(150, 110), (140, 114), (130, 116), (119, 114)], 3.6, 1.0, bump=1.0, jitter=0.2, seed=6, taper=(0.0, 0.5))
FACE += brush_m([(152, 128), (142, 134), (132, 136), (120, 133)], 3.0, 0.8, bump=1.2, jitter=0.25, seed=7, taper=(0.25, 0.5))
FACE += brush_m([(138, 146), (130, 152), (122, 154)], 2.2, 0.8, bump=0.8, jitter=0.3, seed=8, taper=(0.3, 0.5))
FACE += brush_m([(146, 90), (142, 82), (140, 74)], 1.6, 0.7, bump=0.6, jitter=0.2, seed=9, taper=(0.3, 0.4))

FACE_THIN = []
FACE_THIN += brush_m([(168, 96), (172, 85), (178, 74), (184, 66)], 1.4, 0.6, bump=0.8, seed=11, taper=(0.2, 0.4))
FACE_THIN += brush_m([(189, 92), (190, 78), (192, 62)], 1.4, 0.6, bump=0.6, seed=12, taper=(0.2, 0.4))
FACE_THIN.append(brush_pts([(200, 90), (199, 74), (200, 56)], 1.6, 0.6, bump=0.8, seed=13, taper=(0.2, 0.4)))
FACE_THIN += brush_m([(150, 110), (140, 114), (130, 116), (120, 114)], 2.2, 0.6, bump=0.6, seed=14, taper=(0.0, 0.5))
FACE_THIN += brush_m([(150, 128), (140, 133), (130, 134), (122, 132)], 1.6, 0.6, bump=0.6, seed=15, taper=(0.3, 0.5))


def necklace(y, w, sag, seed, xs=(128, 272), broken=False):
    pts = [(xs[0], y - 6), (160, y + sag * 0.75), (200, y + sag), (240, y + sag * 0.75), (xs[1], y - 6)]
    if not broken:
        return [brush_pts(pts, w * 0.6, w * 0.6, bump=w * 0.5, jitter=0.35, seed=seed, taper=(0.15, 0.15))]
    out = []
    segs = smooth_open(pts)
    rnd = random.Random(seed)
    for k, seg in enumerate(segs):
        for t in (0.2, 0.7):
            x, yy, tx, ty = cub(seg, t)
            out.append(blob(x, yy, w * (0.8 + 0.4 * rnd.random()), seed * 31 + k * 7 + int(t * 10), n=7, irr=0.35))
    return out


NECK_THIN = necklace(196, 5, 12, 21) + necklace(222, 5, 14, 22, xs=(132, 268))
NECK_THICK = necklace(196, 10, 14, 23) + necklace(228, 11, 16, 24, xs=(130, 270))
NECK_BROKEN = necklace(198, 6, 12, 25, broken=True) + necklace(226, 6, 14, 26, xs=(132, 268), broken=True)
BELLY_SPOTS = [blob(x, y, r, s, n=6, irr=0.4) for x, y, r, s in
               ((200, 262, 4, 1), (200, 286, 4.5, 2), (198, 312, 4, 3), (202, 338, 4, 4))]


def leg_bars(ys, w, seed):
    out = []
    for i, y in enumerate(ys):
        for (x0, x1) in ((154, 202), (198, 246)):
            out.append(brush_pts([(x0, y - 3), ((x0 + x1) / 2, y + 3), (x1, y - 3)], w, w,
                                 bump=w * 0.5, jitter=0.35, seed=seed + i * 3 + x0, taper=(0.1, 0.1)))
    return out


LEG_BARS = leg_bars((286, 312, 340, 368, 396), 5, 40)
LEG_BARS_THIN = leg_bars((336, 364, 392), 3, 60)
HIND_BARS = []
for i, dy in enumerate((0, 16)):
    HIND_BARS += brush_m([(82, 402 + dy), (100, 396 + dy), (122, 398 + dy), (140, 408 + dy)], 4, 3, bump=2, jitter=0.3,
                         seed=70 + i, taper=(0.2, 0.3))

# Tail rings and dark tip as dashes along the tail centreline (pathLength 100)
TAIL_RINGS = '0 12 7 7 7 7 7 7 7 7 7 6 7 6'
TAIL_RINGS_THIN = '0 30 4 10 4 10 4 10 4 10'

# Mackerel body: narrow stripes wrapping the sides, arcs round the haunches.
MACKEREL = []
for i, (dx, y0) in enumerate(((0, 200), (10, 214), (21, 232))):
    MACKEREL += brush_m([(126 + dx, y0), (118 + dx, y0 + 30), (116 + dx, y0 + 62), (118 + dx, y0 + 92)],
                        3.0, 2.0, bump=2.5, jitter=0.35, seed=80 + i, taper=(0.3, 0.4))
for i, r in enumerate((44, 30)):
    pts = [(126 + r * math.cos(math.radians(a)), 382 + r * 1.15 * math.sin(math.radians(a))) for a in (196, 222, 250, 276)]
    MACKEREL += brush_m(pts, 3.5, 3.0, bump=2.5, jitter=0.3, seed=90 + i, taper=(0.3, 0.3))
MACKEREL += brush_m([(96, 338), (90, 352), (86, 368)], 3, 2, bump=1.5, jitter=0.3, seed=95, taper=(0.3, 0.4))
MACKEREL += BELLY_SPOTS

# Blotched (classic): broad bands along the sides, oyster blot inside a ring on each haunch.
BLOTCHED = []
BLOTCHED += brush_m([(130, 196), (118, 230), (114, 268), (118, 304)], 10, 14, bump=6, jitter=0.3, seed=100, taper=(0.3, 0.3))
BLOTCHED += brush_m([(146, 236), (138, 262), (140, 290), (150, 310)], 4, 5, bump=3, jitter=0.3, seed=101, taper=(0.3, 0.3))
for side in (1, -1):
    cx = 126 if side == 1 else 274
    ring = [(cx + side * 34 * math.cos(math.radians(a)), 380 + 40 * math.sin(math.radians(a))) for a in range(140, 330, 25)]
    d = brush_pts(ring if side == 1 else ring, 9, 9, bump=2, jitter=0.25, seed=103, taper=(0.15, 0.15))
    BLOTCHED.append(d)
    BLOTCHED.append(blob(cx - side * 6, 380, 13, 104 + side, n=8, irr=0.35))
BLOTCHED += [blob(200, 272, 6, 5), blob(200, 304, 6, 6)]

# Spotted: round and oval spots on the sides, haunches and belly.
SPOTTED = []
_rnd = random.Random(7)
for (x, y, r) in ((124, 206, 5.5), (138, 228, 6), (120, 240, 6), (132, 262, 6.5), (118, 278, 6), (140, 292, 5.5),
                  (122, 308, 6.5), (106, 334, 6), (100, 362, 7), (116, 352, 6), (92, 388, 6.5), (114, 396, 6),
                  (100, 414, 5.5), (138, 330, 5), (146, 352, 5)):
    s = _rnd.randint(1, 999)
    SPOTTED.append(blob(x, y, r, s, n=7, irr=0.35))
    SPOTTED.append(mirror_d(blob(x, y, r, s + 1, n=7, irr=0.35)))
SPOTTED += BELLY_SPOTS

# ---------------------------------------------------------------- maps
SIL_SHORT_D = D(SHORT)
SIL_LONG_D = D(LONG)
TAIL_LONG_D = D(tail_shape(60, 50))
HEAD_TOP_D = D(AND(U(dilate(HEAD, 10), dilate(EARS, 10)), E(200, 40, 140, 62)))

# ------------------------------------------------------------- face details
EYE_L_D = 'M187,117 C183,100 161,93 148,106 C152,123 173,131 187,117 Z'
EYE_R_D = mirror_d(EYE_L_D)
EYE_L = (168, 112)
EYE_R = (232, 112)
NOSE_D = 'M189.5,133.5 Q200,130.5 210.5,133.5 Q214.5,135.5 211.5,139 L203.4,146.6 Q200,149.4 196.6,146.6 L188.5,139 Q185.5,135.5 189.5,133.5 Z'


def iris_fibres(cx, cy, seed):
    rnd = random.Random(seed)
    dark, light = [], []
    for i in range(54):
        a = 2 * math.pi * i / 54 + rnd.random() * 0.08
        r0 = 6.5 + rnd.random() * 1.5
        r1 = 11 + rnd.random() * 3.6
        bend = (rnd.random() - 0.5) * 0.25
        x0, y0 = cx + r0 * math.cos(a), cy + r0 * math.sin(a)
        x1, y1 = cx + r1 * math.cos(a + bend), cy + r1 * math.sin(a + bend)
        (dark if i % 2 else light).append(f'M{fmt(x0)},{fmt(y0)}L{fmt(x1)},{fmt(y1)}')
    return ''.join(dark), ''.join(light)


def whiskers():
    """Long tapered whiskers from the whisker pads, plus brow whiskers, as filled shapes."""
    out = []
    rnd = random.Random(42)
    rows = [(180, 147), (178, 151), (176, 155), (178, 159), (181, 162)]
    for i, (x0, y0) in enumerate(rows):
        for k in range(2):
            L = 92 + 26 * rnd.random() - k * 20
            ang = math.radians(170 + i * 7 + k * 6 + rnd.random() * 3)
            droop = 10 + i * 4 + rnd.random() * 6
            x3 = x0 + L * math.cos(ang)
            y3 = y0 - L * math.sin(ang) * -1 + 0
            y3 = y0 + L * math.sin(ang - math.pi) * -1
            pts = [(x0, y0), (x0 + (x3 - x0) * 0.35, y0 + (y3 - y0) * 0.35 - 3),
                   (x0 + (x3 - x0) * 0.7, y0 + (y3 - y0) * 0.7 + droop * 0.3), (x3, y3 + droop)]
            out += brush_m(pts, 1.1, 0.12, seed=rnd.randint(0, 999))
    for k, (x0, y0) in enumerate(((160, 98), (152, 101), (166, 97))):
        pts = [(x0, y0), (x0 - 8, y0 - 14), (x0 - 18, y0 - 26), (x0 - 30 - k * 4, y0 - 34 + k * 3)]
        out += brush_m(pts, 1.0, 0.12, seed=200 + k)
    for (x0, y0) in ((128, 140), (126, 145)):
        pts = [(x0, y0), (x0 - 14, y0 - 2), (x0 - 28, y0 + 2), (x0 - 40, y0 + 8)]
        out += brush_m(pts, 0.9, 0.12, seed=int(y0))
    return out


def follicles():
    out = []
    for row, (y, xs) in enumerate(((148, (183, 189)), (152, (180, 186, 192)), (156, (179, 185, 191)), (160, (182, 188)))):
        for x in xs:
            out.append(f'<circle cx="{fmt(x)}" cy="{y}" r="0.9"/><circle cx="{fmt(2*CX-x)}" cy="{y}" r="0.9"/>')
    return ''.join(out)


EAR_FURNISH = []
for k in range(7):
    t = k / 6
    x0, y0 = 136 + t * 30, 94 - t * 22
    EAR_FURNISH += brush_m([(x0, y0), (x0 + 2, y0 - 7), (x0 + 3 + t * 2, y0 - 14 - (1 - t) * 4)], 1.2, 0.15, seed=300 + k)


def subs():
    return dict(
        W=W, H=H,
        SIL_SHORT=SIL_SHORT_D, SIL_LONG=SIL_LONG_D,
        R_HEAD=D(R_HEAD), R_LEGS=D(R_LEGS), R_BODY=D(R_BODY), R_TAIL=D(R_TAIL), R_HIND=D(R_HIND),
        R_CHEST=D(R_CHEST), CLIP_CHIN=D(CLIP_CHIN),
        FACE=g(*FACE), FACE_THIN=g(*FACE_THIN),
        NECK_THIN=g(*NECK_THIN), NECK_THICK=g(*NECK_THICK), NECK_BROKEN=g(*NECK_BROKEN),
        LEG_BARS=g(*LEG_BARS), LEG_BARS_THIN=g(*LEG_BARS_THIN), HIND_BARS=g(*HIND_BARS),
        TAIL_D=TAIL_D, TAIL_RINGS=TAIL_RINGS, TAIL_RINGS_THIN=TAIL_RINGS_THIN,
        TIP_X=fmt(TIP_X), TIP_Y=fmt(TIP_Y),
        MACKEREL=g(*MACKEREL), BLOTCHED=g(*BLOTCHED), SPOTTED=g(*SPOTTED),
        HEAD_D=HEAD_D, HEAD_TOP=HEAD_TOP_D, TAIL_LONG=TAIL_LONG_D,
        EAR_L_D=EAR_L_D, EAR_R_D=EAR_R_D,
        LEG_L_D=LEG_L_D, LEG_R_D=LEG_R_D,
        INNER_EAR_L=D(INNER_EAR_L_D and P(INNER_EAR_L_D)), INNER_EAR_R=D(P(INNER_EAR_R_D)),
        EAR_FURNISH=' '.join(EAR_FURNISH),
        EYE_L_D=EYE_L_D, EYE_R_D=EYE_R_D,
        IRIS_FIB_L_DARK=iris_fibres(*EYE_L, 1)[0], IRIS_FIB_L_LIGHT=iris_fibres(*EYE_L, 1)[1],
        IRIS_FIB_R_DARK=iris_fibres(*EYE_R, 2)[0], IRIS_FIB_R_LIGHT=iris_fibres(*EYE_R, 2)[1],
        NOSE_D=NOSE_D,
        WHISKERS=' '.join(whiskers()),
        FOLLICLES=follicles(),
        MAP_WHITE=MAP_WHITE, MAP_POINT=MAP_POINT,
        WHITE_LEGS_Y0=WHITE_LEGS_Y[0], WHITE_LEGS_Y1=WHITE_LEGS_Y[1],
        POINT_LEGS_Y0=POINT_LEGS_Y[0], POINT_LEGS_Y1=POINT_LEGS_Y[1],
        FW=W + 40, FH=H + 40, SMOKE_X=200, SMOKE_Y=290, SMOKE_R=160,
        INNER_LINES=INNER_LINES, EXTRA_DEFS='', TIP_R=12,
        HEAD_TF='', SHADOW=f'<ellipse id="shadow" cx="214" cy="{FLOOR}" rx="186" ry="12" fill="var(--shadow, #000)" opacity="0.12"/>',
    )


# ------------------------------------------------- form, fur flow and maps
# Body parts back to front, for the form shading (gen.py, furmap.py).
PARTS = [
    ('tail', TAIL), ('torso', TORSO),
    ('haunch-l', HAUNCH_L), ('haunch-r', HAUNCH_R),
    ('foot-l', FOOT_L), ('foot-r', FOOT_R),
    ('leg-l', P(LEG_L_D)), ('leg-r', P(LEG_R_D)),
    ('paw-l', PAW_L), ('paw-r', PAW_R),
    ('ears', EARS), ('head', HEAD),
]
NOSE = (200, 140)


def head_dir(x, y):
    """Fur direction on the head, in head coordinates."""
    if y < 100 and abs(x - CX) > 40:           # ears: toward the tips
        tip = (141 if x < CX else 259, 24)
        dx, dy = tip[0] - x, tip[1] - y
    else:                                        # face: away from the nose
        dx, dy = x - NOSE[0], (y - NOSE[1]) + (8 if y > NOSE[1] else 0)
        if y < 104:
            dy -= 8
    m = math.hypot(dx, dy) or 1
    return dx / m, dy / m


def tail_dir(x, y, segs):
    best, bd = (1, 0), 1e9
    for seg in segs:
        for i in range(21):
            px, py, tx, ty = cub(seg, i / 20)
            d = (px - x) ** 2 + (py - y) ** 2
            if d < bd:
                bd, best = d, (tx, ty)
    return best, bd ** 0.5


def fur_dir(x, y):
    """Direction the hair points (root to tip) at (x, y)."""
    if x > 290 and y > 372:
        return tail_dir(x, y, TAIL_SEGS)[0]
    if y < 176 and not (abs(x - CX) > 80 and y > 160):
        return head_dir(x, y)
    dx, dy = (x - CX) / 300, 1.0
    for hx in (126, 274):
        if (x - hx) ** 2 / 48 ** 2 + (y - 382) ** 2 / 58 ** 2 < 1.2 and abs(x - CX) > 40:
            dx += (x - hx) / 60
    m = math.hypot(dx, dy)
    return dx / m, dy / m


def fur_len(x, y):
    """Typical visible hair length (user units) at (x, y), short coat."""
    if y < 176 and abs(x - CX) < 80:
        return 3.2 if abs(x - CX) < 45 and y > 95 else 4.5
    return 7.0


MAP_WHITE = f'''
      <rect x="-20" y="-20" width="480" height="500" fill="#cccccc"/>
      <use href="#sil-long-path" fill="#b8b8b8"/>
      <path d="{D(R_BODY)}" fill="#a0a0a0"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <ellipse cx="126" cy="382" rx="46" ry="56" fill="#8c8c8c"/>
      <ellipse cx="274" cy="382" rx="46" ry="56" fill="#8c8c8c"/>
      <ellipse cx="132" cy="412" rx="30" ry="26" fill="#5a5a5a"/>
      <ellipse cx="268" cy="412" rx="30" ry="26" fill="#5a5a5a"/>
      <use href="#r-head-path" fill="#d8d8d8"/>
      <path d="{HEAD_TOP_D}" fill="#f6f6f6"/>
      <ellipse cx="140" cy="146" rx="30" ry="24" fill="#8a8a8a"/>
      <ellipse cx="260" cy="146" rx="30" ry="24" fill="#8a8a8a"/>
      <path d="M200,84 L220,146 L180,146 Z" fill="#767676"/>
      <ellipse cx="200" cy="160" rx="30" ry="22" fill="#3a3a3a"/>
      <ellipse cx="200" cy="222" rx="50" ry="46" fill="#1e1e1e"/>
      <ellipse cx="200" cy="320" rx="44" ry="80" fill="#101010"/>
      <path d="{LEG_L_D}" fill="url(#g-white-legs)"/>
      <path d="{LEG_R_D}" fill="url(#g-white-legs)"/>
      <ellipse cx="180" cy="432" rx="22" ry="14" fill="#000"/>
      <ellipse cx="220" cy="432" rx="22" ry="14" fill="#000"/>
      <ellipse cx="124" cy="436" rx="30" ry="12" fill="#0a0a0a"/>
      <ellipse cx="276" cy="436" rx="30" ry="12" fill="#0a0a0a"/>'''
WHITE_LEGS_Y = (250, 410)

MAP_POINT = f'''
      <rect x="-20" y="-20" width="480" height="500" fill="#000"/>
      <use href="#sil-long-path" fill="#0c0c0c"/>
      <ellipse cx="126" cy="384" rx="44" ry="54" fill="#383838"/>
      <ellipse cx="274" cy="384" rx="44" ry="54" fill="#383838"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <path d="{HEAD_D}" fill="#3a3a3a"/>
      <path d="{EAR_L_D}" fill="#fff"/>
      <path d="{EAR_R_D}" fill="#fff"/>
      <ellipse cx="200" cy="138" rx="50" ry="42" fill="#fff"/>
      <ellipse cx="200" cy="96" rx="20" ry="26" fill="#d0d0d0"/>
      <path d="{LEG_L_D}" fill="url(#g-point-legs)"/>
      <path d="{LEG_R_D}" fill="url(#g-point-legs)"/>
      <ellipse cx="180" cy="432" rx="22" ry="14" fill="#fff"/>
      <ellipse cx="220" cy="432" rx="22" ry="14" fill="#fff"/>
      <ellipse cx="124" cy="434" rx="32" ry="14" fill="#fff"/>
      <ellipse cx="276" cy="434" rx="32" ry="14" fill="#fff"/>'''
POINT_LEGS_Y = (300, 410)

INNER_LINES = ('M199,300 C199,350 199,395 199,428 M201,300 C201,350 201,395 201,428 '
               'M160,300 C160,350 162,395 162,426 M240,300 C240,350 238,395 238,426 '
               'M162,428 Q170,422 180,423 Q192,422 199,428 M238,428 Q230,422 220,423 Q208,422 201,428 '
               'M110,330 C96,350 92,380 98,410 M290,330 C304,350 308,380 302,410')

# Face modelling in head coordinates: (kind, svg element) drawn blurred over the coat.
FACE_FORM = [
    ('light', '<ellipse cx="186" cy="153" rx="13" ry="9"/><ellipse cx="214" cy="153" rx="13" ry="9"/>'),
    ('light', '<ellipse cx="200" cy="170" rx="12" ry="6"/>'),
    ('light', f'<path d="{EYE_L_D}" transform="translate(168 113) scale(1.45) translate(-168 -113)"/>'
              f'<path d="{EYE_R_D}" transform="translate(232 113) scale(1.45) translate(-232 -113)"/>'),
    ('dark', '<ellipse cx="200" cy="112" rx="8" ry="18"/>'),
    ('dark', '<ellipse cx="200" cy="164" rx="10" ry="3"/>'),
    ('dark', '<path d="M118,150 Q150,186 200,182 Q250,186 282,150 L282,190 L118,190 Z"/>'),
]
