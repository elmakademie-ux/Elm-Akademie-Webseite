"""
Kurzvideo "Herkunft ist kein Urteil" (1080x1920, 30 fps, ca. 55 s) – ELM Akademie.

Format wie ein Kommentar-Clip: Überschrift oben, Szenenbild in der Mitte,
Untertitel Wort für Wort, am Ende Texttafeln, Frage an die Zuschauer
und eine Wortschatz-Karte zum Deutschlernen.

Aufruf:  python3 render.py            -> herkunft_kein_urteil.mp4
         python3 render.py --preview  -> Vorschaubilder (preview_*.png)
"""
import math
import subprocess
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))
from common.audio import SR, add, ensure_voice, make_music, speak  # noqa: E402

# --------------------------------------------------------------------------
# INHALT
# --------------------------------------------------------------------------
OUT_NAME = "herkunft_kein_urteil"

# Optionaler Original-Clip ganz am Anfang (Pfad, ffmpeg-Crop, Überschrift, Untertitel)
INTRO_CLIP = None
BG_IMAGES = []          # Fotos als Hintergrund (statt Farbverlauf + Symbol)
VOICE_MODEL = None      # eigener Piper-Stimmpfad, sonst Standardstimme
LENGTH_SCALE = 0.97     # Sprechtempo (größer = langsamer)
HEADLINE_TAIL = "‼️"
CARD_SIZE = 48
INTRO_CROP = None
INTRO_TITLE = ""
INTRO_QUOTE = ""
HEADLINE = "Herkunft ist kein Urteil"

# Jede Szene: Sprechtext, Emoji(s) fürs Bild, Hintergrundfarben, optional Karte
SCENES = [
    dict(text="Kann man einen Menschen nach seiner Herkunft beurteilen?",
         icons="🌍", bg=((20, 34, 64), (6, 10, 22))),
    dict(text="In Deutschland arbeiten rund sechstausend Ärztinnen und Ärzte aus Syrien.",
         icons="🩺", bg=((14, 52, 70), (4, 14, 22)),
         card=("≈ 6.000", "Ärztinnen und Ärzte aus Syrien", "Quelle: Bundesärztekammer")),
    dict(text="Sie operieren, pflegen und retten jeden Tag Leben.",
         icons="🏥", bg=((16, 60, 64), (4, 16, 18))),
    dict(text="Tausende junge Menschen studieren an deutschen Hochschulen.",
         icons="🎓", bg=((44, 36, 22), (14, 10, 6))),
    dict(text="Andere arbeiten in der Pflege, im Handwerk oder fahren Busse und Bahnen.",
         icons="🧑‍🔧🚌", bg=((30, 40, 58), (8, 12, 20))),
    dict(text="Natürlich muss jede Straftat bestraft werden.",
         icons="⚖️", bg=((60, 18, 24), (16, 4, 6))),
    dict(text="Aber ein Straftäter trägt die Verantwortung für seine Taten, nicht ein ganzes Volk.",
         icons="🤝", bg=((24, 30, 60), (6, 8, 18))),
]

FINAL_CARDS = [
    "Kriminalität hat keine Nationalität!",
    "Ein Straftäter trägt die Verantwortung für seine eigenen Taten, nicht ein ganzes Volk.",
    "Wer Respekt für seine eigene Herkunft erwartet, sollte auch die Herkunft anderer respektieren.",
    "Geld macht dich reich, aber Menschlichkeit macht dich groß.",
]
FINAL_VOICE = [
    "Kriminalität hat keine Nationalität.",
    "",  # schon gesagt – Karte erscheint still
    "Wer Respekt für seine Herkunft erwartet, sollte auch die Herkunft anderer respektieren.",
    "Geld macht dich reich, aber Menschlichkeit macht dich groß.",
]
QUESTION = ("Was meint ihr dazu?", "Schreibt es in die Kommentare.")

VOCAB = [("pauschal", "für alle gleich, ohne Unterschied"),
         ("die Herkunft", "woher jemand kommt"),
         ("beurteilen", "eine Meinung über jemanden haben"),
         ("der Straftäter", "jemand, der ein Verbrechen begeht"),
         ("die Verantwortung", "für etwas einstehen müssen")]
VOCAB_VOICE = "Neue Wörter aus dem Video: pauschal, die Herkunft, beurteilen, der Straftäter, die Verantwortung."
OUTRO_VOICE = "Deutsch lernen mit der Elm Akademie."

# --------------------------------------------------------------------------
# GESTALTUNG
# --------------------------------------------------------------------------
W, H, FPS = 1080, 1920, 30
BLUE = (30, 90, 180)          # ELM-Markenfarbe
BLUE_LIGHT = (120, 170, 255)
WHITE = (255, 255, 255)
BLACK = (12, 12, 14)
RED = (220, 40, 50)
FONT_DIR = Path("/usr/share/fonts/opentype/inter")
EMOJI = "/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf"
LOGO = ROOT.parent / "dtz_muster" / "bilder" / "logo.png"
PAUSE = 0.35
ELEVEN_MODEL = "eleven_multilingual_v2"
TONI_BRANT = "eleven:PrI7Ao5YWhQJ6bOfhWu1"  # ElevenLabs, männlich, Deutsch
FIONA = "eleven:YSsw6Xh8H4vnTOiBI2n5"  # ElevenLabs, weiblich, Deutsch


@lru_cache(None)
def font(weight, size):
    p = FONT_DIR / f"Inter-{weight}.otf"
    return ImageFont.truetype(str(p if p.exists() else FONT_DIR / "Inter-Regular.otf"), size)


def clamp(x):
    return max(0.0, min(1.0, x))


def ease_out(t):
    return 1 - (1 - clamp(t)) ** 3


def wrap(text, fnt, max_w):
    lines, cur = [], ""
    for w in text.split():
        test = f"{cur} {w}".strip()
        if fnt.getlength(test) <= max_w:
            cur = test
        else:
            lines.append(cur)
            cur = w
    return lines + ([cur] if cur else [])


def fade(img, a):
    if a >= 0.999:
        return img
    out = img.copy()
    out.putalpha(img.getchannel("A").point(lambda v: int(v * a)))
    return out


# ------------------------------------------------------------ Bausteine
@lru_cache(None)
def emoji_img(chars, size):
    """Emojis (Noto Color, nur Größe 109) rendern und skalieren."""
    f = ImageFont.truetype(EMOJI, 109)
    parts = []
    for ch in split_emoji(chars):
        im = Image.new("RGBA", (160, 160), (0, 0, 0, 0))
        ImageDraw.Draw(im).text((10, 10), ch, font=f, embedded_color=True)
        bb = im.getbbox()
        parts.append(im.crop(bb) if bb else im)
    gap = 30
    w = sum(p.width for p in parts) + gap * (len(parts) - 1)
    h = max(p.height for p in parts)
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    x = 0
    for p in parts:
        img.alpha_composite(p, (x, (h - p.height) // 2))
        x += p.width + gap
    s = size / h
    return img.resize((int(w * s), int(h * s)), Image.LANCZOS)


def split_emoji(s):
    out, cur = [], ""
    for ch in s:
        if cur and ch not in ("‍", "️") and not cur.endswith("‍"):
            out.append(cur)
            cur = ch
        else:
            cur += ch
    return out + ([cur] if cur else [])


@lru_cache(None)
def background(top, bottom, vignette=True):
    col = Image.new("RGB", (1, H))
    for y in range(H):
        k = y / H
        col.putpixel((0, y), tuple(int(top[i] * (1 - k) + bottom[i] * k) for i in range(3)))
    img = col.resize((W, H)).convert("RGBA")
    if not vignette:
        return img
    # Vignette
    vig = Image.new("L", (W, H), 0)
    ImageDraw.Draw(vig).ellipse((-300, 200, W + 300, H - 100), fill=255)
    vig = vig.filter(ImageFilter.GaussianBlur(220))
    dark = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    dark.putalpha(vig.point(lambda v: 255 - v))
    img.alpha_composite(dark)
    return img


@lru_cache(None)
def photo_bg(path):
    """Unscharfes, abgedunkeltes Vollbild + scharfer Fotostreifen oben."""
    ph = Image.open(path).convert("RGB")
    s = max(W / ph.width, H / ph.height)
    big = ph.resize((int(ph.width * s) + 1, int(ph.height * s) + 1), Image.LANCZOS)
    big = big.crop(((big.width - W) // 2, (big.height - H) // 2,
                    (big.width - W) // 2 + W, (big.height - H) // 2 + H))
    img = big.filter(ImageFilter.GaussianBlur(28)).convert("RGBA")
    img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 150)))
    bh = int(ph.height * W / ph.width)
    band = ph.resize((W, bh), Image.LANCZOS).convert("RGBA")
    # weicher Übergang am unteren Rand des Streifens
    mask = Image.new("L", (W, bh), 255)
    md = ImageDraw.Draw(mask)
    for y in range(bh - 160, bh):
        md.line((0, y, W, y), fill=int(255 * (bh - y) / 160))
    band.putalpha(mask)
    img.alpha_composite(band, (0, 150))
    # leichte Abdunklung für Lesbarkeit der Überschrift
    img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 40)))
    return img


def bg_for(key):
    return photo_bg(str(BG_IMAGES[key % len(BG_IMAGES)]))


@lru_cache(None)
def glow(color):
    g = Image.new("RGBA", (900, 900), (0, 0, 0, 0))
    ImageDraw.Draw(g).ellipse((150, 150, 750, 750), fill=(*color, 120))
    return g.filter(ImageFilter.GaussianBlur(120))


@lru_cache(None)
def white_box(text, size, max_w=880, weight="Bold", fg=BLACK, bg=WHITE, emoji_tail=""):
    """Weißer Kasten mit schwarzem Text – wie die Einblendungen im Original."""
    f = font(weight, size)
    lines = wrap(text, f, max_w)
    lh = int(size * 1.22)
    pad_x, pad_y = 26, 14
    widths = [f.getlength(l) for l in lines]
    tail = emoji_img(emoji_tail, int(size * 0.95)) if emoji_tail else None
    if tail:
        widths[-1] += tail.width + 12
    bw = int(max(widths)) + 2 * pad_x
    bh = lh * len(lines) + 2 * pad_y
    img = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, bw - 1, bh - 1), 14, fill=bg)
    for i, l in enumerate(lines):
        lw = widths[i]
        x = (bw - lw) / 2
        d.text((x, pad_y + i * lh), l, font=f, fill=fg)
        if tail and i == len(lines) - 1:
            img.alpha_composite(tail, (int(x + f.getlength(l) + 12), pad_y + i * lh + 2))
    return img


@lru_cache(None)
def outlined_word(word, size=86):
    f = font("Black", size)
    w = int(f.getlength(word)) + 40
    img = Image.new("RGBA", (w, size + 40), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((20, 10), word, font=f, fill=WHITE,
                             stroke_width=8, stroke_fill=BLACK)
    return img


@lru_cache(None)
def logo_img(h=70):
    if not LOGO.exists():
        return None
    im = Image.open(LOGO).convert("RGBA")
    return im.resize((int(im.width * h / im.height), h), Image.LANCZOS)


@lru_cache(None)
def brand_tag():
    f = font("Bold", 38)
    txt = "#ELM-AKADEMIE"
    img = Image.new("RGBA", (int(f.getlength(txt)) + 10, 60), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((0, 5), txt, font=f, fill=(255, 255, 255, 235),
                             stroke_width=2, stroke_fill=(0, 0, 0, 120))
    return img


@lru_cache(None)
def bars_card(rows, title, source):
    """Balken je Jahr (Jahr, Wert in %), Nulllinie in der Mitte, Quelle unten."""
    cw, rh = 940, 70
    top = 110
    ch = top + rh * len(rows) + 90
    img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, cw - 1, ch - 1), 28, fill=(255, 255, 255, 245))
    d.text((cw / 2, 55), title, font=font("ExtraBold", 40), fill=BLACK, anchor="mm")
    vmax = max(abs(v) for _, v in rows) or 1
    x0, half = cw / 2 + 50, cw / 2 - 230
    for i, (year, v) in enumerate(rows):
        y = top + i * rh
        d.text((40, y + rh / 2), str(year), font=font("Bold", 36), fill=(60, 66, 80), anchor="lm")
        w = half * abs(v) / vmax
        col = BLUE if v >= 0 else RED
        if v >= 0:
            d.rounded_rectangle((x0, y + 14, x0 + max(w, 4), y + rh - 14), 8, fill=col)
            tx, anc = x0 + w + 14, "lm"
        else:
            d.rounded_rectangle((x0 - w, y + 14, x0, y + rh - 14), 8, fill=col)
            tx, anc = x0 - w - 14, "rm"
        lab = (f"+{v:.1f}" if v > 0 else f"{v:.1f}").replace(".", ",") + " %"
        d.text((tx, y + rh / 2), lab, font=font("ExtraBold", 34), fill=col, anchor=anc)
    d.line((x0, top - 6, x0, top + rh * len(rows) + 6), fill=(150, 155, 165), width=3)
    d.text((cw / 2, ch - 45), source, font=font("Medium", 26), fill=(110, 115, 125), anchor="mm")
    return img


@lru_cache(None)
def compare_card(rows, active=-1):
    """Gegenüberstellung: Zeilen (links, rechts), z. B. Tat -> Bezeichnung."""
    cw, rh = 900, 170
    img = Image.new("RGBA", (cw, rh * len(rows) + 20 * (len(rows) - 1)), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for i, (left, right) in enumerate(rows):
        y = i * (rh + 20)
        dim = active >= 0 and i != active
        d.rounded_rectangle((0, y, cw - 1, y + rh - 1), 26,
                            fill=(255, 255, 255, 140 if dim else 245))
        d.rounded_rectangle((0, y, 16, y + rh - 1), 8, fill=RED if i == 0 else BLUE)
        d.text((50, y + 30), left, font=font("Bold", 40), fill=(70, 75, 90))
        d.text((50, y + 85), right, font=font("ExtraBold", 54), fill=RED if i == 0 else BLUE)
    return img


@lru_cache(None)
def fact_card(big, label, source):
    cw, ch = 800, 370
    img = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, cw - 1, ch - 1), 28, fill=(255, 255, 255, 245))
    d.rounded_rectangle((0, 0, 18, ch - 1), 9, fill=BLUE)
    fb = font("Black", 120)
    d.text(((cw - fb.getlength(big)) / 2, 30), big, font=fb, fill=BLUE)
    fl = font("Bold", 44)
    for i, l in enumerate(wrap(label, fl, cw - 80)):
        d.text(((cw - fl.getlength(l)) / 2, 175 + i * 52), l, font=fl, fill=BLACK)
    fs = font("Medium", 28)
    d.text(((cw - fs.getlength(source)) / 2, ch - 50), source, font=fs, fill=(110, 115, 125))
    return img


def paste_center(frame, img, cy, a=1.0, dy=0):
    if a <= 0.01:
        return
    frame.alpha_composite(fade(img, a), ((W - img.width) // 2, int(cy - img.height / 2 + dy)))


# --------------------------------------------------------------------------
# TONSPUR UND ZEITPLAN
# --------------------------------------------------------------------------
def word_times(text, start, dur):
    """Wörter proportional zur Länge über die Sprechzeit verteilen."""
    words = text.split()
    weights = np.array([len(w.strip(",.?!")) + 2.0 for w in words])
    edges = start + np.concatenate([[0], np.cumsum(weights)]) / weights.sum() * dur
    return list(zip(words, edges[:-1], edges[1:]))


def eleven_speak(text, voice_id):
    """Sprache über die ElevenLabs-API (Schlüssel setzt der Netzwerk-Proxy ein).
    Ergebnisse werden zwischengespeichert, damit kein Text zweimal bezahlt wird."""
    import hashlib
    import json
    import urllib.request
    cache = ROOT.parent / ".cache" / "eleven"
    cache.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(f"{voice_id}|{ELEVEN_MODEL}|{text}".encode()).hexdigest()[:16]
    mp3 = cache / f"{key}.mp3"
    if not mp3.exists():
        body = json.dumps({"text": text, "model_id": ELEVEN_MODEL, "language_code": "de"}).encode()
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128",
            data=body, headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=120) as resp:
            mp3.write_bytes(resp.read())
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(mp3), "-ac", "1", "-ar", str(SR),
                          "-f", "s16le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16).astype(np.float32) / 32768


def tts(text, tmp, model):
    if isinstance(model, str) and model.startswith("eleven:"):
        return eleven_speak(text, model.split(":", 1)[1])
    return speak(text, tmp, model, LENGTH_SCALE)


def build_timeline():
    model = VOICE_MODEL or ensure_voice()
    tmp = ROOT.parent / ".cache" / "line.wav"
    voice_parts, tl = [], []
    t = 0.4
    if INTRO_CLIP:
        dur = load_intro()
        tl.append(dict(kind="intro", start=0.0, end=dur + 0.15))
        t = dur + 0.15 + 0.3

    def say(text):
        seg = tts(text, tmp, model)
        nz = np.nonzero(np.abs(seg) > 0.01)[0]
        s0, s1 = (nz[0] / SR, nz[-1] / SR) if len(nz) else (0, len(seg) / SR)
        return seg, s0, s1

    for sc in SCENES:
        seg, s0, s1 = say(sc.get("say", sc["text"]))
        voice_parts.append((t, seg))
        words = word_times(sc["text"], t + s0, s1 - s0)
        end = t + len(seg) / SR + PAUSE
        tl.append(dict(kind="scene", start=tl[-1]["end"] if tl else 0.0, end=end,
                       scene=sc, words=words))
        t = end

    # Texttafeln
    cards_start = t
    card_times = []
    for txt in FINAL_VOICE:
        if txt:
            seg, s0, s1 = say(txt)
            voice_parts.append((t + 0.3, seg))
            card_times.append(t)
            t += 0.3 + len(seg) / SR + 0.25
        else:
            card_times.append(t)
            t += 1.6
    t += 0.6
    tl.append(dict(kind="cards", start=cards_start, end=t, times=card_times))

    # Frage
    seg, s0, s1 = say(" ".join(QUESTION))
    voice_parts.append((t + 0.2, seg))
    q_end = t + 0.2 + len(seg) / SR + 0.8
    tl.append(dict(kind="question", start=t, end=q_end))
    t = q_end

    if not VOCAB:  # ohne Wortschatz-Teil endet das Video nach der Frage
        tl[-1]["end"] = q_end + 0.7
        return tl, q_end + 0.7, voice_parts

    # Wortschatz + Outro
    seg, s0, s1 = say(VOCAB_VOICE)
    voice_parts.append((t + 0.3, seg))
    seg2, _, _ = say(OUTRO_VOICE)
    out_at = t + 0.3 + len(seg) / SR + 0.4
    voice_parts.append((out_at, seg2))
    total = out_at + len(seg2) / SR + 1.2
    tl.append(dict(kind="vocab", start=t, end=total))
    return tl, total, voice_parts


def build_audio(total, voice_parts, beat_times, out_wav):
    import wave
    music = make_music(total, beat_times, 3.0) * 0.16
    voice = np.zeros_like(music)
    if INTRO_CLIP:  # Originalton vorn, Musik erst danach einblenden
        n = int((INTRO["dur"] + 0.15) * SR)
        ramp = np.clip((np.arange(len(music)) - n) / (0.6 * SR), 0, 1)
        music *= ramp
        add(voice, INTRO["audio"], 0.0)
    for start, seg in voice_parts:
        add(voice, seg * 0.9, start)
    win = int(0.25 * SR)
    env = np.convolve(np.abs(voice), np.ones(win) / win, mode="same")
    env = np.clip(env / (env.max() + 1e-9) * 6, 0, 1)
    env = np.convolve(env, np.ones(int(0.3 * SR)) / int(0.3 * SR), mode="same")
    mix = music * (1 - 0.6 * env) + voice
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.89
    pcm = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return out_wav


# --------------------------------------------------------------------------
# BILDER
# --------------------------------------------------------------------------
def draw_chrome(frame, t, total):
    frame.alpha_composite(brand_tag(), (44, 60))
    lg = logo_img()
    if lg:
        frame.alpha_composite(lg, (W - lg.width - 44, 56))
    # Fortschrittsbalken
    d = ImageDraw.Draw(frame)
    d.rectangle((0, H - 10, int(W * t / total), H), fill=BLUE)


def draw_scene(frame, item, t):
    sc = item["scene"]
    lt = t - item["start"]
    dur = item["end"] - item["start"]
    if BG_IMAGES:
        frame.alpha_composite(bg_for(SCENES.index(sc)))
    else:
        frame.alpha_composite(background(*sc["bg"]))
    # Licht + Emoji mit leichtem Zoom ("Ken Burns")
    zoom = 1.0 + 0.06 * lt / dur
    if not BG_IMAGES:
        frame.alpha_composite(glow(BLUE_LIGHT), ((W - 900) // 2, 560))
    a = ease_out(lt / 0.5)
    if sc["icons"] and not BG_IMAGES:
        em = emoji_img(sc["icons"], int(300 * zoom))
        bob = math.sin(lt * 1.6) * 10
        paste_center(frame, em, 1010 + bob, a, (1 - a) * 40)

    if "card" in sc:
        ca = ease_out((lt - 0.8) / 0.5)
        paste_center(frame, fact_card(*sc["card"]), 1010, ca, (1 - ca) * 60)
    if "bars" in sc:
        ca = ease_out((lt - 0.4) / 0.5)
        paste_center(frame, bars_card(tuple(map(tuple, sc["bars"])), sc.get("bars_title", ""),
                                      sc.get("bars_source", "")), 1000, ca, (1 - ca) * 60)
    if "compare" in sc:
        ca = ease_out((lt - 0.5) / 0.5)
        paste_center(frame, compare_card(tuple(map(tuple, sc["compare"])), sc.get("active", -1)),
                     1010, ca, (1 - ca) * 60)

    # Überschrift
    paste_center(frame, white_box(HEADLINE, 64, weight="ExtraBold", emoji_tail=HEADLINE_TAIL), 420)

    if "quote" in sc:  # Zitat-Karte statt Untertitel
        qa = ease_out((lt - 0.2) / 0.5)
        q = white_box(sc["quote"], 56, max_w=900, weight="ExtraBold")
        paste_center(frame, q, 1010, qa, (1 - qa) * 50)
        src = sc.get("source", "")
        if src:
            f = font("SemiBold", 38)
            img = Image.new("RGBA", (W, 60), (0, 0, 0, 0))
            ImageDraw.Draw(img).text((W / 2, 30), src, font=f, fill=(235, 238, 245), anchor="mm")
            paste_center(frame, img, 1010 + q.height / 2 + 60, qa)
        return

    # Untertitel: Zeile mit 3-4 Wörtern, aktuelles Wort blau hinterlegt
    words = item["words"]
    cur = None
    for i, (w, s, e) in enumerate(words):
        if s <= t:
            cur = i
    if cur is None:
        return
    chunk = 3
    c0 = (cur // chunk) * chunk
    group = words[c0:c0 + chunk]
    draw_caption(frame, [w for w, _, _ in group], cur - c0, 1500)
    # großes Einzelwort unten (wie im Original)
    paste_center(frame, outlined_word(words[cur][0].strip(",.?!").upper(), 78), 1700)


def draw_caption(frame, words, active, cy):
    f = font("ExtraBold", 62)
    gap = 18
    widths = [f.getlength(w) + 28 for w in words]
    total_w = sum(widths) + gap * (len(words) - 1)
    if total_w > W - 80:
        f = font("ExtraBold", 50)
        widths = [f.getlength(w) + 24 for w in words]
        total_w = sum(widths) + gap * (len(words) - 1)
    x = (W - total_w) / 2
    d = ImageDraw.Draw(frame)
    for i, w in enumerate(words):
        bw = widths[i]
        fill = BLUE if i == active else WHITE
        fg = WHITE if i == active else BLACK
        d.rounded_rectangle((x, cy - 46, x + bw, cy + 46), 12, fill=fill)
        d.text((x + bw / 2, cy), w, font=f, fill=fg, anchor="mm")
        x += bw + gap


def draw_cards(frame, item, t, total):
    if BG_IMAGES:
        frame.alpha_composite(bg_for(len(SCENES)))
    else:
        frame.alpha_composite(background((22, 26, 40), (4, 5, 10)))
        frame.alpha_composite(glow(BLUE), ((W - 900) // 2, 700))
    imgs = [white_box(c, CARD_SIZE, max_w=900) for c in FINAL_CARDS]
    gap = 50
    h_all = sum(i.height for i in imgs) + gap * (len(imgs) - 1)
    y = (H - h_all) / 2
    for img, st in zip(imgs, item["times"]):
        a = ease_out((t - st) / 0.45)
        if a > 0.01:
            frame.alpha_composite(fade(img, a), ((W - img.width) // 2, int(y + (1 - a) * 40)))
        y += img.height + gap


def draw_question(frame, item, t):
    lt = t - item["start"]
    a = ease_out(lt / 0.5)
    if BG_IMAGES:
        frame.alpha_composite(bg_for(len(SCENES) + 1))
    else:
        frame.alpha_composite(background((22, 40, 86), (6, 10, 24)))
        paste_center(frame, emoji_img("💬", 260), 720, a, (1 - a) * 40)
    qb = white_box(QUESTION[0], 86 if len(QUESTION[0]) < 30 else 56, max_w=920, weight="Black")
    paste_center(frame, qb, 1010, a)
    b = ease_out((lt - 0.6) / 0.5)
    f = font("Bold", 52)
    img = Image.new("RGBA", (W, 80), (0, 0, 0, 0))
    ImageDraw.Draw(img).text((W / 2, 40), QUESTION[1], font=f, fill=WHITE, anchor="mm")
    paste_center(frame, img, max(1170, 1010 + qb.height / 2 + 80), b)


def draw_vocab(frame, item, t):
    lt = t - item["start"]
    frame.alpha_composite(background((244, 246, 250), (226, 232, 244), False))
    d = ImageDraw.Draw(frame)
    a = ease_out(lt / 0.4)
    head = white_box("Wörter aus dem Video", 62, weight="Black", fg=WHITE, bg=BLUE)
    paste_center(frame, head, 330, a)
    y = 470
    for i, (word, mean) in enumerate(VOCAB):
        k = ease_out((lt - 0.4 - i * 0.55) / 0.4)
        if k <= 0.01:
            continue
        card = Image.new("RGBA", (920, 200), (0, 0, 0, 0))
        cd = ImageDraw.Draw(card)
        cd.rounded_rectangle((0, 0, 919, 199), 26, fill=WHITE, outline=(210, 220, 238), width=3)
        cd.rounded_rectangle((0, 0, 16, 199), 8, fill=BLUE)
        cd.text((50, 40), word, font=font("ExtraBold", 60), fill=BLUE)
        cd.text((50, 120), mean, font=font("Medium", 40), fill=(60, 66, 80))
        frame.alpha_composite(fade(card, k), (80, int(y + (1 - k) * 40)))
        y += 230
    o = ease_out((lt - 0.4 - len(VOCAB) * 0.55 - 0.6) / 0.5)
    if o > 0.01:
        f = font("Black", 56)
        img = Image.new("RGBA", (W, 90), (0, 0, 0, 0))
        ImageDraw.Draw(img).text((W / 2, 45), "Folge der ELM-AKADEMIE", font=f, fill=BLUE,
                                 anchor="mm")
        paste_center(frame, img, 1660, o)


INTRO = {}


def load_intro():
    """Clip dekodieren: Bilder (1080 breit, 30 fps) und Ton (mono, SR)."""
    vf = (f"crop={INTRO_CROP}," if INTRO_CROP else "") + f"fps={FPS},scale={W}:-2"
    probe = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(INTRO_CLIP), "-vf", vf,
                            "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"],
                           capture_output=True, check=True).stdout
    import io
    fw, fh = Image.open(io.BytesIO(probe)).size
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0",
                                "-show_entries", "stream=duration", "-of", "csv=p=0", str(INTRO_CLIP)],
                               capture_output=True, text=True, check=True).stdout.strip())
    n = int(dur * FPS)
    INTRO.update(vf=vf, fw=fw, fh=fh, n=n, proc=None, idx=-1, cur=None)
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(INTRO_CLIP), "-ac", "1",
                          "-ar", str(SR), "-f", "s16le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
    INTRO.update(audio=audio, dur=n / FPS)
    return INTRO["dur"]


def intro_frame(i):
    """Bild i des Intro-Clips, sequenziell aus einer ffmpeg-Pipe gelesen (spart Speicher)."""
    if INTRO["proc"] is None or i < INTRO["idx"]:
        if INTRO["proc"]:
            INTRO["proc"].kill()
        INTRO["proc"] = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", str(INTRO_CLIP),
                                          "-vf", INTRO["vf"], "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                                         stdout=subprocess.PIPE)
        INTRO["idx"] = -1
    size = INTRO["fw"] * INTRO["fh"] * 3
    while INTRO["idx"] < i:
        buf = INTRO["proc"].stdout.read(size)
        if len(buf) < size:
            break
        INTRO["cur"] = np.frombuffer(buf, np.uint8).reshape(INTRO["fh"], INTRO["fw"], 3)
        INTRO["idx"] += 1
    return INTRO["cur"]


def draw_intro(frame, item, t):
    clip = Image.fromarray(intro_frame(min(int(t * FPS), INTRO["n"] - 1)))
    if clip.height >= H - 100:  # Clip ist schon Hochformat: bildfüllend zeigen
        frame.alpha_composite(clip.convert("RGBA"), (0, (H - clip.height) // 2))
        if INTRO_TITLE:
            paste_center(frame, white_box(INTRO_TITLE, 54, weight="ExtraBold"), 240)
        return
    # Hintergrund: vergrößerter, unscharfer Clip (typischer Hochformat-Look)
    s = H / clip.height
    bg = clip.resize((int(clip.width * s), H)).filter(ImageFilter.GaussianBlur(40))
    bg = bg.crop(((bg.width - W) // 2, 0, (bg.width - W) // 2 + W, H)).convert("RGBA")
    frame.alpha_composite(bg)
    frame.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 110)))
    cy = H // 2 - 40
    frame.alpha_composite(clip.convert("RGBA"), (0, cy - clip.height // 2))
    if INTRO_TITLE:
        paste_center(frame, white_box(INTRO_TITLE, 60, weight="ExtraBold"),
                     max(cy - clip.height // 2 - 110, 165))
    if INTRO_QUOTE:
        a = ease_out(t / 0.3)
        paste_center(frame, white_box(INTRO_QUOTE, 46, max_w=900, weight="Bold"),
                     cy + clip.height // 2 + 130, a)


def render_frame(t, tl, total):
    frame = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    item = next((it for it in tl if it["start"] <= t < it["end"]), tl[-1])
    k = item["kind"]
    if k == "intro":
        draw_intro(frame, item, t)
    elif k == "scene":
        draw_scene(frame, item, t)
    elif k == "cards":
        draw_cards(frame, item, t, total)
    elif k == "question":
        draw_question(frame, item, t)
    else:
        draw_vocab(frame, item, t)
    # kurzer Weißblitz-freier Übergang: Abblenden an Szenengrenzen
    edge = min(t - item["start"], item["end"] - t) if k != "intro" else 1.0
    if edge < 0.12 and t > 0.2:
        dark = Image.new("RGBA", (W, H), (0, 0, 0, int(255 * (1 - edge / 0.12) * 0.6)))
        frame.alpha_composite(dark)
    if k != "vocab":
        draw_chrome(frame, t, total)
    else:
        ImageDraw.Draw(frame).rectangle((0, H - 10, int(W * t / total), H), fill=BLUE)
    return frame.convert("RGB")


def main():
    print("Erzeuge Sprache und Zeitplan ...", flush=True)
    tl, total, voice_parts = build_timeline()
    print(f"Länge: {total:.1f} s", flush=True)

    if "--preview" in sys.argv:
        sc = [it for it in tl if it["kind"] == "scene"]
        times = [2.0 if tl[0]["kind"] == "intro" else sc[0]["words"][4][1] + 0.05,
                 sc[1]["start"] + 2.0, sc[3]["start"] + 1.5]
        times += [tl[-3]["end"] - 0.3, tl[-2]["start"] + 2.0, tl[-1]["end"] - 0.5]
        for i, ts in enumerate(times):
            render_frame(ts, tl, total).save(ROOT / f"preview_{OUT_NAME}_{i}.png")
        return

    beats = [it["start"] for it in tl if it["kind"] == "scene"][1:]
    wav = ROOT.parent / ".cache" / f"{OUT_NAME}.wav"
    wav.parent.mkdir(parents=True, exist_ok=True)
    wav = build_audio(total, voice_parts, beats, wav)
    out = ROOT / f"{OUT_NAME}.mp4"
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", str(wav),
           "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
           "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k",
           "-shortest", "-movflags", "+faststart", str(out)]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(int(total * FPS)):
        proc.stdin.write(render_frame(i / FPS, tl, total).tobytes())
        if i % (FPS * 10) == 0:
            print(f"{i / FPS:5.1f}s / {total:.0f}s", flush=True)
    proc.stdin.close()
    proc.wait()
    print("Fertig:", out)


if __name__ == "__main__":
    main()
