"""
Kommentar-Video an Omid Mouazzen (1080x1920, 30 fps) – ELM Akademie.

Kritik an seinen pauschalen Aussagen über Syrer und Afghanen in einem
Podcast-Clip. Gleiches Layout wie render.py, nur anderer Inhalt.

Aufruf:  python3 omid.py            -> kommentar_omid_mouazzen.mp4
         python3 omid.py --preview  -> Vorschaubilder
"""
import render as r

r.OUT_NAME = "kommentar_omid_mouazzen"
r.HEADLINE = "Omid, das ist pauschal"

r.SCENES = [
    dict(text="Omid Mouazzen zählt in einem Podcast Straftaten von Syrern und Afghanen auf.",
         say="Omid Muazzen zählt in einem Podcast Straftaten von Syrern und Afghanen auf.",
         icons="🎙️", bg=((40, 30, 24), (10, 8, 6))),
    dict(text="Aber Omid, seit wann entscheidet die Nationalität darüber, ob jemand kriminell ist?",
         icons="🌍", bg=((20, 34, 64), (6, 10, 22))),
    dict(text="Gerade du stellst Syrer und Afghanen pauschal in ein schlechtes Licht?",
         icons="🤦", bg=((60, 18, 24), (16, 4, 6))),
    dict(text="Weißt du, wie viele syrische Ärztinnen und Ärzte hier Menschenleben retten?",
         icons="🩺", bg=((14, 52, 70), (4, 14, 22)),
         card=("≈ 6.000", "Ärztinnen und Ärzte aus Syrien", "Quelle: Bundesärztekammer")),
    dict(text="Wie viele hier arbeiten, studieren und Steuern zahlen?",
         icons="🎓💼", bg=((44, 36, 22), (14, 10, 6))),
    dict(text="Ja, es gibt kriminelle Syrer und Afghanen. Genauso gibt es kriminelle Deutsche.",
         icons="⚖️", bg=((30, 40, 58), (8, 12, 20))),
    dict(text="Sind deshalb alle Deutschen kriminell? Natürlich nicht.",
         icons="🙅", bg=((24, 30, 60), (6, 8, 18))),
    dict(text="Wer Straftaten begeht, muss bestraft werden. Aber nicht ein ganzes Volk.",
         icons="🧑‍⚖️", bg=((60, 18, 24), (16, 4, 6))),
    dict(text="Und Geld und Erfolg machen dich noch lange nicht zum Vorbild.",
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
r.QUESTION = ("Was sagt ihr dazu?", "Schreibt es in die Kommentare.")

if __name__ == "__main__":
    r.main()
