"""
Sprechertext für das Short über Dr. Ahmad-Fawad Jebran mit ElevenLabs aufnehmen.

Stimme Fiona (eleven_multilingual_v2) mit Zeitstempeln pro Zeichen. Je Szene eine Aufnahme;
Szenenlängen und Untertitel richten sich nach der echten Stimme.
Schreibt public/voice/<id>.mp3 und public/timeline.json. Aufnahmen werden zwischengespeichert,
damit kein Text zweimal bezahlt wird. Der API-Schlüssel wird vom Netzwerk-Proxy eingesetzt.

Aufruf:  python3 stimme.py
"""
import base64
import hashlib
import json
import subprocess
import urllib.request
from pathlib import Path

from szenen import SCENES

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "YSsw6Xh8H4vnTOiBI2n5"  # Fiona – Raspy
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.2, "use_speaker_boost": True}

# Aussprache: so wird gesprochen ...
SAY = {
    "Dr. ": "Doktor ",
    "Jebran": "Dschebran",
    "2025": "zweitausendfünfundzwanzig",
    "2026": "zweitausendsechsundzwanzig",
    "Wilhelm P. Winterstein": "Wilhelm Pe Winterstein",
}
# ... und so im Untertitel gezeigt
SHOW = {v: k for k, v in SAY.items()}

LEAD = 0.05      # Pause vor der Stimme in jeder Szene
TAIL = 0.12      # Pause nach der Stimme
END_EXTRA = 2.0  # Abspann (Logo) nach dem letzten Satz
CLIP_LEN = 2.0   # Handyvideo ohne Ton am Anfang

# Einblendungen an gesprochene Wörter koppeln: Szene -> (Name, Wort im gesprochenen Text)
CUES = {"s3": ("cells", "Herzmuskelgewebe"), "s4": ("second", "zweitausendsechsundzwanzig folgte"),
        "s5": ("congrats", "Herzlichen")}


def say(text):
    for k, v in SAY.items():
        text = text.replace(k, v)
    return text


def show(text):
    for k, v in SHOW.items():
        text = text.replace(k, v)
    return text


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


def duration(path):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                 "-of", "csv=p=0", str(path)], capture_output=True, text=True).stdout)


def subtitles(text, starts, ends, offset, max_words=6):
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
        brk = w[-1] in ".?!:" or (w[-1] in ",–" and len(cur) >= 3) or (
            len(cur) >= max_words and not (nxt and nxt[-1] in ".?!:" and len(cur) < max_words + 2))
        if brk or k == len(words) - 1:
            s, e = cur[0][0], cur[-1][1] - 1
            out.append(dict(text=show(text[s:e + 1]), start=round(offset + starts[s], 3),
                            end=round(offset + ends[e], 3)))
            cur = []
    # Lücken schließen, damit Untertitel nicht flackern
    for x, y in zip(out, out[1:]):
        if y["start"] - x["end"] < 0.35:
            x["end"] = y["start"]
    return out


def main():
    (PUB / "voice").mkdir(parents=True, exist_ok=True)
    out, t, chars, voices = [], 0.0, 0, []
    for sc in SCENES:
        sc = dict(sc)
        if not sc["text"]:
            sc.update(start=0.0, end=CLIP_LEN, subs=[], cues={})
            out.append(sc)
            t = CLIP_LEN
            continue
        spoken = say(sc["text"])
        chars += len(spoken)
        res = tts(spoken)
        mp3 = PUB / "voice" / f"{sc['id']}.mp3"
        mp3.write_bytes(base64.b64decode(res["audio_base64"]))
        al = res["alignment"]
        assert "".join(al["characters"]) == spoken, sc["id"]
        st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
        d = en[-1]  # Ende des letzten gesprochenen Zeichens (Stille am Dateiende weg)
        length = LEAD + d + TAIL + (END_EXTRA if sc is SCENES[-1] or sc["id"] == SCENES[-1]["id"] else 0)
        sc.update(start=round(t, 3), end=round(t + length, 3), subs=subtitles(spoken, st, en, t + LEAD),
                  audio=f"voice/{sc['id']}.mp3", voiceAt=LEAD, voiceDur=round(d, 3), cues={})
        if sc["id"] in CUES:
            name, word = CUES[sc["id"]]
            sc["cues"][name] = round(LEAD + st[spoken.index(word)], 3)
        voices.append((sc["start"] + LEAD, sc["start"] + LEAD + d))
        out.append(sc)
        t += length
    data = dict(total=round(t, 3), voice=None, voices=voices, scenes=out)
    (PUB / "timeline.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}  Länge: {t:.1f} s")


if __name__ == "__main__":
    main()
