"""
Kommentar "Gleiche Maßstäbe für alle" zu einem Interview mit Omid Mouazzen
(1080x1920, 30 fps) – Frauenstimme, ohne Deutschlern-Teil.

Aufruf:  python3 massstaebe.py            -> gleiche_massstaebe.mp4
         python3 massstaebe.py --preview  -> Vorschaubilder

Stimme: Piper "de_DE-kerstin-medium" (wird beim ersten Lauf geladen).
"""
import urllib.request

import render as r

VOICE = "de_DE-kerstin-medium"
URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/de/de_DE/kerstin/medium/"


def voice_model():
    r.ROOT.parent.joinpath(".cache").mkdir(exist_ok=True)
    for name in (f"{VOICE}.onnx", f"{VOICE}.onnx.json"):
        p = r.ROOT.parent / ".cache" / name
        if not p.exists():
            print("Lade Stimme herunter:", name, flush=True)
            urllib.request.urlretrieve(URL + name, p)
    return r.ROOT.parent / ".cache" / f"{VOICE}.onnx"


r.OUT_NAME = "gleiche_massstaebe"
r.HEADLINE = "Gleiche Maßstäbe für alle"
r.HEADLINE_TAIL = ""
r.LENGTH_SCALE = 0.92
r.CARD_SIZE = 76
r.VOCAB = []

r.INTRO_CLIP = r.ROOT / "clips" / "omid_podcast.mp4"
r.INTRO_TITLE = "Omid Mouazzen:"
r.INTRO_QUOTE = "„Mädchen von sechs Syrern vergewaltigt, Junge von einem Afghanen abgestochen.“"

DARK = ((20, 34, 64), (6, 10, 22))
RED_BG = ((60, 18, 24), (16, 4, 6))
TEAL = ((14, 52, 70), (4, 14, 22))
WARM = ((44, 36, 22), (14, 10, 6))
SLATE = ((30, 40, 58), (8, 12, 20))
CMP = [("Straftat", "„ein Afghane“"), ("Arzt, Ingenieur, Unternehmer", "„gut integriert“")]


def S(text, icons, bg=DARK, **kw):
    return dict(text=text, say=text.replace("Mouazzen", "Muazzen"), icons=icons, bg=bg, **kw)


r.SCENES = [
    S("Ich möchte heute eine Aussage aus einem Interview mit Omid Mouazzen kritisch hinterfragen.", "🎙️", WARM),
    S("Es geht um ein Thema, das meiner Meinung nach sehr wichtig ist: den Umgang mit Nationalität, Migration und Integration.", "🌍"),
    S("Gleich am Anfang des Gesprächs nennt Omid zwei Gewaltverbrechen als Beispiele.", "📰", SLATE),
    S("Bei einer Gruppenvergewaltigung erwähnt er ausdrücklich sechs Syrer.", "🗞️", RED_BG),
    S("Bei einem Messerangriff hebt er ausdrücklich die afghanische Herkunft des Tatverdächtigen hervor.", "🗞️", RED_BG),
    S("Jetzt habe ich eine Frage: Warum ist die Nationalität bei negativen Nachrichten so wichtig, dass sie ausdrücklich genannt werden muss?", "❓"),
    S("Später im Gespräch spricht er über Afghanen, Iraner und andere Migrantengruppen.", "💬", SLATE),
    S("Er nennt afghanische Freunde, die Ärzte und Unternehmer sind, und spricht über gut integrierte Menschen aus verschiedenen Herkunftsländern.", "🩺💼", TEAL),
    S("Natürlich ist das positiv. Und selbstverständlich gibt es hervorragende Ärzte, Ingenieure, Unternehmer und viele andere Menschen mit Migrationsgeschichte.", "👏", TEAL),
    S("Aber genau hier sehe ich ein Problem.", "⚠️", RED_BG),
    S("Warum werden bei negativen Beispielen die Nationalitäten hervorgehoben, während bei positiven Beispielen die individuellen Leistungen im Mittelpunkt stehen?", "⚖️", SLATE),
    S("Wenn ein Afghane eine Straftat begeht, ist er plötzlich ein Afghane.", "", RED_BG, compare=CMP, active=0),
    S("Wenn ein Afghane Arzt, Ingenieur oder erfolgreicher Unternehmer ist, sprechen wir von einem gut integrierten Menschen.", "", TEAL, compare=CMP, active=1),
    S("Warum wenden wir nicht bei beiden Beispielen denselben Maßstab an?", "⚖️"),
    S("Und ich möchte noch einen weiteren Punkt ansprechen: Auch unter iranischen Staatsangehörigen gibt es in Deutschland Tatverdächtige.", "🔍", SLATE),
    S("Auch unter Deutschen, Syrern, Afghanen, Türken und Menschen aus anderen Herkunftsländern gibt es Straftäter und Menschen, die sich vorbildlich in die Gesellschaft einbringen.", "🌐", WARM),
    S("Wenn wir also über Kriminalität sprechen, müssen wir alle Nationalitäten nach denselben Kriterien betrachten.", "📏"),
    S("Wir können nicht bei einer Gruppe die negativen Beispiele hervorheben und bei einer anderen Gruppe ausschließlich die positiven Beispiele präsentieren. Das wäre keine ausgewogene Betrachtung.", "🚫", RED_BG),
    S("Ich sage ausdrücklich: Wer schwere Straftaten begeht, muss sich dafür vor dem Gesetz verantworten. Dabei darf es keine Sonderbehandlung aufgrund der Herkunft geben.", "🧑‍⚖️", SLATE),
    S("Aber genauso gilt: Niemand darf wegen der Straftaten anderer Menschen mit derselben Nationalität unter Generalverdacht gestellt werden.", "🛑", RED_BG),
    S("Integration, Verantwortung und Kriminalität sind Fragen des individuellen Verhaltens, nicht des Passes.", "🛂", TEAL),
    S("Meine Frage an Omid lautet deshalb:", "❓", WARM),
    S("Wenn wir Nationalitäten bei negativen Beispielen nennen, warum müssen wir dann nicht genauso konsequent auch die negativen Beispiele aus den Gruppen nennen, die wir bei positiven Beispielen hervorheben?", "🤔", WARM),
    S("Und wenn wir Menschen nicht nach ihrer Herkunft beurteilen wollen, warum fangen wir dann nicht genau damit an, auch in unserer eigenen Sprache?", "🗣️", WARM),
]

r.FINAL_CARDS = ["Gleiche Maßstäbe für alle.", "Keine doppelten Standards."]
r.FINAL_VOICE = ["Gleiche Maßstäbe für alle.", "Keine doppelten Standards."]
r.QUESTION = ("Was meint ihr?", "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.VOICE_MODEL = voice_model()
    r.main()
