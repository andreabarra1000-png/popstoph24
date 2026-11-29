# -*- coding: utf-8 -*-
"""Reel automatici di Pop Stop h24 fatti dal server quando Claude non c'è (29/11/2026).

Uso: python3 reel_auto.py <formato> <dati.json> <out_dir> [preview t1,t2,...]
formati: classifica (top 5 della settimana), ieri (top 5 di ieri), ricarica (appena ricaricato),
         ultimi (ultimi pezzi), notte (sono le 3 di notte...).
dati.json = {"prodotti": [nomi], "immagini": {nome: percorso png}}
Scrive out_dir/video.mp4 (1080x1920, 15 s, senza audio) e out_dir/cover.jpg.
Regole fisse: niente prezzi, niente volti, niente marchi disegnati (solo le foto dei prodotti del menu).
"""
import json
import math
import os
import random
import sys

import cv2
import numpy as np
from PIL import Image

import eng
from eng import W, H, FPS, TURQ, TURQ_L, TURQ_D, YEL, NAVY, WHITE, FONT_T, FONT_B, SD, blit, blit_add, ease, back, lerp, clamp

HERE = os.path.dirname(os.path.abspath(__file__))
DUR = 15.0
N = int(DUR * FPS)
ROSSO = (240, 70, 60)


# ------------------------------------------------------------------ pezzi grafici
def build_bg(notte=False):
    yy = np.linspace(0, 1, H)[:, None]
    if notte:
        top, bot = np.array([18, 16, 44]), np.array([8, 60, 70])
    else:
        top, bot = np.array(TURQ_D), np.array(TURQ)
    grad = (top[None, None, :] * (1 - yy[..., None]) + bot[None, None, :] * yy[..., None])
    img = np.repeat(grad, W, axis=1).astype(np.float32)
    # strisce diagonali leggere come il podio del sito
    xx = np.arange(W)[None, :]
    yv = np.arange(H)[:, None]
    stripe = (((xx + yv) // 90) % 2 == 0)
    img[stripe] = img[stripe] * 0.92 + 255 * 0.03
    rng = random.Random(7)
    for _ in range(140 if notte else 60):
        x, y, r = rng.randint(0, W - 1), rng.randint(0, H - 1), rng.choice([1, 1, 2, 3])
        c = 255 if notte else 230
        cv2.circle(img, (x, y), r, (c, c, c), -1, lineType=cv2.LINE_AA)
    return np.clip(img[..., ::-1], 0, 255).astype(np.uint8)  # RGB -> BGR


def pop_sprite(h=430):
    svg = os.path.join(HERE, 'pop.png')
    im = Image.open(svg).convert('RGBA')
    im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
    return eng.sprite_from_pil(im, 1, im.width / 2, im.height)


def card_sprite(nome, img_path, size=520):
    sd = SD(size + 40, size + 40, 2)
    sd.rrect((26, 30, size + 26, size + 30), 46, fill=(0, 0, 0, 110))
    sd.rrect((14, 14, size + 14, size + 14), 46, fill=(255, 255, 255, 255), outline=NAVY + (255,), width=8)
    base = sd.im
    if img_path and os.path.exists(img_path):
        try:
            p = Image.open(img_path).convert('RGBA')
            arr = np.asarray(p).astype(np.int16)
            pieno = (arr[..., 3] > 20) & (arr[..., :3].min(axis=2) < 235)   # niente bordo bianco
            ys, xs = np.nonzero(pieno)
            if len(xs):
                m = 6
                p = p.crop((max(0, xs.min() - m), max(0, ys.min() - m), min(p.width, xs.max() + m), min(p.height, ys.max() + m)))
            pad = 48
            s = (size - pad * 2) * 2
            k = min(s / p.width, s / p.height)
            p = p.resize((max(1, int(p.width * k)), max(1, int(p.height * k))), Image.LANCZOS)
            base.alpha_composite(p, (int((14 + size / 2) * 2 - p.width / 2), int((14 + size / 2) * 2 - p.height / 2)))
        except Exception:
            img_path = None
    if not img_path:
        sd.ell((14 + size / 2 - 150, 14 + size / 2 - 150, 14 + size / 2 + 150, 14 + size / 2 + 150), fill=TURQ_L + (255,))
        sd.text((14 + size / 2, 14 + size / 2), (nome[:1] or '?').upper(), FONT_T, 200, WHITE + (255,))
    return sd.sprite()


def wrap(s, n=20):
    parole, righe, cur = s.split(), [], ''
    for p in parole:
        if len(cur) + len(p) + 1 > n and cur:
            righe.append(cur); cur = p
        else:
            cur = (cur + ' ' + p).strip()
    if cur:
        righe.append(cur)
    return righe[:2]


def name_sprite(nome, size=62):
    righe = wrap(nome, 18)
    sps = [eng.text_sprite(r, FONT_T, size, WHITE + (255,), stroke=7, stroke_fill=NAVY + (255,)) for r in righe]
    w = max(s.w for s in sps); h = sum(s.h for s in sps)
    canvas = np.zeros((h, w, 4), np.uint8)
    y = 0
    for s in sps:
        x = (w - s.w) // 2
        canvas[y:y + s.h, x:x + s.w] = s.pm
        y += s.h
    return eng.Sprite(canvas)


def badge_sprite(txt, col=YEL, r=96, size=96, txtcol=NAVY):
    sd = SD(r * 2 + 20, r * 2 + 20, 3)
    sd.ell((14, 16, r * 2 + 14, r * 2 + 16), fill=(0, 0, 0, 110))
    sd.ell((8, 8, r * 2 + 8, r * 2 + 8), fill=col + (255,), outline=NAVY + (255,), width=7)
    sd.text((r + 8, r + 10), txt, FONT_T, size, txtcol + (255,))
    return sd.sprite()


def pill_sprite(txt, fill=YEL, col=NAVY, size=54):
    t = eng.text_sprite(txt, FONT_T, size, col + (255,))
    sd = SD(t.w + 70, t.h + 36, 2)
    sd.rrect((6, 10, t.w + 64, t.h + 34), (t.h + 24) / 2, fill=(0, 0, 0, 100))
    sd.rrect((0, 0, t.w + 58, t.h + 26), (t.h + 26) / 2, fill=fill + (255,), outline=NAVY + (255,), width=5)
    s = sd.sprite()
    pm = s.pm.copy()
    y0, x0 = 13 - 0, 29
    reg = pm[y0:y0 + t.h, x0:x0 + t.w]
    a = t.pm[..., 3:4].astype(np.uint16)
    reg[:] = np.minimum(t.pm.astype(np.uint16) + (reg.astype(np.uint16) * (255 - a) + 127) // 255, 255).astype(np.uint8)
    return eng.Sprite(pm)


def end_card():
    return eng.title_box([('APERTO H24', 92, YEL), ('Viale Marconi 79/81 - Casavatore', 46, WHITE),
                          ('Consegna a domicilio sulle app', 46, TURQ_L)], minw=860)


# ------------------------------------------------------------------ scena
class Scena:
    def __init__(self, formato, prodotti, immagini):
        self.f = formato
        self.notte = formato == 'notte'
        self.bg = build_bg(self.notte)
        self.pop = pop_sprite()
        self.endc = end_card()
        self.site = pill_sprite('popstoph24.it', WHITE, NAVY, 48)
        titoli = {
            'classifica': [('TOP 5', 120, YEL), ('DELLA SETTIMANA', 64, WHITE)],
            'ieri': [('I PIÙ PRESI', 96, YEL), ('DI IERI', 70, WHITE)],
            'ricarica': [('APPENA', 70, WHITE), ('RICARICATO!', 104, YEL)],
            'ultimi': [('ULTIMI', 110, YEL), ('PEZZI!', 96, WHITE)],
            'notte': [('SONO LE 3', 104, YEL), ('DI NOTTE...', 80, WHITE)],
        }[formato]
        self.title = eng.title_box(titoli, minw=760)
        n = 5 if formato in ('classifica', 'ieri') else 6 if formato in ('ricarica', 'ultimi') else 4
        self.prod = prodotti[:n]
        self.cards = [card_sprite(p, immagini.get(p)) for p in self.prod]
        self.names = [name_sprite(p) for p in self.prod]
        self.small = [name_sprite(p, 40) for p in self.prod]
        self.ranks = [badge_sprite('#%d' % (i + 1)) for i in range(len(self.prod))]
        self.red = pill_sprite('ULTIMI', ROSSO, WHITE, 40)
        self.fresh = pill_sprite('FRESCO!', TURQ_L, NAVY, 40)
        self.closed = eng.title_box([('tutto chiuso.', 78, WHITE)], fillc=(40, 40, 60))
        self.open = eng.title_box([('tranne uno.', 92, YEL)])
        self.glow = eng.glow_sprite(260, (255, 220, 90))
        sd = SD(200, 200, 3)
        sd.ell((20, 20, 180, 180), fill=(255, 236, 160, 255))
        sd.ell((70, 50, 105, 85), fill=(240, 214, 130, 255)); sd.ell((115, 110, 150, 145), fill=(240, 214, 130, 255))
        self.moon = sd.sprite()
        self.best = pill_sprite('IL PIÙ PRESO!', YEL, NAVY, 52)
        rng = random.Random(11)
        self.conf = [(rng.uniform(-1, 1), rng.uniform(-1.4, -0.4), rng.choice([YEL, TURQ_L, WHITE, ROSSO]), rng.uniform(6, 12)) for _ in range(70)]
        self.T_END = 12.3

    # POP che balla a tempo (120 BPM)
    def draw_pop(self, fr, t, x=890, y=1880, s=1.0):
        beat = (t * 2) % 1
        hop = abs(math.sin(math.pi * beat)) * 26
        sq = 1 + 0.05 * math.cos(2 * math.pi * beat)
        blit(fr, self.pop, x, y - hop, s, rot=math.sin(t * 4) * 4, sy=s * sq)

    def draw_title(self, fr, t, y=300):
        k = back((t + 0.2) / 0.5)
        if t > self.T_END - 0.3:
            k *= 1 - ease((t - (self.T_END - 0.3)) / 0.3)
        blit(fr, self.title, W / 2, y + math.sin(t * 3) * 6, max(0.001, 1.2 * k))

    def countdown(self, fr, t):
        n = len(self.prod)
        t0, slot = 1.2, (self.T_END - 1.2 - 2.4) / max(1, n)
        order = list(range(n - 1, -1, -1))
        for k, i in enumerate(order):
            a = t0 + k * slot
            b = a + slot
            if not (a <= t < b + 0.35):
                continue
            u = (t - a)
            xin = lerp(W + 400, W / 2, ease(u / 0.35))
            if t > b:
                xin = lerp(W / 2, -500, ease((t - b) / 0.35))
            sc = 1.0 if i else 1.08 + 0.03 * math.sin(t * 10)
            blit(fr, self.cards[i], xin, 1000, sc, rot=math.sin(u * 6) * 2)
            blit(fr, self.ranks[i], xin - 250, 760, back(u / 0.3))
            blit(fr, self.names[i], xin, 1380, 1.0)
            if i == 0:
                self.confetti(fr, u, 1000)
                blit(fr, self.best, xin, 640, back((u - 0.25) / 0.3))
        # riepilogo
        r0 = t0 + n * slot + 0.3
        if t >= r0:
            for j in range(n):
                v = ease((t - r0 - j * 0.12) / 0.3)
                if v <= 0:
                    continue
                y = 620 + j * 175
                out = 1 - ease((t - self.T_END + 0.2) / 0.3)
                blit(fr, self.cards[j], lerp(-200, 210, v), y, 0.3 * out + 0.001)
                blit(fr, self.ranks[j], lerp(-200, 120, v), y - 50, 0.45 * out + 0.001)
                spr = self.small[j]
                blit(fr, spr, lerp(-400, 330 + spr.w / 2, v), y, out + 0.001)

    def confetti(self, fr, u, cy):
        if u < 0 or u > 1.8:
            return
        for vx, vy, col, r in self.conf:
            x = W / 2 + vx * 900 * u
            y = cy + vy * 1300 * u + 1500 * u * u
            if 0 <= x < W and 0 <= y < H:
                cv2.circle(fr, (int(x), int(y)), int(r), eng.bgr(col), -1, lineType=cv2.LINE_AA)

    def grid(self, fr, t, tag):
        n = len(self.prod)
        cols = 3
        for i in range(n):
            a = 1.3 + i * 0.45
            if t < a:
                continue
            u = t - a
            cx = 200 + (i % cols) * 340
            cy = 720 + (i // cols) * 520
            out = 1 - ease((t - self.T_END + 0.25) / 0.3)
            sc = 0.52 * back(u / 0.35) * out
            sh = math.sin(t * 18 + i) * 3 if self.f == 'ultimi' else math.sin(t * 2 + i) * 2
            blit(fr, self.cards[i], cx, cy, max(0.001, sc), rot=sh)
            blit(fr, self.small[i], cx, cy + 190, max(0.001, 0.9 * out * clamp(u / 0.3)))
            blit(fr, tag, cx, cy - 165, max(0.001, back((u - 0.3) / 0.3) * out), rot=-6)

    def night(self, fr, t):
        # luna con alone, presente dal primo fotogramma
        blit_add(fr, self.glow, 860, 560, 0.9, a=0.35)
        blit(fr, self.moon, 860, 560, 1 + 0.02 * math.sin(t * 2))
        if 1.0 <= t < 4.6:
            blit(fr, self.closed, W / 2, 760, back((t - 1.0) / 0.4))
        if 4.6 <= t < self.T_END:
            k = ease((t - 4.6) / 0.5) * (1 - ease((t - self.T_END + 0.3) / 0.3))
            blit_add(fr, self.glow, W / 2, 1000, 2.2 * k, a=0.55 * k)
            blit(fr, self.open, W / 2, 760, max(0.001, back((t - 4.6) / 0.4) * (1 - ease((t - self.T_END + 0.3) / 0.3))))
        for i in range(len(self.prod)):
            a = 5.6 + i * 0.45
            if t < a:
                continue
            u = t - a
            out = 1 - ease((t - self.T_END + 0.25) / 0.3)
            x = 260 + (i % 2) * 360
            y = lerp(1900, 1080 + (i // 2) * 340, ease(u / 0.5)) + math.sin(t * 3 + i) * 10
            blit(fr, self.cards[i], x, y, 0.52 * out + 0.001, rot=math.sin(t * 2 + i) * 3)

    def frame(self, i):
        t = i / FPS
        fr = self.bg.copy()
        if self.f in ('classifica', 'ieri'):
            self.draw_title(fr, t, 300)
            self.countdown(fr, t)
        elif self.f == 'ricarica':
            self.draw_title(fr, t); self.grid(fr, t, self.fresh)
        elif self.f == 'ultimi':
            self.draw_title(fr, t); self.grid(fr, t, self.red)
        else:
            self.draw_title(fr, t); self.night(fr, t)
        if t >= self.T_END:
            u = t - self.T_END
            blit(fr, self.endc, W / 2, 620, 1.15 * back(u / 0.45))
            blit(fr, self.site, W / 2, 900, back((u - 0.3) / 0.4))
            self.draw_pop(fr, t, W / 2, 1640, 1.35 + 0.05 * math.sin(t * 6))
            self.confetti(fr, u, 1300)
        else:
            self.draw_pop(fr, t)
        if t > DUR - 0.25:  # lampo di chiusura (loop)
            eng.overlay_rgba(fr, WHITE, ease((t - DUR + 0.25) / 0.25) * 0.8)
        return fr


def main():
    formato, dati, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
    os.makedirs(out, exist_ok=True)
    sc = Scena(formato, dati['prodotti'], dati.get('immagini', {}))
    if len(sys.argv) > 4 and sys.argv[4] == 'preview':
        ts = [float(x) for x in sys.argv[5].split(',')]
        fr = [cv2.resize(sc.frame(int(t * FPS)), (360, 640)) for t in ts]
        while len(fr) % 4:
            fr.append(np.zeros_like(fr[0]))
        rows = [np.hstack(fr[k:k + 4]) for k in range(0, len(fr), 4)]
        cv2.imwrite(os.path.join(out, 'sheet.jpg'), np.vstack(rows))
        return
    eng.render_video(sc.frame, N, os.path.join(out, 'video.mp4'), os.path.join(out, 'tmp'))
    cov = sc.frame(int((sc.T_END - 2.0) * FPS)) if formato in ('classifica', 'ieri') else sc.frame(int(9 * FPS))
    cv2.imwrite(os.path.join(out, 'cover.jpg'), cov, [cv2.IMWRITE_JPEG_QUALITY, 90])


if __name__ == '__main__':
    main()
