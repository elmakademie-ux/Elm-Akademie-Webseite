import type {Slide} from './types';

export const K0_K1: Slide[] = [
  // ───────────────────────────── Einstieg
  {
    id: 'intro',
    kapitel: 'Einstieg',
    kapitelStart: true,
    titel: 'Einstieg',
    sprech: [
      'Stellen Sie sich vor: Sie sitzen in der Prüfung. Vor Ihnen liegt eine wütende Kunden-E-Mail, und Sie haben nur wenige Minuten, um eine perfekte Antwort zu schreiben.',
      'Genau diese Aufgabe schauen wir uns heute an. Und am Ende wissen Sie, wie Sie sie Schritt für Schritt lösen.',
    ],
    layout: {
      type: 'title',
      kicker: 'DTB B2 · Lesen und Schreiben',
      titel: 'Die Beschwerde-E-Mail',
      untertitel: 'Beschwerden verstehen, höflich reagieren, Lösungen anbieten',
    },
  },
  {
    id: 'ueberblick',
    kapitel: 'Einstieg',
    titel: 'Das erwartet Sie heute',
    sprech: [
      'Liebe Teilnehmerinnen und Teilnehmer, heute beschäftigen wir uns mit einem besonders wichtigen Thema für die DTB-B2-Prüfung.',
      'Zuerst klären wir, wie die Prüfung aufgebaut ist und wie Ihr Text bewertet wird.',
      'Dann lernen Sie, die Aufgabenstellung genau zu lesen, und ich zeige Ihnen eine feste Methode.',
      'Danach sammeln wir Redemittel und die wichtigste Grammatik.',
      'Sie sehen, wie ein guter Brief aufgebaut ist, und wir lösen gemeinsam eine Aufgabe.',
      'Zum Schluss lesen Sie Musterbriefe, lernen typische Fehler kennen und testen sich in einem kleinen Quiz.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{y|1} Die Prüfung und die Bewertung', at: 1},
        {text: '{y|2} Aufgabe lesen: die 6-Schritte-Methode', at: 2},
        {text: '{y|3} Redemittel und Grammatik', at: 3},
        {text: '{y|4} Aufbau eines guten Briefes', at: 4},
        {text: '{y|5} Gemeinsam eine Aufgabe lösen', at: 4},
        {text: '{y|6} Musterbriefe, Fehler, Quiz', at: 5},
      ],
    },
  },
  {
    id: 'wichtig_hinweis',
    kapitel: 'Einstieg',
    titel: 'Wichtiger Hinweis',
    sprech: [
      'Ein Hinweis, bevor wir anfangen. Die Mustertexte in diesem Video sind Übungshilfen. Es sind keine offiziellen Lösungen.',
      'Alle Angaben zum Prüfungsformat stammen aus dem offiziellen Übungstest zum Deutsch-Test für den Beruf B2. Ich sage Ihnen immer, was wirklich feststeht und was meine eigene Empfehlung ist.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Feststehende Fakten', ton: 'b', phrasen: ['Quelle: telc-Übungstest 1 zum Deutsch-Test für den Beruf B2 (2022)', 'Aufgabenformat, Zeit, Punkte und Bewertungskriterien'], at: 0},
        {label: 'Meine Empfehlung', ton: 'r', phrasen: ['Länge des Textes', 'Beispielformulierungen und Strategien', 'Alle Mustertexte sind Übungshilfen'], at: 1},
      ],
    },
  },

  // ───────────────────────────── 1 Die Prüfung
  {
    id: 'k1_kapitel',
    kapitel: 'Die Prüfung',
    kapitelStart: true,
    titel: 'Kapitel 1',
    sprech: ['Kapitel eins: Die Prüfung. Was genau wird hier eigentlich verlangt?'],
    layout: {type: 'kapitel', nr: '1', titel: 'Die Prüfung', untertitel: 'Format · Zeit · Bewertung'},
  },
  {
    id: 'k1_was_ist_dtb',
    kapitel: 'Die Prüfung',
    titel: 'Was ist der DTB B2?',
    sprech: [
      'Der Deutsch-Test für den Beruf B2 ist die Abschlussprüfung des Berufssprachkurses B2. Der Test prüft Deutsch im Arbeitsalltag.',
      'Das ist wichtig: Es geht nicht um Allgemeinsprache, sondern um Situationen am Arbeitsplatz, zum Beispiel Besprechungen, Kundenkontakt oder Beschwerden.',
      'Die Prüfung hat vier Fertigkeiten: Lesen, Hören, Schreiben und Sprechen. Jede Fertigkeit zählt gleich viel, nämlich jeweils fünfundzwanzig Prozent.',
      'Insgesamt können Sie zweihundertvierzig Punkte erreichen, pro Fertigkeit sechzig.',
      'Verwechseln Sie die Prüfung also nicht mit dem Goethe-Zertifikat B2, mit dem allgemeinen telc B2 oder mit dem DTZ. Das sind andere Prüfungen mit anderen Aufgaben.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{b|Abschlussprüfung} des Berufssprachkurses B2'},
        {text: 'Deutsch im {y|Arbeitsalltag}: Besprechung, Kunden, Beschwerden'},
        {text: '4 Fertigkeiten: Lesen · Hören · Schreiben · Sprechen'},
        {text: '{y|240 Punkte} insgesamt · je Fertigkeit 60 Punkte (25 %)'},
        {text: 'Nicht dasselbe wie Goethe B2, telc B2 oder DTZ', note: 'andere Prüfungen, andere Aufgaben'},
      ],
    },
  },
  {
    id: 'k1_lesen_schreiben',
    kapitel: 'Die Prüfung',
    titel: 'Lesen und Schreiben – das Besondere',
    sprech: [
      'Jetzt zu unserem Bereich. Der Teil Lesen und Schreiben ist eine Besonderheit dieser Prüfung. Hier verbinden Sie zwei Fertigkeiten.',
      'Direkt nach dem Lesen-Teil bekommen Sie zwei Multiple-Choice-Aufgaben zu einer Beschwerde. Sie lesen eine E-Mail und müssen zeigen, dass Sie sie verstanden haben.',
      'Im zweiten Teil reagieren Sie auf diese Beschwerde. Sie schreiben selbst eine E-Mail. Im offiziellen Übungstest heißt dieser Teil: Auf Beschwerden reagieren, eine Klärung ermöglichen.',
      'Für diese Aufgabe gibt es sieben Punkte. Ihre Schreibleistung wird außerdem in der aufgabenübergreifenden Bewertung berücksichtigt.',
    ],
    layout: {
      type: 'flow',
      schritte: [
        {nr: 'Teil 1', titel: 'Beschwerden und Anweisungen verstehen', text: '2 Multiple-Choice-Aufgaben · je 3 Punkte', at: 1},
        {nr: 'Teil 2', titel: 'Auf Beschwerden reagieren', text: 'Eine E-Mail schreiben · eine Klärung ermöglichen · 7 Punkte', at: 2},
      ],
    },
  },
  {
    id: 'k1_zeit',
    kapitel: 'Die Prüfung',
    titel: 'Zeit und Antwortbogen',
    sprech: [
      'Zur Zeit: Lesen und Lesen und Schreiben bekommen zusammen fünfundsechzig Minuten. Das sind fünfundvierzig Minuten für Lesen und zwanzig Minuten für Lesen und Schreiben.',
      'Achtung! Die zwanzig Minuten gelten für beide Teile zusammen, also für die zwei Multiple-Choice-Aufgaben und für Ihre E-Mail. Der Zeitdruck ist also hoch.',
      'Sie schreiben direkt auf den Antwortbogen. Dort sehen Sie eine E-Mail-Maske mit den Feldern An, Cc und Betreff, und darunter das Textfeld.',
      'Wörterbücher, Handys und andere elektronische Geräte sind nicht erlaubt.',
      'Eine feste Wortzahl nennt die Aufgabe nicht. Meine Empfehlung: Schreiben Sie etwa hundertzwanzig bis hundertsechzig Wörter. Das ist kein Prüfungsgesetz, sondern eine Orientierung für diese Zeit.',
    ],
    layout: {
      type: 'table',
      kopf: ['', 'Was gilt?'],
      breiten: [34, 66],
      at: [0, 1, 2, 3, 4],
      zeilen: [
        ['Zeit', '{y|65 Min.} für Lesen (45) und Lesen und Schreiben (20)'],
        ['Die 20 Min.', 'gelten für {y|Teil 1 und Teil 2 zusammen}'],
        ['Format', 'E-Mail-Maske: An · Cc · Betreff · Text'],
        ['Hilfsmittel', 'keine: kein Wörterbuch, kein Handy'],
        ['Länge', 'keine feste Wortzahl · {r|Empfehlung:} ca. 120–160 Wörter'],
      ],
    },
  },
  {
    id: 'k1_bewertung',
    kapitel: 'Die Prüfung',
    titel: 'Wie wird bewertet?',
    sprech: [
      'Wie wird Ihre E-Mail bewertet? Es gibt vier Kriterien.',
      'Kriterium eins ist die kommunikative Aufgabenbewältigung. Hier geht es um den Inhalt: Haben Sie alle Punkte der Aufgabe umgesetzt? Und schreiben Sie angemessen und mit dem passenden Grad an Formalität? Für diese Aufgabe können Sie bis zu sieben Punkte bekommen.',
      'Kriterium zwei ist die kommunikative Gestaltung. Ist Ihr Text klar und zusammenhängend? Verwenden Sie Verknüpfungsmittel sinnvoll?',
      'Kriterium drei ist die formale Richtigkeit: Grammatik, Rechtschreibung und Zeichensetzung.',
      'Kriterium vier ist das Spektrum sprachlicher Mittel. Haben Sie einen vielfältigen Wortschatz und verschiedene Satzstrukturen?',
      'Die Kriterien zwei bis vier gelten übergreifend für Ihre Schreibleistungen. Merken Sie sich: Zuerst zählt der Inhalt. Wenn das Thema verfehlt ist, hilft auch gutes Deutsch nicht.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'I · Aufgabenbewältigung', ton: 'r', phrasen: ['alle Punkte umgesetzt?', 'angemessen und formell?', 'Aufgabe 21: bis zu 7 Punkte'], at: 1},
        {label: 'II · Gestaltung', ton: 'b', phrasen: ['klar und zusammenhängend?', 'sinnvolle Verknüpfungen?'], at: 2},
        {label: 'III · Formale Richtigkeit', ton: 'b', phrasen: ['Grammatik', 'Rechtschreibung', 'Zeichensetzung'], at: 3},
        {label: 'IV · Sprachliche Mittel', ton: 'b', phrasen: ['Wortschatz', 'verschiedene Satzstrukturen'], at: 4},
      ],
    },
  },
  {
    id: 'k1_schwierigkeiten',
    kapitel: 'Die Prüfung',
    titel: 'Typische Schwierigkeiten',
    sprech: [
      'Achtung! Hier machen viele Prüfungsteilnehmende einen Fehler. Ich zeige Ihnen die häufigsten Schwierigkeiten.',
      'Erstens: Sie lesen die Aufgabe zu schnell und vergessen einen Punkt der Teamleitung.',
      'Zweitens: Sie schreiben zu einfach. Nur kurze Hauptsätze ohne Verbindung wirken nicht wie B2.',
      'Drittens: Die Sprache passt nicht zur Situation. Sie schreiben zum Beispiel zu locker oder mit Du.',
      'Viertens: Die Zeit ist knapp, und Sie planen nicht. Dann wird der Text unstrukturiert.',
      'Fünftens: Sie kontrollieren am Ende nicht. Dann bleiben leichte Fehler im Text, die Sie eigentlich kennen.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{r|Punkte vergessen:} Aufgabe zu schnell gelesen'},
        {text: '{r|Zu einfach:} nur kurze Hauptsätze'},
        {text: '{r|Falscher Ton:} zu locker, falsche Anrede'},
        {text: '{r|Keine Planung:} Zeit wird knapp'},
        {text: '{r|Keine Kontrolle:} vermeidbare Fehler bleiben'},
      ],
    },
  },
  {
    id: 'k1_einfach_vs_b2',
    kapitel: 'Die Prüfung',
    titel: 'Einfacher Text oder B2?',
    sprech: [
      'Was unterscheidet eine einfache E-Mail von einer professionellen Antwort auf B2-Niveau? Schauen wir uns zwei Versionen an.',
      'Links sehen Sie die einfache Version. Jeder Satz steht allein, es gibt keine Gründe und keine Verbindung. Die Sätze sind verständlich, aber das ist eher B1.',
      'Rechts sehen Sie die B2-Version. Sie nennt den Grund mit einem Nebensatz, verbindet die Gedanken mit einem Konnektor und klingt freundlich und professionell.',
      'Merken Sie sich: B2 bedeutet nicht, dass die Sätze unnötig kompliziert sind. B2 bedeutet, dass Ihre Gedanken logisch verbunden sind.',
    ],
    layout: {
      type: 'compare',
      kopfLinks: 'Einfach (eher B1)',
      kopfRechts: 'Professionell (B2)',
      paare: [
        {
          falsch: 'Wir haben Probleme. Wir haben wenig Personal. Die Räume sind nicht sauber. Das tut mir leid.',
          richtig: 'Es tut uns sehr leid, dass die Räume nicht ordentlich vorbereitet waren. Der Grund dafür ist, dass mehrere Kollegen krank waren. {g|Deshalb} haben wir {g|Maßnahmen ergriffen}.',
          warum: 'B2 = Gründe + Verknüpfung + höflicher Ton',
          at: 1,
        },
      ],
    },
  },
  {
    id: 'k1_zusammenfassung',
    kapitel: 'Die Prüfung',
    titel: 'Zusammenfassung Kapitel 1',
    sprech: [
      'Fassen wir zusammen. Der DTB B2 prüft Deutsch im Beruf, mit vier gleich gewichteten Fertigkeiten.',
      'Lesen und Schreiben ist ein kombinierter Teil: zwei Multiple-Choice-Aufgaben und eine E-Mail, in zwanzig Minuten.',
      'Bewertet werden Inhalt, Gestaltung, Richtigkeit und sprachliche Mittel. Der Inhalt kommt zuerst.',
    ],
    layout: {
      type: 'ende',
      titel: 'Kapitel 1 – Das Wichtigste',
      items: [
        'DTB B2 = Deutsch im Beruf · 240 Punkte · 4 Fertigkeiten',
        'Lesen und Schreiben: 2 × Multiple Choice + 1 E-Mail · 20 Min.',
        'Bewertung: Inhalt zuerst, dann Gestaltung, Richtigkeit, Wortschatz',
      ],
    },
  },
];
