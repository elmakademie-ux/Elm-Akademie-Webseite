"""
Short „Frosch, Schlange, Krebs und Mungo“ (9:16) – Erzählerin Fiona (ElevenLabs), ruhig eingestellt.
Schreibt voice/<n>.mp3 und voice.json (Länge je Szene). Aufruf: python3 stimme.py
"""
import base64, hashlib, json, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "YSsw6Xh8H4vnTOiBI2n5"  # Fiona
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.72, "similarity_boost": 0.75, "style": 0.08, "use_speaker_boost": True, "speed": 0.92}

TEXTS = [
    "An einem stillen Teich lebte ein Frosch mit seinen Jungen. Doch gleich neben seinem Nest wohnte eine Schlange.",
    "Immer wieder kam sie näher. Voller Sorge ging der Frosch zu seinem Freund, dem Krebs.",
    "Der Krebs hatte einen Plan: eine Spur aus Fischen, vom Bau des Mungos bis zum Nest der Schlange.",
    "Der Mungo folgte der Spur und besiegte die Schlange. Endlich, dachte der Frosch, sind wir in Sicherheit.",
    "Doch Tage später kam der Mungo zurück, hungrig nach Fischen. Und diesmal fand er den Frosch und seine Jungen.",
    "Still liegt der Teich. Wer mit List und Täuschung anderen schadet, kann dadurch selbst ins Verderben geraten.",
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
    out = []
    for i, text in enumerate(TEXTS):
        res = tts(text)
        (ROOT / "voice" / f"{i}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        d = res["alignment"]["character_end_times_seconds"][-1]
        out.append(dict(i=i, text=text, dur=round(d, 2)))
        print(f"{i}: {d:5.2f} s  {text}")
    (ROOT / "voice.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
