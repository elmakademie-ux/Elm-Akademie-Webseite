"""
Kommentar "Gilt der Rechtsstaat für alle?" (1080x1920, 30 fps).

Beginnt mit einem Ausschnitt, in dem Omid Mouazzen ein Gerichtsverfahren kritisiert
("Willkommen im Rechtsstaat Deutschland"), zugeschnitten ohne die Texte und das
Wasserzeichen des TikTok-Accounts, der ihn hochgeladen hat. Danach der Kommentar
mit Fotos von Omid als Hintergrund, männliche Stimme.

Aufruf:  python3 rechtsstaat.py   -> out/07_gilt_der_rechtsstaat_fuer_alle.mp4
"""
import render as r
from aussagen import S

r.OUT_NAME = "out/07_gilt_der_rechtsstaat_fuer_alle"
r.HEADLINE = "Rechtsstaat für alle?"
r.HEADLINE_TAIL = ""
r.LENGTH_SCALE = 1.0
r.CARD_SIZE = 64
r.VOCAB = []
r.VOICE_MODEL = None  # männliche Stimme "Thorsten"
r.BG_IMAGES = sorted((r.ROOT / "bilder_omid").glob("omid_*.png"))

r.INTRO_CLIP = r.ROOT / "clips" / "omid_gericht.mp4"
r.INTRO_TITLE = "Omid Mouazzen:"
r.INTRO_QUOTE = ""

r.SCENES = [
    S("Eine interessante Doppelmoral.", ""),
    S("Wenn es um die eigenen Rechte und die eigene Behandlung geht, wird plötzlich infrage gestellt, ob Deutschland überhaupt ein Rechtsstaat ist.", ""),
    S("Wenn es aber darum geht, sich als Deutscher zu bezeichnen und über deutsche Werte zu sprechen, werden Menschen mit Migrationsgeschichte schnell zum Problem erklärt.", ""),
    S("Kritik an einem Urteil ist übrigens erlaubt. Genau dafür gibt es im Rechtsstaat die nächste Instanz.", ""),
    S("Aber ein Rechtsstaat gilt nicht nur für diejenigen, die sich als deutsch verstehen. Er gilt für alle Menschen, die seiner Rechtsordnung unterstehen.", ""),
    S("Man kann nicht einerseits Rechtsstaatlichkeit einfordern und andererseits Menschen aufgrund ihrer Herkunft unter Generalverdacht stellen.", ""),
    S("Deutschland ist nicht nur die Heimat der Menschen, die deutsche Vorfahren haben.", ""),
    S("Es ist auch die Heimat derjenigen, die hier leben, arbeiten, Steuern zahlen und dieses Land lieben.", ""),
]
r.FINAL_CARDS = ["Der Rechtsstaat gilt für alle.", "Nicht nur, wenn man selbst profitiert."]
r.FINAL_VOICE = list(r.FINAL_CARDS)
r.QUESTION = ("Gilt der Rechtsstaat für alle – oder nur dann, wenn man selbst von ihm profitieren möchte?",
              "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.main()
