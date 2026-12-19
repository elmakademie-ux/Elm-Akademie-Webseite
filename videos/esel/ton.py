"""
Fabel-Short „Der Esel im Brunnen“: Ereigniszeiten, Musik und Soundeffekte (alles selbst erzeugt, keine fremden Rechte).
public/events.json: Schaufelwürfe, Aufstiegsschritte des Esels, Ereignisse der „Du“-Szene – aus public/timeline.json.
public/musik.wav:   ruhige, emotionale Musik (A-Moll, Klavier-Plucks, Pad), ab der Lehre mit leichtem Beat.
public/sfx.wav:     Schaufel, Erde, Schütteln, Schritte, Pops, Whooshes, Glitzer.
Aufruf: python3 ton.py
"""
import json
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
SR = 44100
rng = np.random.default_rng(11)


def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


def tt(d):
    return np.arange(int(d * SR)) / SR


def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def add(buf, t, x, g=1.0):
    i = int(t * SR)
    if i < 0 or i >= len(buf):
        return
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += g * x[:n]


# ---------- Ereignisse ----------
def events(tl):
    seg = {s["id"]: s for s in tl["segments"]}

    def cues(sid, word):
        s = seg[sid]
        return [s["start"] + w["s"] for l in s["lines"] for w in l["words"] if w["w"].strip(".,?!").lower() == word]

    rise_from = cues("erde", "still")[0]          # ab hier steigt der Esel
    rand = cues("aufstieg", "rand")[0]             # Esel erreicht den Rand
    first = seg["erde"]["start"] + 2.8             # nach „zuzuschütten“
    throws, t = [], first
    while t + 0.45 <= rand - 0.35:
        throws.append(round(t, 3)); t += 0.95
    lands = [round(x + 0.45, 3) for x in throws]
    rising = [x for x in lands if x >= rise_from]
    du = {
        "drop": [cues("du", "akzent")[0] - 0.3, cues("du", "fehler")[0] - 0.3, cues("du", "amt")[0] - 0.5],
        "shake": [cues("du", "schüttel")[0], cues("du", "lern")[0], cues("du", "frag")[0]],
        "step": cues("du", "tritt"),
    }
    lehre = seg["lehre"]
    ev = dict(throws=throws, lands=lands, rising=rising, riseFrom=rise_from, rand=rand,
              climbOut=round(rising[-1] + 0.5, 3), treppe=round(lehre["start"] + lehre["cue"]["treppe"], 3),
              du={k: [round(x, 3) for x in v] for k, v in du.items()},
              hoeher=round(seg["ende"]["start"] + seg["ende"]["cue"]["höher"], 3),
              cta=round(seg["ende"]["start"] + seg["ende"]["cue"]["schick"], 3),
              bray=[round(seg["brunnen"]["start"] + seg["brunnen"]["cue"]["stundenlang"] + k * 0.5, 3) for k in range(3)]
              + [round(seg["erde"]["start"] + seg["erde"]["cue"]["zuerst"] + k * 0.45, 3) for k in range(5)])
    return ev


# ---------- Musik ----------
def pluck(f, d=1.6, g=1.0):
    t = tt(d)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return g * x * np.minimum(1, t / 0.004) * np.exp(-t / 0.55)


def pad(fs, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.2 * t)) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) for f in fs)
    e = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.8)
    return x * e / len(fs)


def kick(d=0.4):
    t = tt(d); f = 45 + 90 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)


def midi(m):
    return 440 * 2 ** ((m - 69) / 12)


def music(total, ev):
    buf = np.zeros(int(total * SR) + SR)
    bpm = 84; beat = 60 / bpm; bar = 4 * beat
    # Am – F – C – G
    chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bass = [45, 41, 48, 43]
    lehre = ev["treppe"] - 2.6
    nb = int(total / bar) + 1
    for b in range(nb):
        t0 = b * bar; c = chords[b % 4]
        add(buf, t0, pad([midi(m) for m in c], bar + 0.6), 0.10)
        add(buf, t0, pad([midi(bass[b % 4])], bar), 0.16)
        # Klavier-Arpeggio (Achtel), dichter ab der Lehre
        notes = [c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 24, c[2] + 12, c[1] + 12, c[2] + 12]
        for k, m in enumerate(notes):
            tk = t0 + k * beat / 2
            if tk < 1.5 or (tk < lehre and k % 2):
                continue
            add(buf, tk, pluck(midi(m)), 0.11 if tk < lehre else 0.13)
        if t0 >= lehre:
            for k in range(4):
                add(buf, t0 + k * beat, kick(), 0.22 if k % 2 == 0 else 0.12)
    buf = buf[:int(total * SR)]
    # sanfter Abfall vor der Lehre (Spannung), Ein- und Ausblenden
    t = np.arange(len(buf)) / SR
    dip = 1 - 0.55 * np.clip(1 - np.abs(t - (lehre - 0.8)) / 1.2, 0, 1)
    fade = np.minimum(1, t / 2.0) * np.minimum(1, (total - t) / 3.0)
    return lp(buf * dip * fade, 0.55) * 1.4


# ---------- Effekte ----------
def noise(d):
    return rng.standard_normal(int(d * SR))


def scrape():
    x = noise(0.25); x = x - lp(x, 0.08); x = lp(x, 0.5)
    return x * np.exp(-tt(0.25) * 10) * 0.5


def thud():
    t = tt(0.4)
    return (lp(noise(0.4), 0.06) * 2.5 + 0.6 * np.sin(2 * np.pi * 65 * t)) * np.exp(-t * 11)


def rattle():
    out = np.zeros(int(0.5 * SR))
    for k in range(7):
        b = lp(noise(0.05), 0.25) * np.exp(-tt(0.05) * 60)
        i = int(k * 0.06 * SR); out[i:i + len(b)] += b
    return out * 0.7


def pop(f=600):
    t = tt(0.12); fr = f * (1 + 2 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30)


def whoosh(d=0.9):
    x = noise(d); t = tt(d)
    a = 0.02 + 0.3 * np.sin(np.pi * t / d) ** 2
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a[i] * (v - acc); y[i] = acc
    return y * np.sin(np.pi * t / d) ** 2 * 1.2


def chime(f=1320):
    t = tt(1.4)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t)) * np.exp(-t * 3) * 0.5


def shimmer():
    out = np.zeros(int(2.0 * SR))
    for k, m in enumerate([76, 79, 83, 88, 91]):
        c = chime(midi(m)) * 0.6; i = int(k * 0.12 * SR); out[i:i + len(c)] += c[:len(out) - i]
    return out


def whistle(d=0.5):
    t = tt(d); f = 1400 - 900 * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * 0.25


def sfx(tl, ev):
    total = tl["total"]; buf = np.zeros(int(total * SR) + SR)
    for t in ev["throws"]:
        add(buf, t, scrape(), 0.6)
    for t in ev["lands"]:
        add(buf, t, thud(), 0.5)
    for t in ev["rising"]:
        add(buf, t + 0.25, rattle(), 0.45)
    add(buf, ev["climbOut"], whoosh(0.8), 0.5)
    for t in ev["bray"]:
        add(buf, t, pop(500 + 80 * (int(t * 10) % 4)), 0.35)
    for s in tl["segments"][1:]:
        if s["id"] in ("lehre", "du", "ende"):
            add(buf, s["start"] - 0.45, whoosh(), 0.55)
    add(buf, ev["treppe"], shimmer(), 0.5)
    du = ev["du"]
    for t in du["drop"]:
        add(buf, t, whistle(), 0.5); add(buf, t + 0.5, thud(), 0.6)
    for t in du["shake"]:
        add(buf, t, rattle(), 0.6)
    for k, t in enumerate(du["step"]):
        add(buf, t, thud(), 0.45); add(buf, t + 0.05, chime(midi(76 + 3 * k)), 0.4)
    add(buf, ev["hoeher"], shimmer(), 0.45)
    add(buf, ev["cta"], pop(700), 0.4)
    return buf[:int(total * SR)]


def main():
    tl = json.loads((PUB / "timeline.json").read_text())
    ev = events(tl)
    (PUB / "events.json").write_text(json.dumps(ev, indent=1))
    write(PUB / "musik.wav", music(tl["total"], ev))
    write(PUB / "sfx.wav", sfx(tl, ev))
    print(f"{len(ev['throws'])} Schaufeln, {len(ev['rising'])} Aufstiegsschritte, Klettern bei {ev['climbOut']} s")


if __name__ == "__main__":
    main()
