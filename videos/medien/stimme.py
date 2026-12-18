"""
„Die Doppelmoral der Medien muss beseitigt werden“ – Sprecherin Fiona (ElevenLabs) mit Zeitstempeln.

Schreibt public/voice/<id>.mp3 und public/timeline.json. Aufnahmen werden zwischengespeichert.
Aufruf:  python3 stimme.py
"""
import base64
import hashlib
import json
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PUB = ROOT / "public"
CACHE = ROOT.parent / ".cache" / "eleven_ts"
VOICE = "YSsw6Xh8H4vnTOiBI2n5"  # Fiona – Raspy
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.5, "similarity_boost": 0.75, "style": 0.25, "use_speaker_boost": True}

# gesprochen -> im Untertitel
SHOW = {"fünfundfünfzigjähriger": "55-jähriger", "fünfundneunzig": "95",
        "vierunddreißig": "34", "zweitausendvierundzwanzig": "2024",
        "zweitausendfünfundzwanzig": "2025", "zehnjährigen": "10-jährigen"}

HESTERMANN = "Quelle: Thomas Hestermann, Auswertung von TV- und Zeitungsberichten (Jan.–Apr. 2025), via Mediendienst Integration / epd"
PKS = "Quelle: BKA, Polizeiliche Kriminalstatistik 2024 (Gewaltkriminalität), via epd"

SCENES = [
    ("titel", dict(look="titel", lines=["Die Doppelmoral der Medien muss beseitigt werden."])),
    ("clip", None),
    ("s1", dict(look="leer", title="Fällt euch etwas auf?", lines=[
        "Ein verurteilter Sexualstraftäter soll einen zehnjährigen Jungen missbraucht haben. Ein furchtbarer Verdacht.",
        "Unsere Gedanken sind bei dem Kind und seiner Familie.",
        "Aber fällt euch etwas auf?",
        ("Kein Name. Kein Foto. Nur: ein fünfundfünfzigjähriger Deutscher.",
         dict(card=dict(big="Kein Name · Kein Foto", label="nur: „55-jähriger Deutscher“", source=""))),
    ])),
    ("s2", dict(look="kodex", title="Persönlichkeitsschutz", lines=[
        ("Und das ist richtig so. Der Pressekodex schützt die Persönlichkeitsrechte, auch von Tatverdächtigen. Bis zu einem Urteil gilt die Unschuldsvermutung.",
         dict(card=dict(big="Pressekodex · Ziffer 8", label="Schutz der Persönlichkeit – auch bei Tatverdächtigen",
                        source="Quelle: Deutscher Presserat, Pressekodex, Ziffer 8 / Richtlinie 8.1"))),
        "Aber dann muss dieser Schutz für alle gelten.",
    ])),
    ("s3", dict(look="leer", title="Gleiche Regeln für alle?", lines=[
        "Ist der Verdächtige Afghane, Syrer oder Iraker, sehen wir oft etwas anderes.",
        "Die Herkunft steht in der Überschrift. In sozialen Medien kursieren Name und Foto, oft schon bei kleineren Delikten.",
    ])),
    ("s4", dict(look="zahlen", title="Was Studien zeigen", lines=[
        ("Eine Auswertung des Medienwissenschaftlers Thomas Hestermann zeigt: Wenn Fernsehberichte über Gewalttaten die Herkunft nennen, geht es in rund fünfundneunzig Prozent der Fälle um Ausländer.",
         dict(card=dict(big="≈ 95 %", label="der TV-Berichte über Gewalttaten, die eine Herkunft nennen, betreffen nichtdeutsche Tatverdächtige", source=HESTERMANN))),
        ("Laut Polizeilicher Kriminalstatistik zweitausendvierundzwanzig waren bei Gewaltkriminalität aber nur rund vierunddreißig Prozent der Tatverdächtigen keine Deutschen.",
         dict(card=dict(big="34,4 %", label="nichtdeutsche Tatverdächtige bei Gewaltkriminalität (2024)", source=PKS))),
    ])),
    ("s5", dict(look="leer", title="Gleiche Maßstäbe", lines=[
        "So entsteht ein verzerrtes Bild: Ausländer wirken gefährlicher, deutsche Täter werden unsichtbar.",
        "Wir fordern keinen Pranger für irgendwen. Wir fordern gleiche Maßstäbe, egal welche Herkunft.",
        ("Die Doppelmoral der Medien muss beseitigt werden.",
         dict(card=dict(big="Gleiche Maßstäbe für alle.", label="", source=""))),
    ])),
    ("end", None),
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


def duration(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                                capture_output=True, text=True).stdout)


def show(t):
    for k, v in SHOW.items():
        t = t.replace(k, v)
    return t


def subtitles(text, st, en, off, max_words=6):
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
        brk = w[-1] in ".?!:" or (w[-1] == "," and len(cur) >= 3) or (
            len(cur) >= max_words and not (nxt and nxt[-1] in ".?!:" and len(cur) < max_words + 2))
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
    segs, chars = [], 0
    for sid, spec in SCENES:
        if sid == "clip":
            segs.append(dict(id=sid, kind="clip", duration=duration(PUB / "clips" / "bericht.mp4"), subs=[], cards=[]))
            continue
        if sid == "end":
            segs.append(dict(id=sid, kind="end", duration=3.0, subs=[], cards=[]))
            continue
        lines = [(l, {}) if isinstance(l, str) else l for l in spec["lines"]]
        text = " ".join(l for l, _ in lines)
        chars += len(text)
        res = tts(text)
        mp3 = PUB / "voice" / f"{sid}.mp3"
        mp3.write_bytes(base64.b64decode(res["audio_base64"]))
        al = res["alignment"]
        assert "".join(al["characters"]) == text, sid
        st, en = al["character_start_times_seconds"], al["character_end_times_seconds"]
        subs, cards, pos = [], [], 0
        for line, extra in lines:
            s, e = pos, pos + len(line) - 1
            subs += subtitles(line, st[s:e + 1], en[s:e + 1], LEAD)
            if "card" in extra:
                cards.append(dict(start=round(LEAD + st[s], 3), end=round(LEAD + en[e] + 1.0, 3), **extra["card"]))
            pos += len(line) + 1
        d = LEAD + en[-1] + TAIL
        if sid == "titel":
            d += 0.6
        if cards and cards[-1]["end"] > d:
            cards[-1]["end"] = d
        segs.append(dict(id=sid, kind="speech", look=spec["look"], title=spec.get("title", ""), audio=f"voice/{sid}.mp3",
                         voiceAt=LEAD, duration=round(d, 3), subs=subs if sid != "titel" else [], cards=cards))
    t = 0.0
    for s in segs:
        s["start"] = round(t, 3)
        t += s["duration"]
    (PUB / "timeline.json").write_text(json.dumps(dict(segments=segs, total=round(t, 3)), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}  Länge: {t:.1f} s")


if __name__ == "__main__":
    main()
