"""
YouTube-Thumbnail (1280 x 720) fuer "DTZ – 15 Muster-E-Mails" im ELM-Blau.

    python3 thumbnail.py   -> thumbnail_dtz_15_muster_emails.png / .jpg
"""
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
FD = Path("/usr/share/fonts/opentype/inter")
W, H, S = 1280, 720, 2          # Supersampling fuer glatte Kanten

BLUE_D, BLUE, BLUE_L = (12, 38, 96), (30, 90, 180), (60, 130, 230)
YELLOW = (255, 196, 46)
WHITE, NAVY, GREEN = (255, 255, 255), (27, 54, 104), (46, 170, 90)
ORANGE, PURPLE = (237, 140, 20), (124, 77, 255)
PCOL = [(0, 150, 136), (33, 150, 243), (233, 30, 99), (255, 152, 0)]


def F(w, s):
    return ImageFont.truetype(str(FD / f"Inter-{w}.otf"), int(s * S))


def P(v):
    return int(v * S)


def shadow_of(img, blur, alpha, off=(0, 10)):
    pad = P(blur * 2)
    out = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    out.paste((5, 15, 40, 255), (pad + P(off[0]), pad + P(off[1])), img.getchannel("A").point(lambda v: int(v * alpha)))
    return out.filter(ImageFilter.GaussianBlur(P(blur))), pad


def paste_shadowed(base, img, xy, blur=18, alpha=0.45):
    sh, pad = shadow_of(img, blur, alpha)
    base.alpha_composite(sh, (xy[0] - pad, xy[1] - pad))
    base.alpha_composite(img, xy)


def background():
    import numpy as np
    y, x = np.mgrid[0:P(H), 0:P(W)].astype(np.float32)
    k = np.clip((x / P(W)) * 0.55 + (1 - y / P(H)) * 0.45, 0, 1)[..., None]   # weicher Diagonal-Verlauf
    arr = np.array(BLUE_D, np.float32) * (1 - k) + np.array(BLUE_L, np.float32) * k
    bg = Image.fromarray(np.dstack([arr, np.full(k.shape, 255, np.float32)]).astype(np.uint8), "RGBA")
    glow = Image.new("RGBA", bg.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((P(700), P(-200), P(1500), P(600)), fill=(120, 180, 255, 90))
    gd.ellipse((P(-300), P(450), P(400), P(1100)), fill=(255, 196, 46, 40))
    bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(P(90))))
    # feines Punktraster
    d = ImageDraw.Draw(bg)
    for y in range(0, H, 28):
        for x in range(0, W, 28):
            d.ellipse((P(x), P(y), P(x + 2.2), P(y + 2.2)), fill=(255, 255, 255, 18))
    return bg


def email_card():
    w, h = 560, 470
    img = Image.new("RGBA", (P(w), P(h)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, P(w), P(h)), P(30), fill=WHITE)
    d.rounded_rectangle((0, 0, P(w), P(56)), P(30), fill=(232, 236, 243))
    d.rectangle((0, P(30), P(w), P(56)), fill=(232, 236, 243))
    for k, c in enumerate(((255, 95, 86), (255, 189, 46), (39, 201, 63))):
        d.ellipse((P(22 + k * 30), P(19), P(40 + k * 30), P(37)), fill=c)
    d.text((P(w / 2), P(28)), "Neue E-Mail", font=F("SemiBold", 22), fill=(120, 128, 145), anchor="mm")
    # 4 Punkte mit Haekchen
    cw = (w - 40 - 3 * 10) / 4
    for k in range(4):
        x = 20 + k * (cw + 10)
        d.rounded_rectangle((P(x), P(74), P(x + cw), P(118)), P(22), fill=tuple(int(c * 0.18 + 255 * 0.82) for c in PCOL[k]), outline=PCOL[k], width=P(3))
        d.ellipse((P(x + 6), P(80), P(x + 38), P(112)), fill=PCOL[k])
        d.text((P(x + 22), P(96)), str(k + 1), font=F("ExtraBold", 20), fill=WHITE, anchor="mm")
        cx, cy = x + cw - 24, 96
        d.ellipse((P(cx - 15), P(cy - 15), P(cx + 15), P(cy + 15)), fill=GREEN)
        d.line([(P(cx - 7), P(cy)), (P(cx - 2), P(cy + 6)), (P(cx + 8), P(cy - 6))], fill=WHITE, width=P(4))
    # Textzeilen
    d.text((P(40), P(140)), "Sehr geehrte Damen und Herren,", font=F("SemiBold", 25), fill=NAVY)
    rows = [(0, [("ich schreibe Ihnen, ", None), ("weil", ORANGE), (" ich …", None)]),
            (1, [("Ich ", None), ("möchte", PURPLE), (" mein Abo kündigen.", None)]),
            (2, [("Außerdem", ORANGE), (" bekomme ich …", None)]),
            (3, [("Könnten", PURPLE), (" Sie mir bitte …", None)])]
    y = 186
    for p, parts in rows:
        d.rectangle((P(30), P(y + 4), P(35), P(y + 34)), fill=PCOL[p])
        x = 46
        for txt, col in parts:
            f = F("Bold" if col else "Medium", 25)
            d.text((P(x), P(y)), txt, font=f, fill=col or NAVY)
            if col:
                d.rectangle((P(x), P(y + 31), P(x) + f.getlength(txt), P(y + 34)), fill=col)
            x += f.getlength(txt) / S
        y += 52
    d.text((P(40), P(y + 8)), "Mit freundlichen Grüßen", font=F("SemiBold", 25), fill=NAVY)
    d.rounded_rectangle((0, 0, P(w) - 1, P(h) - 1), P(30), outline=BLUE, width=P(5))
    return img


def main():
    img = background()
    d = ImageDraw.Draw(img)

    # Logo oben links (weisse Karte)
    logo = Image.open(HERE / "bilder" / "logo.png").convert("RGB")
    lh = P(92)
    logo = logo.resize((int(logo.width * lh / logo.height), lh), Image.LANCZOS)
    card = Image.new("RGBA", (logo.width + P(20), logo.height + P(16)), (0, 0, 0, 0))
    ImageDraw.Draw(card).rounded_rectangle((0, 0, card.width - 1, card.height - 1), P(18), fill=WHITE)
    m = Image.new("L", logo.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, logo.width - 1, logo.height - 1), P(12), fill=255)
    card.paste(logo, (P(10), P(8)), m)
    paste_shadowed(img, card, (P(44), P(36)), 12, 0.35)

    # Grosser Titel links
    x0 = 52
    d.text((P(x0), P(150)), "DTZ", font=F("ExtraBold", 230), fill=WHITE)
    tag = F("ExtraBold", 74)
    d.text((P(x0 + 4), P(392)), "E-Mail", font=tag, fill=YELLOW)
    d.text((P(x0 + 4), P(470)), "schreiben", font=tag, fill=WHITE)
    # Pill "15 Muster-E-Mails"
    pf = F("ExtraBold", 44)
    txt = "15 Muster-E-Mails"
    tw = pf.getlength(txt)
    pill = Image.new("RGBA", (int(tw + P(56)), P(78)), (0, 0, 0, 0))
    pd = ImageDraw.Draw(pill)
    pd.rounded_rectangle((0, 0, pill.width - 1, pill.height - 1), P(39), fill=YELLOW)
    pd.text((P(28), P(39)), txt, font=pf, fill=BLUE_D, anchor="lm")
    paste_shadowed(img, pill, (P(x0), P(586)), 10, 0.35)

    # E-Mail-Karte rechts, leicht gedreht
    ec = email_card().rotate(4, resample=Image.BICUBIC, expand=True)
    paste_shadowed(img, ec, (P(650), P(150)), 26, 0.5)

    # B1-Badge
    r = 74
    badge = Image.new("RGBA", (P(2 * r), P(2 * r)), (0, 0, 0, 0))
    bd = ImageDraw.Draw(badge)
    bd.ellipse((0, 0, P(2 * r) - 1, P(2 * r) - 1), fill=YELLOW, outline=WHITE, width=P(7))
    bd.text((P(r), P(r + 2)), "B1", font=F("ExtraBold", 66), fill=BLUE_D, anchor="mm")
    paste_shadowed(img, badge.rotate(-8, resample=Image.BICUBIC), (P(1112), P(70)), 12, 0.45)

    # gruener Haken-Kreis unten rechts an der Karte
    r = 52
    ok = Image.new("RGBA", (P(2 * r), P(2 * r)), (0, 0, 0, 0))
    od = ImageDraw.Draw(ok)
    od.ellipse((0, 0, P(2 * r) - 1, P(2 * r) - 1), fill=GREEN, outline=WHITE, width=P(6))
    od.line([(P(r - 24), P(r + 2)), (P(r - 6), P(r + 20)), (P(r + 26), P(r - 18))], fill=WHITE, width=P(11), joint="curve")
    paste_shadowed(img, ok, (P(1150), P(575)), 10, 0.45)

    out = img.resize((W, H), Image.LANCZOS).convert("RGB")
    out.save(HERE / "thumbnail_dtz_15_muster_emails.png")
    out.save(HERE / "thumbnail_dtz_15_muster_emails.jpg", quality=92)
    print("gespeichert")


if __name__ == "__main__":
    main()
