# Mein Alltag – vom Aufstehen bis ins Bett (ELM Akademie)

Story-Video (ca. 62 s, 1080 × 1920, 30 fps) im Stil von `../angst_vor_fehlern`:
leuchtende 3D-Strichzeichnungen, vier Stimmen, Text Wort für Wort, Uhrzeit mit Sonnen-/Mondbogen oben.
Schwerpunkt: Alltagsverben, viele davon trennbar (aufstehen, anziehen, einsteigen, anfangen, einkaufen, anrufen).

- `inhalt.json` – Sätze, Stimmen, Pausen ← hier bearbeiten
- `szenen.js` – die Einstellungen; Uhrzeiten oben in `ZEIT` (Minuten seit Mitternacht)
- `ton.py` – Stimmen, Musik, Geräusche; `render.mjs` – Export
- Technik und Schrift werden aus `../angst_vor_fehlern` mitbenutzt (Ordner nicht löschen).

```bash
python3 ton.py                  # nur geänderte Sätze kosten neue ElevenLabs-Credits
node render.mjs --vorschau      # Einzelbilder in vorschau/
node render.mjs                 # fertiges Video
```

Voraussetzungen wie in `../angst_vor_fehlern/README.md`. Stimmen sind KI-generiert → beim Posten kennzeichnen.
