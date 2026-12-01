"""Generator for assets/cat-kawaii-side/cat.svg: the kawaii cat in the three-quarter pose.

    uv run -q --with skia-pathops --with fonttools python gen.py ../../assets/cat-kawaii-side/cat.svg

The body stands side-on, facing the viewer's left, so the flank shows the patterns; the
big round head of the kawaii cat (tools/cat-art/gen.py, reused as is) faces the viewer,
placed with HEAD_TF. viewBox 0 0 520 420, floor y = 400.
"""
import importlib.util
import math
import os
import random
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'cat-art-realistic'))


def load_kawaii():
    """Import tools/cat-art/gen.py for its head geometry (it writes a throwaway file)."""
    argv = sys.argv
    tmp = tempfile.mkdtemp()
    sys.argv = ['gen.py', os.path.join(tmp, 'k.svg'), os.path.join(HERE, '..', 'cat-art', 'cat.tmpl.svg')]
    spec = importlib.util.spec_from_file_location('kawaii', os.path.join(HERE, '..', 'cat-art', 'gen.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    sys.argv = argv
    return mod


K = load_kawaii()
import geom as G  # noqa: E402
from geom import (P, D, U, SUB, AND, T, E, dilate, fmt, cub, seg_d, smooth_closed, smooth_open,  # noqa: E402
                  brush_pts, blob, tufted, g)

W, H = 520, 420
FLOOR = 400
HS = 0.64
HX, HY = 150, 152
HEAD_TF = f'translate({fmt(HX - 200 * HS)} {fmt(HY - 151 * HS)}) scale({HS})'


def htf(p):
    import pathops
    return pathops.Path(p).transform(HS, 0, 0, HS, HX - 200 * HS, HY - 151 * HS)


def h2g(x, y):
    return HX + (x - 200) * HS, HY + (y - 151) * HS


HEAD = htf(K.HEAD)
EARS = htf(K.EARS)

# The torso rises into a neck behind the head and fills out a chest under the chin,
# so head, neck and shoulders read as one body.
TORSO = P(smooth_closed([(198, 140), (228, 172), (256, 196), (300, 202), (366, 200), (410, 214), (432, 250),
                         (428, 290), (404, 316), (330, 326), (250, 328), (192, 322), (158, 302), (140, 270),
                         (136, 236), (144, 206)]))
LEG_FN = P(smooth_closed([(170, 290), (210, 290), (210, 360), (208, 384), (190, 388), (172, 384), (170, 360)]))
LEG_FF = T(LEG_FN, 16, -3)
LEG_HN = P(smooth_closed([(352, 280), (396, 280), (398, 360), (396, 384), (378, 388), (358, 384), (354, 360)]))
LEG_HF = T(LEG_HN, -16, -3)
PAW_FN = E(184, 388, 24, 12)
PAW_FF = T(PAW_FN, 16, -3)
PAW_HN = E(372, 388, 24, 12)
PAW_HF = T(PAW_HN, -16, -3)
NEAR_LEGS = U(LEG_FN, PAW_FN, LEG_HN, PAW_HN)
FAR_LEGS = U(LEG_FF, PAW_FF, LEG_HF, PAW_HF)
LEGS = U(LEG_FN, LEG_FF, LEG_HN, LEG_HF)
PAWS = U(PAW_FN, PAW_FF, PAW_HN, PAW_HF)
HAUNCH = E(372, 270, 52, 50)

TAIL_SEGS = [
    [(408, 238), (452, 226), (470, 186), (458, 146)],
    [(458, 146), (450, 116), (464, 94), (488, 100)],
]
TAIL_D = seg_d(TAIL_SEGS)
TAIL_W = 28


def tail_shape(w):
    s = P(TAIL_D)
    return K.stroked(s, w)


TAIL = tail_shape(TAIL_W)
TIP_X, TIP_Y = cub(TAIL_SEGS[1], 1)[:2]

SHORT = U(HEAD, EARS, TORSO, LEGS, PAWS, TAIL, HAUNCH)


def long_len(x, y, nx, ny):
    """Long coat: lock length and fur direction (soft locks, see geom.soft_tufted)."""
    hd = math.hypot(x - HX, y - HY)
    if x > 425 and y < 250 or x > 450:                         # plume tail
        best, bd = (1, 0), 1e9
        for seg in TAIL_SEGS:
            for i in range(21):
                px, py, tx, ty = cub(seg, i / 20)
                d = (px - x) ** 2 + (py - y) ** 2
                if d < bd:
                    bd, best = d, (tx, ty)
        return 16, best[0], best[1]
    if y < HY - 30 and hd < 110:                              # head top and ears: short
        return 3, 0, -0.3
    if hd < 100:                                              # cheek ruff
        dx, dy = x - HX, y - HY + 30
        m = math.hypot(dx, dy) or 1
        return 16, dx / m, dy / m
    if x < 210 and y < 320:                                   # chest ruff
        return 20, -0.2, 1.0
    if 300 < y < 345 and ny > 0.2:                            # belly fringe
        return 14, 0.5, 1.0
    if x > 415 and y < 330:                                   # britches
        return 17, 0.6, 1.0
    if y < 230:                                               # back
        return 8, 1.0, 0.2
    return 3, 0, 1.0


LONG_BASE = U(K.dilate(SHORT, 3), tail_shape(TAIL_W + 18),
              htf(P('M88,40 C84,26 82,16 80,6 C90,14 98,22 104,28 Z')),
              htf(P('M312,40 C316,26 318,16 320,6 C310,14 302,22 296,28 Z')),
              P(smooth_closed([(120, 220), (160, 216), (206, 250), (200, 316), (160, 320), (128, 290)])),
              P(smooth_closed([(410, 236), (440, 260), (444, 300), (430, 330), (412, 320)])))
LONG = U(G.soft_tufted(LONG_BASE, long_len, spacing=30, seed=5), SHORT)
LONG = U(AND(LONG, P(f'M-20,-20 L{W - 4},-20 L{W - 4},{FLOOR + 3} L-20,{FLOOR + 3} Z')), SHORT)

R_HEAD = U(HEAD, EARS, AND(LONG, dilate(U(HEAD, EARS), 16), P('M0,0 L240,0 L240,214 L0,214 Z')))
R_LEGS = SUB(AND(LEGS, P('M0,318 L520,318 L520,420 L0,420 Z')), PAWS)
R_CHEST = SUB(AND(dilate(TORSO, 14), LONG, P('M0,0 L236,0 L236,330 L0,330 Z')), R_HEAD)
R_BODY = SUB(AND(dilate(U(TORSO, HAUNCH), 20), LONG), R_HEAD, TAIL, R_LEGS, PAWS)
R_TAIL = SUB(AND(tail_shape(TAIL_W + 40), LONG), TORSO, HAUNCH)
R_HIND = AND(dilate(HAUNCH, 4), LONG)
# The chin line is drawn only under the chin, where the head overlaps the chest; behind
# the head the outline runs on into the neck without a line.
CLIP_CHIN = AND(U(TORSO, LEGS), P(f'M0,{HY + 24} L{HX + 34},{HY + 24} L{HX + 34},420 L0,420 Z'))
CLIP_LEGS_IN = U(AND(U(TORSO, HAUNCH), P('M0,318 L520,318 L520,420 L0,420 Z')), FAR_LEGS)
CLIP_HAUNCH_IN = SUB(TORSO, NEAR_LEGS, P('M0,0 L520,0 L520,236 L0,236 Z'))


def back_y(x):
    return 204 - 4 * math.sin(math.pi * (x - 176) / 240)


def belly_y(x):
    return 326 - 0.0 * x


NECK_PTS = [[(226, 214), (208, 236), (182, 252), (156, 258)], [(232, 246), (212, 268), (186, 282), (160, 286)]]
NECK_THIN = [brush_pts(p, 3, 3, bump=4) for p in NECK_PTS]
NECK_THICK = [brush_pts(p, 8, 8, bump=6) for p in NECK_PTS]
NECK_BROKEN = []
for pts in NECK_PTS:
    for seg in smooth_open(pts):
        x, y, _, _ = cub(seg, 0.5)
        NECK_BROKEN.append(K.ell_d(x, y, 7, 5))


def leg_bars(w, ys_f, ys_h):
    out = []
    for (x0, x1, dy) in ((170, 210, 0), (186, 226, -3)):
        for y in ys_f:
            out.append(brush_pts([(x0 - 4, y + dy - 2), ((x0 + x1) / 2, y + dy + 4), (x1 + 4, y + dy - 2)], w, w, bump=2))
    for (x0, x1, dy) in ((352, 398, 0), (336, 382, -3)):
        for y in ys_h:
            out.append(brush_pts([(x0 - 4, y + dy - 2), ((x0 + x1) / 2, y + dy + 4), (x1 + 4, y + dy - 2)], w, w, bump=2))
    return out


LEG_BARS = leg_bars(4, (330, 352, 372), (334, 356))
LEG_BARS_THIN = leg_bars(2.5, (344, 366), (346,))
HIND_BARS = []
for r in (34, 22):
    pts = [(372 + r * math.cos(math.radians(a)), 270 + r * math.sin(math.radians(a))) for a in (150, 190, 230, 270)]
    HIND_BARS.append(brush_pts(pts, 3, 3, bump=4))

TAIL_RINGS = '0 6 7 7 7 7 7 7 7 7 7 7 7 6'
TAIL_RINGS_THIN = '0 30 3 9 3 9 3 9 3 9'

SPINE = brush_pts([(x, back_y(x) + 6) for x in range(236, 411, 25)], 7, 6, taper=(0.15, 0.1))
MACKEREL = [SPINE]
for i, x0 in enumerate(range(240, 340, 20)):
    top, bot = back_y(x0) + 4, belly_y(x0) - 4
    MACKEREL.append(brush_pts([(x0, top), (x0 - 2, top + (bot - top) * 0.4), (x0 - 8, top + (bot - top) * 0.75),
                               (x0 - 14, bot)], 2, 2, bump=6))
MACKEREL += HIND_BARS[:1] + [brush_pts([(372 + 46 * math.cos(math.radians(a)), 270 + 46 * math.sin(math.radians(a)))
                                        for a in (170, 205, 240, 275)], 2, 2, bump=6)]

BX, BY = 290, 266
BLOTCHED = [brush_pts([(x, back_y(x) + 6) for x in range(226, 411, 25)], 9, 8),
            K.blob(BX, BY, [13, 10, 12, 15, 11, 13, 10, 12], rot=10),
            K.arc_brush(BX, BY, 34, 30, -40, 250, 10, taper=0.18),
            K.arc_brush(BX, BY, 52, 46, 110, 290, 8, taper=0.3),
            brush_pts([(232, 214), (222, 250), (226, 290), (240, 320)], 6, 8, bump=6),
            K.arc_brush(372, 270, 34, 34, 120, 300, 9, taper=0.2)]

SPOTTED = []
rnd = random.Random(4)
for x0 in range(244, 350, 22):
    for j, t in enumerate((0.2, 0.45, 0.7, 0.92)):
        y = back_y(x0) + (belly_y(x0) - back_y(x0)) * t
        SPOTTED.append(K.ell_d(x0 - 10 * t + rnd.uniform(-2, 2), y, 6.5, 6))
SPOTTED += [K.ell_d(x, back_y(x) + 7, 5, 5) for x in range(236, 410, 18)]
SPOTTED += [K.ell_d(x, y, 6, 6) for x, y in ((366, 246), (392, 262), (360, 282), (386, 290), (352, 306))]

TAIL_LONG_D = D(tail_shape(TAIL_W + 34))
HEAD_TOP_D = D(AND(U(dilate(HEAD, 8), dilate(EARS, 8)), E(HX, HY - 66, 110, 44)))


def hg(el):
    return f'<g transform="{HEAD_TF}">{el}</g>'


MAP_WHITE = f'''      <rect x="-20" y="-20" width="560" height="460" fill="#cccccc"/>
      <path d="{D(LONG)}" fill="#c4c4c4"/>
      <path d="{D(dilate(U(TORSO, HAUNCH), 14))}" fill="url(#g-white-body)"/>
      <ellipse cx="290" cy="326" rx="120" ry="16" fill="#111"/>
      <ellipse cx="190" cy="270" rx="44" ry="52" fill="#1e1e1e"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <path d="{D(R_HEAD)}" fill="#d8d8d8"/>
      <path d="{HEAD_TOP_D}" fill="#f6f6f6"/>
      {hg('<ellipse cx="128" cy="206" rx="44" ry="32" fill="#8a8a8a"/><ellipse cx="272" cy="206" rx="44" ry="32" fill="#8a8a8a"/>'
          '<path d="M200,112 L230,206 L170,206 Z" fill="#767676"/><ellipse cx="200" cy="214" rx="46" ry="30" fill="#3a3a3a"/>')}
      <path d="{D(LEGS)}" fill="url(#g-white-legs)"/>
      <path d="{D(dilate(PAWS, 4))}" fill="#000"/>'''
WHITE_DEFS = '''<linearGradient id="g-white-body" gradientUnits="userSpaceOnUse" x1="0" y1="206" x2="0" y2="330">
      <stop offset="0" stop-color="#d6d6d6"/><stop offset="0.45" stop-color="#a6a6a6"/><stop offset="0.8" stop-color="#5a5a5a"/>
      <stop offset="1" stop-color="#141414"/></linearGradient>'''
MAP_POINT = f'''      <rect x="-20" y="-20" width="560" height="460" fill="#000"/>
      <path d="{D(LONG)}" fill="#0c0c0c"/>
      <path d="{D(HAUNCH)}" fill="#383838"/>
      <path d="{TAIL_LONG_D}" fill="#ffffff"/>
      <path d="{D(HEAD)}" fill="#3a3a3a"/>
      {hg(f'<path d="{K.EAR_L_D}" fill="#fff"/><path d="{K.EAR_R_D}" fill="#fff"/>'
          '<ellipse cx="200" cy="188" rx="72" ry="54" fill="#fff"/><ellipse cx="200" cy="146" rx="30" ry="38" fill="#d0d0d0"/>')}
      <path d="{D(LEGS)}" fill="url(#g-point-legs)"/>
      <path d="{D(dilate(PAWS, 4))}" fill="#fff"/>'''

SH_CHIN = AND(SUB(T(HEAD, 0, 10), HEAD), U(TORSO, LEGS))
SH_LEGS = AND(SUB(T(NEAR_LEGS, 6, 2), NEAR_LEGS), U(FAR_LEGS, TORSO))
SH_FAR = SUB(FAR_LEGS, NEAR_LEGS, TORSO)
SH_HAUNCH = AND(SUB(T(HAUNCH, 0, 6), HAUNCH), U(TORSO, LEGS))


def ruff_line():
    return K.ruff_line()


def main(out):
    s = dict(
        W=W, H=H, FW=W + 40, FH=H + 40,
        SIL_SHORT=D(SHORT), SIL_LONG=D(LONG),
        R_HEAD=D(R_HEAD), R_CHEST=D(R_CHEST), R_BODY=D(R_BODY), R_LEGS=D(R_LEGS), R_HIND=D(R_HIND), R_TAIL=D(R_TAIL),
        CLIP_CHIN=D(CLIP_CHIN), CLIP_LEGS_IN=D(CLIP_LEGS_IN), CLIP_HAUNCH_IN=D(CLIP_HAUNCH_IN),
        HEAD_TF=HEAD_TF, FACE=g(*K.FACE), FACE_THIN=g(*K.FACE_THIN),
        NECK_THIN=g(*NECK_THIN), NECK_THICK=g(*NECK_THICK), NECK_BROKEN=g(*NECK_BROKEN),
        LEG_BARS=g(*LEG_BARS), LEG_BARS_THIN=g(*LEG_BARS_THIN), HIND_BARS=g(*HIND_BARS),
        TAIL_D=TAIL_D, TAIL_SW=TAIL_W + 60, TAIL_RINGS=TAIL_RINGS, TAIL_RINGS_THIN=TAIL_RINGS_THIN,
        TIP_X=fmt(TIP_X), TIP_Y=fmt(TIP_Y), TIP_R=15,
        MACKEREL=g(*MACKEREL), BLOTCHED=g(*BLOTCHED), SPOTTED=g(*SPOTTED),
        MAP_WHITE=MAP_WHITE, MAP_POINT=MAP_POINT, EXTRA_DEFS=WHITE_DEFS,
        WHITE_LEGS_Y0=300, WHITE_LEGS_Y1=390, POINT_LEGS_Y0=300, POINT_LEGS_Y1=372,
        SHADOW=f'<ellipse id="shadow" cx="290" cy="{FLOOR}" rx="190" ry="11" fill="var(--shadow, #000)" opacity="0.1"/>',
        SHADE=D(U(SH_CHIN, SH_LEGS, SH_HAUNCH)), SHADE_FEET=D(SH_FAR),
        INNER_EAR_L=D(SUB(P(K.INNER_EAR_L_D), dilate(K.HEAD, 1))), INNER_EAR_R=D(SUB(P(K.INNER_EAR_R_D), dilate(K.HEAD, 1))),
        HEAD_D=K.HEAD_D, RUFF=ruff_line(),
        NEAR_LEGS_D=D(NEAR_LEGS), HAUNCH_LINE=D(HAUNCH),
    )
    t = open(os.path.join(HERE, 'cat.tmpl.svg')).read()
    for k, v in s.items():
        t = t.replace('{{' + k + '}}', str(v))
    assert '{{' not in t, t[t.index('{{'):t.index('{{') + 40]
    open(out, 'w').write(t)
    print('wrote', out, len(t))


if __name__ == '__main__':
    main(sys.argv[1])
