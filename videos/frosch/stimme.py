"""
Vertonung „Frosch, Krebs und Mungo“ (15-s-Animation aus Google Flow).
Erzähler: Toni Brant (ElevenLabs, deutsch, warm). Der Text ist auf die 7 Szenen gekürzt,
Handlung und Moral bleiben erhalten. Schreibt voice/<n>.mp3 und plan.json (Startzeiten, Längen).
"""
import base64, hashlib, json, subprocess, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "PrI7Ao5YWhQJ6bOfhWu1"
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.62, "similarity_boost": 0.75, "style": 0.25, "use_speaker_boost": True, "speed": 1.0}

# (Startzeit im Video, Text, spätestes Ende)  – Szenen: Nest+Schlange 0–4, Krebs 4–6, Fischspur 6–8,
# Mungo folgt 8–10, Kampf 10–12, Mungo bei den Fröschen 12–13,5, Krebs am Abend 13,5–15
LINES = [
    (1.15, "Eine Schlange fraß immer wieder die Jungen des Frosches.", 4.0),
    (4.1, "Ein Krebs riet ihm zu einer List.", 6.4),
    (6.5, "Er legte eine Fischspur.", 8.1),
    (8.2, "Der Mungo folgte ihr …", 9.9),
    (10.2, "und tötete die Schlange.", 11.9),
    (12.0, "Doch dann fraß er auch die Frösche.", 14.1),
    (14.3, "Wer mit List schadet, schadet am Ende sich selbst.", 99),
]


def tts(text):
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(json.dumps([VOICE, MODEL, SETTINGS, text]).encode()).hexdigest()[:16]
    f = CACHE / f"{key}.json"
    if not f.exists():
        body = json.dumps({"text": text, "model_id": MODEL, "language_code": "de", "voice_settings": SETTINGS}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
                                     data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            f.write_bytes(r.read())
    return json.loads(f.read_text())


def main():
    (ROOT / "voice").mkdir(exist_ok=True)
    plan = []
    for i, (at, text, latest) in enumerate(LINES):
        res = tts(text)
        p = ROOT / "voice" / f"{i}.mp3"
        p.write_bytes(base64.b64decode(res["audio_base64"]))
        d = res["alignment"]["character_end_times_seconds"][-1]
        plan.append(dict(i=i, at=at, text=text, dur=round(d, 2), end=round(at + d, 2), latest=latest))
        print(f"{i}: {at:5.2f} + {d:4.2f} = {at + d:5.2f}  (bis {latest})  {'ZU LANG' if at + d > latest else 'ok'}  {text}")
    (ROOT / "plan.json").write_text(json.dumps(plan, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
