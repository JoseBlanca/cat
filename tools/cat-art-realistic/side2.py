"""Three-quarter pose, version 2 (approach A v2).

The body stands in side view, facing the viewer's left, with cat proportions: a deep chest,
the shoulder blade and the hip marked, a tucked waist, legs with elbow, wrist, stifle and
hock, paws, and a tail that grows out of the croup. The head is made for this pose: the
frontal head of geom.py is laid on a 3-D head (an ellipsoid with a muzzle) and turned
YAW degrees toward the cat's facing side, then projected. Eyes, nose, mouth, ears, face
markings and whiskers are all projected, so the far eye is foreshortened and the muzzle
stands out on the near side.

viewBox 0 0 520 420, floor y = 404. Landmarks: head centre (150, 152), withers (214, 188),
croup (345, 186), tail base (398, 202), elbow (196, 304), near front paw (158, 398), hock
(410, 346), near hind paw (380, 398), flank centre (282, 242), tail tip (476, 72).
"""
import math
import random
import re

import geom as G
from geom import (P, D, U, SUB, AND, T, E, dilate, fmt, cub, seg_d, smooth_closed, smooth_open,
                  brush_pts, blob, tufted, contours, polyline_samples, g)

TEMPLATE = 'cat2.tmpl.svg'
W, H = 520, 420
FLOOR = 404

# ------------------------------------------------------------- head projection
HX, HY = 140, 166          # head centre on the page
HR = 52                    # page units per head unit
YAW = math.radians(36)     # turn toward the viewer's left
PITCH = math.radians(-4)   # chin slightly down
RF = 86                    # frontal units per head unit (geom head)
CA, SA = math.cos(YAW), math.sin(YAW)
CP, SP = math.cos(PITCH), math.sin(PITCH)


def norm(X, Y):
    return (X - 200) / RF, (Y - 118) / RF


def depth(x, y):
    """Front surface of the head (z toward the viewer), head units."""
    q = 1 - x * x - (y / 0.9) ** 2
    z = 0.78 * math.sqrt(q) if q > 0 else 0.0
    z += 0.40 * math.exp(-(x * x / 0.06 + (y - 0.38) ** 2 / 0.045))   # muzzle
    z += 0.10 * math.exp(-(x * x / 0.03 + (y - 0.62) ** 2 / 0.01))    # chin
    z -= 0.05 * math.exp(-(x * x / 0.02 + (y - 0.12) ** 2 / 0.02))    # stop between the eyes
    z -= 0.06 * math.exp(-((abs(x) - 0.37) ** 2 / 0.02 + (y + 0.07) ** 2 / 0.015))  # eye sockets
    return z


def rot(x, y, z):
    x2 = x * CA - z * SA
    z2 = x * SA + z * CA
    y2 = y * CP - z2 * SP
    z3 = y * SP + z2 * CP
    return x2, y2, z3


EYE_K = 0.84                 # eyes a little smaller than the frontal design


def eye_pre(X, Y):
    cx = G.EYE_L[0] if X < 200 else G.EYE_R[0]
    cy = G.EYE_L[1]
    return cx + (X - cx) * EYE_K + (-4 if X < 200 else 4), cy + (Y - cy) * EYE_K


def ear_z(X, Y):
    x, _ = norm(X, Y)
    return EAR_Z - 0.45 * max(0.0, abs(x) - 0.5)


def pj(X, Y, z=None, pre=None):
    """Frontal head coordinates -> page, on the head surface (or at depth z)."""
    if pre:
        X, Y = pre(X, Y)
    if callable(z):
        z = z(X, Y)
    x, y = norm(X, Y)
    if z is None:
        z = depth(x, y)
    x2, y2, _ = rot(x, y, z)
    return HX + x2 * HR, HY + y2 * HR


def pj_ml(d, mode='surface', zc=0.3, pre=None):
    """Project a path made only of M/L/Z absolute commands."""
    out = []
    for sub in re.findall(r'M[^M]*', d):
        nums = [float(v) for v in re.findall(r'-?\d+(?:\.\d+)?', sub)]
        pts = list(zip(nums[0::2], nums[1::2]))
        if not pts:
            continue
        if mode == 'base':
            x, y = norm(*(pre(*pts[0]) if pre else pts[0]))
            z = depth(x, y)
        elif mode == 'const':
            z = zc
        else:
            z = None
        pp = [pj(X, Y, z, pre) for X, Y in pts]
        out.append('M' + ' L'.join(f'{fmt(a)},{fmt(b)}' for a, b in pp) + (' Z' if 'Z' in sub else ''))
    return ' '.join(out)


def pj_path(path_or_d, mode='surface', zc=0.3, step=1.5, pre=None):
    p = P(path_or_d) if isinstance(path_or_d, str) else path_or_d
    out = []
    for poly in contours(p, step):
        z = zc if mode == 'const' else (ear_z if mode == 'ear' else None)
        pp = [pj(X, Y, z, pre) for X, Y in poly]
        out.append('M' + ' L'.join(f'{fmt(a)},{fmt(b)}' for a, b in pp) + ' Z')
    return ' '.join(out)


def pj_ell(cx, cy, rx, ry, n=28, z=None, pre=None):
    pts = [pj(cx + rx * math.cos(2 * math.pi * k / n), cy + ry * math.sin(2 * math.pi * k / n), z, pre) for k in range(n)]
    return 'M' + ' L'.join(f'{fmt(a)},{fmt(b)}' for a, b in pts) + ' Z'


def head_outline():
    """Silhouette of the turned head: max radius per angle over the projected surface."""
    pts = []
    for poly in contours(G.HEAD, 1.0):
        pass
    xs = [i / 40 for i in range(-42, 43)]
    for x in xs:
        for y in [j / 40 for j in range(-36, 37)]:
            if x * x + (y / 0.9) ** 2 > 1.0:
                continue
            for zs in (1, -1):
                z = depth(x, y) if zs > 0 else -0.78 * math.sqrt(max(0, 1 - x * x - (y / 0.9) ** 2))
                x2, y2, _ = rot(x, y, z)
                pts.append((x2, y2))
    # the frontal outline adds the cheek ruff and the flatter jaw
    for poly in contours(G.HEAD, 2.0):
        for X, Y in poly:
            x, y = norm(X, Y)
            x2, y2, _ = rot(x, y, 0.18 if y > 0.1 else 0.0)
            pts.append((x2, y2))
    nb = 144
    best = [0.0] * nb
    for x2, y2 in pts:
        a = math.atan2(y2, x2)
        k = int((a + math.pi) / (2 * math.pi) * nb) % nb
        best[k] = max(best[k], math.hypot(x2, y2))
    sm = [max(best[(k - 1) % nb], best[k], best[(k + 1) % nb]) for k in range(nb)]
    sm = [(sm[(k - 1) % nb] + 2 * sm[k] + sm[(k + 1) % nb]) / 4 for k in range(nb)]
    poly = []
    for k in range(0, nb, 2):
        a = (k + 0.5) / nb * 2 * math.pi - math.pi
        poly.append((HX + math.cos(a) * sm[k] * HR, HY + math.sin(a) * sm[k] * HR))
    return P(smooth_closed(poly))


HEAD = head_outline()
EAR_Z = 0.28
EARS = U(P(pj_path(G.EAR_L_D, 'ear')), P(pj_path(G.EAR_R_D, 'ear')))
NOSE_PT = pj(200, 141)

# ------------------------------------------------------------------- body
TORSO_PTS = [(176, 140), (198, 168), (216, 188), (250, 197), (300, 196), (345, 186), (382, 190), (402, 206),
             (412, 234), (408, 262), (392, 280), (360, 284), (322, 282), (275, 293), (225, 303), (190, 309),
             (160, 302), (142, 288), (132, 266), (128, 242), (134, 220), (146, 202)]
TORSO = P(smooth_closed(TORSO_PTS))

LEG_FN_PTS = [(146, 246), (186, 232), (214, 252), (214, 284), (207, 304), (197, 318), (193, 342), (188, 366),
              (186, 378), (190, 388), (187, 398), (177, 403), (150, 404), (139, 401), (140, 394), (150, 389),
              (161, 384), (164, 370), (162, 346), (163, 320), (159, 296), (148, 272)]
LEG_FN = P(smooth_closed(LEG_FN_PTS))
LEG_FF = T(LEG_FN, 30, -4)
LEG_HN_PTS = [(316, 226), (350, 194), (392, 196), (416, 226), (420, 264), (412, 298), (406, 320), (415, 342),
              (411, 357), (402, 370), (400, 388), (404, 398), (396, 404), (366, 404), (356, 400), (358, 393),
              (372, 388), (384, 380), (386, 362), (380, 348), (370, 330), (350, 312), (332, 296), (318, 268)]
LEG_HN = P(smooth_closed(LEG_HN_PTS))
LEG_HF = T(LEG_HN, -30, -4)
PAW_FN = E(164, 398, 23, 7)
PAW_FF = T(PAW_FN, 30, -4)
PAW_HN = E(380, 398, 22, 7)
PAW_HF = T(PAW_HN, -30, -4)
PAWS = U(PAW_FN, PAW_FF, PAW_HN, PAW_HF)
LEGS = U(LEG_FN, LEG_FF, LEG_HN, LEG_HF)

TAIL_SEGS = [
    [(394, 204), (432, 196), (452, 160), (446, 122)],
    [(446, 122), (441, 92), (454, 70), (476, 72)],
]
TAIL_D = seg_d(TAIL_SEGS)


def tail_shape(w0, w1):
    samples = polyline_samples(TAIL_SEGS, 20)
    n = len(samples) - 1
    left, right = [], []
    for i, (x, y, tx, ty) in enumerate(samples):
        t = i / n
        w = (w0 + (w1 - w0) * t ** 0.7) / 2
        left.append((x - ty * w, y + tx * w))
        right.append((x + ty * w, y - tx * w))
    x, y, tx, ty = samples[-1]
    w = w1 / 2
    cap = [(x + tx * w * math.sin(a) - ty * w * math.cos(a), y + ty * w * math.sin(a) + tx * w * math.cos(a))
           for a in [math.pi * k / 8 for k in range(1, 8)]]
    poly = left + cap + right[::-1]
    return P('M' + ' L'.join(f'{fmt(a)},{fmt(b)}' for a, b in poly) + ' Z')


TAIL_BASE = P(smooth_closed([(372, 196), (396, 192), (414, 200), (418, 216), (400, 222), (380, 214)]))
TAIL = U(tail_shape(25, 14), TAIL_BASE)
TIP_X, TIP_Y = cub(TAIL_SEGS[1], 1)[:2]

BODY_SHORT = U(HEAD, EARS, TORSO, LEGS, PAWS, TAIL)


def short_len(x, y, nx, ny):
    d = math.hypot(x - HX, y - HY)
    if d < 70 and y > HY - 5 and abs(x - HX) > 28:      # cheek ruff
        return 3.2, 0, 0.5
    return 0, 0, 0


def long_len(x, y, nx, ny):
    """Long coat: lock length and fur direction. Cheek and chest ruff, belly fringe,
    britches on the hind legs, plume tail; short on the face, ears and lower legs."""
    hd = math.hypot(x - HX, y - HY)
    if x > 405 and y < 215 or x > 430:                        # plume tail
        (tx, ty), _ = G.tail_dir(x, y, TAIL_SEGS)
        return 16, tx, ty
    if y < HY - 18 and hd < 80:                               # head top and ears
        return 3, 0, -0.3
    if hd < 66:                                               # cheek ruff
        dx, dy = x - NOSE_PT[0], y - NOSE_PT[1] + 10
        m = math.hypot(dx, dy) or 1
        return 15, dx / m, dy / m
    if x < 200 and y < 300:                                   # chest ruff
        return 20, -0.15, 1.0
    if 260 < y < 320 and 180 < x < 375 and ny > 0.2:          # belly fringe
        return 14, 0.5, 1.0
    if x > 395 and 215 < y < 335:                             # britches
        return 17, 0.55, 1.0
    if y < 215:                                               # back
        return 7, 1.0, 0.25
    if 300 < y < 392:                                         # legs
        return 4, 0, 1.0
    return 0, 0, 0


SHORT = tufted(BODY_SHORT, short_len, spacing=5, seed=3)
LONG_BASE = U(dilate(BODY_SHORT, 3.5), tail_shape(44, 34),
              P(smooth_closed([(118, 200), (150, 214), (176, 250), (170, 300), (140, 306), (112, 282), (106, 240)])),
              P(smooth_closed([(396, 230), (424, 246), (430, 290), (420, 330), (404, 330), (400, 280)])))
LONG = U(G.soft_tufted(LONG_BASE, long_len, spacing=20, seed=5), SHORT)
LONG = AND(LONG, P(f'M-20,-20 L{W - 4},-20 L{W - 4},{FLOOR + 2} L-20,{FLOOR + 2} Z'))
LONG = U(LONG, SHORT)

R_HEAD = U(HEAD, EARS, AND(LONG, dilate(U(HEAD, EARS), 14), P('M0,0 L215,0 L215,200 L0,200 Z')))
R_LEGS = SUB(U(AND(U(LEG_FN, LEG_FF), P('M0,300 L520,300 L520,420 L0,420 Z')),
               AND(U(LEG_HN, LEG_HF), P('M0,318 L520,318 L520,420 L0,420 Z'))), PAWS)
R_FRONT = U(LEG_FN, LEG_FF, PAW_FN, PAW_FF)
R_CHEST = SUB(AND(dilate(TORSO, 14), LONG, P('M0,0 L215,0 L215,300 L0,300 Z')), R_HEAD)
R_BODY = SUB(AND(dilate(TORSO, 20), LONG), R_HEAD, TAIL, R_LEGS, AND(R_FRONT, P('M0,300 L520,300 L520,420 L0,420 Z')))
R_TAIL = SUB(AND(tail_shape(64, 52), LONG), TORSO, LEG_HN)
R_HIND = SUB(AND(dilate(LEG_HN, 12), LONG, P('M300,180 L520,180 L520,330 L300,330 Z')), TAIL, PAWS)
CLIP_CHIN = TORSO


# ---------------------------------------------------------------- patterns
def _interp(pts, x):
    pts = sorted(pts)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[0][1] if x < pts[0][0] else pts[-1][1]


BACK = [(196, 166), (214, 188), (250, 197), (300, 196), (345, 186), (382, 190), (402, 206)]
BELLY = [(188, 307), (225, 303), (275, 293), (322, 282), (360, 284)]


def back_y(x):
    return _interp(BACK, x)


def belly_y(x):
    return _interp(BELLY, x)


def flank_line(x0, lean, bow, t0=0.0, t1=1.0, n=5):
    """A line from the spine to the belly that wraps the ribcage: it leans forward toward
    the belly (lean) and bows backward over the widest part of the ribs (bow)."""
    pts = []
    for k in range(n):
        t = t0 + (t1 - t0) * k / (n - 1)
        top = back_y(x0) + 2
        bot = belly_y(x0 - lean) - 4
        x = x0 - lean * t ** 1.6 + bow * math.sin(math.pi * t)
        y = top + (bot - top) * t
        pts.append((x, y))
    return pts


def thigh_band(r, a0, a1, cx=372, cy=246, n=6):
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * k / (n - 1))),
             cy + r * 1.15 * math.sin(math.radians(a0 + (a1 - a0) * k / (n - 1)))) for k in range(n)]


NECK_PTS = [[(200, 172), (178, 192), (152, 214), (134, 238)], [(212, 208), (190, 226), (164, 252), (148, 276)]]
NECK_THIN = [brush_pts(p, 4, 3, bump=2, jitter=0.35, seed=21 + i, taper=(0.2, 0.2)) for i, p in enumerate(NECK_PTS)]
NECK_THICK = [brush_pts(p, 9, 7, bump=4, jitter=0.3, seed=23 + i, taper=(0.2, 0.2)) for i, p in enumerate(NECK_PTS)]
NECK_BROKEN = []
for k, pts in enumerate(NECK_PTS):
    for seg in smooth_open(pts):
        x, y, _, _ = cub(seg, 0.5)
        NECK_BROKEN.append(blob(x, y, 5, 40 + k * 7 + int(x), n=7, irr=0.35))

LEGS_SPEC = [(162, 194, 318, 380, 4), (192, 224, 314, 376, 4), (382, 414, 336, 390, 4), (352, 384, 332, 386, 4)]


def leg_bars(spec, w, seed, scale=1.0):
    out = []
    rnd = random.Random(seed)
    for (x0, x1, y0, y1, n) in spec:
        for i in range(n):
            y = y0 + (y1 - y0) * (i + 0.5) / n
            out.append(brush_pts([(x0 - 6, y + 2), ((x0 + x1) / 2, y - 2 + rnd.uniform(-1, 1)), (x1 + 6, y + 1)],
                                 w * scale, w * 0.8 * scale, bump=w * 0.4, jitter=0.35, seed=rnd.randint(0, 999),
                                 taper=(0.15, 0.15)))
    return out


LEG_BARS = leg_bars(LEGS_SPEC, 5, 40)
LEG_BARS_THIN = leg_bars([(a, b, c, d, 3) for a, b, c, d, _ in LEGS_SPEC], 3, 60)
# the upper foreleg and the thigh: bands that wrap round the limb
LEG_BARS += [brush_pts([(156, 300), (174, 306), (206, 300)], 5, 4, bump=1.5, jitter=0.3, seed=48, taper=(0.2, 0.2))]
HIND_BARS = [brush_pts(thigh_band(r, 160, 50, cy=236), 3.5, 3.0, bump=1.5, jitter=0.45, seed=70 + i, taper=(0.25, 0.35))
             for i, r in enumerate((34, 48, 62))]
HIND_BARS.append(brush_pts([(376, 330), (392, 336), (408, 330)], 4.5, 4, bump=1, jitter=0.3, seed=79, taper=(0.2, 0.2)))

TAIL_RINGS = '0 8 6 6 6 6 6 6 6 6 6 6 6 5 6 5'
TAIL_RINGS_THIN = '0 30 4 9 4 9 4 9 4 9'

SPINE = brush_pts([(x, back_y(x) + 4) for x in range(200, 401, 20)], 6.5, 5.5, bump=2, jitter=0.25, seed=90, taper=(0.25, 0.1))

# Mackerel: stripes from the spine down the ribs, leaning forward and bowing over the ribcage;
# over the shoulder they follow the shoulder blade; on the haunch they bend back round the thigh.
MACKEREL = [SPINE]
rnd = random.Random(8)
for i, x0 in enumerate(range(232, 330, 14)):
    pts = flank_line(x0, lean=10 + rnd.uniform(-2, 2), bow=-4 + rnd.uniform(-1.5, 1.5))
    MACKEREL.append(brush_pts(pts, 2.6, 2.0, bump=2.4, jitter=0.45, seed=100 + i, taper=(0.15, 0.4)))
for i, x0 in enumerate((338, 352)):
    pts = flank_line(x0, lean=-6, bow=6, t1=0.55)
    MACKEREL.append(brush_pts(pts, 2.6, 2.0, bump=2.0, jitter=0.45, seed=120 + i, taper=(0.15, 0.5)))
for i, (x0, y0) in enumerate(((206, 188), (220, 194))):   # over the shoulder blade
    MACKEREL.append(brush_pts([(x0, y0), (x0 - 6, y0 + 22), (x0 - 16, y0 + 44), (x0 - 28, y0 + 62)], 2.4, 1.8,
                              bump=2.4, jitter=0.4, seed=130 + i, taper=(0.15, 0.5)))
MACKEREL += [blob(x, belly_y(x) - 4, 3.0, 140 + k, n=6) for k, x in enumerate((232, 262, 292))]

# Blotched (classic): oyster blot inside a ring on the flank, squashed by the curve of the
# ribcage; three spine stripes; the butterfly band over the shoulder; a swirl round the thigh.
BLOTCHED = []
BLOTCHED.append(brush_pts([(x, back_y(x) + 3) for x in range(196, 401, 25)], 8, 6, jitter=0.2, seed=150, taper=(0.2, 0.1)))
BLOTCHED.append(brush_pts([(x, back_y(x) + 15) for x in range(222, 381, 25)], 4, 4, jitter=0.3, seed=151, taper=(0.2, 0.2)))
BX, BY = 284, 244
BLOTCHED.append(blob(BX + 2, BY, 13, 152, n=9, irr=0.3))
ring = [(BX + 34 * math.cos(math.radians(a)), BY + 27 * math.sin(math.radians(a))) for a in range(-50, 245, 18)]
BLOTCHED.append(brush_pts(ring, 9, 9, bump=2, jitter=0.25, seed=153, taper=(0.12, 0.12)))
ring2 = [(BX + 54 * math.cos(math.radians(a)), BY + 40 * math.sin(math.radians(a))) for a in range(110, 300, 18)]
BLOTCHED.append(brush_pts(ring2, 7, 7, bump=3, jitter=0.3, seed=154, taper=(0.2, 0.2)))
BLOTCHED.append(brush_pts([(216, 192), (208, 220), (206, 252), (216, 290)], 12, 9, bump=5, jitter=0.3, seed=155, taper=(0.2, 0.3)))
BLOTCHED.append(brush_pts(thigh_band(36, 170, 330), 9, 8, bump=2, jitter=0.3, seed=156, taper=(0.2, 0.3)))
BLOTCHED.append(blob(368, 254, 10, 157, n=8, irr=0.35))

# Spotted: the mackerel lines broken into spots, smaller where the body turns away.
SPOTTED = []
rnd = random.Random(12)
for i, x0 in enumerate(range(232, 350, 18)):
    lean, bow = (10, -4) if x0 < 330 else (-6, 6)
    line = flank_line(x0, lean, bow, t0=0.12, t1=0.92 if x0 < 330 else 0.55, n=5)
    for j, (x, y) in enumerate(line):
        t = j / (len(line) - 1)
        r = 4.2 + 2.0 * math.sin(math.pi * (0.15 + 0.7 * t))
        SPOTTED.append(blob(x + rnd.uniform(-2, 2), y + rnd.uniform(-2, 2), r, rnd.randint(1, 9999), n=7, irr=0.35))
for x in range(200, 400, 15):
    SPOTTED.append(blob(x, back_y(x) + 5, 4.0, x, n=6))
SPOTTED += [blob(x, y, r, s, n=7) for (x, y, r, s) in ((360, 236, 5, 1), (386, 250, 5, 2), (362, 266, 5, 3), (384, 284, 4.5, 4))]

# ---------------------------------------------------------------- face markings (projected)
FACE = [pj_ml(d) for d in G.FACE]
FACE_THIN = [pj_ml(d) for d in G.FACE_THIN]

# ---------------------------------------------------------------- maps
SIL_SHORT_D = D(SHORT)
SIL_LONG_D = D(LONG)
TAIL_LONG_D = D(tail_shape(64, 52))
HEAD_TOP_D = D(AND(U(dilate(HEAD, 6), dilate(EARS, 6)), E(HX, HY - 60, 90, 40)))

MAP_WHITE = f'''
      <rect x="-20" y="-20" width="560" height="460" fill="#cccccc"/>
      <use href="#sil-long-path" fill="#c4c4c4"/>
      <path d="{D(dilate(TORSO, 14))}" fill="url(#g-white-body)"/>
      <path d="{D(dilate(LEG_HN, 6))}" fill="url(#g-white-body)"/>
      <ellipse cx="282" cy="296" rx="110" ry="14" fill="#111"/>
      <ellipse cx="146" cy="250" rx="30" ry="52" fill="#1e1e1e"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <use href="#r-head-path" fill="#d8d8d8"/>
      <path d="{HEAD_TOP_D}" fill="#f6f6f6"/>
      <path d="{pj_ell(140, 146, 30, 24)} {pj_ell(260, 146, 30, 24)}" fill="#8a8a8a"/>
      <path d="{pj_ml('M200,84 L220,146 L180,146 Z')}" fill="#767676"/>
      <path d="{pj_ell(200, 160, 32, 22)}" fill="#3a3a3a"/>
      <path d="{pj_ell(200, 182, 40, 16)}" fill="#1e1e1e"/>
      <use href="#r-legs-path" fill="url(#g-white-legs)"/>
      <path d="{D(AND(LEGS, P('M0,300 L520,300 L520,420 L0,420 Z')))}" fill="url(#g-white-legs)"/>
      <path d="{D(dilate(PAWS, 5))}" fill="#000"/>'''
WHITE_LEGS_Y = (300, 392)
WHITE_DEFS = '''<linearGradient id="g-white-body" gradientUnits="userSpaceOnUse" x1="0" y1="188" x2="0" y2="304">
      <stop offset="0" stop-color="#d6d6d6"/><stop offset="0.45" stop-color="#a6a6a6"/><stop offset="0.8" stop-color="#5a5a5a"/>
      <stop offset="1" stop-color="#141414"/></linearGradient>'''

MAP_POINT = f'''
      <rect x="-20" y="-20" width="560" height="460" fill="#000"/>
      <use href="#sil-long-path" fill="#0c0c0c"/>
      <path d="{D(LEG_HN)}" fill="#303030"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <path d="{D(HEAD)}" fill="#3a3a3a"/>
      <path d="{D(EARS)}" fill="#fff"/>
      <path d="{pj_ell(200, 142, 56, 46)}" fill="#fff"/>
      <path d="{pj_ell(200, 96, 20, 26)}" fill="#d0d0d0"/>
      <path d="{D(LEGS)}" fill="url(#g-point-legs)"/>
      <path d="{D(dilate(PAWS, 5))}" fill="#fff"/>'''
POINT_LEGS_Y = (300, 352)

INNER_LINES = ('M204,288 C198,300 194,306 190,320 M322,232 C318,256 324,282 340,298 '
               'M372,330 C380,340 384,352 384,362 M186,186 C200,210 206,232 206,250')

# Form accents: the face (projected) and the anatomy of the body, drawn blurred.
FACE_FORM = [
    ('light', f'<path d="{pj_ell(186, 153, 13, 9)} {pj_ell(214, 153, 13, 9)}"/>'),
    ('light', f'<path d="{pj_ell(200, 170, 12, 6)}"/>'),
    ('light', f'<path d="{pj_path(G.EYE_L_D, pre=eye_pre)} {pj_path(G.EYE_R_D, pre=eye_pre)}" stroke="#fff" stroke-width="4" fill="none"/>'),
    ('dark', f'<path d="{pj_ell(200, 112, 8, 18)}"/>'),
    ('dark', f'<path d="{pj_ell(200, 164, 10, 3)}"/>'),
    ('dark', f'<path d="{pj_ell(282, 128, 22, 52)}"/>'),       # far side of the head, turned away
    ('dark', f'<path d="{pj_ell(254, 100, 14, 10)}"/>'),       # temple behind the far eye
    ('light', f'<path d="{pj_ell(200, 92, 14, 24)}"/>'),        # forehead and nose bridge
    ('light', f'<path d="{pj_ell(140, 140, 16, 20)}"/>'),       # near cheek, facing the light
]
BODY_FORM = [
    ('light', '<ellipse cx="196" cy="214" rx="22" ry="30" transform="rotate(25 196 214)"/>'),   # shoulder blade
    ('light', '<ellipse cx="290" cy="232" rx="58" ry="30"/>'),                                  # ribcage
    ('light', '<ellipse cx="368" cy="228" rx="30" ry="26"/>'),                                  # hip and thigh
    ('dark', '<ellipse cx="338" cy="282" rx="26" ry="10"/>'),                                   # waist tuck
    ('dark', '<ellipse cx="206" cy="300" rx="14" ry="8"/>'),                                    # behind the elbow
    ('dark', '<path d="M176,200 C200,206 214,226 214,252 L222,252 C222,222 206,198 180,192 Z"/>'),   # back of the shoulder blade
    ('dark', '<ellipse cx="330" cy="246" rx="10" ry="34"/>'),                                    # front of the thigh
    ('dark', f'<path d="M{fmt(HX - 30)},{fmt(HY + 40)} Q{HX + 10},{HY + 62} {HX + 50},{HY + 40} L{HX + 50},{HY + 56} L{HX - 30},{HY + 56} Z"/>'),  # under the jaw
]

PARTS = [
    ('leg-ff', LEG_FF), ('leg-hf', LEG_HF),
    ('tail', TAIL), ('torso', TORSO),
    ('leg-hn', LEG_HN), ('leg-fn', LEG_FN),
    ('ears', EARS), ('head', HEAD),
]
FAR = {'leg-ff', 'leg-hf'}
SOFT_TOP = {'leg-fn': 40, 'leg-ff': 40, 'leg-hn': 50, 'leg-hf': 50}


def in_head(x, y):
    return (x - HX) ** 2 + (y - HY) ** 2 < 56 ** 2 or (y < HY - 30 and abs(x - HX) < 70 and y > 80)


def fur_dir(x, y):
    if in_head(x, y):
        nx, ny = NOSE_PT
        dx, dy = x - nx, (y - ny) + (6 if y > ny else -4)
        m = math.hypot(dx, dy) or 1
        return dx / m, dy / m
    if x > 410 or (x > 392 and y < 214):
        return G.tail_dir(x, y, TAIL_SEGS)[0]
    if y > 300 and not (330 < x < 415 and y < 330):
        return (-0.05, 1.0)                                  # legs: down
    if (x - 372) ** 2 / 44 ** 2 + (y - 250) ** 2 / 56 ** 2 < 1:
        return (0.45, 0.9)                                    # thigh: down and back
    if x < 215:                                              # neck, chest and shoulder: down and back
        f = min(max((215 - x) / 60, 0), 1)
        dx, dy = 0.5 * (1 - f) - 0.1 * f, 0.6 + 0.4 * f
    else:
        t = min(max((y - back_y(x)) / (belly_y(x) - back_y(x) + 1), 0), 1)
        dx, dy = 1.0 - 0.75 * t, 0.2 + 1.0 * t                # back to belly: from back toward down
    m = math.hypot(dx, dy)
    return dx / m, dy / m


def fur_len(x, y):
    if in_head(x, y):
        return 2.6 if math.hypot(x - NOSE_PT[0], y - NOSE_PT[1]) < 30 else 3.6
    if y > 300:
        return 5.0
    return 7.5


# ----------------------------------------------------------------- face details
def eye(side):
    cx, cy = (G.EYE_L if side == 'left' else G.EYE_R)
    ed = G.EYE_L_D if side == 'left' else G.EYE_R_D
    fib_d, fib_l = G.iris_fibres(cx, cy, 1 if side == 'left' else 2)
    pre = eye_pre
    eye_p = pj_path(ed, pre=pre)
    hx, hy = pj(cx + 6.5, cy - 7.5, pre=pre)
    lx, ly = pj(cx - 6, cy + 8, pre=pre)
    return f'''    <g id="eye-{side}">
      <path d="{eye_p}" fill="var(--pupil, #1C1515)"/>
      <g clip-path="url(#c-eye-{side})">
        <path id="iris-{side}" d="{pj_ell(cx, cy, 16, 16, 36, pre=pre)}" fill="var(--eye-{side}, #C9962E)"/>
        <path d="{pj_ell(cx, cy, 16, 16, 36, pre=pre)}" fill="url(#g-iris)"/>
        <path d="{pj_ml(fib_d, pre=pre)}" stroke="#000" stroke-opacity="0.22" stroke-width="0.5" fill="none"/>
        <path d="{pj_ml(fib_l, pre=pre)}" stroke="#fff" stroke-opacity="0.2" stroke-width="0.45" fill="none"/>
        <path class="pupil" d="{pj_ell(cx, cy + 1, 6, 10.5, 28, pre=pre)}" fill="var(--pupil, #1C1515)"/>
        <path d="{eye_p}" fill="url(#g-lid)"/>
      </g>
      <path d="{eye_p}" fill="none" stroke="var(--outline, #2A201C)" stroke-width="1.7"/>
      <ellipse class="highlight" cx="{fmt(hx)}" cy="{fmt(hy)}" rx="2.4" ry="1.8" transform="rotate(-25 {fmt(hx)} {fmt(hy)})" fill="#fff" opacity="0.92"/>
      <circle class="highlight" cx="{fmt(lx)}" cy="{fmt(ly)}" r="0.8" fill="#fff" opacity="0.55"/>
    </g>'''


def details():
    nose = pj_path(G.NOSE_D)
    nost = pj_ml('M193,140.5 L195.5,139.4 L197,141.5 M207,140.5 L204.5,139.4 L203,141.5')
    mouth = pj_ml('M200,148 L200,154.5 M200,154.5 L197,158 L192,159.2 L187.5,158.5 M200,154.5 L203,158 L208,159.2 L212.5,158.5')
    fol = []
    for (y, xs) in ((148, (183, 189)), (152, (180, 186, 192)), (156, (179, 185, 191)), (160, (182, 188))):
        for x in xs:
            for X in (x, 400 - x):
                px, py = pj(X, y)
                fol.append(f'<circle cx="{fmt(px)}" cy="{fmt(py)}" r="0.6"/>')
    whisk = pj_ml(' '.join(G.whiskers()), 'base')
    furnish = pj_ml(' '.join(G.EAR_FURNISH), 'base')
    ie_l = pj_path(G.INNER_EAR_L_D, 'ear')
    ie_r = pj_path(G.INNER_EAR_R_D, 'ear')
    bl = pj_ell(186, 154, 10, 6) + ' ' + pj_ell(214, 154, 10, 6)
    return f'''    <g id="inner-ears">
      <path d="{ie_l}" fill="var(--inner-ear, #E7A9A0)"/>
      <path d="{ie_r}" fill="var(--inner-ear, #E7A9A0)"/>
      <path d="{ie_l} {ie_r}" fill="url(#g-inner-ear)"/>
      <path d="{furnish}" fill="#F4EEE6" opacity="0.75"/>
    </g>
    <g id="blush" fill="var(--blush, #F48C8C)" opacity="0"><path d="{bl}"/></g>
{eye('left')}
{eye('right')}
    <g id="nose">
      <path d="{nose}" fill="var(--nose, #C27A6E)"/>
      <path d="{nose}" fill="url(#g-nose)"/>
      <path d="{nost}" fill="none" stroke="#000" stroke-opacity="0.45" stroke-width="1" stroke-linecap="round"/>
      <path d="{nose}" fill="none" stroke="var(--outline, #2A201C)" stroke-opacity="0.55" stroke-width="0.7"/>
    </g>
    <path id="mouth" d="{mouth}" fill="none" stroke="var(--face-line, var(--outline, #2A201C))" stroke-opacity="0.8" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>
    <g id="follicles" fill="var(--pattern, #3B2E25)" opacity="0.55">{''.join(fol)}</g>
    <g id="whiskers">
      <path d="{whisk}" fill="var(--whisker, #F6F2EC)" opacity="0.92"/>
    </g>'''


def subs():
    s = G.subs()
    s.update(
        W=W, H=H, FW=W + 40, FH=H + 40, SMOKE_X=290, SMOKE_Y=240, SMOKE_R=170,
        SIL_SHORT=SIL_SHORT_D, SIL_LONG=SIL_LONG_D,
        R_HEAD=D(R_HEAD), R_LEGS=D(R_LEGS), R_BODY=D(R_BODY), R_TAIL=D(R_TAIL), R_HIND=D(R_HIND),
        R_CHEST=D(R_CHEST), CLIP_CHIN=D(CLIP_CHIN),
        FACE=g(*FACE), FACE_THIN=g(*FACE_THIN),
        NECK_THIN=g(*NECK_THIN), NECK_THICK=g(*NECK_THICK), NECK_BROKEN=g(*NECK_BROKEN),
        LEG_BARS=g(*LEG_BARS), LEG_BARS_THIN=g(*LEG_BARS_THIN), HIND_BARS=g(*HIND_BARS),
        TAIL_D=TAIL_D, TAIL_RINGS=TAIL_RINGS, TAIL_RINGS_THIN=TAIL_RINGS_THIN,
        TIP_X=fmt(TIP_X), TIP_Y=fmt(TIP_Y), TIP_R=8,
        MACKEREL=g(*MACKEREL), BLOTCHED=g(*BLOTCHED), SPOTTED=g(*SPOTTED),
        MAP_WHITE=MAP_WHITE, MAP_POINT=MAP_POINT,
        WHITE_LEGS_Y0=WHITE_LEGS_Y[0], WHITE_LEGS_Y1=WHITE_LEGS_Y[1],
        POINT_LEGS_Y0=POINT_LEGS_Y[0], POINT_LEGS_Y1=POINT_LEGS_Y[1],
        INNER_LINES=INNER_LINES, HEAD_TF='', EXTRA_DEFS=WHITE_DEFS,
        EYE_L_D=pj_path(G.EYE_L_D, pre=eye_pre), EYE_R_D=pj_path(G.EYE_R_D, pre=eye_pre),
        DETAILS=details(),
        SHADOW=f'<ellipse id="shadow" cx="276" cy="{FLOOR}" rx="170" ry="8" fill="var(--shadow, #000)" opacity="0.14"/>',
    )
    return s
