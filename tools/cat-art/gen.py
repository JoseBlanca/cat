"""Generator for assets/cat/cat.svg.

Geometry is authored here as simple primitives (cubic curves, ellipses,
brush strokes); skia-pathops is used only for boolean unions/differences so
that the silhouettes and helper clip regions are single clean paths.
Run:  uv run --with skia-pathops --with fonttools python gen.py OUT.svg
"""
import math
import sys

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.svgLib.path import parse_path

W, H = 440, 460
CX = 200
K = 0.5523


def fmt(v):
    s = '%.1f' % v
    if s.endswith('.0'):
        s = s[:-2]
    return '0' if s == '-0' else s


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


def AND(a, b):
    return pathops.op(a, b, pathops.PathOp.INTERSECTION)


def dilate(p, r):
    s = pathops.Path(p)
    s.stroke(2 * r, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads()
    return U(p, s)


def stroked(p, w):
    s = pathops.Path(p)
    s.stroke(w, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    s.convertConicsToQuads()
    return U(s)


def ell_d(cx, cy, rx, ry):
    kx, ky = rx * K, ry * K
    return (f'M{fmt(cx)},{fmt(cy-ry)} C{fmt(cx+kx)},{fmt(cy-ry)} {fmt(cx+rx)},{fmt(cy-ky)} {fmt(cx+rx)},{fmt(cy)} '
            f'C{fmt(cx+rx)},{fmt(cy+ky)} {fmt(cx+kx)},{fmt(cy+ry)} {fmt(cx)},{fmt(cy+ry)} '
            f'C{fmt(cx-kx)},{fmt(cy+ry)} {fmt(cx-rx)},{fmt(cy+ky)} {fmt(cx-rx)},{fmt(cy)} '
            f'C{fmt(cx-rx)},{fmt(cy-ky)} {fmt(cx-kx)},{fmt(cy-ry)} {fmt(cx)},{fmt(cy-ry)} Z')


def E(cx, cy, rx, ry):
    return P(ell_d(cx, cy, rx, ry))


def mirror_pts(pts):
    return [(2 * CX - x, y) for x, y in pts]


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


def brush(seg, w0, w1, bump=0.0, n=22):
    """Tapered brush stroke along one cubic: returns path d (polygon)."""
    left, right = [], []
    for i in range(n + 1):
        t = i / n
        x, y, tx, ty = cub(seg, t)
        w = (w0 + (w1 - w0) * t + bump * math.sin(math.pi * t)) / 2
        nx, ny = -ty, tx
        left.append((x + nx * w, y + ny * w))
        right.append((x - nx * w, y - ny * w))
    pts = left + right[::-1]
    return 'M' + ' L'.join(f'{fmt(x)},{fmt(y)}' for x, y in pts) + ' Z'


def arc_brush(cx, cy, rx, ry, a0, a1, w, taper=0.25, n=40):
    """Brush along an elliptical arc (degrees, screen coords), tapering at both ends."""
    left, right = [], []
    for i in range(n + 1):
        t = i / n
        a = math.radians(a0 + (a1 - a0) * t)
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a)
        tx, ty = -rx * math.sin(a), ry * math.cos(a)
        m = math.hypot(tx, ty)
        nx, ny = -ty / m, tx / m
        f = min(1.0, t / taper, (1 - t) / taper) if taper else 1.0
        hw = w / 2 * (0.25 + 0.75 * f)
        left.append((x + nx * hw, y + ny * hw))
        right.append((x - nx * hw, y - ny * hw))
    pts = left + right[::-1]
    return 'M' + ' L'.join(f'{fmt(x)},{fmt(y)}' for x, y in pts) + ' Z'


def blob(cx, cy, radii, rot=0):
    """Smooth closed blob through points at given radii (equal angle steps)."""
    n = len(radii)
    pts = [(cx + r * math.cos(math.radians(rot) + 2 * math.pi * i / n),
            cy + r * math.sin(math.radians(rot) + 2 * math.pi * i / n)) for i, r in enumerate(radii)]
    d = f'M{fmt(pts[0][0])},{fmt(pts[0][1])}'
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f' C{fmt(c1[0])},{fmt(c1[1])} {fmt(c2[0])},{fmt(c2[1])} {fmt(p2[0])},{fmt(p2[1])}'
    return d + ' Z'


def mirror_d(d):
    return D(P(d).transform(-1, 0, 0, 1, 2 * CX, 0))


def brush_m(seg, w0, w1, bump=0.0):
    """Brush plus its mirror image across the centre line."""
    return [brush(seg, w0, w1, bump), brush([tuple(p) for p in mirror_pts(seg)], w0, w1, bump)]


def tufts(seg, t0, t1, n, length, centre, skew=0.35, base=None):
    """Pointed fur tufts along a cubic, pointing away from `centre`."""
    out = []
    for i in range(n):
        ta = t0 + (t1 - t0) * i / n
        tb = t0 + (t1 - t0) * (i + 1) / n
        xa, ya, _, _ = cub(seg, ta)
        xb, yb, _, _ = cub(seg, tb)
        xm, ym, tx, ty = cub(seg, (ta + tb) / 2)
        nx, ny = -ty, tx
        if (xm + nx - centre[0])**2 + (ym + ny - centre[1])**2 < (xm - centre[0])**2 + (ym - centre[1])**2:
            nx, ny = -nx, -ny
        L = length * (0.85 + 0.3 * ((i * 7) % 3) / 2)
        tipx = xm + nx * L + tx * skew * L
        tipy = ym + ny * L + ty * skew * L
        c1 = (xa + nx * L * 0.55, ya + ny * L * 0.55)
        c2 = (xb + nx * L * 0.15 + tx * L * 0.1, yb + ny * L * 0.15 + ty * L * 0.1)
        # pull bases slightly inside so the union is seamless
        ia = (xa - nx * 4, ya - ny * 4)
        ib = (xb - nx * 4, yb - ny * 4)
        out.append(P(f'M{fmt(ia[0])},{fmt(ia[1])} L{fmt(xa)},{fmt(ya)} Q{fmt(c1[0])},{fmt(c1[1])} {fmt(tipx)},{fmt(tipy)} '
                     f'Q{fmt(c2[0])},{fmt(c2[1])} {fmt(xb)},{fmt(yb)} L{fmt(ib[0])},{fmt(ib[1])} Z'))
    return U(*out)


def offset_seg(seg, d):
    """Approximate a cubic offset by offsetting its control polygon normals."""
    pts = []
    for t in (0, 1 / 3, 2 / 3, 1):
        x, y, tx, ty = cub(seg, t)
        pts.append((x - ty * d, y + tx * d))
    # Fit by passing through samples: convert 4 samples to bezier control points
    p0, q1, q2, p3 = pts
    # Solve for control points such that B(1/3)=q1, B(2/3)=q2
    c1x = (-5 * p0[0] + 18 * q1[0] - 9 * q2[0] + 2 * p3[0]) / 6
    c1y = (-5 * p0[1] + 18 * q1[1] - 9 * q2[1] + 2 * p3[1]) / 6
    c2x = (2 * p0[0] - 9 * q1[0] + 18 * q2[0] - 5 * p3[0]) / 6
    c2y = (2 * p0[1] - 9 * q1[1] + 18 * q2[1] - 5 * p3[1]) / 6
    return [p0, (c1x, c1y), (c2x, c2y), p3]


# ---------------------------------------------------------------- body parts
HEAD_SEGS = [
    [(200, 58), (266, 58), (318, 96), (318, 160)],
    [(318, 160), (318, 216), (270, 244), (200, 244)],
    [(200, 244), (130, 244), (82, 216), (82, 160)],
    [(82, 160), (82, 96), (134, 58), (200, 58)],
]
HEAD_D = seg_d(HEAD_SEGS) + ' Z'
HEAD = P(HEAD_D)

EAR_L_D = 'M90,146 C78,104 76,62 86,36 C90,25 101,22 110,28 C136,44 162,60 184,84 Z'
EAR_R_D = 'M310,146 C322,104 324,62 314,36 C310,25 299,22 290,28 C264,44 238,60 216,84 Z'
EARS = U(P(EAR_L_D), P(EAR_R_D))
INNER_EAR_L_D = 'M100,132 C92,102 91,70 98,50 C100,44 106,43 111,47 C131,60 150,73 166,90 Z'
INNER_EAR_R_D = 'M300,132 C308,102 309,70 302,50 C300,44 294,43 289,47 C269,60 250,73 234,90 Z'

TORSO_D = 'M140,214 C110,252 100,318 106,382 L106,428 L294,428 L294,382 C300,318 290,252 260,214 Z'
TORSO = P(TORSO_D)
HAUNCH_L = E(118, 370, 54, 58)
HAUNCH_R = E(282, 370, 54, 58)
HAUNCHES = U(HAUNCH_L, HAUNCH_R)
FOOT_L = E(98, 426, 34, 15)
FOOT_R = E(302, 426, 34, 15)
FEET = U(FOOT_L, FOOT_R)
LEG_L_D = 'M158,262 C155,320 155,380 157,424 L197,424 C199,380 199,320 196,262 Z'
LEG_R_D = 'M242,262 C245,320 245,380 243,424 L203,424 C201,380 201,320 204,262 Z'
LEGS = U(P(LEG_L_D), P(LEG_R_D))
PAW_L = E(176, 426, 27, 16)
PAW_R = E(224, 426, 27, 16)
PAWS = U(PAW_L, PAW_R)

TAIL_SEGS = [
    [(300, 414), (362, 436), (408, 404), (404, 340)],
    [(404, 340), (401, 290), (378, 256), (346, 250)],
]
TAIL_D = seg_d(TAIL_SEGS)
TAIL_W = 32
TAIL_W_LONG = 48


def tail_shape(w):
    return stroked(P(TAIL_D), w)


TAIL = tail_shape(TAIL_W)

SHORT = U(HEAD, EARS, TORSO, HAUNCHES, FEET, LEGS, PAWS, TAIL)

# ---- long hair: same landmarks, fluffier edges
long_parts = [dilate(SHORT, 3), tail_shape(TAIL_W_LONG)]
# cheek ruff
long_parts.append(tufts(HEAD_SEGS[1], 0.02, 0.6, 4, 15, (200, 150), skew=0.6))
long_parts.append(tufts(HEAD_SEGS[2], 0.4, 0.98, 4, 15, (200, 150), skew=-0.6))
# ear tips (lynx tufts)
long_parts.append(P('M88,40 C84,26 82,16 80,6 C90,14 98,22 104,28 Z'))
long_parts.append(P('M312,40 C316,26 318,16 320,6 C310,14 302,22 296,28 Z'))
# shoulders / flanks
long_parts.append(tufts([(140, 214), (120, 240), (108, 270), (104, 312)], 0.15, 0.95, 4, 11, (200, 300), skew=0.4))
long_parts.append(tufts([(260, 214), (280, 240), (292, 270), (296, 312)], 0.15, 0.95, 4, 11, (200, 300), skew=0.4))
# haunch britches (left: outer side; right: upper side only, away from the tail)
hl = [(118 - 54, 370), (118 - 54, 370 + 58 * K * 1.0), (118 - 54 * K, 428), (118, 428)]
long_parts.append(tufts([(118, 312), (118 - 54 * K, 312), (64, 370 - 58 * K), (64, 370)], 0.25, 1.0, 3, 13, (118, 370), skew=0.4))
long_parts.append(tufts(hl, 0.0, 0.55, 3, 12, (118, 370), skew=0.3))
long_parts.append(tufts([(282, 312), (282 + 54 * K, 312), (336, 370 - 58 * K), (336, 370)], 0.25, 0.75, 2, 12, (282, 370), skew=0.4))
# tail fluff on both sides
for seg in TAIL_SEGS:
    for side in (1, -1):
        off = offset_seg(seg, side * TAIL_W_LONG / 2)
        # centre for orientation: a point on the centreline
        cx_, cy_, _, _ = cub(seg, 0.5)
        long_parts.append(tufts(off, 0.05, 0.95, 4, 8, (cx_, cy_), skew=0.6))
LONG = 48


def tail_shape(w):
    return stroked(P(TAIL_D), w)


TAIL = tail_shape(TAIL_W)

SHORT = U(HEAD, EARS, TORSO, HAUNCHES, FEET, LEGS, PAWS, TAIL)

# ---- long hair: same landmarks, fluffier edges
long_parts = [dilate(SHORT, 3), tail_shape(TAIL_W_LONG)]
# cheek ruff
long_parts.append(tufts(HEAD_SEGS[1], 0.02, 0.6, 4, 15, (200, 150), skew=0.6))
long_parts.append(tufts(HEAD_SEGS[2], 0.4, 0.98, 4, 15, (200, 150), skew=-0.6))
# ear tips (lynx tufts)
long_parts.append(P('M88,40 C84,26 82,16 80,6 C90,14 98,22 104,28 Z'))
long_parts.append(P('M312,40 C316,26 318,16 320,6 C310,14 302,22 296,28 Z'))
# shoulders / flanks
long_parts.append(tufts([(140, 214), (120, 240), (108, 270), (104, 312)], 0.15, 0.95, 4, 11, (200, 300), skew=0.4))
long_parts.append(tufts([(260, 214), (280, 240), (292, 270), (296, 312)], 0.15, 0.95, 4, 11, (200, 300), skew=0.4))
# haunch britches (left: outer side; right: upper side only, away from the tail)
hl = [(118 - 54, 370), (118 - 54, 370 + 58 * K * 1.0), (118 - 54 * K, 428), (118, 428)]
long_parts.append(tufts([(118, 312), (118 - 54 * K, 312), (64, 370 - 58 * K), (64, 370)], 0.25, 1.0, 3, 13, (118, 370), skew=0.4))
long_parts.append(tufts(hl, 0.0, 0.55, 3, 12, (118, 370), skew=0.3))
long_parts.append(tufts([(282, 312), (282 + 54 * K, 312), (336, 370 - 58 * K), (336, 370)], 0.25, 0.75, 2, 12, (282, 370), skew=0.4))
# tail fluff on both sides
for seg in TAIL_SEGS:
    for side in (1, -1):
        off = offset_seg(seg, side * TAIL_W_LONG / 2)
        # centre for orientation: a point on the centreline
        cx_, cy_, _, _ = cub(seg, 0.5)
        long_parts.append(tufts(off, 0.05, 0.95, 4, 8, (cx_, cy_), skew=0.6))
# tail tip plume
tx_, ty_, ttx, tty = cub(TAIL_SEGS[1], 1)
long_parts.append(P(f'M{fmt(tx_+6)},{fmt(ty_-22)} Q{fmt(tx_-30)},{fmt(ty_-22)} {fmt(tx_-40)},{fmt(ty_+2)} '
                    f'Q{fmt(tx_-24)},{fmt(ty_+12)} {fmt(tx_+6)},{fmt(ty_+22)} Z'))
LONG = dilate(U(*long_parts), 1.5)

FULL = P(f'M-20,-20 L{W+20},-20 L{W+20},{H+20} L-20,{H+20} Z')

# ---- helper regions (used as clip paths for pattern pieces & inner lines)
R_HEAD = U(HEAD, EARS)
R_LEGS = SUB(LEGS, PAWS)                      # leg columns above paws
R_FRONT = U(LEGS, PAWS)
R_BODY = SUB(U(dilate(TORSO, 0), HAUNCHES, dilate(U(TORSO, HAUNCHES), 22)), HEAD, R_FRONT, FEET, TAIL)
R_BODY = AND(R_BODY, SUB(LONG, HEAD, R_FRONT, FEET, TAIL))
R_TAIL = SUB(tail_shape(TAIL_W_LONG + 30), HAUNCHES, FEET, TORSO)
R_HIND = SUB(U(HAUNCHES, FEET), R_FRONT, TAIL)
CLIP_CHIN = U(TORSO, R_FRONT)                 # head outline visible over chest
CLIP_NOT_LEGS = SUB(FULL, LEGS)               # paw outline outside the leg column
CLIP_HAUNCH_IN = SUB(TORSO, R_FRONT)          # haunch outline inside the torso
CLIP_FOOT_IN = SUB(U(HAUNCHES, TORSO), PAWS)  # hind-foot outline over the haunch
CLIP_TAIL = SUB(TAIL, U(HAUNCHES, FEET, TORSO))
CLIP_TAIL = TAIL                              # haunch/foot outline over the tail root
CLIP_LEGS_GAP = SUB(FULL, PAWS)

# ------------------------------------------------------------ pattern pieces
def g(*ds, extra=''):
    return '\n'.join(f'        <path d="{d}"{extra}/>' for d in ds)


# Face: forehead "M" + crown stripes + cheek lines
face = []
# the "M": two arches over the eyes joined by a central V
face += brush_m([(150, 136), (156, 116), (166, 100), (174, 96)], 2, 5, bump=2)
face += brush_m([(174, 96), (184, 100), (194, 114), (200, 126)], 5, 3, bump=1)
# crown stripes running back over the head
face.append(brush([(200, 62), (199, 78), (200, 94), (200, 112)], 4, 1, bump=4))
face += brush_m([(184, 64), (182, 76), (182, 86), (184, 96)], 4, 1, bump=3)
face += brush_m([(166, 70), (160, 78), (158, 86), (160, 92)], 3, 1, bump=2.5)
# cheek lines: "mascara" from the outer eye corner, and a lower swirl
face += brush_m([(124, 176), (112, 178), (100, 176), (88, 170)], 5, 1, bump=1.5)
face += brush_m([(124, 196), (112, 200), (100, 198), (90, 190)], 4.5, 1, bump=1.5)
FACE = face

face_thin = []
face_thin += brush_m([(152, 134), (158, 116), (166, 104), (174, 100)], 1.5, 3, bump=1)
face_thin += brush_m([(174, 100), (184, 104), (194, 116), (200, 126)], 3, 2, bump=0.5)
face_thin.append(brush([(200, 64), (199, 78), (200, 92), (200, 108)], 2.5, 1, bump=2))
face_thin += brush_m([(124, 176), (112, 178), (100, 176), (90, 171)], 3.5, 1, bump=1)
FACE_THIN = face_thin

# Necklace (chest), below the chin
neck_thin = []
for y in (260, 284):
    neck_thin.append(brush([(140, y - 6), (164, y + 9), (236, y + 9), (260, y - 6)], 1.5, 1.5, bump=5))
neck_thick = []
for y in (258, 286):
    neck_thick.append(brush([(134, y - 8), (162, y + 12), (238, y + 12), (266, y - 8)], 4, 4, bump=8))
neck_broken = []
for y, xs in ((258, (152, 184, 216, 248)), (284, (168, 200, 232))):
    for x in xs:
        yy = y + 10 - abs(x - 200) * 0.16
        neck_broken.append(ell_d(x, yy, 9, 5.5))

# Front-leg bars (each leg separately so the arcs curve nicely)
def leg_bars(ys, w, bump):
    out = []
    for y in ys:
        out.append(brush([(150, y - 2), (164, y + 6), (190, y + 6), (202, y - 2)], w, w, bump=bump))
        out.append(brush([(198, y - 2), (210, y + 6), (236, y + 6), (250, y - 2)], w, w, bump=bump))
    return out


LEG_BARS = leg_bars((326, 352, 378), 3, 4)
LEG_BARS_THIN = leg_bars((340, 366), 2, 2.5)

# Hind leg / foot bars (on the haunch toward the foot)
HIND_BARS = []
for dy in (0, 18):
    HIND_BARS += brush_m([(74, 392 + dy), (86, 386 + dy), (104, 386 + dy), (116, 396 + dy)], 3, 3, bump=4)

# Tail: rings + dark tip via dash array on the centreline (pathLength=100)
TAIL_RINGS = '0 34 6 7 6 7 6 7 6 7 6 6'
TAIL_RINGS_THIN = '0 40 3 9 3 9 3 9 3 9'
tail_tip_start = 87
TIP_X, TIP_Y = cub(TAIL_SEGS[1], 1)[:2]

# Mackerel flank stripes: narrow vertical stripes, wrapping round the haunch
mack = []
for x0, x1, w in ((126, 108, 7), (146, 130, 7)):
    mack += brush_m([(x0 + 6, 236), (x0, 262), (x1 + 4, 290), (x1, 318)], 1.5, 2, bump=w)
# haunch arcs: wrap from the top of the haunch round the outside
for r, w in ((44, 6), (30, 6)):
    a0, a1 = math.radians(195), math.radians(290)
    pts = [(118 + r * math.cos(a), 370 + r * 1.06 * math.sin(a)) for a in (a0, a0 + (a1 - a0) / 3, a0 + 2 * (a1 - a0) / 3, a1)]
    # convert sample points to control points
    p0, q1, q2, p3 = pts
    c1 = ((-5 * p0[0] + 18 * q1[0] - 9 * q2[0] + 2 * p3[0]) / 6, (-5 * p0[1] + 18 * q1[1] - 9 * q2[1] + 2 * p3[1]) / 6)
    c2 = ((2 * p0[0] - 9 * q1[0] + 18 * q2[0] - 5 * p3[0]) / 6, (2 * p0[1] - 9 * q1[1] + 18 * q2[1] - 5 * p3[1]) / 6)
    mack += brush_m([p0, c1, c2, p3], 2, 2, bump=w)
mack += brush_m([(78, 344), (84, 352), (92, 360), (96, 372)], 2, 2, bump=5)
MACKEREL_BODY = mack

# Blotched (classic): oyster blot on the haunch inside an open ring, broad swirl on the flank
blot = []
left = [
    blob(120, 374, [13, 10, 12, 15, 11, 13, 10, 12], rot=10),
    arc_brush(118, 370, 34, 36, 75, 345, 10, taper=0.18),
    arc_brush(112, 364, 49, 50, 150, 260, 7, taper=0.3),
]
left += [brush([(112, 236), (104, 262), (112, 300), (140, 318)], 4, 9, bump=7),
         brush([(138, 234), (132, 252), (138, 272), (152, 284)], 3, 3, bump=5)]
for d in left:
    blot.append(d)
    blot.append(mirror_d(d))
BLOTCHED_BODY = blot

# Spotted: broken mackerel into round/oval spots
spots_l = [(118, 246, 6, 7), (140, 252, 5, 6), (112, 272, 6, 7), (134, 280, 6, 6), (150, 300, 5, 6),
           (116, 300, 6, 6), (98, 330, 7, 6), (122, 326, 6, 6), (146, 330, 5, 5),
           (80, 356, 6, 7), (102, 354, 7, 6), (126, 352, 6, 6), (88, 382, 6, 6), (112, 380, 6, 6),
           (138, 376, 5, 6), (74, 404, 5, 5)]
SPOTS = []
for x, y, rx, ry in spots_l:
    SPOTS.append(ell_d(x, y, rx, ry))
    SPOTS.append(ell_d(2 * CX - x, y, rx, ry))

# ---------------------------------------------------------- maps (grayscale)
def grey(v):
    c = round(v * 255)
    return f'#{c:02x}{c:02x}{c:02x}'


SIL_LONG_D = D(LONG)
SIL_SHORT_D = D(SHORT)
TAIL_LONG_D = D(tail_shape(TAIL_W_LONG + 24))

# --------------------------------------------------------------------- write
TMPL = open(sys.argv[2]).read() if len(sys.argv) > 2 else None
out = sys.argv[1]

def T(p, dx, dy):
    return pathops.Path(p).transform(1, 0, 0, 1, dx, dy)


R_CHEST = SUB(U(TORSO, LEGS), HEAD)
SH_CHIN = AND(SUB(T(HEAD, 0, 9), HEAD), U(TORSO, R_FRONT))
SH_LEGS = AND(SUB(U(T(R_FRONT, -7, 2), T(R_FRONT, 7, 2)), R_FRONT), U(TORSO, HAUNCHES, FEET))
SH_TAIL = AND(SUB(T(U(HAUNCH_R, FOOT_R), 5, 6), U(HAUNCH_R, FOOT_R, TORSO)), dilate(TAIL, 12))
SH_FEET = AND(SUB(T(FEET, 0, 5), FEET, R_FRONT), HAUNCHES)
SH_PAWS = AND(SUB(T(PAWS, 0, -5), PAWS), PAWS)

def ruff_line():
    samples = [(HEAD_SEGS[1], t) for t in (0.45, 0.66, 0.86)] + [(HEAD_SEGS[2], t) for t in (0.0, 0.14, 0.34, 0.55)]
    pts = [cub(sg, t)[:2] for sg, t in samples]
    d = f'M{fmt(pts[0][0])},{fmt(pts[0][1])}'
    for (xa, ya), (xb, yb) in zip(pts, pts[1:]):
        mx, my = (xa + xb) / 2, (ya + yb) / 2
        d += f' C{fmt(xa - 2)},{fmt(ya + 12)} {fmt(xb + 4)},{fmt(yb + 12)} {fmt(xb)},{fmt(yb)}'
    return d


subs = dict(
    RUFF=ruff_line(),
    R_CHEST=D(R_CHEST),
    SHADE=D(U(SH_CHIN, SH_LEGS, SH_TAIL)),
    SHADE_FEET=D(SH_FEET),
    W=W, H=H,
    SIL_SHORT=SIL_SHORT_D,
    SIL_LONG=SIL_LONG_D,
    R_HEAD=D(R_HEAD),
    R_LEGS=D(R_LEGS),
    R_BODY=D(R_BODY),
    R_TAIL=D(R_TAIL),
    R_HIND=D(R_HIND),
    CLIP_CHIN=D(CLIP_CHIN),
    CLIP_NOT_LEGS=D(CLIP_NOT_LEGS),
    CLIP_HAUNCH_IN=D(CLIP_HAUNCH_IN),
    CLIP_FOOT_IN=D(CLIP_FOOT_IN),
    CLIP_TAIL=D(CLIP_TAIL),
    FACE=g(*FACE),
    FACE_THIN=g(*FACE_THIN),
    NECK_THIN=g(*neck_thin),
    NECK_THICK=g(*neck_thick),
    NECK_BROKEN=g(*neck_broken),
    LEG_BARS=g(*LEG_BARS),
    LEG_BARS_THIN=g(*LEG_BARS_THIN),
    HIND_BARS=g(*HIND_BARS),
    TAIL_D=TAIL_D,
    TAIL_RINGS=TAIL_RINGS,
    TAIL_RINGS_THIN=TAIL_RINGS_THIN,
    TIP_X=fmt(TIP_X), TIP_Y=fmt(TIP_Y),
    MACKEREL=g(*MACKEREL_BODY),
    BLOTCHED=g(*BLOTCHED_BODY),
    SPOTTED=g(*SPOTS),
    HEAD_D=HEAD_D,
    EAR_L_D=EAR_L_D, EAR_R_D=EAR_R_D,
    INNER_EAR_L=D(SUB(P(INNER_EAR_L_D), dilate(HEAD, 1))),
    INNER_EAR_R=D(SUB(P(INNER_EAR_R_D), dilate(HEAD, 1))),
    TORSO_D=TORSO_D,
    LEG_L_D=LEG_L_D, LEG_R_D=LEG_R_D,
    TAIL_LONG=TAIL_LONG_D,
    HEAD_TOP=D(AND(U(HEAD, EARS, dilate(EARS, 6)), E(200, 70, 150, 70))),
    LONG_HEAD=D(AND(LONG, dilate(U(HEAD, EARS), 30))),
)
s = TMPL
for k, v in subs.items():
    s = s.replace('{{' + k + '}}', str(v))
assert '{{' not in s, s[s.index('{{'):s.index('{{') + 40]
open(out, 'w').write(s)
print('wrote', out, len(s))
