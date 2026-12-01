"""Grayscale fur-and-shading map for approach B.

The map is blended over the flat colour layers with mix-blend-mode: hard-light, so
50 % grey leaves the coat colour as it is, darker values multiply it down and lighter
values screen it up. It holds:
  - form shading: each body part is a dome (height from its distance transform), lit
    from the upper left, composited back to front;
  - contact shadows where a part sits in front of another;
  - fur: line-integral convolution of white noise along the fur direction field of
    the pose, with sparse longer strands.
The result is encoded as a small grayscale WebP and embedded as a data URI.
"""
import base64
import io
import math
import os

import numpy as np
import skia
from PIL import Image
from scipy import ndimage

SCALE = 1.5


def to_skia(path):
    sp = skia.Path()
    cur = None
    for verb, pts in path:
        v = verb.name
        if v == 'MOVE':
            sp.moveTo(*pts[0])
        elif v == 'LINE':
            sp.lineTo(*pts[0])
        elif v == 'QUAD':
            sp.quadTo(*pts[0], *pts[1])
        elif v == 'CUBIC':
            sp.cubicTo(*pts[0], *pts[1], *pts[2])
        elif v == 'CLOSE':
            sp.close()
    return sp


def raster(path, w, h, s):
    surf = skia.Surface(w, h)
    c = surf.getCanvas()
    c.clear(skia.ColorBLACK)
    c.scale(s, s)
    c.drawPath(to_skia(path), skia.Paint(Color=skia.ColorWHITE, AntiAlias=True))
    a = surf.makeImageSnapshot().toarray()[:, :, 0].astype(np.float32) / 255
    return a


def make(G, cache=None, scale=SCALE, quality=62):
    w, h = int(G.W * scale), int(G.H * scale)
    rng = np.random.default_rng(5)
    light = np.array([-0.45, -0.6, 0.66])
    light /= np.linalg.norm(light)
    flat = light[2]

    shade = np.zeros((h, w), np.float32)
    masks = []
    for name, path in G.PARTS:
        m = raster(path, w, h, scale)
        masks.append(m)
        soft = getattr(G, 'SOFT_TOP', {}).get(name)
        if soft:
            y0 = path.bounds[1] * scale
            ramp = np.clip((np.arange(h)[:, None] - y0) / (soft * scale), 0, 1).astype(np.float32)
            m = m * ramp
        d = ndimage.distance_transform_edt(m > 0.5)
        r = max(d.max(), 1)
        hgt = np.sqrt(np.clip(d / r, 0, 1)) * r * (0.45 if name == 'ears' else 0.9)
        hgt = ndimage.gaussian_filter(hgt, 2.0 * scale)
        gy, gx = np.gradient(hgt)
        nz = np.ones_like(gx)
        n = np.sqrt(gx * gx + gy * gy + nz)
        lam = (-gx * light[0] - gy * light[1] + nz * light[2]) / n
        s = lam - flat
        if name in getattr(G, 'FAR', ()):
            s = s - 0.35
        shade = shade * (1 - m) + s * m

    # contact shadows: each part darkens what lies behind it just below / right of it
    occ = np.zeros((h, w), np.float32)
    behind = np.zeros((h, w), np.float32)
    for (name, _), m in zip(G.PARTS, masks):
        if behind.any() and name != 'ears':
            sh = ndimage.shift(m, (6 * scale, 3 * scale), order=1)
            sh = ndimage.gaussian_filter(sh, 4 * scale)
            occ = np.maximum(occ, sh * (1 - m) * behind)
        behind = np.maximum(behind, m)
        occ *= (1 - m)

    # fur direction field (computed coarse, then upsampled)
    step = 4
    ys, xs = np.mgrid[0:h:step, 0:w:step]
    vx = np.zeros(xs.shape, np.float32)
    vy = np.zeros(xs.shape, np.float32)
    ln = np.zeros(xs.shape, np.float32)
    for j in range(xs.shape[0]):
        for i in range(xs.shape[1]):
            x, y = xs[j, i] / scale, ys[j, i] / scale
            vx[j, i], vy[j, i] = G.fur_dir(x, y)
            ln[j, i] = G.fur_len(x, y)
    zoom = (h / vx.shape[0], w / vx.shape[1])
    vx = ndimage.zoom(vx, zoom, order=1)[:h, :w]
    vy = ndimage.zoom(vy, zoom, order=1)[:h, :w]
    ln = ndimage.zoom(ln, zoom, order=1)[:h, :w]
    nrm = np.sqrt(vx * vx + vy * vy) + 1e-6
    vx, vy = vx / nrm, vy / nrm

    # line integral convolution of noise along the field
    noise = rng.random((h, w)).astype(np.float32)
    strands = (rng.random((h, w)) > 0.985).astype(np.float32)
    noise = noise * 0.7 + strands * 1.2
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    acc = noise.copy()
    wsum = np.ones_like(noise)
    nsteps = 12
    for sign in (1, -1):
        px, py = xx.copy(), yy.copy()
        for k in range(1, nsteps + 1):
            fx = ndimage.map_coordinates(vx, [py, px], order=1, mode='nearest')
            fy = ndimage.map_coordinates(vy, [py, px], order=1, mode='nearest')
            dl = ln * scale / nsteps * 0.9
            px += sign * fx * dl
            py += sign * fy * dl
            wk = 1 - k / (nsteps + 1)
            acc += wk * ndimage.map_coordinates(noise, [py, px], order=1, mode='reflect')
            wsum += wk
    lic = acc / wsum
    lic = (lic - lic.mean()) / (lic.std() + 1e-6)
    # fine grain: a little crisp per-pixel noise along with the streaks
    fur = lic * 0.085

    long_m = raster(G.LONG, w, h, scale)
    val = 0.5 + shade * 0.42 + fur - occ * 0.3
    val = np.clip(val, 0.02, 0.98)
    val = val * long_m + 0.5 * (1 - long_m)
    img = Image.fromarray((val * 255).astype(np.uint8), 'L')
    if cache:
        img.save(cache.replace('.webp', '.png'))
    buf = io.BytesIO()
    img.save(buf, 'WEBP', quality=quality, method=6)
    data = buf.getvalue()
    print('fur map', w, 'x', h, len(data), 'bytes webp')
    return 'data:image/webp;base64,' + base64.b64encode(data).decode()
