"""
YouTube-Erklärvideo „5 Minuten Seilspringen täglich“ (16:9) – Sprecher Toni Brant (ElevenLabs).
Sprechertexte genau nach Auftrag. Schreibt public/voice/<id>.mp3 und public/timeline.json
(Szenenzeiten, Wortzeiten für dynamische Untertitel). Aufruf: python3 stimme.py
"""
import base64
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "PrI7Ao5YWhQJ6bOfhWu1"  # Toni Brant – Deep
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.55, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True}

# (Szene, Sprechertext, Bildzeit vor der Stimme, Bildzeit nach der Stimme)
SCENES = [
    ("intro", "Fünf Minuten. Jeden Tag. Ein einfaches Springseil. Aber was passiert eigentlich in deinem Körper, "
              "wenn du diese kleine Trainingseinheit regelmäßig durchführst?", 4.0, 3.0),
    ("herz", "Schon nach kurzer Zeit steigt dein Puls. Dein Herz-Kreislauf-System wird gefordert. "
             "Bei regelmäßigem Training kann sich deine Ausdauer verbessern.", 1.5, 5.0),
    ("muskeln", "Beim Seilspringen arbeiten besonders deine Waden, Oberschenkel und Gesäßmuskeln. "
                "Auch deine Rumpfmuskulatur hilft dabei, deinen Körper stabil zu halten.", 1.5, 6.0),
    ("koordination", "Gleichzeitig trainierst du deine Koordination, dein Gleichgewicht und dein Rhythmusgefühl. "
                     "Mit regelmäßiger Übung werden deine Bewegungen zunehmend sicherer.", 1.5, 5.0),
    ("wochen", "Wenn du regelmäßig trainierst, kann dein Körper sich Schritt für Schritt an die Belastung anpassen. "
               "Wie schnell du Fortschritte bemerkst, ist individuell unterschiedlich.", 1.0, 9.0),
    ("abnehmen", "Seilspringen verbraucht Energie. Aber fünf Minuten allein garantieren keinen Gewichtsverlust. "
                 "Entscheidend ist deine gesamte Energiebilanz und wie aktiv du dich insgesamt bewegst.", 1.0, 7.0),
    ("routine", "Wenn du Anfänger bist, beginne langsam. Du kannst diese einfache Fünf-Minuten-Routine ausprobieren "
                "und deine Belastung schrittweise steigern.", 1.0, 12.0),
    ("ende", "Du brauchst kein kompliziertes Fitnessprogramm, um aktiver zu werden. Manchmal beginnt es mit nur "
             "fünf Minuten. Bleib dran und höre auf deinen Körper.", 1.5, 9.0),
]

SHOW = {"Fünf Minuten.": "5 Minuten.", "fünf Minuten": "5 Minuten", "Fünf-Minuten-Routine": "5-Minuten-Routine"}


def tts(text):
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(json.dumps([VOICE, MODEL, SETTINGS, text]).encode()).hexdigest()[:16]
    f = CACHE / f"{key}.json"
    if not f.exists():
        body = json.dumps({"text": text, "model_id": MODEL, "language_code": "de", "voice_settings": SETTINGS}).encode()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            f.write_bytes(r.read())
    return json.loads(f.read_text())


def words(text, st, en, off):
    out, i, n = [], 0, len(text)
    while i < n:
        while i < n and text[i] == " ":
            i += 1
        j = i
        while j < n and text[j] != " ":
            j += 1
        if j > i:
            out.append(dict(w=text[i:j], s=round(off + st[i], 3), e=round(off + en[j - 1], 3)))
        i = j
    return out


def lines(ws, max_words=7):
    """Wörter zu Untertitelzeilen bündeln (Satzende, Komma oder max. Länge)."""
    out, cur = [], []
    for k, w in enumerate(ws):
        cur.append(w)
        if w["w"][-1] in ".?!" or (w["w"][-1] == "," and len(cur) >= 3) or len(cur) >= max_words or k == len(ws) - 1:
            txt = " ".join(x["w"] for x in cur)
            for a, b in SHOW.items():
                txt = txt.replace(a, b)
            out.append(dict(text=txt, s=cur[0]["s"], e=cur[-1]["e"], words=cur))
            cur = []
    for x, y in zip(out, out[1:]):
        if y["s"] - x["e"] < 0.4:
            x["e"] = y["s"]
    return out


def main():
    (PUB / "voice").mkdir(parents=True, exist_ok=True)
    segs, t, chars = [], 0.0, 0
    for sid, text, pre, post in SCENES:
        chars += len(text)
        res = tts(text)
        (PUB / "voice" / f"{sid}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        al = res["alignment"]
        assert "".join(al["characters"]) == text, sid
        st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
        ws = words(text, st, en, pre)
        d = pre + en[-1] + post
        segs.append(dict(id=sid, start=round(t, 3), duration=round(d, 3), audio=f"voice/{sid}.mp3", voiceAt=pre,
                         voiceEnd=round(pre + en[-1], 3), lines=lines(ws),
                         cue={w["w"].strip(".,?!:").lower(): w["s"] for w in ws}))
        t += d
    (PUB / "timeline.json").write_text(json.dumps(dict(segments=segs, total=round(t, 3)), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}  Länge: {t:.1f} s")


if __name__ == "__main__":
    main()
