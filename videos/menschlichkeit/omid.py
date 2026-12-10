"""
Kommentar-Video an Omid Mouazzen (1080x1920, 30 fps) – ELM Akademie.

Kritik an seinen pauschalen Aussagen über Syrer und Afghanen in einem
Podcast-Clip. Gleiches Layout wie render.py, nur anderer Inhalt.

Aufruf:  python3 omid.py            -> kommentar_omid_mouazzen.mp4
         python3 omid.py --preview  -> Vorschaubilder
"""
import render as r

r.OUT_NAME = "kommentar_omid_mouazzen"
r.HEADLINE = "Omid, das geht zu weit"

# Originalausschnitt aus dem Podcast ganz am Anfang (Bildschirmaufnahme, Statusleiste weggeschnitten)
r.INTRO_CLIP = r.ROOT / "clips" / "omid_podcast.mp4"
r.INTRO_TITLE = "Das sagt Omid Mouazzen:"
r.INTRO_QUOTE = "„Mädchen von sechs Syrern vergewaltigt, Junge von einem Afghanen abgestochen.“"

r.SCENES = [
    dict(text="Omid, ernsthaft? Du nimmst zwei Schlagzeilen und machst daraus ein Urteil über ganze Völker.",
         icons="😤", bg=((60, 18, 24), (16, 4, 6))),
    dict(text="Das ist keine Aufklärung. Das ist billige Stimmungsmache.",
         icons="🚫", bg=((40, 30, 24), (10, 8, 6))),
    dict(text="Seit wann entscheidet ein Pass darüber, ob jemand kriminell ist?",
         icons="🌍", bg=((20, 34, 64), (6, 10, 22))),
    dict(text="Tausende syrische und afghanische Ärztinnen und Ärzte retten hier jeden Tag Leben. Wo ist die Schlagzeile dazu?",
         icons="🩺", bg=((14, 52, 70), (4, 14, 22)),
         card=("Tausende", "Ärztinnen und Ärzte aus Syrien und Afghanistan", "allein aus Syrien rund 6.000 · Bundesärztekammer")),
    dict(text="Syrische und afghanische Pflegekräfte kümmern sich um deine Eltern und Großeltern.",
         icons="🏥", bg=((16, 60, 64), (4, 16, 18))),
    dict(text="Hunderttausende Syrer und Afghanen arbeiten, studieren, machen eine Ausbildung und zahlen Steuern. Über die redest du nicht.",
         icons="🎓🧑‍🔧", bg=((44, 36, 22), (14, 10, 6))),
    dict(text="Ja, es gibt kriminelle Syrer und Afghanen. Es gibt auch kriminelle Deutsche. Sind jetzt alle Deutschen schuldig?",
         icons="⚖️", bg=((30, 40, 58), (8, 12, 20))),
    dict(text="Täter gehören bestraft, hart und konsequent. Aber nicht ein ganzes Volk.",
         icons="🧑‍⚖️", bg=((60, 18, 24), (16, 4, 6))),
    dict(text="Du hast eine riesige Reichweite. Damit trägst du Verantwortung, und die hast du hier verspielt.",
         icons="📱", bg=((24, 30, 60), (6, 8, 18))),
    dict(text="Geld und Erfolg machen dich noch lange nicht zum Vorbild.",
         icons="💰", bg=((50, 44, 14), (14, 12, 4))),
]

r.FINAL_CARDS = [
    "Kriminalität hat keine Nationalität!",
    "Ein Straftäter trägt die Verantwortung für seine eigenen Taten, nicht ein ganzes Volk.",
    "Wer selbst nicht wegen seiner Herkunft verurteilt werden will, sollte auch andere nicht verurteilen.",
    "Geld macht dich reich, aber Menschlichkeit macht dich groß.",
]
r.FINAL_VOICE = [
    "Kriminalität hat keine Nationalität.",
    "",
    "Wer selbst nicht wegen seiner Herkunft verurteilt werden will, sollte auch andere nicht verurteilen.",
    "Geld macht dich reich, aber Menschlichkeit macht dich groß.",
]
r.QUESTION = ("Hat Omid recht?", "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.main()
