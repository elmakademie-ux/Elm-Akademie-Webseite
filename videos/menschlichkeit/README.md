# Kurzvideo „Herkunft ist kein Urteil“ (ELM Akademie)

Hochformat 1080×1920, 30 fps, ca. 54 s – im Stil eines Kommentar-Clips, aber mit eigenem Inhalt.

Aufbau:
1. Überschrift oben („Herkunft ist kein Urteil‼️“), Szenenbild in der Mitte,
   Untertitel Wort für Wort (aktuelles Wort im ELM-Blau) und großes Einzelwort unten.
2. Fakten-Karte: rund 6.000 Ärztinnen und Ärzte aus Syrien (Quelle: Bundesärztekammer).
3. Texttafeln mit den Kernaussagen, eine nach der anderen.
4. Frage an die Zuschauer: „Was meint ihr dazu?“
5. Wortschatz-Karte: pauschal, die Herkunft, beurteilen, der Straftäter, die Verantwortung.

Texte stehen oben in `render.py` (SCENES, FINAL_CARDS, VOCAB) und können dort geändert werden.

    pip install piper-tts pillow numpy
    python3 render.py            # -> herkunft_kein_urteil.mp4
    python3 render.py --preview  # -> preview_*.png

## Variante: Kommentar an Omid Mouazzen

`omid.py` nutzt dasselbe Layout mit anderem Text: Kritik an seinen pauschalen Aussagen
über Syrer und Afghanen in einem Podcast-Clip, als Meinung formuliert, ohne erfundene Zitate.

    python3 omid.py   # -> kommentar_omid_mouazzen.mp4 (ca. 66 s)
