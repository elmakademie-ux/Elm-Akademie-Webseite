"""
Mischt den Ton für „Frosch, Krebs und Mungo“ und erzeugt das fertige MP4.
Ebenen: Erzählstimme (voice/*.mp3, Zeiten aus plan.json) · Originalton des Videos (leise, Natur/Effekte)
· selbst erzeugte Naturgeräusche (Vögel, Bachrauschen) · märchenhafte Spieluhr-Musik mit Streicher-Pad,
unter der Stimme abgesenkt. Das Video bleibt unverändert; nur das letzte Bild wird für die Moral
4 s gehalten und sanft ausgeblendet. Aufruf: python3 mischen.py <eingabe.mp4> <ausgabe.mp4>
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
SR = 44100
HOLD = 4.0
rng = np.random.default_rng(3)


def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def add(buf, t, x, g=1.0):
    i = int(t * SR); n = min(len(x), len(buf) - i)
    if n > 0: buf[i:i + n] += g * x[:n]


def tt(d): return np.arange(int(d * SR)) / SR
def midi(m): return 440 * 2 ** ((m - 69) / 12)


def onepole(x, a):
    y = np.empty(len(x)); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y


def musicbox(f):
    t = tt(2.5)
    x = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 6) + 0.15 * np.sin(2 * np.pi * f * 4.2 * t) * np.exp(-t * 9)
    return x * np.minimum(1, t / 0.003) * np.exp(-t * 1.6)


def strings(fs, d):
    t = tt(d)
    x = sum(np.sin(2 * np.pi * f * t + 0.004 * f * np.sin(2 * np.pi * 5 * t)) + 0.4 * np.sin(2 * np.pi * 2 * f * t) for f in fs) / len(fs)
    return x * np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.0)


def music(total):
    buf = np.zeros(int(total * SR) + SR)
    beat = 60 / 72; bar = 4 * beat
    prog = [([62, 66, 69], 50), ([59, 62, 66], 47), ([55, 59, 62], 43), ([57, 61, 64], 45)]  # D – h – G – A
    for b in range(int(total / bar) + 1):
        notes, bass = prog[b % 4]; t0 = b * bar
        add(buf, t0, strings([midi(m - 12) for m in notes], bar + 0.8), 0.10)
        add(buf, t0, strings([midi(bass)], bar + 0.5), 0.07)
        arp = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24, notes[2] + 12, notes[1] + 12]
        for k, m in enumerate(arp):
            add(buf, t0 + k * bar / 6, musicbox(midi(m)), 0.07)
    t = np.arange(len(buf)) / SR
    return buf[:int(total * SR)] * np.minimum(1, t[:int(total * SR)] / 1.5)


def nature(total):
    n = int(total * SR)
    brown = np.cumsum(rng.standard_normal(n)); brown -= onepole(brown, 0.0005)
    water = onepole(rng.standard_normal(n), 0.08) * 0.5 + brown / (np.abs(brown).max() + 1e-9) * 0.25
    water *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.13 * np.arange(n) / SR)
    buf = water * 0.5
    for k in range(int(total * 0.9)):           # Vogelzwitschern
        t0 = rng.uniform(0, total - 1); f0 = rng.uniform(2800, 4200)
        for j in range(rng.integers(2, 5)):
            t = tt(0.09); f = f0 * (1 + 0.25 * np.sin(np.pi * t / 0.09)) * rng.uniform(0.9, 1.1)
            add(buf, t0 + j * 0.13, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.09) ** 2, 0.35)
    return buf


def main():
    src, out = sys.argv[1], sys.argv[2]
    plan = json.loads((ROOT / "plan.json").read_text())
    vid = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", src], capture_output=True, text=True).stdout)
    total = vid + HOLD
    n = int(total * SR)
    voice = np.zeros(n)
    for p in plan:
        add(voice, p["at"], decode(ROOT / "voice" / f"{p['i']}.mp3"))
    # Hüllkurve: Musik/Natur unter der Stimme absenken
    env = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
    duck = np.clip(env / 0.02, 0, 1)
    duck = onepole(duck, 0.0004)
    orig = np.zeros(n); o = decode(src); orig[:len(o)] = o
    t = np.arange(n) / SR
    endfade = np.clip((total - t) / 1.6, 0, 1)
    mix = (voice * 1.0
           + orig * 0.22 * (1 - 0.35 * duck) * np.clip((vid + 0.6 - t) / 0.8, 0, 1)
           + nature(total) * 0.05 * (1 - 0.4 * duck)
           + music(total) * 0.55 * (1 - 0.55 * duck)) * endfade
    mix /= max(1e-9, np.abs(mix).max()) / 0.9
    wav = ROOT / "out_mix.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-i", str(wav),
                    "-filter_complex", f"[0:v]tpad=stop_mode=clone:stop_duration={HOLD},fade=t=out:st={total - 1.4}:d=1.4[v];"
                    f"[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,pan=stereo|c0=c0|c1=c0[a]",
                    "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", out], check=True)
    print("fertig:", out, f"{total:.1f} s")


if __name__ == "__main__":
    main()
