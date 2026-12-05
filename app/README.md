# ELM Akademie – Lern-App (PWA)

Installierbare, offlinefähige Web-App (kein Build nötig).
- **DTZ B1 Muster-E-Mails**: 5 Aufgaben, 15 Beispiele, Konnektoren/Modalverben farbig, Vorlesen, Text verdecken
- **Wortschatz „Meine Wohnung“**: Karteikarten + Artikel-Quiz (der/die/das)
- **Mein Tagesablauf**: Uhrzeiten und Sätze mit Vorlesefunktion
- Fortschritt (XP) lokal im Browser gespeichert

Starten: `python3 -m http.server 8000` im Repo-Hauptordner → http://localhost:8000/app/ (die Videos liegen in `../videos`) (auf dem Handy „Zum Startbildschirm hinzufügen“).
Inhalte stammen aus `videos/*` (`data.js` wurde daraus erzeugt).

Aufbau nach Niveau: A1 (Wohnung, Tagesablauf), A2 (folgt), B1 (DTZ). Der Reiter **Videos** zeigt alle Videos nach Kategorie (A1, B1-DTZ, 15 Einzel-E-Mails, Lerntipps & Lernpause, Fitness) mit Filter.
