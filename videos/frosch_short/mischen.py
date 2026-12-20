"""
Ton für den Frosch-Short: Erzählerin (voice/*.mp3) pro Szene, selbst erzeugte Naturgeräusche und
Spieluhr-Musik (Funktionen aus ../frosch/mischen.py), unter der Stimme abgesenkt. Muxt mit out/video.mp4.
Aufruf: python3 mischen.py <ausgabe.mp4>
"""
import importlib.util, json, subprocess, sys, wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("m", ROOT.parent / "frosch" / "mischen.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
SR = m.SR
OFFSET = [0.45, 0.5, 0.4, 0.2, 0.5, 1.2]  # Stimme setzt so viele Sekunden nach Szenenbeginn ein

cut = json.loads((ROOT / "out" / "schnitt.json").read_text())
voice_info = json.loads((ROOT / "voice.json").read_text())
total = cut["total"]; n = int(total * SR)
voice = np.zeros(n)
for i, v in enumerate(voice_info):
    at = cut["starts"][i] + OFFSET[i]
    print(f"Szene {i + 1}: Stimme {at:5.2f}–{at + v['dur']:5.2f} s")
    m.add(voice, at, m.decode(ROOT / "voice" / f"{i}.mp3"))
env = np.convolve(np.abs(voice), np.ones(int(0.25 * SR)) / int(0.25 * SR), "same")
duck = m.onepole(np.clip(env / 0.02, 0, 1), 0.0004)
t = np.arange(n) / SR
endfade = np.clip((total - t) / 2.0, 0, 1)
mix = (voice + m.nature(total) * 0.06 * (1 - 0.4 * duck) + m.music(total) * 0.6 * (1 - 0.55 * duck)) * endfade
mix /= np.abs(mix).max() / 0.9
wav = ROOT / "out" / "mix.wav"
with wave.open(str(wav), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(ROOT / "out" / "video.mp4"), "-i", str(wav), "-filter_complex",
                "[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,pan=stereo|c0=c0|c1=c0[a]", "-map", "0:v", "-map", "[a]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", sys.argv[1]], check=True)
print("fertig:", sys.argv[1])
