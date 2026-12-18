"""
Dari-Untertitel für „Zu spät, Omid.“ einbrennen (unter den deutschen Untertiteln).

Satzzeiten aus public/timeline.json (ElevenLabs-Ausrichtung bzw. Clip-Untertitel).
Bilder über menschlichkeit/dari.py (raqm, RTL). Aufruf: python3 dari_untertitel.py
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "menschlichkeit"))
import dari  # noqa: E402

SRC = ROOT / "zu_spaet_omid.mp4"
DST = ROOT / "zu_spaet_omid_dari.mp4"
TOP = 1300  # Oberkante; deutsche Untertitel enden bei 1280 (sichere Zone über der App-Leiste)

FA = [
    "«می‌خواهم صریحاً از همهٔ مردم افغانستان معذرت بخواهم …",
    "… و از همهٔ مردم سوریه معذرت بخواهم.»",
    "امید مؤذن معذرت می‌خواهد.",
    "از همهٔ مردم افغانستان و سوریه.",
    "در افغانستان می‌گوییم: بعد از گوز زدن چهار زانو نشستن فایده ندارد.",
    "این آسیب مدت‌هاست که وارد شده.",
    "چون پیش از این در برابر مخاطبان بسیار زیاد گفته بود: «دختری توسط شش سوری مورد تجاوز قرار گرفت، پسری توسط یک افغان چاقو خورد.»",
    "و: «تو خوب می‌دانی منظورم چه کسانی است.",
    "هر بیننده می‌داند منظور ما چه کسانی است.»",
    "«من پدر هستم، سه دختر دارم، و وقتی بعضی گزارش‌ها را می‌خوانم،",
    "این مرا به شدت تحریک می‌کند.",
    "آن وقت واقعاً نگرانی بسیار بزرگی در من ایجاد می‌شود …",
    "[…] از کسانی معذرت می‌خواهم که خود را مخاطب این حرف‌ها احساس می‌کنند.»",
    "نگرانی‌ات را به عنوان یک پدر درک می‌کنیم.",
    "اما پدران افغان و سوری هم دختر دارند.",
    "کسی که از «کسانی که خود را مخاطب احساس می‌کنند» معذرت می‌خواهد، مسئولیت را به گردن آسیب‌دیدگان می‌اندازد.",
    "منظورت دقیقاً همان‌ها بودند.",
    "«باید بیشتر دربارهٔ مجرمان صحبت می‌کردم،",
    "از هر تباری، و کمتر دربارهٔ ملیت‌ها.»",
    "این دقیقاً همان چیزی است که ما خواسته بودیم.",
    "اما یک ویدیوی کوتاه چیزی را که در برابر این همه انسان گفته شد، درمان نمی‌کند.",
    "نزد ما می‌گویند: زخمی که از یک حرف ایجاد شود، التیام نمی‌یابد.",
    "اگر معذرت‌خواهی‌ات واقعی است، آن را نشان بده.",
    "گفته‌هایت را همان جایی اصلاح کن که آن‌ها را گفتی.",
    "و در آینده دربارهٔ مجرمان صحبت کن، نه دربارهٔ ملت‌ها.",
]
END_FA = "مجرمان را نام ببرید، نه ملت‌ها را."


def sentences(tl):
    out = []
    for s in tl["segments"]:
        st, last = None, None
        for x in s["subs"]:
            st = x["start"] if st is None else st
            last = x["end"]
            if x["text"].rstrip("“").endswith((".", "!", "?")) or s["kind"] == "clip":
                out.append((s["start"] + st, s["start"] + last))
                st = None
    return out


def main():
    tl = json.loads((ROOT / "public" / "timeline.json").read_text())
    times = sentences(tl)
    assert len(times) == len(FA), (len(times), len(FA))
    subs = [(a, b + 0.2, t) for (a, b), t in zip(times, FA)]
    end = tl["segments"][-1]
    subs.append((end["start"] + 0.5, end["start"] + end["duration"], END_FA))
    tmp = Path(tempfile.mkdtemp())
    dari.SIZE, dari.MAX_W = 44, 940
    inputs, chain, last = [], [], "0:v"
    for i, (a, b, text) in enumerate(subs):
        p = tmp / f"s{i}.png"
        h = dari.sub_image(text, p)
        inputs += ["-i", str(p)]
        chain.append(f"[{last}][{i + 1}:v]overlay=0:{TOP}:enable='between(t,{a:.2f},{b:.2f})'[v{i}]")
        last = f"v{i}"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(SRC)] + inputs +
                   ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-map", "0:a",
                    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy",
                    "-movflags", "+faststart", str(DST)], check=True)
    print("Fertig:", DST)


if __name__ == "__main__":
    main()
