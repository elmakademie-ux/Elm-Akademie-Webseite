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
    "clip3": dict(file="clips/marcin_3_freunde.mp4", stamp="1:16:55",
                  label="Originalausschnitt · Marcin (Freiformation)"),
}

# Sprechertexte. Ein Satz kann eine Einblendung (card) oder Überschrift (title) auslösen.
SCENES = [
    ("clip1", None),
    ("s1", dict(title="Zusammenhang ist kein Beweis", look="intro", lines=[
        "Marcin, lass uns bitte eines klarstellen:",
        "Die Kriminalität in Deutschland ist kein Problem, das man einfach den Afghanen zuschreiben kann.",
        "Deutschland hat unterschiedliche Formen von Kriminalität, unterschiedliche Tätergruppen und ganz unterschiedliche gesellschaftliche Ursachen.",
        "Wenn du nahelegst, dass die Kriminalität in Deutschland mit Afghanen zusammenhängt, dann musst du diesen Zusammenhang auch nachweisen.",
        "Nicht mit Vermutungen. Nicht mit einzelnen Nachrichtenmeldungen. Sondern mit belastbaren Daten.",
        "Dass sich die Kriminalität in Deutschland und Afghanistan unterschiedlich entwickelt, beweist noch lange nicht, dass afghanische Menschen, die nach Deutschland gekommen sind, dafür verantwortlich sind.",
        ("Eine zeitliche Entwicklung ist kein Kausalitätsbeweis.",
         dict(card=dict(big="Zeitliche Entwicklung ≠ Ursache", label="Korrelation ist kein Kausalitätsbeweis", source=""))),
    ])),
    ("s2", dict(title="Über wen sprichst du?", look="zahlen", lines=[
        "Marcin, weißt du eigentlich, über wie viele Menschen du sprichst?",
        ("Nach dem Mikrozensus 2025 leben rund 507.000 Menschen mit afghanischer Einwanderungsgeschichte in Deutschland.",
         dict(card=dict(big="≈ 507.000", label="Menschen mit afghanischer Einwanderungsgeschichte (2025)",
                        source="Quelle: Statistisches Bundesamt, Mikrozensus 2025 (Erstergebnisse), via bpb"))),
        "Darunter sind Familien, Kinder, Studenten, Arbeitnehmer, Unternehmer und Menschen, die hier geboren und aufgewachsen sind.",
        ("Allein im April 2026 waren rund hundertsiebenunddreißigtausendsechshundert Afghaninnen und Afghanen sozialversicherungspflichtig beschäftigt.",
         dict(card=dict(big="≈ 137.600", label="sozialversicherungspflichtig Beschäftigte mit afghanischer Staatsangehörigkeit (April 2026)",
                        source="Quelle: Bundesagentur für Arbeit, Migrationsmonitor 06/2026, via Mediendienst Integration"))),
        "Das sind Menschen, die arbeiten, ihren Lebensunterhalt verdienen und einen Beitrag zu unserer Gesellschaft leisten.",
        "Natürlich gibt es auch unter Afghanen Straftäter. Das bestreitet niemand.",
        "Aber warum soll das Verhalten einzelner Menschen das Bild einer gesamten Bevölkerung bestimmen?",
    ])),
    ("clip2", None),
    ("s3", dict(title="Würdest du das akzeptieren?", look="spiegel", lines=[
        "Und Marcin, noch etwas:",
        ("Du bist selbst 1982 in Polen geboren. Das erzählst du in genau diesem Podcast.",
         dict(card=dict(big="Geboren 1982 in Polen", label="Marcin über sich selbst",
                        source="Quelle: {ungeskriptet} by Ben, ab 10:57"))),
        "Stell dir einmal vor, jemand würde in Deutschland ständig über polnische Straftäter sprechen, einzelne Kriminalfälle zeigen und daraus ein Bild machen, als wären Polen grundsätzlich kriminell.",
        "Würdest du das akzeptieren?",
        "Würdest du es gerecht finden, wenn Millionen polnische Menschen wegen des Verhaltens einzelner Straftäter unter Generalverdacht gestellt würden?",
        "Wahrscheinlich nicht.",
        "Warum verwendest du dann gegenüber Afghanen einen Maßstab, den du für deine eigene Herkunftsgruppe vermutlich nicht akzeptieren würdest?",
        "Man kann Straftaten kritisieren. Man kann Täter zur Verantwortung ziehen. Aber man darf nicht ein ganzes Volk wegen einzelner Menschen herabsetzen.",
    ])),
    ("clip3", None),
    ("s4", dict(title="Reichweite und Verantwortung", look="orb", lines=[
        "Fairerweise: Du sagst auch, dass du afghanische Freunde hast und nicht alle meinst. Gut. Dann sprich aber auch so.",
        "Und noch eine Frage, Marcin:",
        "Was bewirken solche pauschalen Aussagen eigentlich?",
        "Sie erzeugen ein negatives Bild von Hunderttausenden Menschen, die du überhaupt nicht kennst.",
        "Wenn zugespitzte Aussagen über ganze Bevölkerungsgruppen Aufmerksamkeit und Follower bringen, sollte man umso genauer darauf achten, ob sie auch sachlich gerechtfertigt sind.",
        ("Reichweite darf niemals wichtiger sein als Verantwortung.",
         dict(card=dict(big="Reichweite < Verantwortung", label="", source=""))),
        "Du hast eine öffentliche Plattform. Nutze sie, um über konkrete Probleme zu sprechen, nicht um Vorurteile gegenüber einer ganzen Bevölkerungsgruppe zu verstärken.",
    ])),
    ("s5", dict(title="Kritisiere Straftäter. Nicht ganze Völker.", look="gemeinschaft", lines=[
        "Marcin, niemand verlangt von dir, Kriminalität schönzureden.",
        "Wer Straftaten begeht, muss dafür Verantwortung übernehmen. Ganz gleich, ob er Afghane, Pole, Deutscher oder jemand anderer ist.",
        "Aber Gerechtigkeit bedeutet auch, unschuldige Menschen nicht für die Taten anderer verantwortlich zu machen.",
        "Eine Nationalität ist kein Beweis für Kriminalität.",
        "Einzelne Straftäter repräsentieren kein ganzes Volk.",
        "Und wenn du Respekt für deine eigene Herkunft erwartest, solltest du denselben Respekt auch anderen Menschen entgegenbringen.",
        "Kritisiere Straftäter. Nicht ganze Völker.",
        "Das ist der Unterschied zwischen einer sachlichen Kritik und einem Vorurteil.",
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


def main():
    (PUB / "voice").mkdir(parents=True, exist_ok=True)
    segments, chars = [], 0
    for sid, spec in SCENES:
        if spec is None:
            seg = dict(id=sid, kind="clip" if sid.startswith("clip") else "end")
            if sid in CLIPS:
                c = CLIPS[sid]
                p = PUB / c["file"]
                seg.update(file=c["file"], stamp=c["stamp"], label=c["label"], source=SRC,
                           duration=duration(p) if p.exists() else 8.0, missing=not p.exists())
            else:
                seg.update(duration=8.0)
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
        subs, cards, pos = [], [], 0
        for line, extra in lines:
            s, e = pos, pos + len(line) - 1
            subs += subtitle_chunks(line, starts[s:e + 1], ends[s:e + 1], 0)
            if "card" in extra:
                cards.append(dict(start=starts[s], end=ends[e] + 1.2, **extra["card"]))
            pos += len(line) + 1
        seg = dict(id=sid, kind="speech", audio=f"voice/{sid}.mp3", title=spec["title"], look=spec["look"],
                   duration=duration(mp3) + 0.6, subs=subs, cards=cards)
        segments.append(seg)
    t = 0.0
    for seg in segments:
        seg["start"] = round(t, 3)
        t += seg["duration"]
    (PUB / "timeline.json").write_text(json.dumps(dict(segments=segments, total=t), ensure_ascii=False, indent=1))
    print(f"Zeichen: {chars}, Gesamtlänge: {t:.1f} s")
    for s in segments:
        print(f"  {s['id']:6} {s['start']:7.1f}  {s['duration']:5.1f}s {'(fehlt)' if s.get('missing') else ''}")


if __name__ == "__main__":
    main()
