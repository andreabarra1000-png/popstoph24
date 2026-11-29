# -*- coding: utf-8 -*-
"""reel_engine_v3 — motore leggero per i reel di Pop Stop h24 (copia per il server, 29/11/2026).

Sprite premoltiplicati BGRA (numpy) composti con cv2.warpAffine su una finestra (ROI), disegno a
supercampionamento con PIL per i bordi lisci, rendering in 2 processi che passano i fotogrammi
grezzi a ffmpeg (un segmento per processo, poi concat -c copy).
"""
import functools
import math
import multiprocessing as mp
import os
import subprocess

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
FONT_DIR = os.environ.get('REEL_FONTS', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fonts'))
FONT_T = os.path.join(FONT_DIR, 'LilitaOne-Regular.ttf')      # titoli
FONT_B = os.path.join(FONT_DIR, 'Rubik[wght].ttf')            # testo
TURQ = (10, 140, 143); TURQ_L = (40, 205, 205); TURQ_D = (6, 70, 72)
YEL = (255, 206, 46); NAVY = (24, 22, 58); WHITE = (255, 255, 255); AZZ = (24, 150, 215)

cv2.setNumThreads(1)


def bgr(c):
    return (int(c[2]), int(c[1]), int(c[0]))


@functools.lru_cache(maxsize=None)
def font(path, size, wght=None):
    f = ImageFont.truetype(path, int(round(size)))
    if wght:
        try:
            f.set_variation_by_axes([wght])
        except Exception:
            pass
    return f


def clamp(x, a=0.0, b=1.0):
    return a if x < a else b if x > b else x


def ease(t):
    t = clamp(t); return 1 - (1 - t) ** 3


def ease_io(t):
    t = clamp(t); return 3 * t * t - 2 * t ** 3


def back(t, c=1.7):
    t = clamp(t); return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2


def lerp(a, b, t):
    return a + (b - a) * t


class Sprite:
    __slots__ = ('pm', 'w', 'h', 'ax', 'ay', 'mips')

    def __init__(self, pm, ax=None, ay=None):
        self.pm = pm
        self.h, self.w = pm.shape[:2]
        self.ax = self.w / 2.0 if ax is None else float(ax)
        self.ay = self.h / 2.0 if ay is None else float(ay)
        self.mips = {0: pm}

    def level(self, L):
        if L not in self.mips:
            self.mips[L] = cv2.resize(self.pm, (max(1, self.w >> L), max(1, self.h >> L)), interpolation=cv2.INTER_AREA)
        return self.mips[L]


def sprite_from_pil(im, ss=1, ax=None, ay=None):
    if ss > 1:
        im = im.resize((im.width // ss, im.height // ss), Image.LANCZOS)
    a = np.asarray(im.convert('RGBA')).astype(np.uint16)
    al = a[..., 3:4]
    pm = np.empty(a.shape, np.uint8)
    pm[..., :3] = ((a[..., :3] * al + 127) // 255)[..., ::-1]
    pm[..., 3:4] = al
    return Sprite(pm, ax, ay)


class SD:
    """Disegno a supercampionamento: tutte le coordinate sono in pixel finali."""

    def __init__(self, w, h, ss=3, bg=(0, 0, 0, 0), im=None):
        self.w, self.h, self.ss = w, h, ss
        self.im = im if im is not None else Image.new('RGBA', (int(w * ss), int(h * ss)), bg)
        self.d = ImageDraw.Draw(self.im, 'RGBA')

    def _b(self, box):
        s = self.ss
        return [box[0] * s, box[1] * s, box[2] * s, box[3] * s]

    def _p(self, pts):
        s = self.ss
        return [(x * s, y * s) for x, y in pts]

    def rect(self, box, fill=None, outline=None, width=0):
        self.d.rectangle(self._b(box), fill=fill, outline=outline, width=int(width * self.ss))

    def rrect(self, box, r, fill=None, outline=None, width=0):
        self.d.rounded_rectangle(self._b(box), r * self.ss, fill=fill, outline=outline, width=int(width * self.ss))

    def ell(self, box, fill=None, outline=None, width=0):
        self.d.ellipse(self._b(box), fill=fill, outline=outline, width=int(width * self.ss))

    def poly(self, pts, fill=None):
        self.d.polygon(self._p(pts), fill=fill)

    def line(self, pts, fill, width):
        self.d.line(self._p(pts), fill=fill, width=max(1, int(width * self.ss)), joint='curve')

    def text(self, xy, s, path, size, fill, anchor='mm', wght=None, stroke=0, stroke_fill=None):
        f = font(path, size * self.ss, wght)
        self.d.text((xy[0] * self.ss, xy[1] * self.ss), s, font=f, fill=fill, anchor=anchor,
                    stroke_width=int(stroke * self.ss), stroke_fill=stroke_fill)

    def sprite(self, ax=None, ay=None):
        return sprite_from_pil(self.im, self.ss, ax, ay)


def text_sprite(s, path, size, fill, stroke=0, stroke_fill=None, wght=None, pad=10, ss=2):
    f = font(path, size * ss, wght)
    tmp = ImageDraw.Draw(Image.new('RGBA', (4, 4)))
    l, t, r, b = tmp.textbbox((0, 0), s, font=f, anchor='ls', stroke_width=int(stroke * ss))
    w = int(math.ceil((r - l) / ss)) + pad * 2
    h = int(math.ceil((b - t) / ss)) + pad * 2
    sd = SD(w, h, ss)
    sd.d.text(((-l / ss + pad) * ss, (-t / ss + pad) * ss), s, font=f, fill=fill, anchor='ls',
              stroke_width=int(stroke * ss), stroke_fill=stroke_fill)
    return sd.sprite()


def title_box(lines, ss=2, fillc=NAVY, outline=WHITE, minw=0):
    """Il riquadro dei titoli della serie: fondo blu notte, bordo bianco, ombra. lines = [(testo, corpo, colore)]."""
    tmp = ImageDraw.Draw(Image.new('RGBA', (4, 4)))
    meas = []
    for tx, sz, col in lines:
        f = font(FONT_T, sz * ss)
        l, t, r, b = tmp.textbbox((0, 0), tx, font=f, anchor='ls')
        meas.append(((r - l) / ss, (b - t) / ss, t / ss))
    hs = [m[1] + 22 for m in meas]
    bw = max(max(m[0] for m in meas) + 100, minw)
    bh = sum(hs) + 50
    w, h = int(bw + 40), int(bh + 44)
    sd = SD(w, h, ss)
    x0, y0 = 20, 20
    sd.rrect((x0 + 8, y0 + 14, x0 + bw + 8, y0 + bh + 14), 34, fill=(0, 0, 0, 120))
    sd.rrect((x0, y0, x0 + bw, y0 + bh), 34, fill=fillc + (255,), outline=outline, width=7)
    yy = y0 + 25
    for (tx, sz, col), m, hh in zip(lines, meas, hs):
        cy = yy + hh / 2
        base = cy - m[1] / 2 - m[2]
        sd.d.text((w / 2 * ss, base * ss), tx, font=font(FONT_T, sz * ss), fill=col, anchor='ms')
        yy += hh
    return sd.sprite()


def glow_sprite(r, color, power=2.2, k=1.0):
    n = int(r * 2)
    yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    d = np.sqrt((xx - r) ** 2 + (yy - r) ** 2) / r
    f = np.clip(1 - d, 0, 1) ** power * k
    pm = np.zeros((n, n, 4), np.uint8)
    for i, c in enumerate((color[2], color[1], color[0])):
        pm[..., i] = np.clip(f * c, 0, 255).astype(np.uint8)
    pm[..., 3] = np.clip(f * 255, 0, 255).astype(np.uint8)
    return Sprite(pm)


def _M(spr, x, y, s, rot, flip, sy=None):
    sx = s
    sy = s if sy is None else sy
    c = math.cos(math.radians(rot)); sn = math.sin(math.radians(rot))
    fx = -1.0 if flip else 1.0
    a11, a12, a21, a22 = c * sx * fx, -sn * sy, sn * sx * fx, c * sy
    tx = x - (a11 * spr.ax + a12 * spr.ay)
    ty = y - (a21 * spr.ax + a22 * spr.ay)
    return np.array([[a11, a12, tx], [a21, a22, ty]], np.float64)


def _roi(spr, M):
    w, h = spr.w, spr.h
    cs = np.array([[0, 0, 1], [w, 0, 1], [0, h, 1], [w, h, 1]], np.float64) @ M.T
    x0 = max(0, int(math.floor(cs[:, 0].min())) - 1); x1 = min(W, int(math.ceil(cs[:, 0].max())) + 1)
    y0 = max(0, int(math.floor(cs[:, 1].min())) - 1); y1 = min(H, int(math.ceil(cs[:, 1].max())) + 1)
    if x1 <= x0 or y1 <= y0:
        return None
    sc = math.sqrt(abs(M[0, 0] * M[1, 1] - M[0, 1] * M[1, 0]))
    L = 0
    while sc < 0.55 and L < 3:
        sc *= 2; L += 1
    M2 = M.copy()
    if L:
        M2[:, :2] *= (2 ** L)
    M2[0, 2] -= x0; M2[1, 2] -= y0
    src = cv2.warpAffine(spr.level(L), M2, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR,
                         borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0))
    return x0, y0, x1, y1, src


def _over(frame, r, a):
    x0, y0, x1, y1, src = r
    s16 = src.astype(np.uint16)
    if a < 0.999:
        s16 = (s16 * int(round(a * 255)) + 127) // 255
    dst = frame[y0:y1, x0:x1]
    out = s16[..., :3] + (dst.astype(np.uint16) * (255 - s16[..., 3:4]) + 127) // 255
    dst[:] = np.minimum(out, 255).astype(np.uint8)


def blit(frame, spr, x, y, s=1.0, rot=0.0, a=1.0, flip=False, sy=None):
    if a <= 0.003 or s <= 0.001:
        return
    r = _roi(spr, _M(spr, x, y, s, rot, flip, sy))
    if r is not None:
        _over(frame, r, a)


def blit_add(frame, spr, x, y, s=1.0, a=1.0):
    if a <= 0.003 or s <= 0.001:
        return
    r = _roi(spr, _M(spr, x, y, s, 0.0, False))
    if r is None:
        return
    x0, y0, x1, y1, src = r
    add = (src[..., :3].astype(np.uint16) * int(round(a * 255)) + 127) // 255
    dst = frame[y0:y1, x0:x1]
    dst[:] = np.minimum(dst.astype(np.uint16) + add, 255).astype(np.uint8)


def overlay_rgba(frame, color, a):
    if a <= 0.003:
        return
    c = np.array(bgr(color), np.float32)
    frame[:] = (frame.astype(np.float32) * (1 - a) + c * a).astype(np.uint8)


CRF = int(os.environ.get('REEL_CRF', '16'))


def _worker(frame_fn, a, b, path):
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', '%dx%d' % (W, H),
           '-r', str(FPS), '-i', '-', '-an',
           '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
           '-c:v', 'libx264', '-preset', 'medium', '-crf', str(CRF),
           '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
           '-x264-params', 'keyint=30:min-keyint=30:scenecut=0', path + '.part.mp4']
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(a, b):
        p.stdin.write(frame_fn(i).tobytes())
    p.stdin.close()
    rc = p.wait()
    if rc == 0:
        os.replace(path + '.part.mp4', path)
    os._exit(rc)


def render_video(frame_fn, n, out_mp4, workdir, workers=2):
    os.makedirs(workdir, exist_ok=True)
    bounds = [round(n * k / workers) for k in range(workers + 1)]
    ctx = mp.get_context('fork')
    procs, segs = [], []
    for k in range(workers):
        seg = os.path.join(workdir, 'seg%d.mp4' % k)
        if os.path.exists(seg):
            os.remove(seg)
        segs.append(seg)
        pr = ctx.Process(target=_worker, args=(frame_fn, bounds[k], bounds[k + 1], seg))
        pr.start(); procs.append(pr)
    for pr in procs:
        pr.join()
        if pr.exitcode != 0:
            raise RuntimeError('worker fallito: %s' % pr.exitcode)
    lst = os.path.join(workdir, 'list.txt')
    with open(lst, 'w') as f:
        for s in segs:
            f.write("file '%s'\n" % s)
    tmp = out_mp4 + '.part.mp4'
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst,
                           '-c', 'copy', tmp])
    os.replace(tmp, out_mp4)
