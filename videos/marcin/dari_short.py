"""
Dari-Untertitel für das Marcin-Short einbrennen.

Zeiten kommen aus public/timeline_short.json (Satzzeiten der ElevenLabs-Ausrichtung bzw.
der Clip-Untertitel). Die Bilder der Untertitel erzeugt menschlichkeit/dari.py (raqm, RTL).

Aufruf:  python3 dari_short.py  -> marcin_kein_volk_kriminell_short_dari.mp4
"""
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / "menschlichkeit"))
import dari  # noqa: E402

SRC = ROOT / "marcin_kein_volk_kriminell_short.mp4"
DST = ROOT / "marcin_kein_volk_kriminell_short_dari.mp4"

FA = {
    "„Die Afghanen hatten Angst, auf die Straßen zu gehen.“": "«افغان‌ها از بیرون رفتن به سرک‌ها می‌ترسیدند.»",
    "„Es finden keine Vergewaltigungen mehr auf offener Straße statt.“": "«دیگر در سرک‌ها تجاوز جنسی صورت نمی‌گیرد.»",
    "„Es ist weniger Drogenkonsum, weniger Messerstechereien.“": "«مصرف مواد مخدر کمتر شده، چاقوکشی‌ها کمتر شده.»",
    "„Strengere Strafen funktionieren als Abschreckung.“": "«مجازات‌های سخت‌تر بازدارنده است.»",
    "„Und jetzt könnt ihr euch überlegen, wo die ganzen Verbrecher hin sind.“": "«و حالا خودتان فکر کنید که این همه جنایتکار کجا رفته‌اند.»",
    "„Ja genau, bei uns in Deutschland.“": "«بلی دقیقاً، نزد ما در آلمان.»",
    "Und im Podcast Ungeskriptet sagt Marcin: Es ist ja Fakt, dass in Afghanistan die Delikte zurückgegangen sind und in Deutschland steigen die Delikte. Und jetzt kann sich jeder … seine Schlüsse rausziehen.":
        "مارسین در پادکست «اونگه‌اسکریپتت» می‌گوید: «این یک واقعیت است که جرایم در افغانستان کاهش یافته و در آلمان افزایش می‌یابد. و حالا هر کس می‌تواند … نتیجهٔ خودش را بگیرد.»",
    "Marcin, lass uns eines klarstellen:": "مارسین، بیا یک چیز را روشن کنیم:",
    "Die Kriminalität in Deutschland ist kein Problem, das man einfach den Afghanen zuschreiben kann.":
        "جرایم در آلمان مشکلی نیست که بتوان آن را به سادگی به گردن افغان‌ها انداخت.",
    "Wer so einen Zusammenhang nahelegt, muss ihn auch nachweisen. Nicht mit Vermutungen, sondern mit belastbaren Daten.":
        "کسی که چنین ارتباطی را القا می‌کند، باید آن را ثابت هم کند. نه با گمان، بلکه با معلومات معتبر.",
    "Und eine zeitliche Entwicklung ist kein Kausalitätsbeweis.": "و یک روند زمانی، دلیلِ رابطهٔ علت و معلولی نیست.",
    "Weißt du eigentlich, über wie viele Menschen du sprichst?": "آیا اصلاً می‌دانی دربارهٔ چند نفر حرف می‌زنی؟",
    "Nach dem Mikrozensus 2025 leben rund 507.000 Menschen mit afghanischer Einwanderungsgeschichte in Deutschland.":
        "بر اساس سرشماری نمونه‌ای سال ۲۰۲۵، حدود ۵۰۷ هزار نفر با پیشینهٔ مهاجرت افغانی در آلمان زندگی می‌کنند.",
    "Im April 2026 waren rund 137.600 Afghaninnen und Afghanen sozialversicherungspflichtig beschäftigt.":
        "در اپریل ۲۰۲۶ حدود ۱۳۷ هزار و ۶۰۰ زن و مرد افغان با بیمهٔ اجتماعی مشغول کار بودند.",
    "Natürlich gibt es auch unter Afghanen Straftäter.": "البته در میان افغان‌ها هم مجرم وجود دارد.",
    "Aber warum soll das Verhalten einzelner das Bild einer ganzen Bevölkerung bestimmen?":
        "اما چرا باید رفتار چند فرد، تصویر یک جمعیت کامل را تعیین کند؟",
    "Und an anderer Stelle: In Polen eine Faustkultur, hier eine Anzeigenkultur. Und in Afghanistan, da klärt man halt die Probleme anders, dass man da viel gewalttätiger ist.":
        "و در جای دیگر: «در پولند فرهنگ مشت، اینجا فرهنگ شکایت. و در افغانستان مشکلات را طور دیگری حل می‌کنند، یعنی آنجا خیلی خشن‌تر هستند.»",
    "Und Marcin: Du bist selbst 1982 in Polen geboren.": "و مارسین: تو خودت در سال ۱۹۸۲ در پولند به دنیا آمده‌ای.",
    "Stell dir vor, jemand würde ständig über polnische Straftäter sprechen und daraus ein Bild machen, als wären Polen grundsätzlich kriminell.":
        "تصور کن کسی همیشه از مجرمان پولندی حرف بزند و از آن تصویری بسازد که گویا پولندی‌ها ذاتاً مجرم هستند.",
    "Würdest du das akzeptieren? Wahrscheinlich nicht.": "آیا این را قبول می‌کردی؟ احتمالاً نه.",
    "Warum dann dieser Maßstab gegenüber Afghanen?": "پس چرا این معیار در برابر افغان‌ها؟",
    "Man kann Täter zur Verantwortung ziehen. Aber man darf nicht ein ganzes Volk wegen einzelner Menschen herabsetzen.":
        "می‌توان مجرمان را پاسخگو ساخت. اما نباید یک ملت کامل را به خاطر چند فرد تحقیر کرد.",
    "Fairerweise: Du sagst auch, dass du afghanische Freunde hast und nicht alle meinst. Gut. Dann sprich auch so.":
        "انصافاً: تو هم می‌گویی که دوستان افغان داری و منظورت همه نیستند. خوب است. پس همین‌طور هم حرف بزن.",
    "Du hast eine öffentliche Plattform.": "تو یک پلتفرم عمومی داری.",
    "Reichweite darf niemals wichtiger sein als Verantwortung.": "دیده‌شدن هرگز نباید از مسئولیت مهم‌تر باشد.",
    "Wer Straftaten begeht, muss Verantwortung übernehmen. Egal ob Afghane, Pole oder Deutscher.":
        "کسی که جرم می‌کند، باید مسئولیتش را بپذیرد. فرقی نمی‌کند افغان باشد، پولندی یا آلمانی.",
    "Aber eine Nationalität ist kein Beweis für Kriminalität.": "اما ملیت دلیلِ جرم نیست.",
    "Kritisiere Straftäter. Nicht ganze Völker.": "از مجرمان انتقاد کن. نه از ملت‌ها.",
}
END_FA = "مجرمان فردی. مسئولیت فردی. بدون گناه جمعی."


def main():
    tl = json.loads((ROOT / "public" / "timeline_short.json").read_text())
    subs = []
    for seg in tl["segments"]:
        t0 = seg["start"]
        items = seg.get("lines") or seg.get("subs") or []
        bottom = 1610 if seg.get("quote") else 1315
        for i, it in enumerate(items):
            nxt = items[i + 1]["start"] if i + 1 < len(items) else seg["duration"] - 0.3
            subs.append((t0 + it["start"], t0 + max(it["end"] + 0.3, min(nxt, it["end"] + 0.8)), FA[it["text"]], bottom))
        if seg["kind"] == "end":
            subs.append((t0 + 2.5, t0 + seg["duration"], END_FA, 1610))
    tmp = Path(tempfile.mkdtemp())
    dari.SIZE, dari.MAX_W = 46, 960
    inputs, chain, last = [], [], "0:v"
    for i, (a, b, text, bottom) in enumerate(subs):
        p = tmp / f"s{i}.png"
        h = dari.sub_image(text, p)
        inputs += ["-i", str(p)]
        chain.append(f"[{last}][{i + 1}:v]overlay=0:{bottom - h}:enable='between(t,{a:.2f},{b:.2f})'[v{i}]")
        last = f"v{i}"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(SRC)] + inputs +
                   ["-filter_complex", ";".join(chain), "-map", f"[{last}]", "-map", "0:a",
                    "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "copy",
                    "-movflags", "+faststart", str(DST)], check=True)
    print("Fertig:", DST, len(subs), "Untertitel")


if __name__ == "__main__":
    main()
