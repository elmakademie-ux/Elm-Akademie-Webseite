"""
Fabel-Short „Der Esel im Brunnen“ (9:16) – Sprecher Toni Brant (ElevenLabs).
Schreibt public/voice/<id>.mp3 und public/timeline.json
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
    ("brunnen", "Ein alter Esel fällt in einen tiefen Brunnen. Stundenlang schreit er. "
                "Der Bauer findet keinen Weg, ihn herauszuholen.", 0.8, 0.4),
    ("erde", "Also beschließt er, den Brunnen einfach zuzuschütten. Schaufel um Schaufel fällt Erde auf den Esel. "
             "Zuerst schreit er noch lauter. Dann wird er plötzlich still.", 0.2, 0.4),
    ("aufstieg", "Der Bauer schaut hinunter und traut seinen Augen nicht. Bei jeder Schaufel schüttelt der Esel "
                 "die Erde ab und tritt einen Schritt darauf. Bis er einfach über den Rand steigt und davonläuft.", 0.2, 0.6),
    ("lehre", "Die Erde, die ihn begraben sollte, wurde seine Treppe.", 0.3, 1.2),
    ("du", "Und genau so ist es bei dir. Jemand lacht über deinen Akzent. Schüttel es ab. Tritt drauf. "
           "Du machst beim Sprechen einen Fehler. Lern daraus. Tritt drauf. "
           "Ein Brief vom Amt, den du nicht verstehst. Frag nach. Tritt drauf.", 0.2, 0.6),
    ("ende", "Jedes Problem ist eine Schaufel Erde. Du entscheidest, ob sie dich begräbt, oder ob sie dich höher bringt. "
             "Schick das jemandem, der gerade im Brunnen steckt.", 0.2, 2.2),
]

SHOW = {}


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
        rest = next((m for m in range(k + 1, len(ws)) if ws[m]["w"][-1] in ".?!,"), len(ws) - 1) - k  # Wörter bis Satz-/Kommaende
        full = len(cur) >= max_words and rest > 2  # keine einzelnen Restwörter in eine neue Zeile schieben
        if w["w"][-1] in ".?!" or (w["w"][-1] == "," and len(cur) >= 3) or full or k == len(ws) - 1:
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
