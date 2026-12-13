"""
Kommentar "Ein toter Mensch ist kein Erfolg" (1080x1920, 30 fps).

Beginnt mit einem Ausschnitt, in dem ein ehemaliger Bundeswehrsoldat in einem Podcast
von seinem Afghanistan-Einsatz erzählt. Das Wasserzeichen des hochladenden Accounts ist
entfernt, das eingeblendete Foto eines afghanischen Kindes unkenntlich gemacht.
Danach der Kommentar mit Standbildern aus dem Clip als Hintergrund, männliche Stimme.

Aufruf:  python3 soldat.py   -> out/08_ein_toter_mensch_ist_kein_erfolg.mp4
"""
import render as r
from aussagen import S

r.OUT_NAME = "out/08_ein_toter_mensch_ist_kein_erfolg"
r.HEADLINE = "Kein Heldentum"
r.HEADLINE_TAIL = ""
r.LENGTH_SCALE = 1.0
r.CARD_SIZE = 64
r.VOCAB = []
r.VOICE_MODEL = None  # männliche Stimme "Thorsten"
r.BG_IMAGES = sorted((r.ROOT / "bilder_soldat").glob("soldat_*.png"))

r.INTRO_CLIP = r.ROOT / "clips" / "soldat_afghanistan.mp4"
r.INTRO_TITLE = "Ein ehemaliger Soldat im Podcast:"
r.INTRO_QUOTE = ""

r.SCENES = [
    S("Was für ein erschreckendes Menschenbild!", ""),
    S("Da sitzt ein ehemaliger Soldat und erzählt mit Begeisterung von seinem Einsatz in Afghanistan.", ""),
    S("Wenn das Schießen auf Menschen und der Tod eines anderen Menschen für ihn ein „geiles“ Erlebnis gewesen sein sollen, dann ist das keine Heldengeschichte, sondern ein erschreckendes Zeugnis fehlender Empathie.", ""),
    S("Du sprichst über Afghanistan, über Gewalt, über Missbrauch und über die Verbrechen anderer.", ""),
    S("Aber wer gibt dir das Recht, das Leid eines ganzen Landes zum Gegenstand deiner persönlichen Kriegerfantasien zu machen?", ""),
    S("Afghanistan ist kein Spielfeld für Abenteuerlustige. Dort leben Menschen. Menschen mit Familien, Kindern, Hoffnungen und dem Recht auf Leben.", ""),
    S("Für die Menschen dort bedeutet Krieg nicht Abenteuer, Ruhm oder Nervenkitzel, sondern Angst, Verlust, Trauma und Zerstörung.", ""),
    S("Und noch etwas: Wenn du über Menschenrechte, Freiheit und Menschlichkeit sprechen möchtest, dann müssen diese Werte für alle Menschen gelten.", ""),
    S("Auch für Afghanen, auch für Muslime und auch für Menschen, die du als Gegner betrachtest.", ""),
    S("Du kannst stolz auf deine Kameraden sein, du kannst über deine eigenen Verluste sprechen und du kannst deine Erlebnisse verarbeiten.", ""),
    S("Aber daraus entsteht kein Recht, den Tod anderer Menschen zu glorifizieren.", ""),
    S("Ein echter Rechtsstaat braucht keine Kriegerromantik. Er braucht Menschen, die die Würde jedes Menschen achten – unabhängig von Herkunft, Religion und Nationalität.", ""),
]
r.FINAL_CARDS = ["Ein toter Mensch ist kein Erfolg.",
                 "Ein erschossener Mensch ist kein Pokal.",
                 "Begeisterung über Gewalt macht niemanden zum Helden."]
r.FINAL_VOICE = ["Ein toter Mensch ist kein Erfolg.",
                 "Ein erschossener Mensch ist kein Pokal.",
                 "Und die Begeisterung über Gewalt macht niemanden zum Helden."]
r.QUESTION = ("Ist das Heldentum – oder fehlende Empathie?",
              "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.main()
