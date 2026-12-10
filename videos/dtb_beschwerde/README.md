# DTB B2 · Lesen und Schreiben – Die Beschwerde-E-Mail (ELM Akademie)

Lernvideo (YouTube, 16:9, 1920 × 1080, 30 fps, Kurzfassung ≈ 17 Min., Langfassung ≈ 35 Min.) mit Remotion + React. Der Inhalt liegt als Daten in `src/content/`,
daraus entstehen Folien, Stimme, Skript und YouTube-Paket.

> Alle Mustertexte sind Übungshilfen, keine offiziellen Lösungen. Prüfungsangaben: telc-Übungstest 1 DTB B2 (2022).
> Wichtig: Die Original-Aufgabe (Leon/Stemmler) ist eine **Antwort-E-Mail** auf eine Beschwerde. Details: `docs/konzept.md`.

## Fassungen
`src/content/index.ts` legt die Reihenfolge fest. **Kurzfassung** (aktuell): nur „Auf Beschwerden reagieren“, mit drei Eingangsfragen und Auflösung.
Neue/überarbeitete Folien stehen in `src/content/kurz.ts`; die übrigen kommen aus den Kapiteldateien der Langfassung.

## Ordner
```
videos/dtb_beschwerde/
├── docs/
│   ├── konzept.md              didaktisches Gesamtkonzept + geprüfte Prüfungsfakten
│   ├── unterrichtsskript.md    vollständiger Sprechtext (automatisch erzeugt)
│   ├── youtube_paket.md        Titel, Beschreibung, Tags, Hashtags, Kapitelmarken (automatisch erzeugt)
│   ├── youtube_vorlage.md      Vorlage dazu (hier Texte bearbeiten)
│   └── qualitaetskontrolle.md  Prüfliste
├── src/
│   ├── content/                ← TEXTE HIER: k0_k1.ts … k8_k10.ts, types.ts (Datenmodell), timings.json
│   ├── layouts/Layouts.tsx     Folientypen: Aufzählung, Karten, Tabelle, Falsch/Richtig, E-Mail, Aufgabe, Ablauf, Aufbau, Analyse, Quiz, Satzbau
│   ├── components/             Slide-Rahmen, Einblendungen (StepContext), Textmarkierung (Rich)
│   ├── theme.ts                Farben (Dunkelblau, Weiß, Rot + Markierfarben), Maße
│   ├── timing.ts               Folienlängen und Einblend-Zeitpunkte aus timings.json
│   └── Lektion.tsx, Root.tsx, index.ts
├── scripts/                    export_content.ts · tts.py · stills.ts · sheet.py · check.ts · make_skript.ts
└── public/                     logo.png (audio/ wird erzeugt, nicht im Git)
```

## So funktioniert die Synchronisierung
Jede Folie hat `sprech: string[]`. Jeder Eintrag ist ein Sprechschritt. `tts.py` erzeugt die Stimme und speichert in
`timings.json`, wann jeder Schritt beginnt. Das Element mit `at: k` erscheint genau dann, wenn Schritt k gesprochen wird
(`{y2|Text}` markiert ab Schritt 2). Texte ändern → `npm run export && python3 scripts/tts.py <folien-id>` → neu rendern.

Markierung im Text: `{y|gelb}` `{r|rot}` `{b|blau}` `{g|grün}`; `\n` = Zeilenumbruch.

## Befehle
```bash
cd videos/dtb_beschwerde
npm install
pip install piper-tts numpy      # Stimme "Thorsten" wird beim ersten Lauf geladen (videos/.cache)

npm run check                    # Konsistenzprüfung des Inhalts
npm run export                   # build/slides.json
python3 scripts/tts.py           # Stimme + Musik + timings.json (alle Folien; dauert ca. 10 Min.)
npx tsx scripts/stills.ts [id…]  # Vorschaubilder out/stills/<id>.png
npm run studio                   # Remotion Studio
npm run render                   # out/dtb_b2_beschwerde.mp4
npx remotion still src/index.ts Thumbnail out/thumbnail.png   # YouTube-Thumbnail 1280×720
npm run skript                   # docs/unterrichtsskript.md + youtube_paket.md
```
Hinweis zur Umgebung: `remotion.config.ts` nutzt `/opt/pw-browsers/chromium`; lokal diese Zeile entfernen/anpassen.

## Gestaltung
Dunkelblau `#0B2447`, Weiß, Rot `#D7263D` als Akzent; Markierungen gelb/rot/blau/grün; Schrift Inter. Logo klein oben rechts.
Keine Fremdbilder, keine Fremdmusik.
