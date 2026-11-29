# -*- coding: utf-8 -*-
"""Musica originale sintetizzata per i reel automatici (120 BPM, 15 s). Uso: python3 audio_auto.py <formato> <out.wav>"""
import sys
import numpy as np
from scipy.io import wavfile

SR, DUR, BPM = 44100, 15.0, 120
N = int(SR * DUR)
t = np.arange(N) / SR
beat = 60 / BPM
rng = np.random.default_rng(29)


def env(n, a=0.005, d=0.25):
    x = np.arange(n) / SR
    return np.minimum(1, x / a) * np.exp(-x / d)


def add(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N:
        return
    sig = sig[:N - i]
    buf[0, i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    buf[1, i:i + len(sig)] += sig * gain * (1 + min(0, pan))


def kick():
    n = int(0.35 * SR); x = np.arange(n) / SR
    f = 50 + 110 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)


def clap():
    n = int(0.2 * SR)
    return rng.normal(0, 1, n) * env(n, 0.001, 0.05) * 0.6


def hat():
    n = int(0.06 * SR)
    return np.diff(rng.normal(0, 1, n + 1)) * env(n, 0.001, 0.015) * 0.35


def tone(f, dur, d=0.3, kind='sq'):
    n = int(dur * SR); x = np.arange(n) / SR
    ph = 2 * np.pi * f * x
    w = np.sign(np.sin(ph)) * 0.35 + np.sin(ph) * 0.65 if kind == 'sq' else np.sin(ph) + 0.3 * np.sin(2 * ph)
    return w * env(n, 0.004, d)


def blip(f):
    n = int(0.18 * SR); x = np.arange(n) / SR
    return np.sin(2 * np.pi * (f + 900 * x) * x) * env(n, 0.002, 0.07)


def main():
    formato, out = sys.argv[1], sys.argv[2]
    buf = np.zeros((2, N))
    notte = formato == 'notte'
    prog = [(57, 64), (53, 60), (48, 55), (55, 62)] if not notte else [(57, 64), (52, 59), (53, 60), (55, 62)]
    mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
    nb = int(DUR / beat)
    for b in range(nb):
        at = b * beat
        bar = (b // 4) % 4
        if not (notte and at < 4.6):
            add(buf, kick(), at, 0.9)
            if b % 2 == 1:
                add(buf, clap(), at, 0.5)
        for h in range(2):
            add(buf, hat(), at + h * beat / 2, 0.5, pan=0.3 if h else -0.3)
        root = prog[bar][0] - 24
        add(buf, tone(mtof(root), beat * 0.9, 0.35, 'sine'), at, 0.45)
        if b % 2 == 0:
            for k, m in enumerate((prog[bar][0], prog[bar][1], prog[bar][0] + 4)):
                add(buf, tone(mtof(m), beat * 1.8, 0.6), at, 0.08, pan=(k - 1) * 0.4)
    # melodia leggera
    mel = [76, 79, 81, 79, 76, 74, 72, 74]
    for k in range(int(DUR / (beat / 2))):
        if k % 3 == 2:
            continue
        add(buf, tone(mtof(mel[k % len(mel)]), beat / 2, 0.12), k * beat / 2, 0.06, pan=0.2)
    # blip sugli ingressi (stessi tempi della scena)
    if formato in ('classifica', 'ieri'):
        slot = (12.3 - 1.2 - 2.4) / 5
        for k in range(5):
            add(buf, blip(700 + k * 120), 1.2 + k * slot, 0.4)
    elif formato in ('ricarica', 'ultimi'):
        for k in range(6):
            add(buf, blip(800 + k * 90), 1.3 + k * 0.45, 0.35)
    else:
        add(buf, blip(500), 1.6, 0.4); add(buf, blip(1100), 4.6, 0.5)
    # finale
    add(buf, blip(1400), 12.3, 0.5)
    for m in (69, 73, 76, 81):
        add(buf, tone(mtof(m), 2.4, 1.2), 12.3, 0.09)
    buf[:, int(14.75 * SR):] *= np.linspace(1, 0, N - int(14.75 * SR))
    buf /= max(1e-9, np.abs(buf).max()) / 0.9
    wavfile.write(out, SR, buf.T.astype(np.float32))


if __name__ == '__main__':
    main()
