"""
Dari-Untertitel für das Jebran-Short einbrennen (unter den deutschen Untertiteln).

Zeiten aus public/timeline.json (ElevenLabs-Ausrichtung); Bilder über menschlichkeit/dari.py.
Aufruf:  python3 dari_untertitel.py  -> jebran_kurzportraet_dari.mp4
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "menschlichkeit"))
import dari  # noqa: E402

SRC = ROOT / "jebran_kurzportraet.mp4"
DST = ROOT / "jebran_kurzportraet_dari.mp4"
BOTTOM = 1810  # Unterkante; deutsche Untertitel enden bei 1590

# (erster, letzter deutscher Untertitel-Abschnitt) -> Dari
FA = [
    ((0, 1), "یک داکتر افغان در آلمان – و یک داستان موفقیت ویژه."),
    ((2, 3), "داکتر احمد فواد جبران جراح قلب و داکتر ارشد در مرکز طبی پوهنتون گوتینگن است."),
    ((4, 5), "او با تیم خود روی یک «پلستر قلب» کار می‌کند:"),
    ((6, 6), "بافت عضلهٔ قلب که در لابراتوار از سلول‌های بنیادی پرورش داده می‌شود."),
    ((7, 7), "هدف آن کمک به انسان‌هایی است که از ضعف شدید قلب رنج می‌برند."),
    ((8, 9), "نتایج آن در سال ۲۰۲۵ در مجلهٔ علمی «نیچر» نشر شد."),
    ((10, 12), "در سال ۲۰۲۵ او همراه با همکارانش جایزهٔ «ویلهلم پ. وینترشتاین» بنیاد قلب آلمان را دریافت کرد."),
    ((13, 15), "در سال ۲۰۲۶ جایزهٔ «ارنست دِرا» از انجمن جراحی سینه، قلب و رگ‌های آلمان به او رسید."),
    ((16, 16), "داستانی که نشان می‌دهد:"),
    ((17, 17), "علم مرز نمی‌شناسد."),
    ((18, 18), "تبریک صمیمانه، داکتر احمد فواد جبران!"),
]


def main():
    tl = json.loads((ROOT / "public" / "timeline.json").read_text())
    chunks = [x for sc in tl["scenes"] for x in sc["subs"]]
    assert len(chunks) == 19, len(chunks)
    tmp = Path(tempfile.mkdtemp())
    dari.SIZE, dari.MAX_W = 44, 940
    inputs, chain, last = [], [], "0:v"
    for i, ((a, b), text) in enumerate(FA):
        t0, t1 = chunks[a]["start"], chunks[b]["end"] + 0.25
        p = tmp / f"s{i}.png"
        h = dari.sub_image(text, p)
        inputs += ["-i", str(p)]
        chain.append(f"[{last}][{i + 1}:v]overlay=0:{BOTTOM - h}:enable='between(t,{t0:.2f},{t1:.2f})'[v{i}]")
        last = f"v{i}"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(SRC)] + inputs +
                   ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-map", "0:a",
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy",
                    "-movflags", "+faststart", str(DST)], check=True)
    print("Fertig:", DST)


if __name__ == "__main__":
    main()
