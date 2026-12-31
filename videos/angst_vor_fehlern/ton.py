"""Schritt 1: Stimmen (ElevenLabs), Musik und Geraeusche -> .cache/ton.wav und .cache/zeitplan.json

Gesprochene Zeilen werden in .cache/ gespeichert; nur geaenderte Zeilen kosten neue Credits.
API-Schluessel: Umgebungsvariable ELEVENLABS_API_KEY.
"""
import base64, concurrent.futures as cf, hashlib, json, os, re, subprocess, urllib.request, wave
from pathlib import Path
import numpy as np

HIER = Path(__file__).resolve().parent
CACHE = HIER / ".cache"; CACHE.mkdir(exist_ok=True)
SR = 44100
D = json.loads((HIER / "inhalt.json").read_text("utf8"))
VORLAUF = 0.45


def klartext(t):
    return re.sub(r"\s+", " ", re.sub(r"[*_]", "", t.replace("|", " "))).strip()


def sprechen(z):
    st = D["stimmen"][z["wer"]]
    body = {"text": klartext(z["text"]), "model_id": "eleven_multilingual_v2", "seed": 7,
            "voice_settings": {"stability": st["stability"], "similarity_boost": 0.8,
                               "style": st["style"], "speed": st["speed"]}}
    key = hashlib.sha1(json.dumps([st["id"], body], sort_keys=True).encode()).hexdigest()[:16]
    f = CACHE / f"{key}.json"
    if not f.exists():
        r = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{st['id']}/with-timestamps?output_format=mp3_44100_128",
            json.dumps(body).encode(),
            {"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy"), "Content-Type": "application/json"})
        f.write_bytes(urllib.request.urlopen(r, timeout=90).read())
    j = json.loads(f.read_text())
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", "-", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         input=base64.b64decode(j["audio_base64"]), capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32).copy()
    al = j["alignment"]
    woerter, cur = [], None
    for c, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if c.isspace():
            cur = None
        elif cur is None:
            cur = {"w": c, "a": a, "b": b}; woerter.append(cur)
        else:
            cur["w"] += c; cur["b"] = b
    # Stille an den Raendern entfernen
    laut = np.flatnonzero(np.abs(x) > 0.012)
    i0, i1 = max(0, laut[0] - 900), min(len(x), laut[-1] + 3500)
    x = x[i0:i1]
    x[:200] *= np.linspace(0, 1, 200); x[-1500:] *= np.linspace(1, 0, 1500)
    rms = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
    x *= 0.16 / rms
    for w in woerter:
        w["a"] = max(0, w["a"] - i0 / SR); w["b"] = max(w["a"] + .05, min(len(x) / SR, w["b"] - i0 / SR))
    assert [w["w"] for w in woerter] == klartext(z["text"]).split(), z["text"]
    return x, woerter


# ------------------------------------------------------------ Klangbausteine
rng = np.random.default_rng(3)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def zeit(d): return np.arange(int(d * SR)) / SR
def dazu(buf, s, t, g=1.0):
    i = int(t * SR)
    if 0 <= i < len(buf):
        s = s[:len(buf) - i]; buf[i:i + len(s)] += g * s
def tiefpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def klavier(m, d=4.0):
    t = zeit(d); f = hz(m)
    s = sum(a * np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .55 * k))
            for k, a in enumerate((1, .5, .22, .1, .05), 1))
    return s * np.minimum(1, t / .006)
def flaeche(noten, d):
    t = zeit(d); s = np.zeros_like(t)
    for m in noten:
        for det in (-.0025, 0, .003):
            f = hz(m) * (1 + det); ph = rng.uniform(0, 6)
            s += np.sin(2 * np.pi * f * t + ph) + .3 * np.sin(4 * np.pi * f * t + ph) + .1 * np.sin(6 * np.pi * f * t)
    h = np.minimum(1, t / 1.8) * np.minimum(1, (d - t) / 1.8)
    return s * h / (3 * len(noten))
def stein():
    t = zeit(.7)
    k = np.sin(2 * np.pi * np.cumsum(48 + 80 * np.exp(-t * 40)) / SR) * np.exp(-t * 9)
    return k + .5 * tiefpass(rng.standard_normal(len(t)), 1400) * np.exp(-t * 32)
def tick():
    t = zeit(.08); return np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 110) + .4 * np.sin(2 * np.pi * 900 * t) * np.exp(-t * 70)
def wusch(d=.7):
    t = zeit(d); return tiefpass(rng.standard_normal(len(t)), 900) * np.sin(np.pi * t / d) ** 2
def schlag():
    t = zeit(2.2); return np.sin(2 * np.pi * np.cumsum(34 + 45 * np.exp(-t * 14)) / SR) * np.exp(-t * 2.2)
def hall(x, d=2.4):
    t = zeit(d); ir = tiefpass(rng.standard_normal(len(t)), 3500) * np.exp(-t * 2.6)
    n = len(x) + len(ir)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[:len(x)]
    return y / np.sqrt(np.sum(ir ** 2))


def main():
    with cf.ThreadPoolExecutor(3) as ex:
        rs = list(ex.map(sprechen, D["zeilen"]))
    t = VORLAUF; plan = []
    for z, (x, w) in zip(D["zeilen"], rs):
        plan.append({**z, "t0": round(t, 3), "t1": round(t + len(x) / SR, 3),
                     "woerter": [{"w": q["w"], "a": round(t + q["a"], 3), "b": round(t + q["b"], 3)} for q in w]})
        t += len(x) / SR + z["pause"]
    ges = round(t, 2)
    # Einstellungen: aufeinanderfolgende Zeilen mit gleichem Bild = eine Einstellung
    shots = []
    for i, z in enumerate(plan):
        if not shots or shots[-1]["bild"] != z["bild"]:
            shots.append({"bild": z["bild"], "a": 0 if i == 0 else round(z["t0"] - .15, 3), "zeilen": []})
        shots[-1]["zeilen"].append(i)
    for a, b in zip(shots, shots[1:] + [{"a": ges}]): a["b"] = b["a"]
    S = {s["bild"]: s for s in shots}
    def wort(bild, w):
        return next(q["a"] for i in S[bild]["zeilen"] for q in plan[i]["woerter"] if q["w"].strip(".,!?…:") == w)
    marken = {"mauer_wort": wort("mauer_waechst", "Mauer"), "faellt": wort("kind", "fällt"), "steht": wort("kind", "steht"),
              "zehn": wort("uhr", "Zehn"), "mauer2": wort("bruecke", "Mauer"), "bruecke2": wort("bruecke", "Brücke"),
              "stein": wort("stein", "Stein"), "verstehen": wort("naechster_tag", "verstehen"),
              "verstanden": wort("korrektur", "verstanden"),
              "saetze": [plan[i]["t0"] for i in S["heft"]["zeilen"][2:]]}
    # Steine der wachsenden Mauer (gleiche Zeiten in szenen.js)
    a = S["mauer_waechst"]["a"]; b = S["mauer_waechst"]["b"]
    marken["steine"] = [round(a + .05 + k * (b - a - .5) / 11, 3) for k in range(12)]
    a = marken["bruecke2"] - .5
    marken["bogen"] = [round(a + k * .13, 3) for k in range(11)]
    (CACHE / "zeitplan.json").write_text(json.dumps(
        {"dauer": ges, "zeilen": plan, "shots": shots, "marken": marken}, ensure_ascii=False, indent=1), "utf8")

    N = int(ges * SR)
    stimme, musik, fx = np.zeros(N), np.zeros(N), np.zeros(N)
    for z, (x, _) in zip(plan, rs): dazu(stimme, x, z["t0"])
    # Musik: dunkel (d-Moll) bis zum Stein, danach hell (F-Dur)
    wende = S["stein"]["a"]
    dunkel = [[38, 50, 57, 65], [34, 46, 53, 62], [43, 50, 58, 62], [45, 52, 57, 61]]
    hell = [[41, 53, 57, 60, 64], [36, 48, 55, 60, 64], [38, 50, 57, 60, 65], [34, 46, 53, 58, 65]]
    motiv_d, motiv_h = [74, 77, 76, 69], [72, 77, 79, 81, 79, 77]
    tt, k = 0.0, 0
    while tt < ges:
        h = tt >= wende - 1; ak = (hell if h else dunkel)[k % 4]
        dazu(musik, flaeche(ak, 6.6), tt, .55)
        mo = motiv_h if h else motiv_d; sch = 5 / len(mo)
        for q, m in enumerate(mo):
            dazu(musik, klavier(m if (q + k) % 3 else m - 12), tt + q * sch, .20 if h else .15)
        tt += 5; k += 1
    # Geraeusche
    for s in shots[1:]: dazu(fx, wusch(), s["a"] - .35, .5)
    dazu(fx, schlag(), plan[0]["t0"], .8); dazu(fx, schlag(), marken["mauer_wort"], .7)
    for q in marken["steine"]: dazu(fx, stein(), q, .32)
    for q in marken["bogen"]: dazu(fx, stein(), q + .3, .28)
    dazu(fx, stein(), marken["faellt"] + .25, .55); dazu(fx, stein(), marken["stein"], .6)
    dazu(fx, schlag(), marken["bruecke2"], .6); dazu(fx, schlag(), marken["zehn"], .5)
    q = S["kopf"]["a"]
    while q < S["uhr"]["b"]: dazu(fx, tick(), q, .16); q += .5
    for q in marken["saetze"]:
        dazu(fx, klavier(84, 2), q, .12); dazu(fx, klavier(89, 2), q + .08, .1)
    for i, m in enumerate((77, 81, 84, 89)): dazu(fx, klavier(m, 3), marken["verstanden"] + i * .07, .1)

    huelle = np.convolve(np.abs(stimme), np.ones(9000) / 9000, "same"); huelle = np.clip(huelle / .05, 0, 1)
    musik = musik / np.abs(musik).max() * .30
    musik = (.6 * musik + .11 * hall(musik)) * (1 - .5 * huelle)
    fxh = .22 * hall(fx); raum = .035 * hall(stimme, 1.4)
    L = stimme + musik + .55 * fx + fxh + raum
    R = stimme + np.roll(musik, 500) + .55 * fx + np.roll(fxh, 350) + np.roll(raum, 260)
    mix = np.stack([L, R], 1)
    n = int(2.2 * SR); mix[-n:] *= np.linspace(1, 0, n)[:, None]
    mix = np.tanh(mix * 1.25); mix *= .9 / np.abs(mix).max()
    with wave.open(str(CACHE / "ton.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    print("Dauer:", ges, "s,", len(shots), "Einstellungen")
    for s in shots: print(f"{s['a']:6.2f}-{s['b']:6.2f} {s['bild']:15s}", " / ".join(klartext(plan[i]["text"]) for i in s["zeilen"]))


if __name__ == "__main__":
    main()
