"""
Sprecherpassagen für "Marcin, mach nicht ein ganzes Volk zu Kriminellen!" erzeugen.

ElevenLabs (Stimme Toni Brant, eleven_multilingual_v2) mit Zeitstempeln pro Zeichen.
Schreibt public/voice/<id>.mp3 und public/timeline.json (Segmente, Untertitel, Einblendungen).
Der API-Schlüssel wird vom Netzwerk-Proxy eingesetzt; fertige Aufnahmen werden
zwischengespeichert, damit kein Text zweimal bezahlt wird.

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
VOICE = "PrI7Ao5YWhQJ6bOfhWu1"  # Toni Brant – Deep, Soothing and Smart
MODEL = "eleven_multilingual_v2"
SETTINGS = {"stability": 0.55, "similarity_boost": 0.75, "style": 0.15, "use_speaker_boost": True}

# Originalausschnitte: Datei in public/clips, Quelle für die Einblendung.
SRC = "{ungeskriptet} by Ben · „Deutschland radikalisiert sich – ich bin raus“ · youtu.be/H-fDHzpjC5o"
CLIPS = {
    "clip1": dict(file="clips/marcin_1_kriminalitaet.mp4", stamp="1:15:00",
                  label="Originalausschnitt · Marcin (Freiformation)"),
    "clip2": dict(file="clips/marcin_2_kultur.mp4", stamp="1:02:57",
                  label="Originalausschnitt · Marcin (Freiformation)"),
    "social": dict(file="clips/social_clip_verbrecher.mp4", stamp="",
                   label="Video aus sozialen Medien",
                   source="Ton aus dem Video; ab 0:06 Foto von Marcin aus {ungeskriptet}",
                   photo_from=5.85,
                   subs=[(0.0, 2.7, "„Die Afghanen hatten Angst, auf die Straßen zu gehen.“"),
                         (2.7, 5.7, "„Es finden keine Vergewaltigungen mehr auf offener Straße statt.“"),
                         (5.7, 9.4, "„Es ist weniger Drogenkonsum, weniger Messerstechereien.“"),
                         (9.4, 12.2, "„Strengere Strafen funktionieren als Abschreckung.“"),
                         (12.2, 16.3, "„Und jetzt könnt ihr euch überlegen, wo die ganzen Verbrecher hin sind.“"),
                         (16.3, 18.5, "„Ja genau, bei uns in Deutschland.“")]),
}

# Sprechertexte. Ein Satz kann eine Einblendung (card) oder Überschrift (title) auslösen.
SCENES = [
    ("clip1", None),
    ("s1", dict(title="Zusammenhang ist kein Beweis", look="intro", lines=[
        "Marcin, lass uns eines klarstellen:",
        "Die Kriminalität in Deutschland ist kein Problem, das man einfach den Afghanen zuschreiben kann.",
        "Wer so einen Zusammenhang nahelegt, muss ihn auch nachweisen. Nicht mit Vermutungen, sondern mit belastbaren Daten.",
        ("Und eine zeitliche Entwicklung ist kein Kausalitätsbeweis.",
         dict(card=dict(big="Zeitliche Entwicklung ≠ Ursache", label="Korrelation ist kein Kausalitätsbeweis", source=""))),
    ])),
    ("s2", dict(title="Über wen sprichst du?", look="zahlen", lines=[
        "Weißt du eigentlich, über wie viele Menschen du sprichst?",
        ("Nach dem Mikrozensus 2025 leben rund 507.000 Menschen mit afghanischer Einwanderungsgeschichte in Deutschland.",
         dict(card=dict(big="≈ 507.000", label="Menschen mit afghanischer Einwanderungsgeschichte (2025)",
                        source="Quelle: Statistisches Bundesamt, Mikrozensus 2025 (Erstergebnisse), via bpb"))),
        ("Im April 2026 waren rund hundertsiebenunddreißigtausendsechshundert Afghaninnen und Afghanen sozialversicherungspflichtig beschäftigt.",
         dict(card=dict(big="≈ 137.600", label="sozialversicherungspflichtig Beschäftigte mit afghanischer Staatsangehörigkeit (April 2026)",
                        source="Quelle: Bundesagentur für Arbeit, Migrationsmonitor 06/2026, via Mediendienst Integration"))),
        "Natürlich gibt es auch unter Afghanen Straftäter.",
        "Aber warum soll das Verhalten einzelner das Bild einer ganzen Bevölkerung bestimmen?",
    ])),
    ("clip2", None),
    ("s3", dict(title="Würdest du das akzeptieren?", look="spiegel", lines=[
        ("Und Marcin: Du bist selbst 1982 in Polen geboren.",
         dict(card=dict(big="Geboren 1982 in Polen", label="Marcin über sich selbst",
                        source="Quelle: {ungeskriptet} by Ben, ab 10:57"))),
        "Stell dir vor, jemand würde ständig über polnische Straftäter sprechen und daraus ein Bild machen, als wären Polen grundsätzlich kriminell.",
        "Würdest du das akzeptieren? Wahrscheinlich nicht.",
        "Warum dann dieser Maßstab gegenüber Afghanen?",
        "Man kann Täter zur Verantwortung ziehen. Aber man darf nicht ein ganzes Volk wegen einzelner Menschen herabsetzen.",
    ])),
    ("s4", dict(title="Reichweite und Verantwortung", look="orb", lines=[
        "Fairerweise: Du sagst auch, dass du afghanische Freunde hast und nicht alle meinst. Gut. Dann sprich auch so.",
        "Du hast eine öffentliche Plattform.",
        ("Reichweite darf niemals wichtiger sein als Verantwortung.",
         dict(card=dict(big="Reichweite < Verantwortung", label="", source=""))),
    ])),
    ("s5", dict(title="Kritisiere Straftäter. Nicht ganze Völker.", look="gemeinschaft", lines=[
        "Wer Straftaten begeht, muss Verantwortung übernehmen. Egal ob Afghane, Pole oder Deutscher.",
        "Aber eine Nationalität ist kein Beweis für Kriminalität.",
        "Kritisiere Straftäter. Nicht ganze Völker.",
    ])),
    ("end", None),
]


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


def subtitle_chunks(text, starts, ends, offset, max_words=7):
    """Text in kurze Untertitel teilen; Zeiten aus der Zeichen-Ausrichtung."""
    out, i, n = [], 0, len(text)
    words = []
    while i < n:
        while i < n and text[i] == " ":
            i += 1
        j = i
        while j < n and text[j] != " ":
            j += 1
        if j > i:
            words.append((i, j))
        i = j
    cur = []
    for k, (a, b) in enumerate(words):
        cur.append((a, b))
        w = text[a:b]
        brk = w[-1] in ".?!:" or (w[-1] == "," and len(cur) >= 4) or len(cur) >= max_words
        if brk or k == len(words) - 1:
            s, e = cur[0][0], cur[-1][1] - 1
            chunk = text[s:e + 1]
            for k2, v2 in SUB_FIX.items():
                chunk = chunk.replace(k2, v2)
            out.append(dict(text=chunk, start=offset + starts[s], end=offset + ends[e]))
            cur = []
    return out


# Ausgeschriebene Zahlen (für saubere Aussprache) in den Untertiteln wieder als Ziffern zeigen
SUB_FIX = {"hundertsiebenunddreißigtausendsechshundert": "137.600"}


SHORT_SCENES = [
    ("social", None),
    ("q1", dict(title="Marcin im Podcast", look="zitat", lines=[
        "Und im Podcast Ungeskriptet sagt Marcin: Es ist ja Fakt, dass in Afghanistan die Delikte zurückgegangen sind und in Deutschland steigen die Delikte. Und jetzt kann sich jeder … seine Schlüsse rausziehen.",
    ], quote=dict(text="„Es ist ja Fakt, dass in Afghanistan die Delikte zurückgegangen sind und in Deutschland steigen die Delikte und jetzt kann sich jeder […] seine Schlüsse rausziehen.“",
                  source="Marcin (Freiformation) bei {ungeskriptet} by Ben · [1:15:00]"))),
] + [sc for sc in SCENES if sc[0] in ("s1", "s2")] + [
    ("q2", dict(title="Marcin im Podcast", look="zitat", lines=[
        "Und an anderer Stelle: In Polen eine Faustkultur, hier eine Anzeigenkultur. Und in Afghanistan, da klärt man halt die Probleme anders, dass man da viel gewalttätiger ist.",
    ], quote=dict(text="„Also da [in Polen] hast du eine Faustkultur, hier hast du eine Anzeigenkultur und in Afghanistan […] da klärt man halt die Probleme anders, ja, dass man da viel gewalttätiger ist.“",
                  source="Marcin (Freiformation) bei {ungeskriptet} by Ben · [1:03:00]"))),
] + [sc for sc in SCENES if sc[0] in ("s3", "s4", "s5", "end")]


def main(scenes=SCENES, out="timeline.json"):
    (PUB / "voice").mkdir(parents=True, exist_ok=True)
    segments, chars = [], 0
    for sid, spec in scenes:
        if spec is None:
            seg = dict(id=sid, kind="clip" if sid in CLIPS else "end")
            if sid in CLIPS:
                c = CLIPS[sid]
                p = PUB / c["file"]
                seg.update(file=c["file"], stamp=c["stamp"], label=c["label"], source=c.get("source", SRC),
                           duration=duration(p) if p.exists() else 20.0, missing=not p.exists(),
                           subs=[dict(start=a, end=b, text=x) for a, b, x in c.get("subs", [])],
                           photo_from=c.get("photo_from"))
            else:
                seg.update(duration=6.0)
            segments.append(seg)
            continue
        lines = [(l, {}) if isinstance(l, str) else l for l in spec["lines"]]
        text = " ".join(l for l, _ in lines)
        chars += len(text)
        res = tts(text)
        mp3 = PUB / "voice" / f"{sid}.mp3"
        mp3.write_bytes(base64.b64decode(res["audio_base64"]))
        al = res["alignment"]
        assert "".join(al["characters"]) == text, sid
        starts, ends = al["character_start_times_seconds"], al["character_end_times_seconds"]
        subs, cards, pos, linetimes = [], [], 0, []
        for line, extra in lines:
            s, e = pos, pos + len(line) - 1
            lt = line
            for k2, v2 in SUB_FIX.items():
                lt = lt.replace(k2, v2)
            linetimes.append(dict(text=lt, start=starts[s], end=ends[e]))
            subs += subtitle_chunks(line, starts[s:e + 1], ends[s:e + 1], 0)
            if "card" in extra:
                cards.append(dict(start=starts[s], end=ends[e] + 1.2, **extra["card"]))
            pos += len(line) + 1
        seg = dict(id=sid, kind="speech", audio=f"voice/{sid}.mp3", title=spec["title"], look=spec["look"],
                   duration=duration(mp3) + 0.6, subs=subs, cards=cards, quote=spec.get("quote"), lines=linetimes)
        segments.append(seg)
    t = 0.0
    for seg in segments:
        seg["start"] = round(t, 3)
        t += seg["duration"]
    (PUB / out).write_text(json.dumps(dict(segments=segments, total=t), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}, Gesamtlänge: {t:.1f} s")
    for s in segments:
        print(f"  {s['id']:6} {s['start']:7.1f}  {s['duration']:5.1f}s {'(fehlt)' if s.get('missing') else ''}")


if __name__ == "__main__":
    import sys
    if "--short" in sys.argv:
        main(SHORT_SCENES, "timeline_short.json")
    else:
        main()
