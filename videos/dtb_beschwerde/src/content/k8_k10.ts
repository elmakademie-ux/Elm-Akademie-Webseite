import type {Slide} from './types';

const fehlerSlide = (
  id: string,
  titel: string,
  paare: {nr: number; name: string; falsch: string; richtig: string}[],
  intro: string,
  erklaer: string[],
): Slide => ({
  id,
  kapitel: 'Fehler und Tipps',
  titel,
  sprech: [intro, ...erklaer],
  layout: {
    type: 'compare',
    paare: paare.map((p, i) => ({
      falsch: p.falsch,
      richtig: p.richtig,
      warum: `Fehler ${p.nr}: ${p.name}`,
      at: i + 1,
    })),
  },
});

export const K8_K10: Slide[] = [
  // ───────────────────────────── 8 Fehler & Tipps
  {
    id: 'k8_kapitel',
    kapitel: 'Fehler und Tipps',
    kapitelStart: true,
    titel: 'Kapitel 8',
    sprech: ['Kapitel acht: Typische Fehler und Prüfungstipps. Von diesen Fehlern lernen Sie am meisten.'],
    layout: {type: 'kapitel', nr: '8', titel: 'Typische Fehler und Tipps', untertitel: '12 Fehler · 10 Tipps'},
  },
  fehlerSlide(
    'k8_fehler1',
    'Fehler 1–3',
    [
      {nr: 1, name: 'zu einfache Sprache', falsch: 'Ich bin nicht zufrieden. Die Zeiten sind schlecht.', richtig: 'Ich bin nicht zufrieden, {g|weil} die Unterrichtszeiten mehrfach geändert {g|wurden}.'},
      {nr: 2, name: 'Aufgabenpunkte fehlen', falsch: 'Es tut uns leid. Wir melden uns bald.', richtig: 'Es tut uns leid. {g|Der Grund ist}, dass Kollegen krank waren. {g|Deshalb} kontrollieren wir jetzt jeden Abend.'},
      {nr: 3, name: 'Betreff fehlt', falsch: 'Betreff: (leer)', richtig: 'Betreff: {g|Ihre Beschwerde über unseren Reinigungsservice}'},
    ],
    'Jetzt die zwölf häufigsten Fehler. Achtung! Hier machen viele Prüfungsteilnehmende Punktverluste. Ich zeige jeweils die falsche und die verbesserte Version.',
    [
      'Fehler eins: zu einfache Sprache. Die Sätze stehen allein. Besser: mit weil und einem Passiv einen Zusammenhang herstellen.',
      'Fehler zwei: Aufgabenpunkte fehlen. Nur Es tut uns leid reicht nicht. Die Aufgabe will Grund und Lösung. Das ist der häufigste und teuerste Fehler.',
      'Fehler drei: Der Betreff fehlt. Schreiben Sie ihn immer, kurz und konkret.',
    ],
  ),
  fehlerSlide(
    'k8_fehler2',
    'Fehler 4–6',
    [
      {nr: 4, name: 'unpassende Anrede', falsch: 'Hallo Herr Stemmler,', richtig: '{g|Sehr geehrter} Herr Stemmler,'},
      {nr: 5, name: 'Umgangssprache', falsch: 'Das ist echt blöd gelaufen.', richtig: 'Das bedauern wir sehr.'},
      {nr: 6, name: 'falsche Satzstellung', falsch: 'Deshalb wir haben Maßnahmen ergriffen.', richtig: 'Deshalb {g|haben wir} Maßnahmen ergriffen.'},
    ],
    'Weiter mit den Fehlern vier bis sechs.',
    [
      'Fehler vier: unpassende Anrede. Hallo ist für Kunden zu locker. Schreiben Sie Sehr geehrter Herr, oder Sehr geehrte Frau, mit Nachnamen.',
      'Fehler fünf: Umgangssprache. Wörter wie echt, blöd oder krass passen nicht in eine formelle E-Mail. Benutzen Sie bedauern, ärgerlich oder enttäuschend.',
      'Fehler sechs: falsche Satzstellung. Nach deshalb steht sofort das Verb. Und im weil-Satz steht das Verb am Ende.',
    ],
  ),
  fehlerSlide(
    'k8_fehler3',
    'Fehler 7–9',
    [
      {nr: 7, name: 'fehlende Konnektoren', falsch: 'Die Kollegen waren krank. Die Räume waren nicht fertig.', richtig: 'Die Kollegen waren krank. {g|Deshalb} waren die Räume nicht fertig.'},
      {nr: 8, name: 'Wiederholungen', falsch: 'Wir bedauern das. Wir bedauern die Probleme. Wir bedauern, dass …', richtig: 'Es tut uns leid. {g|Wir entschuldigen uns} für die Probleme. {g|Das bedauern wir sehr.}'},
      {nr: 9, name: 'zu lange Sätze', falsch: 'Wir haben Maßnahmen ergriffen, weil die Räume nicht fertig waren, obwohl wir sonst pünktlich sind, und deshalb kontrolliert jemand abends, damit Sie zufrieden sind.', richtig: 'Die Räume waren nicht fertig. {g|Deshalb} kontrolliert abends jemand alle Räume. {g|So} können Sie sich auf uns verlassen.'},
    ],
    'Die Fehler sieben bis neun.',
    [
      'Fehler sieben: fehlende Konnektoren. Ohne Verbindung sieht der Text wie eine Liste aus. Verbinden Sie mit deshalb, außerdem oder weil.',
      'Fehler acht: Wiederholungen. Benutzen Sie Synonyme, zum Beispiel bedauern, sich entschuldigen, es tut uns leid.',
      'Fehler neun: zu lange und unübersichtliche Sätze. Teilen Sie sie. Ein B2-Satz hat höchstens einen oder zwei Nebensätze.',
    ],
  ),
  fehlerSlide(
    'k8_fehler4',
    'Fehler 10–12',
    [
      {nr: 10, name: 'keine Schlussformel', falsch: '… jeden Abend kontrolliert.\nAnna Weber', richtig: '… jeden Abend kontrolliert. {g|Bei Fragen erreichen Sie mich jederzeit.}\n{g|Mit freundlichen Grüßen}\nAnna Weber'},
      {nr: 11, name: 'Du statt Sie', falsch: 'Danke für deine E-Mail.', richtig: 'Vielen Dank für {g|Ihre} E-Mail.'},
      {nr: 12, name: 'Sie klein geschrieben', falsch: 'ich bitte sie um ihre antwort.', richtig: 'Ich bitte {g|Sie} um {g|Ihre} Antwort.'},
    ],
    'Und die letzten drei Fehler.',
    [
      'Fehler zehn: keine Schlussformel. Ohne Schluss wirkt der Text unfertig. Schreiben Sie einen Abschlusssatz und Mit freundlichen Grüßen.',
      'Fehler elf: Du statt Sie. Gegenüber Kunden schreiben Sie immer Sie.',
      'Fehler zwölf: Sie klein geschrieben. Sie, Ihnen und Ihr schreiben Sie in der Höflichkeitsform groß, und jeder Satz beginnt mit einem großen Buchstaben.',
    ],
  ),
  {
    id: 'k8_tipps',
    kapitel: 'Fehler und Tipps',
    titel: '10 Tipps für Ihre Schreibleistung',
    sprech: [
      'Und jetzt zehn konkrete Tipps, mit denen Sie Ihre Schreibleistung verbessern.',
      'Eins: Lesen Sie die Aufgabe zweimal.',
      'Zwei: Markieren Sie die Anweisungen der Teamleitung.',
      'Drei: Schreiben Sie Stichpunkte, bevor Sie schreiben.',
      'Vier: Planen Sie die Zeit. Die Aufgabe gehört in die zwanzig Minuten, in denen auch die zwei Multiple-Choice-Aufgaben stehen.',
      'Fünf: Beginnen Sie mit Betreff und Anrede.',
      'Sechs: Ein Absatz pro Aufgabenpunkt.',
      'Sieben: Benutzen Sie mindestens drei verschiedene Nebensatz-Konnektoren.',
      'Acht: Schreiben Sie klar und formell, ohne zu komplizierte Sätze.',
      'Neun: Benutzen Sie nur Wörter, die Sie sicher kennen.',
      'Zehn: Kontrollieren Sie in der letzten Minute Inhalt, Form, Verben und Schreibung.',
    ],
    layout: {
      type: 'bullets',
      spalten: 2,
      items: [
        {text: '{y|1} Aufgabe zweimal lesen'},
        {text: '{y|2} Anweisungen markieren'},
        {text: '{y|3} Stichpunkte notieren'},
        {text: '{y|4} Zeit planen (20 Min. für Teil 1+2)'},
        {text: '{y|5} Mit Betreff und Anrede beginnen'},
        {text: '{y|6} Ein Absatz pro Aufgabenpunkt'},
        {text: '{y|7} Mind. drei Nebensatz-Konnektoren'},
        {text: '{y|8} Klar und formell, nicht zu kompliziert'},
        {text: '{y|9} Nur sichere Wörter verwenden'},
        {text: '{y|10} Zum Schluss kontrollieren'},
      ],
    },
  },
  {
    id: 'k8_zusammenfassung',
    kapitel: 'Fehler und Tipps',
    titel: 'Zusammenfassung Kapitel 8',
    sprech: [
      'Zusammenfassung: Die meisten Punkte verlieren Sie durch fehlende Aufgabenpunkte, falschen Ton und Verbstellung. Mit Plan und Kontrolle vermeiden Sie das.',
    ],
    layout: {
      type: 'ende',
      titel: 'Kapitel 8 – Das Wichtigste',
      items: [
        'Teuerster Fehler: ein Aufgabenpunkt fehlt',
        'Ton: Sie · Sehr geehrter · keine Umgangssprache',
        'Plan + Kontrolle = weniger Fehler',
      ],
    },
  },

  // ───────────────────────────── 9 Quiz
  {
    id: 'k9_kapitel',
    kapitel: 'Prüfungssimulation',
    kapitelStart: true,
    titel: 'Kapitel 9',
    sprech: ['Kapitel neun: Jetzt sind Sie dran. Fünf kleine Aufgaben, die Sie selbst lösen. Pausieren Sie das Video, wenn Sie mehr Zeit brauchen.'],
    layout: {type: 'kapitel', nr: '9', titel: 'Prüfungssimulation', untertitel: '5 Fragen · mit Lösung und Erklärung'},
  },
  {
    id: 'k9_q1',
    kapitel: 'Prüfungssimulation',
    titel: 'Frage 1 · Welches Redemittel passt?',
    sprech: [
      'Frage eins. Sie möchten höflich um eine schnelle Antwort bitten. Welches Redemittel passt?',
      'A: Antworten Sie sofort! B: Ich bitte Sie um eine zeitnahe Rückmeldung. C: Ich will eine Antwort.',
      'Überlegen Sie kurz. Welche Antwort ist formell und höflich?',
      'Die Lösung ist B. Ich bitte Sie um eine zeitnahe Rückmeldung ist höflich und formell. A und C klingen wie ein Befehl.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Sie möchten höflich um eine schnelle Antwort bitten. Welches Redemittel passt?',
      optionen: ['Antworten Sie sofort!', 'Ich bitte Sie um eine zeitnahe Rückmeldung.', 'Ich will eine Antwort.'],
      loesung: 1,
      erklaerung: 'B ist höflich und formell. A und C klingen wie ein Befehl.',
    },
  },
  {
    id: 'k9_q2',
    kapitel: 'Prüfungssimulation',
    titel: 'Frage 2 · Welche Formulierung ist höflicher?',
    sprech: [
      'Frage zwei. Welche Formulierung ist höflicher?',
      'A: Schicken Sie mir die Unterlagen. B: Könnten Sie mir bitte die Unterlagen schicken? C: Ich brauche die Unterlagen.',
      'Denken Sie an den Konjunktiv Zwei.',
      'Die Lösung ist B. Der Konjunktiv Zwei und das Wort bitte machen aus dem Befehl eine höfliche Bitte.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Welche Formulierung ist höflicher?',
      optionen: ['Schicken Sie mir die Unterlagen.', 'Könnten Sie mir bitte die Unterlagen schicken?', 'Ich brauche die Unterlagen.'],
      loesung: 1,
      erklaerung: 'Konjunktiv II + „bitte“ = höfliche Bitte.',
    },
  },
  {
    id: 'k9_q3',
    kapitel: 'Prüfungssimulation',
    titel: 'Frage 3 · Welcher Satz ist korrekt?',
    sprech: [
      'Frage drei. Welcher Satz ist grammatisch korrekt?',
      'A: Ich schreibe Ihnen, weil ich bin unzufrieden. B: Ich schreibe Ihnen, weil ich unzufrieden bin. C: Ich schreibe Ihnen, weil unzufrieden ich bin.',
      'Wo steht das Verb im weil-Satz?',
      'Die Lösung ist B. Im Nebensatz mit weil steht das konjugierte Verb am Ende.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Welcher Satz ist grammatisch korrekt?',
      optionen: ['Ich schreibe Ihnen, weil ich bin unzufrieden.', 'Ich schreibe Ihnen, weil ich unzufrieden bin.', 'Ich schreibe Ihnen, weil unzufrieden ich bin.'],
      loesung: 1,
      erklaerung: 'Nebensatz mit weil: Das Verb steht am Ende.',
    },
  },
  {
    id: 'k9_q4',
    kapitel: 'Prüfungssimulation',
    titel: 'Frage 4 · Welcher Satz ist korrekt?',
    sprech: [
      'Frage vier. Welcher Satz ist korrekt?',
      'A: Deshalb wir haben Maßnahmen ergriffen. B: Deshalb haben wir Maßnahmen ergriffen. C: Deshalb wir ergriffen haben Maßnahmen.',
      'Wo steht das Verb nach deshalb?',
      'Die Lösung ist B. Nach deshalb steht das Verb an Position zwei, direkt danach kommt das Subjekt.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Welcher Satz ist korrekt?',
      optionen: ['Deshalb wir haben Maßnahmen ergriffen.', 'Deshalb haben wir Maßnahmen ergriffen.', 'Deshalb wir ergriffen haben Maßnahmen.'],
      loesung: 1,
      erklaerung: 'Nach „deshalb“ steht das Verb auf Position 2.',
    },
  },
  {
    id: 'k9_q5',
    kapitel: 'Prüfungssimulation',
    titel: 'Frage 5 · Was fehlt?',
    sprech: [
      'Frage fünf, die schwierigste. Lesen Sie diese Antwort an Herrn Stemmler: Sehr geehrter Herr Stemmler, vielen Dank für Ihre E-Mail. Es tut uns leid, dass die Konferenzräume nicht ordentlich waren. Der Grund ist, dass mehrere Kollegen krank waren. Mit freundlichen Grüßen. Welche Information fehlt?',
      'A: die Anrede. B: der Grund. C: die Lösung für die Zukunft.',
      'Vergleichen Sie mit den Punkten der Teamleitung.',
      'Die Lösung ist C. Frau Leon hat ausdrücklich verlangt, dass der Kunde erfährt, wie die Probleme in Zukunft gelöst werden. Anrede und Grund sind schon da.',
    ],
    layout: {
      type: 'quiz',
      frage: '„Sehr geehrter Herr Stemmler, vielen Dank für Ihre E-Mail. Es tut uns leid, dass die Konferenzräume nicht ordentlich waren. Der Grund ist, dass mehrere Kollegen krank waren. Mit freundlichen Grüßen“ – Was fehlt?',
      optionen: ['die Anrede', 'der Grund', 'die Lösung für die Zukunft'],
      loesung: 2,
      erklaerung: 'Die Teamleitung verlangt: Grund + Lösung. Die Lösung fehlt.',
    },
  },

  // ───────────────────────────── 10 Abschluss
  {
    id: 'k10_gesamt',
    kapitel: 'Abschluss',
    kapitelStart: true,
    titel: 'Alles Wichtige',
    sprech: [
      'Geschafft. Fassen wir die ganze Stunde in fünf Sätzen zusammen.',
      'Erstens: Lesen Sie die Aufgabe genau, und markieren Sie die Anweisungen Ihrer Teamleitung.',
      'Zweitens: Notieren Sie Stichpunkte, und planen Sie einen Absatz pro Aufgabenpunkt.',
      'Drittens: Schreiben Sie formell, mit richtiger Anrede, Redemitteln und Verbindungen.',
      'Viertens: Nennen Sie konkret den Grund und die Lösung.',
      'Fünftens: Kontrollieren Sie am Ende Inhalt, Form, Verben und Schreibung.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{y|1} Aufgabe genau lesen · Anweisungen markieren', at: 1},
        {text: '{y|2} Stichpunkte · ein Absatz pro Punkt', at: 2},
        {text: '{y|3} Formell · Anrede · Redemittel · Konnektoren', at: 3},
        {text: '{y|4} Grund und Lösung konkret nennen', at: 4},
        {text: '{y|5} Kontrollieren: Inhalt · Form · Verb · Schreibung', at: 5},
      ],
    },
  },
  {
    id: 'k10_abschluss',
    kapitel: 'Abschluss',
    titel: 'Bis zum nächsten Mal',
    sprech: [
      'Liebe Teilnehmerinnen und Teilnehmer, Sie haben heute viel gelernt. Sie können die Aufgabe jetzt verstehen, planen und einen strukturierten Brief auf B2-Niveau schreiben.',
      'Mein wichtigster Rat: Üben Sie. Schreiben Sie jede Woche eine E-Mail, mit der Methode aus diesem Video, und vergleichen Sie sie mit den Musterbriefen.',
      'Wenn Ihnen das Video geholfen hat, abonnieren Sie den Kanal, und aktivieren Sie die Glocke. Dann verpassen Sie keine Folge.',
      'Auf unserem Kanal finden Sie weitere Videos zur Vorbereitung auf den DTB B2. Schauen Sie vorbei.',
      'Ich wünsche Ihnen viel Erfolg bei der Prüfung. Bis zum nächsten Mal!',
    ],
    layout: {
      type: 'ende',
      titel: 'Viel Erfolg bei der Prüfung!',
      at: [1, 2, 3],
      items: [
        'Jede Woche eine E-Mail üben',
        'Kanal abonnieren · Glocke aktivieren',
        'Weitere Videos zur DTB-B2-Vorbereitung auf dem Kanal',
      ],
    },
  },
];
