# Qualitätskontrolle (Checkliste aus dem Auftrag)

*Stand Kurzfassung: nur Prüfungsaufgabe „Auf Beschwerden reagieren“; Beschwerdebrief-Teile gestrichen, Nominalisierung und Verben mit Präposition aus Zeitgründen entfallen.*

| Prüfpunkt | Ergebnis |
|---|---|
| Prüfungsinformationen korrekt? | Alle Zahlen stammen aus dem telc-Übungstest 1 „Deutsch-Test für den Beruf B2“ (2022): 240 Punkte, 4×60; Lesen 45 + Lesen und Schreiben 20 = 65 Min.; Teil 1 = 2 MC (je 3 P.), Teil 2 = E-Mail (7 P.); Bewertungskriterien I–IV; E-Mail-Maske; keine Hilfsmittel. Nicht belegt und deshalb **nicht behauptet**: eigene Zeit nur für die E-Mail, Bestehensgrenzen. |
| Entspricht die Einheit dem DTB B2? | Ja. Die Beispielaufgabe ist die Original-Aufgabe aus dem Übungstest (Leon/Stemmler); es wird klar gesagt, dass es eine **Antwort**-E-Mail ist. Goethe B2, telc B2 (allgemein) und DTZ werden ausdrücklich abgegrenzt. |
| Länge der Texte | Aufgabe nennt keine Wortzahl → im Video als **Empfehlung** (ca. 120–160 Wörter) gekennzeichnet. Musterantwort: 158 Wörter. |
| Beispiele grammatisch richtig? | Von Hand geprüft: Verbstellung (weil/obwohl/dass/nachdem → Verb am Ende; deshalb/daher/dennoch/außerdem → Position 2), Plusquamperfekt nach „nachdem“, Passiv, Konjunktiv II, Kasus der Verben mit Präposition, Kommas. Zwei Stilfehler gefunden und korrigiert („weil … deshalb“ doppelt; „nachdem … fehlten“ → „stellte ich fest, dass … fehlten“). |
| Musterbrief vollständig? | Betreff, Anrede, Einleitung, Problem(e), Folgen/Unzufriedenheit, Forderung/Lösung, Schluss, Gruß. |
| Alle Aufgabenpunkte bearbeitet? | Musterantwort setzt alle Punkte der Teamleitung um (höflich · Kunde nicht verlieren · Grund · Lösung) und die Übersichtsfolie gleicht sie ab. Übungsaufgabe: alle 4 Punkte. |
| Redemittel auf B2? | Alle aus dem Auftrag + Gruppe F (Antwort der Firma); je Bedeutung/Verwendung/Grammatik/Beispiel. |
| Verständlich für Teilnehmende? | Fachbegriffe werden gesprochen erklärt; Schritt-Methode; „Warum“ bei jedem Schritt. |
| Folien lesbar? | Schrift automatisch 29–60 px (1080p), lange E-Mails scrollen mit der Stimme mit. Kontaktbögen aller 71 Folien geprüft. |
| Sprechtext vollständig? | Kurzfassung 35 Folien, Dauer siehe youtube_paket.md; `npm run check` prüft: jede Einblendung hat einen Sprechschritt, keine Ziffern im Sprechtext, Pflichtthemen vorhanden. |

## Bekannte Grenzen / bitte vor Veröffentlichung prüfen
- Die Prüfung kann sich ändern → Angaben vor Veröffentlichung gegen die aktuellen BAMF-Informationen prüfen.
- Die Original-Aufgabe ist © telc gGmbH; im Video nur gekürzt zitiert, mit Quellenhinweis. Rechte-Frage vor Veröffentlichung klären (Zitat zu Lehrzwecken).
- Stimme: Piper „Thorsten“ (synthetisch, CC0). Für Kanal-Authentizität ggf. durch eigene Sprecheraufnahme ersetzen (`public/audio/<folie>.wav`, `timings.json` anpassen).
- Hintergrundmusik ist selbst erzeugt (Akkord-Teppich), keine Fremdrechte.
- Markenname: im Repo „ELM Akademie“ (Logo vorhanden), im Auftrag „Deutsch Akademie“ → Konstante `BRAND` in `src/content/index.ts`.
