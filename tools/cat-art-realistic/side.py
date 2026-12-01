"""Three-quarter pose: the body standing in side view, facing the viewer's left, with the
head turned to look at the viewer. The head (shape, ears, face pattern, eyes, nose,
whiskers) is the frontal head of geom.py, placed with HEAD_TF; everything else is new.

viewBox 0 0 520 420. Floor y = 404. Landmarks: head centre (110, 128); eyes about
(94, 125) and (131, 125); nose (110, 141); withers (180, 160); flank centre (300, 230);
near front paw (150, 400); near hind paw (402, 400); tail base (420, 185), tip (490, 58).
"""
import math
import random

import geom as G
from geom import (P, D, U, SUB, AND, T, E, dilate, fmt, cub, seg_d, smooth_closed, smooth_open,
                  brush_pts, blob, tufted, contours, polyline_samples, g)

W, H = 520, 420
FLOOR = 404
HS = 0.72                       # head scale
HX, HY = 122, 138              # where the head centre (200, 118) goes
HEAD_TF = f'translate({fmt(HX - 200 * HS)} {fmt(HY - 118 * HS)}) scale({HS})'


def htf(p):
    return pathops_copy(p).transform(HS, 0, 0, HS, HX - 200 * HS, HY - 118 * HS)


def pathops_copy(p):
    import pathops
    return pathops.Path(p)


def h2g(x, y):
    return HX + (x - 200) * HS, HY + (y - 118) * HS


def g2h(x, y):
    return 200 + (x - HX) / HS, 118 + (y - HY) / HS


HEAD = htf(G.HEAD)
EARS = htf(G.EARS)

TORSO_PTS = [(170, 132), (205, 162), (260, 176), (330, 176), (378, 167), (404, 176), (420, 202), (424, 238),
             (414, 264), (390, 274), (356, 276), (300, 286), (240, 292), (190, 290), (150, 280), (122, 256),
             (108, 220), (110, 182)]
TORSO = P(smooth_closed(TORSO_PTS))

LEG_FN_PTS = [(142, 236), (186, 240), (184, 290), (176, 330), (174, 372), (176, 392), (164, 401), (148, 401),
              (150, 390), (154, 372), (152, 330), (146, 290)]
LEG_FN = P(smooth_closed(LEG_FN_PTS))
LEG_FF = T(LEG_FN, 24, -4)
LEG_HN_PTS = [(345, 230), (380, 192), (420, 205), (430, 250), (422, 295), (418, 330), (416, 352), (413, 380),
              (414, 394), (402, 402), (386, 402), (390, 390), (395, 372), (396, 352), (388, 334), (366, 316),
              (352, 300), (342, 270)]
LEG_HN = P(smooth_closed(LEG_HN_PTS))
LEG_HF = T(LEG_HN, -28, -4)
PAW_FN = E(160, 397, 15, 7)
PAW_FF = E(184, 393, 13, 6)
PAW_HN = E(398, 398, 16, 7)
PAW_HF = E(370, 394, 14, 6)
PAWS = U(PAW_FN, PAW_FF, PAW_HN, PAW_HF)
LEGS = U(LEG_FN, LEG_FF, LEG_HN, LEG_HF)

TAIL_SEGS = [
    [(406, 184), (445, 172), (462, 132), (456, 98)],
    [(456, 98), (450, 68), (464, 46), (486, 52)],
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


TAIL = tail_shape(24, 15)
TIP_X, TIP_Y = cub(TAIL_SEGS[1], 1)[:2]

BODY_SHORT = U(HEAD, EARS, TORSO, LEGS, PAWS, TAIL)


def short_len(x, y, nx, ny):
    if y < 112 or (x < 170 and y < 168 and y > 112 and abs(x - HX) < 58 and y < 150 and x > 60 and False):
        return 0, 0, 0
    if 140 < y < 185 and x < 190:             # cheek ruff
        return 3.5, 0, 0.6
    return 0, 0, 0


def long_len(x, y, nx, ny):
    if x > 425 and y < 200:                   # tail plume
        return 12, 0, 0
    if y < 110:
        return 2.5, 0, -0.4
    if y < 175 and x < 175:                   # ruff
        return 13, 0, 0.9
    if x < 150 and y < 270:                   # chest
        return 12, 0, 1.2
    if 250 < y < 310 and 160 < x < 420 and ny > 0.2:   # belly fringe
        return 12, 0.4, 1.2
    if x > 400 and 200 < y < 350:             # britches
        return 11, 0.8, 0.8
    if y < 200:                               # back
        return 5, 0.8, 0
    if y > 300 and y < 392:                   # legs
        return 3, 0, 0.6
    return 0, 0, 0


SHORT = tufted(BODY_SHORT, short_len, spacing=5, seed=3)
LONG_BASE = U(dilate(BODY_SHORT, 3.5), tail_shape(40, 28))
LONG = U(tufted(LONG_BASE, long_len, spacing=8, seed=5), SHORT)
LONG = AND(LONG, P(f'M-20,-20 L{W - 4},-20 L{W - 4},{FLOOR + 2} L-20,{FLOOR + 2} Z'))
LONG = U(LONG, SHORT)

BAND_TOP = P('M0,0 L520,0 L520,200 L0,200 Z')
R_HEAD = U(HEAD, EARS, AND(LONG, dilate(U(HEAD, EARS), 14), P('M0,0 L200,0 L200,186 L0,186 Z')))
R_LEGS = SUB(AND(LEGS, P('M0,282 L520,282 L520,420 L0,420 Z')), PAWS)
R_LEGS = SUB(R_LEGS, AND(LEG_HN, P('M300,0 L520,0 L520,318 L300,318 Z')))
R_FRONT = U(LEG_FN, LEG_FF, PAW_FN, PAW_FF)
R_CHEST = SUB(AND(dilate(TORSO, 14), LONG, P('M0,0 L205,0 L205,300 L0,300 Z')), R_HEAD)
R_BODY = SUB(AND(dilate(TORSO, 20), LONG), R_HEAD, TAIL, R_LEGS, AND(R_FRONT, P('M0,250 L520,250 L520,420 L0,420 Z')))
R_TAIL = SUB(AND(tail_shape(64, 52), LONG), TORSO, LEG_HN)
R_HIND = SUB(AND(dilate(LEG_HN, 12), LONG, P('M330,180 L520,180 L520,328 L330,328 Z')), TAIL, PAWS)
CLIP_CHIN = TORSO

# ---------------------------------------------------------------- patterns
def _interp(pts, x):
    pts = sorted(pts)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        if x0 <= x <= x1:
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[0][1] if x < pts[0][0] else pts[-1][1]


BACK = [(205, 163), (260, 177), (330, 176), (380, 168), (405, 178)]
BELLY = [(190, 290), (240, 292), (300, 285), (362, 274), (410, 272)]


def back_y(x):
    return _interp(BACK, x)


def belly_y(x):
    return _interp(BELLY, x)


NECK_THIN = [brush_pts([(176, 170), (148, 190), (124, 214), (116, 240)], 4, 3, bump=2, jitter=0.35, seed=21, taper=(0.2, 0.2)),
             brush_pts([(190, 206), (162, 222), (140, 246), (134, 268)], 4, 3, bump=2, jitter=0.35, seed=22, taper=(0.2, 0.2))]
NECK_THICK = [brush_pts([(178, 170), (148, 190), (122, 214), (114, 242)], 9, 7, bump=4, jitter=0.3, seed=23, taper=(0.2, 0.2)),
              brush_pts([(194, 206), (164, 222), (140, 248), (134, 272)], 10, 8, bump=4, jitter=0.3, seed=24, taper=(0.2, 0.2))]
NECK_BROKEN = []
for k, seg in enumerate(smooth_open([(176, 172), (148, 192), (124, 216), (116, 240)]) +
                        smooth_open([(190, 208), (162, 224), (140, 248), (134, 268)])):
    for t in (0.25, 0.75):
        x, y, _, _ = cub(seg, t)
        NECK_BROKEN.append(blob(x, y, 5, 40 + k * 3 + int(t * 4), n=7, irr=0.35))


def leg_bars(legs, w, seed, count):
    out = []
    rnd = random.Random(seed)
    for (x0, x1, y0, y1) in legs:
        for i in range(count):
            y = y0 + (y1 - y0) * (i + 0.5) / count
            out.append(brush_pts([(x0 - 4, y + 2), ((x0 + x1) / 2, y - 2 + rnd.uniform(-1, 1)), (x1 + 4, y + 1)],
                                 w, w * 0.8, bump=w * 0.4, jitter=0.35, seed=rnd.randint(0, 999), taper=(0.15, 0.15)))
    return out


LEGS_SPEC = [(146, 186, 296, 380), (170, 210, 292, 376), (386, 420, 330, 388), (358, 392, 326, 384)]
LEG_BARS = leg_bars(LEGS_SPEC, 5.5, 40, 4)
LEG_BARS_THIN = leg_bars(LEGS_SPEC, 3, 60, 3)
HIND_BARS = [
    brush_pts([(346, 258), (370, 268), (396, 268), (426, 256)], 5, 4, bump=2, jitter=0.3, seed=70, taper=(0.25, 0.3)),
    brush_pts([(354, 288), (378, 298), (402, 298), (424, 288)], 5, 4, bump=2, jitter=0.3, seed=71, taper=(0.25, 0.3)),
    brush_pts([(372, 316), (392, 322), (418, 318)], 4.5, 4, bump=1, jitter=0.3, seed=72, taper=(0.2, 0.2)),
]

TAIL_RINGS = '0 8 6 6 6 6 6 6 6 6 6 6 6 5 6 5'
TAIL_RINGS_THIN = '0 30 4 9 4 9 4 9 4 9'

# spine line along the back (all tabbies), just inside the top edge
SPINE = brush_pts([(x, back_y(x) + 4) for x in range(190, 411, 22)], 7, 6, bump=2, jitter=0.25, seed=90, taper=(0.25, 0.1))

# Mackerel: thin, slightly wavy vertical stripes from the spine down the flank.
MACKEREL = [SPINE]
rnd = random.Random(8)
for i, x in enumerate(range(214, 404, 17)):
    top, bot = back_y(x) + 2, belly_y(x - 8) - 6
    s1, s2 = rnd.uniform(-3, 3), rnd.uniform(-3, 3)
    pts = [(x + 3, top), (x + s1, top + (bot - top) * 0.33), (x - 4 + s2, top + (bot - top) * 0.66), (x - 8, bot)]
    MACKEREL.append(brush_pts(pts, 4.2, 2.2, bump=1.6, jitter=0.45, seed=100 + i, taper=(0.05, 0.4)))
for i, x in enumerate((180, 196)):
    MACKEREL.append(brush_pts([(x + 4, back_y(x) - 2 if x > 205 else 160 + (x - 180)), (x, 196), (x - 6, 228)], 4, 2.2,
                              bump=1.5, jitter=0.4, seed=130 + i, taper=(0.1, 0.5)))
MACKEREL += [blob(x, belly_y(x) - 3, 3.2, 140 + k, n=6) for k, x in enumerate((222, 254, 286))]

# Blotched (classic): oyster blot inside a ring on the flank, three spine stripes,
# a broad band behind the shoulder and a band on the thigh.
BLOTCHED = []
BLOTCHED.append(brush_pts([(x, back_y(x) + 3) for x in range(186, 411, 25)], 8, 6, jitter=0.2, seed=150, taper=(0.2, 0.1)))
BLOTCHED.append(brush_pts([(x, back_y(x) + 16) for x in range(214, 391, 25)], 4, 4, jitter=0.3, seed=151, taper=(0.2, 0.2)))
BX, BY = 312, 234
BLOTCHED.append(blob(BX, BY, 15, 152, n=9, irr=0.3))
ring = [(BX + 36 * math.cos(math.radians(a)), BY + 28 * math.sin(math.radians(a))) for a in range(-40, 250, 18)]
BLOTCHED.append(brush_pts(ring, 10, 10, bump=2, jitter=0.25, seed=153, taper=(0.12, 0.12)))
ring2 = [(BX + 58 * math.cos(math.radians(a)), BY + 44 * math.sin(math.radians(a))) for a in range(120, 300, 18)]
BLOTCHED.append(brush_pts(ring2, 8, 8, bump=3, jitter=0.3, seed=154, taper=(0.2, 0.2)))
BLOTCHED.append(brush_pts([(222, 176), (212, 210), (214, 248), (230, 286)], 14, 10, bump=6, jitter=0.3, seed=155, taper=(0.2, 0.3)))
BLOTCHED.append(brush_pts([(196, 170), (186, 205), (190, 240)], 6, 5, bump=2, jitter=0.3, seed=156, taper=(0.3, 0.3)))
BLOTCHED.append(brush_pts([(394, 196), (408, 236), (400, 270)], 9, 6, bump=3, jitter=0.3, seed=157, taper=(0.2, 0.3)))

# Spotted: spots in loose vertical rows along the flank and a broken spine line.
SPOTTED = []
rnd = random.Random(12)
for i, x in enumerate(range(214, 404, 21)):
    top, bot = back_y(x) + 18, belly_y(x) - 8
    n = max(2, int((bot - top) / 20))
    for j in range(n + 1):
        y = top + (bot - top) * j / n
        SPOTTED.append(blob(x - j * 2.5 + rnd.uniform(-3, 3), y + rnd.uniform(-3, 3), rnd.uniform(4.5, 6.5),
                            rnd.randint(1, 9999), n=7, irr=0.35))
for x in range(190, 410, 15):
    SPOTTED.append(blob(x, back_y(x) + 5, 4.2, x, n=6))
# ---------------------------------------------------------------- maps
SIL_SHORT_D = D(SHORT)
SIL_LONG_D = D(LONG)
TAIL_LONG_D = D(tail_shape(64, 52))
HEAD_TOP_D = D(AND(U(dilate(HEAD, 6), dilate(EARS, 6)), E(122, 70, 80, 34)))


def ht(el):
    return f'<g transform="{HEAD_TF}">{el}</g>'


MAP_WHITE = f'''
      <rect x="-20" y="-20" width="560" height="460" fill="#cccccc"/>
      <use href="#sil-long-path" fill="#c4c4c4"/>
      <path d="{D(dilate(TORSO, 14))}" fill="url(#g-white-body)"/>
      <path d="{D(dilate(LEG_HN, 6))}" fill="url(#g-white-body)"/>
      <ellipse cx="290" cy="294" rx="130" ry="14" fill="#111"/>
      <ellipse cx="132" cy="236" rx="30" ry="50" fill="#1e1e1e"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <use href="#r-head-path" fill="#d8d8d8"/>
      <path d="{HEAD_TOP_D}" fill="#f6f6f6"/>
      {ht('<ellipse cx="140" cy="146" rx="30" ry="24" fill="#8a8a8a"/><ellipse cx="260" cy="146" rx="30" ry="24" fill="#8a8a8a"/>'
          '<path d="M200,84 L220,146 L180,146 Z" fill="#767676"/><ellipse cx="200" cy="162" rx="32" ry="24" fill="#3a3a3a"/>'
          '<ellipse cx="200" cy="188" rx="46" ry="22" fill="#1e1e1e"/>')}
      <use href="#r-legs-path" fill="url(#g-white-legs)"/>
      <path d="{D(AND(LEGS, P('M0,300 L520,300 L520,420 L0,420 Z')))}" fill="url(#g-white-legs)"/>
      <path d="{D(dilate(PAWS, 5))}" fill="#000"/>'''
WHITE_LEGS_Y = (282, 392)
WHITE_DEFS = '''<linearGradient id="g-white-body" gradientUnits="userSpaceOnUse" x1="0" y1="176" x2="0" y2="292">
      <stop offset="0" stop-color="#d6d6d6"/><stop offset="0.45" stop-color="#a6a6a6"/><stop offset="0.8" stop-color="#5a5a5a"/>
      <stop offset="1" stop-color="#141414"/></linearGradient>'''

MAP_POINT = f'''
      <rect x="-20" y="-20" width="560" height="460" fill="#000"/>
      <use href="#sil-long-path" fill="#0c0c0c"/>
      <path d="{D(LEG_HN)}" fill="#303030"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <path d="{D(HEAD)}" fill="#3a3a3a"/>
      {ht(f'<path d="{G.EAR_L_D}" fill="#fff"/><path d="{G.EAR_R_D}" fill="#fff"/>'
          '<ellipse cx="200" cy="140" rx="54" ry="44" fill="#fff"/><ellipse cx="200" cy="96" rx="20" ry="26" fill="#d0d0d0"/>')}
      <path d="{D(LEGS)}" fill="url(#g-point-legs)"/>
      <path d="{D(dilate(PAWS, 5))}" fill="#fff"/>'''
POINT_LEGS_Y = (286, 336)

INNER_LINES = ('M184,284 C180,312 176,344 175,384 M348,236 C338,258 340,286 356,306 '
               'M366,316 C380,326 392,336 396,352')

# face modelling: the frontal set (head coordinates)
FACE_FORM = G.FACE_FORM

PARTS = [
    ('leg-ff', LEG_FF), ('leg-hf', LEG_HF), ('paw-ff', PAW_FF), ('paw-hf', PAW_HF),
    ('tail', TAIL), ('torso', TORSO),
    ('leg-hn', LEG_HN), ('leg-fn', LEG_FN), ('paw-hn', PAW_HN), ('paw-fn', PAW_FN),
    ('ears', EARS), ('head', HEAD),
]
SOFT_TOP = {'leg-fn': 40, 'leg-ff': 40, 'leg-hn': 50, 'leg-hf': 50}
FAR = {'leg-ff', 'leg-hf', 'paw-ff', 'paw-hf'}


def fur_dir(x, y):
    lx, ly = g2h(x, y)
    if (lx - 200) ** 2 / 95 ** 2 + (ly - 112) ** 2 / 72 ** 2 < 1 or (ly < 100 and 100 < lx < 300 and y < 140):
        return G.head_dir(lx, ly)
    if x > 405 and y < 200 or (x > 440):
        return G.tail_dir(x, y, TAIL_SEGS)[0]
    if y > 290:                                     # legs: straight down
        return (0.05, 1.0)
    # body: from the head toward the tail and down the sides
    t = min(max((y - 165) / 120, 0), 1)             # 0 on the back, 1 at the belly
    dx = 1.0 - 0.7 * t
    dy = 0.25 + 1.0 * t
    if x < 170:                                     # neck and chest: down
        f = min(max((170 - x) / 50, 0), 1)
        dx, dy = dx * (1 - f) - 0.1 * f, dy * (1 - f) + 1.0 * f
    if (x - 385) ** 2 / 46 ** 2 + (y - 248) ** 2 / 56 ** 2 < 1:   # thigh: down and back
        dx, dy = 0.5, 1.0
    m = math.hypot(dx, dy)
    return dx / m, dy / m


def fur_len(x, y):
    lx, ly = g2h(x, y)
    if (lx - 200) ** 2 / 95 ** 2 + (ly - 112) ** 2 / 72 ** 2 < 1:
        return G.fur_len(lx, ly) * HS * 1.1
    if y > 300:
        return 5.0
    return 7.5


def subs():
    s = G.subs()
    s.update(
        W=W, H=H, FW=W + 40, FH=H + 40, SMOKE_X=290, SMOKE_Y=230, SMOKE_R=170,
        SIL_SHORT=SIL_SHORT_D, SIL_LONG=SIL_LONG_D,
        R_HEAD=D(R_HEAD), R_LEGS=D(R_LEGS), R_BODY=D(R_BODY), R_TAIL=D(R_TAIL), R_HIND=D(R_HIND),
        R_CHEST=D(R_CHEST), CLIP_CHIN=D(CLIP_CHIN),
        NECK_THIN=g(*NECK_THIN), NECK_THICK=g(*NECK_THICK), NECK_BROKEN=g(*NECK_BROKEN),
        LEG_BARS=g(*LEG_BARS), LEG_BARS_THIN=g(*LEG_BARS_THIN), HIND_BARS=g(*HIND_BARS),
        TAIL_D=TAIL_D, TAIL_RINGS=TAIL_RINGS, TAIL_RINGS_THIN=TAIL_RINGS_THIN,
        TIP_X=fmt(TIP_X), TIP_Y=fmt(TIP_Y),
        MACKEREL=g(*MACKEREL), BLOTCHED=g(*BLOTCHED), SPOTTED=g(*SPOTTED),
        MAP_WHITE=MAP_WHITE, MAP_POINT=MAP_POINT,
        WHITE_LEGS_Y0=WHITE_LEGS_Y[0], WHITE_LEGS_Y1=WHITE_LEGS_Y[1],
        POINT_LEGS_Y0=POINT_LEGS_Y[0], POINT_LEGS_Y1=POINT_LEGS_Y[1],
        INNER_LINES=INNER_LINES, HEAD_TF=HEAD_TF, EXTRA_DEFS=WHITE_DEFS, TIP_R=9,
        SHADOW=f'<ellipse id="shadow" cx="280" cy="{FLOOR}" rx="180" ry="9" fill="var(--shadow, #000)" opacity="0.14"/>',
    )
    return s
