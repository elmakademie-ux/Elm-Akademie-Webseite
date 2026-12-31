"""Schritt 1: Stimmen (ElevenLabs), Musik und Geraeusche -> .cache/ton.wav und .cache/zeitplan.json
Klangbausteine und Sprachausgabe kommen aus ../angst_vor_fehlern/ton.py."""
import concurrent.futures as cf, importlib.util, json, wave
from pathlib import Path
import numpy as np
HIER = Path(__file__).resolve().parent
sp = importlib.util.spec_from_file_location("bausteine", HIER.parent / "angst_vor_fehlern" / "ton.py")
b = importlib.util.module_from_spec(sp); sp.loader.exec_module(b)
CACHE = b.CACHE = HIER / ".cache"; CACHE.mkdir(exist_ok=True)
D = b.D = json.loads((HIER / "inhalt.json").read_text("utf8"))
SR, zeit, dazu, rng, tiefpass = b.SR, b.zeit, b.dazu, b.rng, b.tiefpass
VORLAUF = 0.9  # erst klingelt der Wecker


def ton(f, d, ab=6): t = zeit(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * ab) * np.minimum(1, t / .004)
def klingeln(d):
    t = zeit(d); return (np.sin(2 * np.pi * 2100 * t) + .6 * np.sin(2 * np.pi * 2730 * t)) * (np.sin(2 * np.pi * 13 * t) > 0) * np.minimum(1, (d - t) / .1)
def rauschen(d, fc):
    t = zeit(d); return tiefpass(rng.standard_normal(len(t)), fc) * np.minimum(1, t / .15) * np.minimum(1, (d - t) / .25)
def motor(d):
    t = zeit(d); return sum(np.sin(2 * np.pi * f * t + np.sin(t * 9)) / k for k, f in enumerate((55, 82, 110, 165), 1)) * np.minimum(1, t / .3) * np.minimum(1, (d - t) / .4)
def pling(buf, t, noten=(84, 88, 91), g=.1):
    for i, m in enumerate(noten): dazu(buf, b.klavier(m, 2.5), t + i * .08, g)


with cf.ThreadPoolExecutor(3) as ex: rs = list(ex.map(b.sprechen, D["zeilen"]))
t, plan = VORLAUF, []
for z, (x, w) in zip(D["zeilen"], rs):
    plan.append({**z, "t0": round(t, 3), "t1": round(t + len(x) / SR, 3),
                 "woerter": [{"w": q["w"], "a": round(t + q["a"], 3), "b": round(t + q["b"], 3)} for q in w]})
    t += len(x) / SR + z["pause"]
ges = round(t, 2); shots = []
for i, z in enumerate(plan):
    if not shots or shots[-1]["bild"] != z["bild"]:
        shots.append({"bild": z["bild"], "a": 0 if i == 0 else round(z["t0"] - .15, 3), "zeilen": []})
    shots[-1]["zeilen"].append(i)
for p, q in zip(shots, shots[1:] + [{"a": ges}]): p["b"] = q["a"]
S = {s["bild"]: s for s in shots}
def wort(bild, w): return next(q["a"] for i in S[bild]["zeilen"] for q in plan[i]["woerter"] if q["w"].strip(".,!?…:") == w)
M = {"waschen": round(wort("bad", "und") - .08, 3), "auf": wort("aufstehen", "steht"), "an": wort("anziehen", "an"), "trinkt": wort("fruehstueck", "trinkt"),
     "ring": wort("nacht", "klingelt"), "doch": wort("sterne", "Doch"), "nacht": wort("schluss", "Nacht"), "gute": wort("schluss", "Gute")}
M["verben"] = [round(M["doch"] + .75 + k * .19, 3) for k in range(15)]
(CACHE / "zeitplan.json").write_text(json.dumps({"dauer": ges, "zeilen": plan, "shots": shots, "marken": M}, ensure_ascii=False, indent=1), "utf8")

N = int(ges * SR); stimme, musik, fx = np.zeros(N), np.zeros(N), np.zeros(N)
for z, (x, _) in zip(plan, rs): dazu(stimme, x, z["t0"])
akk = [[41, 53, 57, 60, 64], [38, 50, 57, 60, 65], [34, 46, 53, 58, 62], [36, 48, 55, 58, 64]]
abend = S["ausruhen"]["a"]; tt = k = 0
while tt < ges:
    ruhig = tt < S["aufstehen"]["a"] - 1 or tt > abend - 1.5; a = akk[k % 4]
    dazu(musik, b.flaeche(a, 5.2), tt, .6 if ruhig else .38)
    if ruhig:
        for q, m in enumerate((72, 77, 81, 79)): dazu(musik, b.klavier(m), tt + q * .96, .16)
    else:  # beschwingtes Zupfen in Achteln
        for q in range(16):
            m = a[1 + (0, 2, 1, 3, 2, 1, 3, 2)[q % 8]] + 12; dazu(musik, ton(b.hz(m), .7, 7) + .3 * ton(2 * b.hz(m), .7, 9), tt + q * .24, .15)
        for q in range(4): dazu(musik, ton(b.hz(a[0]), .9, 4), tt + q * .96, .3); dazu(musik, rauschen(.42, 6000)[:2500] * np.exp(-np.arange(2500) / 500), tt + q * .96 + .48, .12)
    tt += 3.84; k += 1
for s in shots[1:]: dazu(fx, b.wusch(), s["a"] - .35, .4)
dazu(fx, klingeln(.75), .05, .13); w = wort("wecker", "klingelt"); dazu(fx, klingeln(S["wecker"]["b"] - w - .45), w + .45, .06)
z = S["zeitraffer"]; q = z["a"] + .2
while q < z["b"] - .2: dazu(fx, b.tick(), q, .14); q += .11
dazu(fx, b.stein(), M["auf"] + .3, .4)
dazu(fx, rauschen(M["waschen"] - S["bad"]["a"], 5000), S["bad"]["a"], .16)
dazu(fx, rauschen(S["bad"]["b"] - M["waschen"], 1800), M["waschen"], .1)
q = S["putzen"]["a"] + .1
while q < plan[S["putzen"]["zeilen"][1]]["t0"] - .3: dazu(fx, rauschen(.55, 5000) * np.hanning(int(.55 * SR)), q, .16); q += .62
dazu(fx, b.schlag(), plan[S["putzen"]["zeilen"][1]]["t0"], .7)
dazu(fx, klingeln(1.3), M["ring"] + .5, .07)
pling(fx, M["an"] + .1); dazu(fx, b.schlag(), S["busuhr"]["a"] + .15, .8)
q = S["busuhr"]["a"]
while q < S["rennen"]["a"]: dazu(fx, b.tick(), q, .22); q += .25
q = S["rennen"]["a"]
while q < S["rennen"]["b"]: dazu(fx, b.stein(), q, .15); q += .21
dazu(fx, motor(S["einsteigen"]["b"] - S["rennen"]["a"]), S["rennen"]["a"], .05)
q = S["arbeit"]["a"] + .2
while q < S["arbeit"]["b"] - .2: dazu(fx, b.tick()[:1500], q, .07); q += float(rng.uniform(.07, .17))
for q in (0, .55): dazu(fx, ton(1250, .16, 4), S["kasse"]["a"] + .1 + q, .12)
dazu(fx, rauschen(S["kochen"]["b"] - S["kochen"]["a"], 3000), S["kochen"]["a"], .07)
for q in range(2): dazu(fx, ton(440, .5, 3) + ton(480, .5, 3), S["telefon"]["a"] + .15 + q * .7, .06)
for i, q in enumerate(M["verben"]): dazu(fx, b.klavier((72, 74, 77, 79, 81, 84, 86, 89, 91, 93, 96, 98, 101, 103, 108)[i], 3), q, .11)
dazu(fx, b.tick(), M["nacht"] + .75, .4)

h = np.clip(np.convolve(np.abs(stimme), np.ones(9000) / 9000, "same") / .05, 0, 1)
musik = musik / np.abs(musik).max() * .28; musik = (.7 * musik + .09 * b.hall(musik)) * (1 - .5 * h)
fxh, raum = .18 * b.hall(fx), .03 * b.hall(stimme, 1.4)
mix = np.stack([stimme + musik + .6 * fx + fxh + raum, stimme + np.roll(musik, 500) + .6 * fx + np.roll(fxh, 350) + np.roll(raum, 260)], 1)
n = int(2.2 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
mix = np.tanh(mix * 1.25); mix *= .9 / np.abs(mix).max()
with wave.open(str(CACHE / "ton.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("Dauer:", ges, "s")
for s in shots: print(f"{s['a']:6.2f}-{s['b']:6.2f} {s['bild']:13s}", " / ".join(b.klartext(plan[i]["text"]) for i in s["zeilen"]))
