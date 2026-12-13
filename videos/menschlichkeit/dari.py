"""
Dari-Untertitel für Video 08 einbrennen.

Die Zeiten der Kommentarszenen stammen aus render.build_timeline() (soldat.py),
die des Intro-Clips aus einer Transkription mit faster-whisper. Jeder Untertitel wird
mit PIL (raqm, rechts-nach-links) als Bild erzeugt und mit ffmpeg eingeblendet.

Aufruf:  python3 dari.py   -> out/08_ein_toter_mensch_ist_kein_erfolg_dari.mp4
"""
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "out" / "08_ein_toter_mensch_ist_kein_erfolg.mp4"
DST = ROOT / "out" / "08_ein_toter_mensch_ist_kein_erfolg_dari.mp4"
FONT = ROOT.parent / ".cache" / "fonts" / "Vazirmatn-Bold.ttf"
FONT_URL = "https://raw.githubusercontent.com/rastikerdar/vazirmatn/master/fonts/ttf/Vazirmatn-Bold.ttf"

W = 1080
BOTTOM = 1430  # Unterkante der Untertitel (über den deutschen Wort-Untertiteln)
SIZE = 50
MAX_W = 940

SUBS = [
    # Intro: Ausschnitt aus dem Podcast
    (0.0, 2.6, "– کشتن انسان‌ها لذت دارد؟\n– بلی."),
    (7.0, 10.0, "تو ۲۱ ساله بودی و به افغانستان رفتی. چه احساسی داشتی؟"),
    (10.0, 12.0, "کیف داد! بالاخره!"),
    (12.0, 15.0, "من سرباز شدم، چون می‌خواستم جنگجو باشم. از کودکی می‌خواستم جنگجو شوم."),
    (15.0, 19.0, "می‌خواستم حتماً به جنگ بروم. واقعاً کیف داد."),
    (19.0, 24.0, "اولین بار که به کسی شلیک کردم، او را زدم و دیدم که چطور به زمین افتاد."),
    (24.0, 27.0, "مشت به مشت زدیم. کیف داد."),
    (27.0, 32.0, "– ائتلاف سوسیال‌دموکرات‌ها و سبزها شما را به افغانستان فرستاد.\n– چه این مأموریت را از نظر سیاسی خوب بدانی یا نه…"),
    (32.0, 38.0, "اگر مردم فقط می‌دانستند: یک زن را تا سینه در خاک دفن می‌کنند و همه مردها آن‌قدر سنگ می‌زنند تا بمیرد."),
    (38.0, 44.0, "از پسران ۱۱ ساله توسط مردان مسن‌تر سوءاستفاده می‌شود. آمیزش با حیوانات، چون آنجا دوست‌دختر وجود ندارد."),
    (44.0, 48.0, "در این شرایط، دشمن دانستن یک اسلام‌گرا کار چندان سختی نیست."),
    (48.0, 52.0, "آنجا همرزمانم کشته شدند. آن‌ها با جان‌شان به من اعتماد کرده بودند."),
    (52.0, 56.3, "فکر می‌کنی آنجا سیاست برایم مهم است؟ هر کاری می‌کنم تا مردانم را دوباره به خانه برگردانم."),
    # Kommentar
    (56.4, 58.9, "چه دیدگاه وحشتناکی نسبت به انسان!"),
    (58.9, 64.6, "یک سرباز سابق نشسته و با شوق از مأموریتش در افغانستان قصه می‌کند."),
    (64.6, 74.5, "اگر شلیک به انسان‌ها و مرگ یک انسان دیگر برای او تجربه‌ای «کیف‌آور» بوده، این داستان قهرمانی نیست، بلکه نشانه‌ای ترسناک از نبود همدردی است."),
    (74.5, 79.7, "تو از افغانستان حرف می‌زنی، از خشونت، از سوءاستفاده و از جنایت‌های دیگران."),
    (79.7, 86.2, "اما چه کسی به تو این حق را داده که رنج یک کشور کامل را به موضوع خیال‌پردازی‌های جنگی شخصی‌ات تبدیل کنی؟"),
    (86.2, 94.7, "افغانستان میدان بازی ماجراجویان نیست. آنجا انسان‌ها زندگی می‌کنند. انسان‌هایی با خانواده، فرزندان، امیدها و حق زندگی."),
    (94.7, 102.2, "برای مردم آنجا جنگ یعنی ماجراجویی، شهرت یا هیجان نیست، بلکه یعنی ترس، از دست دادن، آسیب روانی و ویرانی."),
    (102.2, 109.8, "و یک چیز دیگر: اگر می‌خواهی از حقوق بشر، آزادی و انسانیت حرف بزنی، این ارزش‌ها باید برای همه انسان‌ها باشد."),
    (109.8, 115.1, "برای افغان‌ها هم، برای مسلمانان هم و برای انسان‌هایی هم که آن‌ها را دشمن خود می‌دانی."),
    (115.1, 121.6, "تو می‌توانی به همرزمانت افتخار کنی، می‌توانی از داغ‌های خودت حرف بزنی و می‌توانی با تجربه‌هایت کنار بیایی."),
    (121.6, 125.8, "اما از این، هیچ حقی برای ستایش مرگ دیگران به وجود نمی‌آید."),
    (125.8, 135.6, "یک دولت قانون‌مدار واقعی به رمانتیک‌سازی جنگ نیاز ندارد. به انسان‌هایی نیاز دارد که کرامت هر انسان را محترم بشمارند – بدون توجه به تبار، دین و ملیت."),
    # Schlusstafeln (unter den Tafeln) und Frage
    (135.6, 138.1, "یک انسان مرده موفقیت نیست.", 1680),
    (138.1, 140.6, "انسانی که با گلوله کشته شده، جام افتخار نیست.", 1680),
    (140.6, 144.8, "و شوق به خشونت هیچ‌کس را قهرمان نمی‌سازد.", 1680),
    (144.8, 149.6, "این قهرمانی است – یا نبود همدردی؟\nنظرتان را در کامنت‌ها بنویسید."),
]


def wrap(text, font, draw):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for word in para.split():
            test = f"{cur} {word}".strip()
            if cur and draw.textlength(test, font=font, direction="rtl", language="fa") > MAX_W:
                lines.append(cur)
                cur = word
            else:
                cur = test
        lines.append(cur)
    return lines


def sub_image(text, path):
    font = ImageFont.truetype(str(FONT), SIZE, layout_engine=ImageFont.Layout.RAQM)
    draw = ImageDraw.Draw(Image.new("RGBA", (1, 1)))
    lines = wrap(text, font, draw)
    lh = int(SIZE * 1.55)
    pad = 22
    h = lh * len(lines) + 2 * pad
    img = Image.new("RGBA", (W, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    boxes = [d.textbbox((0, 0), ln, font=font, direction="rtl", language="fa") for ln in lines]
    bw = int(max(b[2] - b[0] for b in boxes)) + 2 * pad + 20
    d.rounded_rectangle(((W - bw) // 2, 0, (W + bw) // 2, h), 18, fill=(0, 0, 0, 175))
    for i, (ln, bb) in enumerate(zip(lines, boxes)):
        x = (W - (bb[2] - bb[0])) / 2 - bb[0]
        y = pad + i * lh + (lh - SIZE) / 2 - SIZE * 0.25
        d.text((x, y), ln, font=font, fill=(255, 220, 90), direction="rtl", language="fa")
    img.save(path)
    return h


def main():
    if not FONT.exists():
        FONT.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["curl", "-sSL", "-o", str(FONT), FONT_URL], check=True)
    tmp = Path(tempfile.mkdtemp())
    inputs, chain, last = [], [], "0:v"
    for i, (a, b, text, *pos) in enumerate(SUBS):
        bottom = pos[0] if pos else BOTTOM  # Schlusstafeln: weiter unten, unter den Tafeln
        p = tmp / f"s{i}.png"
        h = sub_image(text, p)
        inputs += ["-i", str(p)]
        out = f"v{i}"
        chain.append(f"[{last}][{i + 1}:v]overlay=0:{bottom - h}:enable='between(t,{a},{b})'[{out}]")
        last = out
    cmd = (["ffmpeg", "-loglevel", "error", "-y", "-i", str(SRC)] + inputs +
           ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-map", "0:a",
            "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p",
            "-c:a", "copy", "-movflags", "+faststart", str(DST)])
    subprocess.run(cmd, check=True)
    print("Fertig:", DST)


if __name__ == "__main__":
    main()
