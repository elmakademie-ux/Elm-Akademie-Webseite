"""
„30 Tage Seilspringen“ – deutscher Sprechertext, Stimme Fiona (ElevenLabs) mit Zeitstempeln.
Schreibt public/voice/<id>.mp3 und public/timeline.json (Untertitel, Stichwort-Zeiten).
Aufruf:  python3 stimme.py
"""
import base64
import hashlib
import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "YSsw6Xh8H4vnTOiBI2n5"  # Fiona – Raspy
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True}

SHOW = {"dreißig": "30", "fünf Minuten": "5 Minuten", "Fünf Minuten": "5 Minuten"}

# (id, Text, Stichwörter für Einblendungen: Name -> Wort im Text)
SCENES = [
    ("intro", "Was passiert mit deinem Körper, wenn du dreißig Tage lang jeden Tag fünf Minuten Seil springst? "
              "Das verändert sich, Woche für Woche.", {}),
    ("w1", "Woche eins. Bei jeder Landung wirkt ein Mehrfaches deines Körpergewichts auf Füße und Beine. "
           "Spezielle Zellen im Knochen spüren diese Belastung und melden: Hier wird mehr Stabilität gebraucht. "
           "Deine Waden fangen jeden Sprung ab, leichter Muskelkater ist normal. "
           "Und dein Gehirn lernt den Rhythmus: Am Ende der Woche stolperst du kaum noch über das Seil.",
     {"last": "Mehrfaches", "cells": "Spezielle", "calf": "Waden", "brain": "Gehirn"}),
    ("w2", "Woche zwei. Waden und Achillessehne werden federnder. "
           "Deine Füße bleiben kürzer am Boden, und jeder Sprung kostet weniger Kraft. "
           "Auch Herz und Lunge passen sich an: Die fünf Minuten fühlen sich leichter an, "
           "und du kommst schneller wieder zu Atem.",
     {"contact": "Füße", "heart": "Herz"}),
    ("w3", "Woche drei. Jetzt kommt der Trick. Knochenzellen reagieren am stärksten auf kurze Belastung. "
           "Nach einigen Dutzend Sprüngen lässt ihre Reaktion nach, eine kurze Pause macht sie wieder empfindlich. "
           "Deshalb sind mehrere kurze Runden besser als eine lange.",
     {"bones": "Knochenzellen", "dozen": "Dutzend", "pause": "Pause", "rounds": "Deshalb"}),
    ("w4", "Woche vier. Du bist leichter auf den Füßen, deine Knöchel sind stabiler, und du bist weniger außer Atem. "
           "Der Umbau der Knochen braucht Zeit. Bleib dran, dann werden sie über Monate dichter.",
     {"bones": "Umbau"}),
    ("tipp", "Wichtig: Spring auf Holzboden oder einer Gummimatte, nicht auf Beton. "
             "Und wenn eine Stelle am Schienbein weh tut: Pause machen.",
     {"floor": "Holzboden", "pain": "Schienbein"}),
    ("outro", "Fünf Minuten am Tag. Stärkere Beine, mehr Ausdauer und stabilere Knochen.", {}),
    ("wort", "Neue Wörter: das Springseil. die Wade. die Achillessehne. der Knochen.",
     {"w1": "das Springseil", "w2": "die Wade", "w3": "die Achillessehne", "w4": "der Knochen"}),
]

LEAD, TAIL = 0.1, 0.35


def tts(text):
    CACHE.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(json.dumps([VOICE, MODEL, SETTINGS, text]).encode()).hexdigest()[:16]
    f = CACHE / f"{key}.json"
    if not f.exists():
        body = json.dumps({"text": text, "model_id": MODEL, "language_code": "de",
                           "voice_settings": SETTINGS}).encode()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}/with-timestamps?output_format=mp3_44100_128",
            data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=300) as r:
            f.write_bytes(r.read())
    return json.loads(f.read_text())


def show(t):
    for k, v in SHOW.items():
        t = t.replace(k, v)
    return t


def subtitles(text, st, en, off, max_words=5):
    words, i, n = [], 0, len(text)
    while i < n:
        while i < n and text[i] == " ":
            i += 1
        j = i
        while j < n and text[j] != " ":
            j += 1
        if j > i:
            words.append((i, j))
        i = j
    out, cur = [], []
    for k, (a, b) in enumerate(words):
        cur.append((a, b))
        w = text[a:b]
        nxt = text[words[k + 1][0]:words[k + 1][1]] if k + 1 < len(words) else ""
        brk = w[-1] in ".?!:," or (len(cur) >= max_words and not (nxt and nxt[-1] in ".?!:" and len(cur) < max_words + 2))
        if brk or k == len(words) - 1:
            s, e = cur[0][0], cur[-1][1] - 1
            out.append(dict(text=show(text[s:e + 1]), start=round(off + st[s], 3), end=round(off + en[e], 3)))
            cur = []
    for x, y in zip(out, out[1:]):
        if y["start"] - x["end"] < 0.35:
            x["end"] = y["start"]
    return out


def main():
    (PUB / "voice").mkdir(parents=True, exist_ok=True)
    segs, chars, t = [], 0, 0.0
    for sid, text, cues in SCENES:
        chars += len(text)
        res = tts(text)
        (PUB / "voice" / f"{sid}.mp3").write_bytes(base64.b64decode(res["audio_base64"]))
        al = res["alignment"]
        assert "".join(al["characters"]) == text, sid
        st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
        d = LEAD + en[-1] + TAIL + (1.2 if sid in ("outro", "wort") else 0)
        segs.append(dict(id=sid, start=round(t, 3), duration=round(d, 3), audio=f"voice/{sid}.mp3", voiceAt=LEAD,
                         subs=subtitles(text, st, en, LEAD),
                         cues={k: round(LEAD + st[text.index(w)], 3) for k, w in cues.items()}))
        t += d
    (PUB / "timeline.json").write_text(json.dumps(dict(segments=segs, total=round(t, 3)), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}  Länge: {t:.1f} s")


if __name__ == "__main__":
    main()
