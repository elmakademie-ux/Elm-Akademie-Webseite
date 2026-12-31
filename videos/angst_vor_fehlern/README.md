# Du baust gerade eine Mauer – Die Angst vor dem Fehler (ELM Akademie)

Kurzes Story-Video (ca. 86 s, 1080 × 1920, 30 fps) für TikTok, Reels und Shorts:
leuchtende 3D-Strichzeichnungen auf Schwarz, Dialog mit drei Stimmen, Text erscheint Wort für Wort.

## Dateien
- `inhalt.json` – alle Sätze, Stimmen, Pausen ← hier bearbeiten
- `ton.py` – Stimmen (ElevenLabs), selbst erzeugte Musik und Geräusche, Zeitplan
- `zeichnen.js` – 3D-Strichzeichnung, Figuren, Text; `szenen.js` – die 19 Einstellungen
- `render.mjs` – Export; `schrift/` – Cormorant Garamond (OFL)
- `angst_vor_fehlern.mp4` – fertiges Video

Manche Einstellungen hängen an bestimmten Wörtern (z. B. „Mauer“, „fällt“, „Brücke“, siehe `marken` in `ton.py`)
und an der Reihenfolge der Zeilen. Werden diese geändert, dort und in `szenen.js` anpassen.

## Neu exportieren
Benötigt: Python 3 + numpy, Node + Playwright (Chromium), ffmpeg, Schrift „Inter“, `ELEVENLABS_API_KEY`.
```bash
python3 ton.py                  # nur geänderte Sätze kosten neue Credits
node render.mjs --vorschau      # Einzelbilder in vorschau/
node render.mjs                 # fertiges Video (ca. 4 Minuten)
```

Die Stimmen sind KI-generiert → beim Posten als KI-Inhalt kennzeichnen.
