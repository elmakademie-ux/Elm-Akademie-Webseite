"""
Dezente, afghanisch inspirierte Instrumentalmusik (synthetisch, ohne fremde Aufnahmen).

Gezupfte, Rubab-ähnliche Melodie (Karplus-Strong) in einem D-Modus mit Bayati-ähnlicher
Färbung (ohne Vierteltöne), dazu Bordun und weiche Rahmentrommel. Schreibt public/musik.wav (44,1 kHz, Stereo).
"""
import wave
from pathlib import Path

import numpy as np

SR = 44100
DUR = 64.0
OUT = Path(__file__).resolve().parent / "public" / "musik.wav"
rng = np.random.default_rng(7)


def pluck(freq, dur, bright=0.5, decay=0.996):
    n = int(SR * dur)
    period = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, period) * (0.6 + 0.4 * bright)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = decay * 0.5 * (buf[i % period] + buf[(i + 1) % period])
    env = np.minimum(1, np.arange(n) / (0.004 * SR))
    return out * env


def drone(freq, dur):
    t = np.arange(int(SR * dur)) / SR
    s = sum(a * np.sin(2 * np.pi * freq * k * t + k) for k, a in [(1, 1), (2, .5), (3, .3), (4, .18), (5, .1)])
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.12 * t)
    return s * lfo


def drum(dur, low=True):
    t = np.arange(int(SR * dur)) / SR
    f = 90 if low else 220
    body = np.sin(2 * np.pi * f * t * (1 - 0.3 * t)) * np.exp(-t * (9 if low else 22))
    noise = rng.normal(0, 1, len(t)) * np.exp(-t * 60) * (0.15 if low else 0.35)
    return body + noise


def main():
    n = int(SR * DUR)
    mix = np.zeros((n, 2))

    def add(sig, start, pan=0.0, gain=1.0):
        i = int(start * SR)
        sig = sig[: max(0, n - i)]
        mix[i:i + len(sig), 0] += sig * gain * (1 - pan) / 2 * 2 ** 0.5
        mix[i:i + len(sig), 1] += sig * gain * (1 + pan) / 2 * 2 ** 0.5

    # Bordun auf D und A, ganz leise
    add(drone(73.42, DUR), 0, -0.2, 0.05)
    add(drone(110.0, DUR), 0, 0.2, 0.03)

    # Skala: D Es F G A B C D (Bayati-Färbung ohne Vierteltöne)
    base = 293.66
    steps = [0, 1, 3, 5, 7, 8, 10, 12, 13, 15]
    f = lambda s: base * 2 ** (steps[s] / 12)
    phrase_a = [(0, 1), (2, .5), (3, .5), (4, 1), (3, .5), (2, .5), (1, 1), (0, 2)]
    phrase_b = [(4, 1), (5, .5), (4, .5), (3, 1), (2, .5), (3, .5), (2, 1), (1, .5), (0, 1.5)]
    phrase_c = [(7, 1), (6, .5), (5, .5), (4, 1), (5, .5), (4, .5), (3, 1), (2, 1), (0, 2)]
    beat = 0.5  # 120 bpm in Achteln
    t = 4.0
    for ph in [phrase_a, phrase_b, phrase_a, phrase_c, phrase_b, phrase_a, phrase_c, phrase_a]:
        for st, ln in ph:
            d = ln * beat * 2
            add(pluck(f(st), min(2.5, d + 1.2), bright=0.6), t, 0.15, 0.22)
            if ln >= 1:  # Tremolo-artige Wiederholung wie beim Rubab
                add(pluck(f(st), 0.8, bright=0.4), t + d * 0.5, 0.15, 0.08)
            t += d
        t += 0.5
        if t > DUR - 6:
            break

    # Weiche Rahmentrommel (Daf-artig), Muster 3+3+2
    t = 8.0
    while t < DUR - 4:
        for off, low in [(0, True), (0.75, False), (1.5, True), (1.75, False)]:
            add(drum(0.6, low), t + off, -0.1, 0.10 if low else 0.05)
        t += 2.0

    # Hall (einfache Echos) und Blende
    for d, g in [(0.083, .25), (0.131, .2), (0.197, .15), (0.29, .1)]:
        k = int(d * SR)
        mix[k:, 0] += mix[:-k, 1] * g
        mix[k:, 1] += mix[:-k, 0] * g
    fade = np.ones(n)
    fade[: int(2 * SR)] = np.linspace(0, 1, int(2 * SR))
    fade[-int(4 * SR):] = np.linspace(1, 0, int(4 * SR))
    mix *= fade[:, None]
    mix /= np.max(np.abs(mix)) + 1e-9
    mix *= 0.7
    with wave.open(str(OUT), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype("<i2").tobytes())
    print("Fertig:", OUT)


if __name__ == "__main__":
    main()
