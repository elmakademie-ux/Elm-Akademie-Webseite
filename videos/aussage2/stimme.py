"""
„Zu spät, Omid“ – Kritik an der Entschuldigung von Omid Mouazzen – Sprecherin Fiona (ElevenLabs) mit Zeitstempeln.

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

SHOW = {}

PODCAST = "Omid Mouazzen bei {ungeskriptet} by Ben · youtu.be/d5gOStU_gQ8"
CLIPSRC = "Originalausschnitt · Video von Omid Mouazzen (Social Media)"
CLIPS = {
    "c1": dict(a=43.0, b=49.03, subs=[(43.0, 46.8, "„Ich möchte mich explizit bei allen Menschen aus Afghanistan entschuldigen …"),
                                      (46.8, 49.03, "… und allen Menschen aus Syrien entschuldigen.“")]),
    "c2": dict(a=30.6, b=42.95, subs=[(30.6, 35.1, "„Ich bin Vater, ich habe drei Töchter, und wenn ich dann gewisse Berichte lese,"),
                                      (35.1, 36.5, "dann triggert mich das extrem."),
                                      (36.5, 39.6, "Dann löst das in mir wirklich eine ganz große Sorge aus …"),
                                      (39.6, 42.95, "[…] Menschen entschuldigen, die sich hierdurch angesprochen fühlen.“")]),
    "c3": dict(a=22.1, b=30.2, subs=[(22.1, 27.0, "„Ich hätte mehr über Straftäter sprechen müssen,"),
                                     (27.0, 30.2, "jeglicher Herkunft, und weniger über Nationalitäten.“")]),
}

SCENES = [
    ("c1", None),
    ("s1", dict(title="Zu spät, Omid.", lines=[
        "Omid Mouazzen entschuldigt sich. Bei allen Menschen aus Afghanistan und Syrien.",
        ("In Afghanistan sagen wir: Nach dem Pupsen still sitzen zu bleiben, ist Dummheit.",
         dict(card=dict(big="„Nach dem Pupsen still sitzen – das ist Dummheit.“", label="Deutsche Übersetzung sinngemäß", source="", proverb=True,
                        fa="بعد از گوز زدن چهار زانو نشستن فایده ندارد."))),
        "Der Schaden ist längst passiert.",
    ])),
    ("s2", dict(title="Was er vorher gesagt hat", lines=[
        "Denn vorher sagte er vor einem riesigen Publikum:",
        ("Mädchen von sechs Syrern vergewaltigt, Junge von einem Afghanen abgestochen.",
         dict(card=dict(big="„Mädchen von sechs Syrern vergewaltigt, Junge von dem Afghan abgestochen.“", label="Omid Mouazzen", source=PODCAST + " · [31:57]", quote=True))),
        ("Und: Aber du weißt genau, wen ich meine. Jeder Zuschauer weiß, wen wir meinen.",
         dict(card=dict(big="„Aber du weißt genau, wen ich meine. Jeder Zuschauer weiß, wen wir meinen.“", label="Omid Mouazzen", source=PODCAST + " · [40:03]", quote=True))),
    ])),
    ("c2", None),
    ("s3", dict(title="Auch unsere Väter haben Töchter", lines=[
        "Deine Sorge als Vater verstehen wir. Aber afghanische und syrische Väter haben auch Töchter.",
        ("Und wer sich bei denen entschuldigt, die sich angesprochen fühlen, schiebt die Verantwortung auf die Verletzten. Du hast sie ja gemeint.",
         dict(card=dict(big="Nicht „angesprochen fühlen“.", label="Gemeint waren sie.", source=""))),
    ])),
    ("c3", None),
    ("s4", dict(title="Worte verletzen", lines=[
        "Genau das haben wir gefordert. Doch ein kurzes Video heilt nicht, was vor so vielen Menschen gesagt wurde.",
        ("Bei uns heißt es: Die Wunde, die durch ein Wort entsteht, heilt nicht.",
         dict(card=dict(big="„Die Wunde, die durch ein Wort entsteht, heilt nicht.“", label="Deutsche Übersetzung sinngemäß", source="", proverb=True,
                        fa="زخم شمشیر خوب می‌شود ولی زخم زبان نه."))),
    ])),
    ("s5", dict(title="Zeig, dass du es ernst meinst", lines=[
        "Wenn deine Entschuldigung ernst gemeint ist, dann zeig es.",
        ("Korrigiere deine Aussagen dort, wo du sie gemacht hast.",
         dict(card=dict(big="Gleiche Bühne. Gleiche Reichweite.", label="Eine Korrektur gehört dorthin, wo die Aussage gemacht wurde.", source=""))),
        "Und sprich in Zukunft über Täter, nicht über ganze Völker.",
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
        if sid in CLIPS:
            c = CLIPS[sid]
            segs.append(dict(id=sid, kind="clip", clipFrom=c["a"], duration=round(c["b"] - c["a"], 3), source=CLIPSRC,
                             subs=[dict(start=round(x - c["a"], 3), end=round(y - c["a"], 3), text=t) for x, y, t in c["subs"]], cards=[]))
            continue
        if sid == "end":
            segs.append(dict(id=sid, kind="end", duration=3.2, subs=[], cards=[]))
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
        if cards and cards[-1]["end"] > d:
            cards[-1]["end"] = d
        segs.append(dict(id=sid, kind="speech", look=spec.get("look", ""), title=spec.get("title", ""), audio=f"voice/{sid}.mp3",
                         voiceAt=LEAD, duration=round(d, 3), subs=subs, cards=cards))
    t = 0.0
    for s in segs:
        s["start"] = round(t, 3)
        t += s["duration"]
    (PUB / "timeline.json").write_text(json.dumps(dict(segments=segs, total=round(t, 3)), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}  Länge: {t:.1f} s")


if __name__ == "__main__":
    main()
