"""
Musik und Soundeffekte selbst erzeugt (keine fremden Rechte).
musik.wav: moderner, motivierender Fitness-Beat (122 BPM, E-Moll), Länge = Video.
sfx.wav:   Herzschlag (Szene Herz), Seil-Zischen (Intro/Ende), Landungen (Koordination),
           Whoosh bei Szenenwechseln – zeitlich aus public/timeline.json.
Aufruf: python3 ton.py
"""
import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
SR = 44100
rng = np.random.default_rng(7)


def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / r)


def kick(n=int(0.35 * SR)):
    t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)


def hat(n=int(0.06 * SR)):
    x = rng.standard_normal(n)
    x = np.diff(x, prepend=0)
    return x * env(n, 0.001, 0.02) * 0.25


def clap(n=int(0.2 * SR)):
    x = rng.standard_normal(n)
    return x * env(n, 0.002, 0.06) * 0.35


def saw(f, n):
    t = np.arange(n) / SR
    return 2 * ((t * f) % 1) - 1


def lowpass(x, a):
    y = np.zeros_like(x); acc = 0.0
    for i in range(len(x)):
        acc += a * (x[i] - acc); y[i] = acc
    return y


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def music(total):
    bpm = 122; beat = 60 / bpm; n = int(total * SR) + SR
    out = np.zeros(n)
    bar = beat * 4
    prog = [[52, 55, 59], [48, 52, 55], [43, 47, 50], [50, 54, 57]]  # Em C G D
    bass = [40, 36, 43, 38]
    nb = int(total / bar) + 1
    for b in range(nb):
        t0 = b * bar
        chord = prog[b % 4]
        # Flächen (gefilterte Sägezähne)
        L = int(bar * SR)
        pad = sum(saw(note(m + 12), L) for m in chord) / 3
        pad = lowpass(pad, 0.03) * 0.10 * np.minimum(1, np.arange(L) / (0.3 * SR))
        i0 = int(t0 * SR); out[i0:i0 + L] += pad[:max(0, min(L, n - i0))]
        for q in range(4):
            tb = t0 + q * beat; i = int(tb * SR)
            if b >= 2:  # Beat setzt nach dem Intro ein
                k = kick(); out[i:i + len(k)] += k[:max(0, min(len(k), n - i))] * 0.55
            if b >= 4 and q in (1, 3):
                c = clap(); out[i:i + len(c)] += c[:max(0, min(len(c), n - i))]
            for e in (0.5,):
                j = int((tb + e * beat) * SR); h = hat(); out[j:j + len(h)] += h[:max(0, min(len(h), n - j))]
            # Bass auf Achteln
            if b >= 2:
                for e in (0, 0.5):
                    j = int((tb + e * beat) * SR); m = int(0.22 * SR)
                    bs = np.sin(2 * np.pi * note(bass[b % 4]) * np.arange(m) / SR) * env(m, 0.004, 0.15) * 0.28
                    out[j:j + m] += bs[:max(0, min(m, n - j))]
        # Arpeggio ab Takt 6
        if b >= 6:
            for s in range(8):
                j = int((t0 + s * beat / 2) * SR); m = int(0.18 * SR)
                f = note(chord[s % 3] + 24)
                ar = np.sign(np.sin(2 * np.pi * f * np.arange(m) / SR)) * env(m, 0.002, 0.07) * 0.05
                out[j:j + m] += ar[:max(0, min(m, n - j))]
    out = out[:int(total * SR)]
    fade = np.ones_like(out); fl = int(3 * SR)
    fade[:fl] = np.linspace(0, 1, fl); fade[-fl:] = np.linspace(1, 0, fl)
    out *= fade
    return out / (np.abs(out).max() + 1e-9) * 0.8


def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf):
        return
    m = min(len(x), len(buf) - i); buf[i:i + m] += x[:m] * g


def heartbeat():
    def thump(f, d):
        m = int(d * SR); tt = np.arange(m) / SR
        return np.sin(2 * np.pi * f * tt) * env(m, 0.004, 0.06)
    a = thump(55, 0.18); b = thump(48, 0.18)
    x = np.zeros(int(0.5 * SR)); x[:len(a)] += a; x[int(0.16 * SR):int(0.16 * SR) + len(b)] += b * 0.7
    return x


def whoosh(d=0.8, up=True):
    m = int(d * SR); x = rng.standard_normal(m)
    tt = np.linspace(0, 1, m)
    a = (0.02 + 0.25 * (tt if up else 1 - tt))
    y = np.zeros(m); acc = 0.0
    for i in range(m):
        acc += a[i] * (x[i] - acc); y[i] = acc
    return y * np.sin(np.pi * tt) ** 2 * 1.2


def swish():
    return whoosh(0.35) * 0.6


def land():
    m = int(0.12 * SR); tt = np.arange(m) / SR
    return (np.sin(2 * np.pi * 90 * tt) * 0.7 + rng.standard_normal(m) * 0.15) * env(m, 0.002, 0.03)


def sfx(tl):
    total = tl["total"]; buf = np.zeros(int(total * SR) + SR)
    for s in tl["segments"]:
        t0, d = s["start"], s["duration"]
        if t0 > 0:
            add(buf, t0 - 0.4, whoosh(0.8), 0.35)
        if s["id"] == "herz":
            t = t0 + 0.5; bpm = 70
            while t < t0 + d - 0.5:
                add(buf, t, heartbeat(), 0.55)
                bpm = min(115, bpm + 2.2); t += 60 / bpm
        if s["id"] in ("intro", "ende"):
            t = t0 + 2.0
            while t < t0 + d - 1:
                add(buf, t, swish(), 0.25); t += 1.25  # Zeitlupe
        if s["id"] == "koordination":
            t = t0 + 1.0
            while t < t0 + d - 1:
                add(buf, t, land(), 0.45); t += 0.92
    return buf[:int(total * SR)]


def main():
    import sys
    v = sys.argv[1] if len(sys.argv) > 1 else ""  # z. B. "60" für die 60-Sekunden-Fassung
    tl = json.loads((PUB / f"timeline{v}.json").read_text())
    write(PUB / f"musik{v}.wav", music(tl["total"]))
    write(PUB / f"sfx{v}.wav", sfx(tl))
    print(f"musik{v}.wav, sfx{v}.wav geschrieben")


if __name__ == "__main__":
    main()
