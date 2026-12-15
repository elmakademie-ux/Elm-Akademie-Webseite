"""
Szenen und Sprechertext (ENTWURF zur Kontrolle) für das Short über Dr. Ahmad-Fawad Jebran.

Ohne Sprachaufnahme: Untertitelzeiten werden geschätzt (gleichmäßig nach Zeichenzahl).
Nach Freigabe ersetzt stimme.py (ElevenLabs, Stimme Fiona) die Zeiten durch echte.
Schreibt public/timeline.json.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent

SCENES = [
    dict(id="clip", start=0.0, end=5.0, kind="clip", text=""),
    dict(id="s1", start=5.0, end=11.0, kind="s1",
         text="Ein afghanischer Arzt in Deutschland – und eine besondere Erfolgsgeschichte."),
    dict(id="s2", start=11.0, end=19.0, kind="s2",
         text="Dr. Ahmad-Fawad Jebran ist Herzchirurg und Oberarzt an der Universitätsmedizin Göttingen."),
    dict(id="s3", start=19.0, end=32.0, kind="s3",
         text="Mit seinem Team arbeitet er an einem Herzpflaster: Herzmuskelgewebe, im Labor aus Stammzellen gezüchtet. "
              "Es soll Menschen mit schwerer Herzschwäche helfen. Die Ergebnisse erschienen 2025 in der Fachzeitschrift Nature."),
    dict(id="s4", start=32.0, end=45.0, kind="s4",
         text="2025 erhielt er dafür gemeinsam mit seinen Kollegen den Wilhelm P. Winterstein-Preis der Deutschen Herzstiftung. "
              "2026 folgte der Ernst-Derra-Preis der Deutschen Gesellschaft für Thorax-, Herz- und Gefäßchirurgie."),
    dict(id="s5", start=45.0, end=60.0, kind="s5",
         text="Eine Geschichte, die zeigt: Wissenschaft kennt keine Grenzen. Herzlichen Glückwunsch, Dr. Ahmad-Fawad Jebran!"),
]


def chunks(text, max_words=6):
    out, cur = [], []
    for w in text.split():
        cur.append(w)
        abbr = len(w) <= 3 and w.endswith(".")  # z. B. "Dr." oder "P." nicht trennen
        if (w[-1] in ".!?:" and not abbr) or (w[-1] in ",–" and len(cur) >= 3) or len(cur) >= max_words:
            out.append(" ".join(cur))
            cur = []
    if cur:
        out.append(" ".join(cur))
    return out


def main():
    for sc in SCENES:
        subs = []
        if sc["text"]:
            parts = chunks(sc["text"])
            a, b = sc["start"] + 0.5, sc["end"] - 0.6
            total = sum(len(p) + 4 for p in parts)
            t = a
            for p in parts:
                d = (b - a) * (len(p) + 4) / total
                subs.append(dict(text=p, start=round(t, 2), end=round(t + d, 2)))
                t += d
        sc["subs"] = subs
    data = dict(total=SCENES[-1]["end"], voice=None, scenes=SCENES)
    (ROOT / "public" / "timeline.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    print("Zeichen Sprechertext:", sum(len(s["text"]) for s in SCENES))


if __name__ == "__main__":
    main()
