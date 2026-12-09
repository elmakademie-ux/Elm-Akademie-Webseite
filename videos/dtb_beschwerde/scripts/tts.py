"""
Erzeugt aus dem Sprechtext (build/slides.json) die Tonspur:
  public/audio/<folie>.wav   Sprecherstimme je Folie (Piper, Stimme "Thorsten", CC0)
  public/audio/musik.mp3     leise, selbst synthetisierte Hintergrundmusik (keine Rechte-Probleme)
  src/content/timings.json   Startzeiten jedes Sprech-Schritts -> steuert die Einblendungen

Aufruf:  npm run skript-export && python3 scripts/tts.py [folien-id ...]
"""
import json
import re
import subprocess
import sys
import urllib.request
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT.parent / ".cache"          # gemeinsam mit videos/common/audio.py
VOICE = "de_DE-thorsten-high"
VOICE_URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/thorsten/high/"
SR_OUT = 44100
GAP = 0.55      # Pause zwischen Sprech-Schritten (s)
TAIL = 1.0      # Pause am Folienende (s)
SPEED = 1.05    # >1 = langsamer (length_scale); Dozent: ruhig

AUSSPRACHE = [
    (r"\bDTB B2\b", "De Te Be Be Zwei"), (r"\bDTB\b", "De Te Be"), (r"\bDTZ\b", "De Te Zett"),
    (r"\bB2\b", "Be Zwei"), (r"\bB1\b", "Be Eins"), (r"\btelc\b", "Telk"),
    (r"\bE-Mails\b", "Imeils"), (r"\bE-Mail\b", "Imeil"), (r"\bCc\b", "Ze Ze"),
    (r"\bDr\.", "Doktor"), (r"\bLingua Plus\b", "Lingwa Plus"), (r"\bz\. ?B\.", "zum Beispiel"),
    (r"\bKonjunktiv II\b", "Konjunktiv Zwei"), (r"\bPartizip II\b", "Partizip Zwei"),
    (r"„|“|«|»", ""),
]


def sprechbar(t: str) -> str:
    for pat, rep in AUSSPRACHE:
        t = re.sub(pat, rep, t)
    return t


def ensure_voice() -> Path:
    CACHE.mkdir(parents=True, exist_ok=True)
    for n in (f"{VOICE}.onnx", f"{VOICE}.onnx.json"):
        p = CACHE / n
        if not p.exists():
            print("Lade Stimme:", n, flush=True)
            urllib.request.urlretrieve(VOICE_URL + n, p)
    return CACHE / f"{VOICE}.onnx"


def synth(voice, text: str) -> tuple[np.ndarray, int]:
    from piper import SynthesisConfig
    cfg = SynthesisConfig(length_scale=SPEED)
    chunks, sr = [], voice.config.sample_rate
    for ch in voice.synthesize(text, syn_config=cfg):
        chunks.append(ch.audio_float_array)
        sr = ch.sample_rate
    return np.concatenate(chunks) if chunks else np.zeros(1, np.float32), sr


def resample(x: np.ndarray, sr: int) -> np.ndarray:
    if sr == SR_OUT:
        return x
    n = int(len(x) * SR_OUT / sr)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def write_wav(path: Path, x: np.ndarray):
    x = np.clip(x, -1, 1)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR_OUT)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def musik(dauer: float) -> np.ndarray:
    """Ruhiger Akkord-Teppich (Am – F – C – G), je 8 s, weich ein-/ausgeblendet. Selbst erzeugt."""
    t = np.arange(int(SR_OUT * dauer)) / SR_OUT
    akkorde = [(220.0, 261.63, 329.63), (174.61, 220.0, 261.63), (261.63, 329.63, 392.0), (196.0, 246.94, 293.66)]
    out = np.zeros_like(t, dtype=np.float32)
    seg = 8.0
    for i, start in enumerate(np.arange(0, dauer, seg)):
        a, b = int(start * SR_OUT), min(len(t), int((start + seg + 1.5) * SR_OUT))
        tt = t[a:b] - start
        env = np.minimum(1, tt / 2.0) * np.minimum(1, (seg + 1.5 - tt) / 2.5)
        for f in akkorde[i % 4]:
            out[a:b] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * env * 0.12
    return out / max(1e-6, np.abs(out).max()) * 0.5


def main():
    from piper import PiperVoice
    slides = json.loads((ROOT / "build" / "slides.json").read_text())
    nur = set(sys.argv[1:])
    voice = PiperVoice.load(str(ensure_voice()))
    out_dir = ROOT / "public" / "audio"
    out_dir.mkdir(parents=True, exist_ok=True)
    tpath = ROOT / "src" / "content" / "timings.json"
    timings = json.loads(tpath.read_text()) if tpath.exists() else {}
    for s in slides:
        if nur and s["id"] not in nur and (out_dir / f"{s['id']}.wav").exists():
            continue
        parts, starts, t = [], [], 0.0
        for i, seg in enumerate(s["sprech"]):
            x, sr = synth(voice, sprechbar(seg))
            x = resample(x, sr)
            starts.append(round(t, 3))
            parts.append(x)
            t += len(x) / SR_OUT
            gap = (GAP if i < len(s["sprech"]) - 1 else TAIL) + s["pauseNach"][i]
            parts.append(np.zeros(int(gap * SR_OUT), np.float32))
            t += gap
        write_wav(out_dir / f"{s['id']}.wav", np.concatenate(parts))
        timings[s["id"]] = {"starts": starts, "dauer": round(t, 3)}
        print(f"{s['id']:<24} {t:6.1f} s", flush=True)
    tpath.write_text(json.dumps(timings, indent=1))
    gesamt = sum(timings[s["id"]]["dauer"] for s in slides)
    print(f"Gesamtdauer: {gesamt/60:.1f} min")
    tmp = out_dir / "musik_tmp.wav"
    write_wav(tmp, musik(gesamt + 10))
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(tmp), "-b:a", "96k", str(out_dir / "musik.mp3")], check=True)
    tmp.unlink()


if __name__ == "__main__":
    main()
