"""
Kommentar "Sicher unter den Taliban?" (1080x1920, 30 fps).

Beginnt mit einem Ausschnitt aus {ungeskriptet} by Ben ("Deutschland radikalisiert sich –
ich bin raus", Gast: YouTuber Freiformation), vom Laptop abgefilmt und ohne Browserleiste
zugeschnitten. Danach der Kommentar, Stimme Toni Brant (ElevenLabs).

Quellen der Zahlen:
- UNESCO, August 2026: rund 2,4 Mio. Mädchen von weiterführender Schule ausgeschlossen;
  Afghanistan einziges Land mit Verbot für Mädchen und Frauen an weiterführenden Schulen und Unis.
- UNAMA, August 2023: mindestens 218 außergerichtliche Tötungen früherer Regierungs- und
  Sicherheitskräfte (15.08.2021 – 30.06.2023).
- UNHCR, Februar 2026: rund 2,9 Mio. Rückkehrer aus Iran und Pakistan 2025, viele abgeschoben.

Aufruf:  python3 taliban.py   -> out/09_sicher_unter_den_taliban.mp4
"""
import render as r
from aussagen import S, RED, TEAL, WARM

r.OUT_NAME = "out/09_sicher_unter_den_taliban"
r.HEADLINE = "Sicher unter den Taliban?"
r.HEADLINE_TAIL = ""
r.LENGTH_SCALE = 1.0
r.CARD_SIZE = 64
r.VOCAB = []
r.VOICE_MODEL = r.TONI_BRANT
r.BG_IMAGES = sorted((r.ROOT / "bilder_freiformation").glob("ff_*.png"))

r.INTRO_CLIP = r.ROOT / "clips" / "freiformation_taliban.mp4"
r.INTRO_TITLE = "YouTuber Freiformation bei {ungeskriptet}:"
r.INTRO_QUOTE = ""

r.SCENES = [
    S("„Deutlich sicherer“ unter den Taliban? Wirklich?", ""),
    S("Seine Quelle: Jeder sagt das. Unabhängige Kriminalstatistiken aus Afghanistan gibt es nicht.", ""),
    S("Und wer unter bewaffneter Kontrolle lebt, sagt nicht offen, dass er Angst hat.", ""),
    S("Dann sagt er selbst: An jeder Ecke stehen bewaffnete Taliban. Vielleicht ist das ja der Grund.", ""),
    S("Das ist keine Sicherheit. Das ist Angst. Wenn Ruhe nur durch Gewehre entsteht, schweigen die Menschen nicht, weil es ihnen gut geht.", "", RED),
    S("Sicher für wen? Mädchen dürfen seit 2022 nicht mehr auf eine weiterführende Schule.", "",
      card=("≈ 2,4 Mio.", "Mädchen ohne weiterführende Schule", "Quelle: UNESCO, August 2026")),
    S("Frauen dürfen nicht mehr studieren. Afghanistan ist das einzige Land der Welt mit so einem Verbot.", ""),
    S("Und er sagt selbst: Das Frauenthema ist noch mal ein ganz anderes. Nein. Die Hälfte der Bevölkerung ist kein Nebenthema.", "", WARM),
    S("Die UN-Mission in Afghanistan hat bis Mitte 2023 mindestens 218 außergerichtliche Tötungen dokumentiert. Opfer: frühere Soldaten und Regierungsmitarbeiter.", "",
      card=("≥ 218", "außergerichtliche Tötungen", "Quelle: UNAMA, August 2023")),
    S("Dann fragt er: Wenn die Leute es dort nicht mehr aushalten, wo sind sie denn alle hin?", ""),
    S("Die Antwort: Millionen sind geflohen. Nach Iran, nach Pakistan, nach Europa.", "", TEAL),
    S("Und 2025 kamen laut UNHCR rund 2,9 Millionen Afghanen aus Iran und Pakistan zurück. Viele nicht freiwillig, sondern abgeschoben.", "",
      card=("≈ 2,9 Mio.", "Rückkehrer 2025, viele abgeschoben", "Quelle: UNHCR, Februar 2026")),
    S("Wer abgeschoben wird, kehrt nicht zurück, weil es plötzlich sicher ist.", ""),
    S("Wer Unterdrückung als Sicherheit verkauft, verharmlost eine Diktatur.", "", RED),
]
r.FINAL_CARDS = ["Ruhe ist nicht gleich Sicherheit.", "Angst ist keine Ordnung.",
                 "Menschenrechte gelten auch in Afghanistan."]
r.FINAL_VOICE = list(r.FINAL_CARDS)
r.QUESTION = ("Ist ein Land sicher, wenn die Menschen Angst haben?", "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.main()
