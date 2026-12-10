import type {Slide} from './types';

/**
 * Kompaktfassung (≈ 10–12 Min.): nur die Prüfungsaufgabe „Auf Beschwerden reagieren“.
 * Kurze, präzise Sprechtexte. Überschreibt Folien aus kurz.ts / den Kapiteldateien (per ID).
 * Schritt k des Sprechtexts blendet das Element mit `at: k` ein (siehe types.ts).
 */
export const KOMPAKT: Record<string, Partial<Slide>> = {
  fragen: {
    sprech: [
      'Drei Fragen vorab. Am Ende lösen wir sie auf.',
      'Eins: Welche Anweisungen Ihrer Teamleiterin müssen Sie umsetzen?',
      'Zwei: Der Grund steht nicht im Text. Was schreiben Sie?',
      'Drei: Welcher Fehler ist besonders teuer?',
    ],
  },
  k2_aufgabe: {
    kapitelStart: true,
    sprech: [
      'Das ist die Prüfungsaufgabe: Ihre Teamleiterin leitet Ihnen die Beschwerde eines Kunden weiter.',
      'Oben schreibt Frau Leon, darunter Herr Stemmler.',
      'Ihr Auftrag: Schreiben Sie eine E-Mail an den Kunden. Setzen Sie alle Punkte Ihrer Teamleitung um, und schreiben Sie formell und höflich.',
    ],
  },
  k2_methode: {
    sprech: [
      'Sechs Schritte, immer dieselben.',
      'Eins: Lesen Sie die Aufgabe ganz.',
      'Zwei: Markieren Sie die Schlüsselwörter.',
      'Drei: Verstehen Sie, wer schreibt und was er will.',
      'Vier: Notieren Sie Stichpunkte.',
      'Fünf: Schreiben Sie.',
      'Sechs: Kontrollieren Sie.',
    ],
  },
  k2_leon: {
    sprech: [
      'Zuerst die E-Mail der Teamleiterin. Hier stehen Ihre Anweisungen.',
      'Lesen Sie sie einmal ganz.',
      'Höflich: Das ist Ihr Ton.',
      'Nicht verlieren: Zeigen Sie Wertschätzung.',
      'Den Grund nennen: Das ist Punkt eins.',
      'Die Lösung für die Zukunft: Punkt zwei, ganz wichtig.',
    ],
  },
  k2_stemmler: {
    sprech: [
      'Jetzt die Beschwerde von Herrn Stemmler.',
      'Das Problem: Der Service ist schlechter geworden.',
      'Seit drei Wochen.',
      'Vor allem die Konferenzräume waren nicht ordentlich.',
      'Auch Büros und Küchen waren nicht gut.',
      'Und er erwartet eine Antwort bis Freitag.',
    ],
  },
  k2_plan: {
    sprech: [
      'Daraus machen wir einen Plan: vier Absätze.',
      'Danken, bedauern, entschuldigen.',
      'Den Grund nennen.',
      'Die Lösung beschreiben.',
      'Schluss und Gruß. Mit diesem Plan vergessen Sie keinen Punkt.',
    ],
  },
  k3_start: {
    sprech: [
      'Redemittel für jeden Absatz.',
      'Danken: Vielen Dank für Ihre E-Mail.',
      'Bedauern: Es tut uns sehr leid, dass Sie nicht zufrieden waren. Nach dass steht das Verb am Ende.',
      'Entschuldigen: Dafür möchte ich mich in aller Form entschuldigen.',
      'Wertschätzung: Wir schätzen Ihre langjährige Treue sehr.',
    ],
  },
  k3_grund: {
    sprech: [
      'Absatz zwei: der Grund. Sie formulieren ihn selbst.',
      'Die Probleme sind darauf zurückzuführen, dass mehrere Mitarbeitende krank waren.',
      'Der Grund dafür ist, dass wir neues Personal einsetzen mussten.',
      'Das liegt daran, dass die Abläufe noch nicht bekannt waren. Immer ein dass-Satz: Das Verb steht am Ende.',
    ],
  },
  k3_loesung: {
    sprech: [
      'Absatz drei: die Lösung. Das ist der wichtigste Punkt.',
      'Damit sich das nicht wiederholt, haben wir Maßnahmen ergriffen. Damit nennt das Ziel.',
      'Ab sofort wird jeden Abend kontrolliert. Das ist das Passiv: werden plus Partizip Zwei.',
      'Zukünftig werden wir die Räume täglich überprüfen. Nennen Sie mindestens zwei konkrete Maßnahmen.',
    ],
  },
  k3_schluss: {
    sprech: [
      'Zum Schluss ein höflicher Abschluss.',
      'Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden.',
      'Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.',
      'Wir würden uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken. Der Konjunktiv macht es höflicher.',
      'Und der Gruß: Mit freundlichen Grüßen.',
    ],
  },
  k4_nebensaetze: {
    sprech: [
      'Vier Nebensätze. Merksatz: Das Verb steht am Ende.',
      'Weil: Die Räume waren nicht fertig, weil Kollegen krank waren.',
      'Obwohl: Obwohl wir uns bemüht haben, gab es Probleme.',
      'Dass: Wir bedauern, dass Sie nicht zufrieden waren.',
      'Nachdem: Nachdem wir die Ursache gefunden hatten, haben wir Maßnahmen ergriffen.',
    ],
  },
  k4_konnektoren: {
    sprech: [
      'Vier Konnektoren. Danach steht das Verb an Position zwei.',
      'Deshalb: Mehrere Kollegen waren krank. Deshalb wurden die Räume nicht vorbereitet.',
      'Dennoch: Wir sind sonst zuverlässig. Dennoch ist dieser Fehler passiert.',
      'Außerdem: Außerdem mussten wir neues Personal einsetzen.',
      'Merken Sie sich: Nach dem Konnektor kommt sofort das Verb.',
    ],
  },
  k4_konjunktiv: {
    sprech: [
      'Mit dem Konjunktiv Zwei klingen Sie höflicher.',
      'Statt Melden Sie sich bei Fragen: Wenn Sie Fragen haben, würde ich mich über Ihren Anruf freuen.',
      'Wir würden uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken würden.',
      'Ich würde Ihnen gern einen Rückruf anbieten.',
    ],
  },
  k4_formell: {
    sprech: [
      'Die Aufgabe verlangt Anrede und formelle Sprache.',
      'Sehr geehrter Herr Stemmler, mit Komma.',
      'Wenn Sie den Namen nicht kennen: Sehr geehrte Damen und Herren.',
      'Sie, Ihnen und Ihr schreiben Sie groß.',
      'Der Gruß: Mit freundlichen Grüßen. Nicht: Hallo oder Liebe Grüße.',
    ],
  },
  k7_antwort: {
    sprech: [
      'Hier die Musterantwort. Sie ist eine Übungshilfe, keine offizielle Lösung.',
      'Betreff und Anrede.',
      'Absatz eins: danken, bedauern, entschuldigen, Wertschätzung zeigen.',
      'Absatz zwei: der Grund.',
      'Absatz drei: die Lösung, mit zwei Maßnahmen.',
      'Absatz vier: Schluss und Gruß.',
    ],
  },
  k7_analyse_antwort: {
    sprech: [
      'Jetzt Satz für Satz.',
      'Der Dank: höflich, mit Bezug zur E-Mail.',
      'Das Bedauern mit dass-Satz. Denn zeigt: Der Kunde ist uns wichtig.',
      'Die Entschuldigung: eine feste, formelle Wendung.',
      'Grund eins: zurückzuführen auf, mit dass-Satz.',
      'Grund zwei: außerdem und ein Relativsatz.',
      'Deshalb und Passiv verbinden Grund und Problem.',
      'Lösung eins: damit, ab sofort, jeden Abend. Konkret.',
      'Lösung zwei: Passiv und bis-Satz.',
      'Schluss: Zuversicht und Kontakt.',
    ],
  },
  k9_q1: {
    sprech: [
      'Kurzes Quiz, drei Fragen. Eins: Sie möchten sich beim Kunden entschuldigen. Welches Redemittel passt?',
      'A: Sorry für den Mist. B: Dafür möchte ich mich in aller Form entschuldigen. C: Das ist nicht unser Problem.',
      'Überlegen Sie kurz.',
      'Die Lösung ist B. Formell und höflich. A ist Umgangssprache, C ist unhöflich.',
    ],
  },
  k9_q4: {
    titel: 'Frage 2 · Welcher Satz ist korrekt?',
    sprech: [
      'Frage zwei. Welcher Satz ist korrekt?',
      'A: Deshalb wir haben Maßnahmen ergriffen. B: Deshalb haben wir Maßnahmen ergriffen. C: Deshalb wir ergriffen haben Maßnahmen.',
      'Wo steht das Verb nach deshalb?',
      'Die Lösung ist B. Nach deshalb steht das Verb an Position zwei.',
    ],
  },
  k9_q5: {
    titel: 'Frage 3 · Was fehlt?',
    sprech: [
      'Frage drei. Lesen Sie die Antwort an Herrn Stemmler: Sehr geehrter Herr Stemmler, vielen Dank für Ihre E-Mail. Es tut uns leid, dass die Konferenzräume nicht ordentlich waren. Der Grund ist, dass mehrere Kollegen krank waren. Mit freundlichen Grüßen. Welche Information fehlt?',
      'A: die Anrede. B: der Grund. C: die Lösung für die Zukunft.',
      'Vergleichen Sie mit den Punkten der Teamleitung.',
      'Die Lösung ist C. Frau Leon verlangt, dass der Kunde erfährt, wie die Probleme gelöst werden.',
    ],
  },
  aufloesung: {
    sprech: [
      'Die Auflösung.',
      'Eins: Alle Anweisungen der Teamleitung. Höflich antworten, den Kunden halten, den Grund nennen, die Lösung beschreiben.',
      'Zwei: Den Grund formulieren Sie selbst. Er muss plausibel sein und zum Problem passen.',
      'Drei: Ein fehlender Aufgabenpunkt. Der Inhalt zählt zuerst.',
    ],
  },
  k10_abschluss: {
    sprech: [
      'Merken Sie sich: Lesen, markieren, planen, schreiben, kontrollieren.',
      'Üben Sie jede Woche eine Antwort.',
      'Abonnieren Sie den Kanal, weitere Videos zum DTB B2 folgen. Viel Erfolg!',
    ],
    layout: {
      type: 'ende',
      titel: 'Viel Erfolg bei der Prüfung!',
      items: ['Lesen · Markieren · Planen · Schreiben · Kontrollieren', 'Jede Woche eine Antwort üben', 'Kanal abonnieren · weitere DTB-B2-Videos'],
      at: [0, 1, 2],
    },
  },
};

export const FEHLER_KURZ: Slide = {
  id: 'k8_fehler_kurz',
  kapitel: 'Typische Fehler',
  kapitelStart: true,
  titel: '4 typische Fehler',
  sprech: [
    'Vier typische Fehler.',
    'Ein Aufgabenpunkt fehlt. Der teuerste Fehler: Grund und Lösung gehören hinein.',
    'Der Betreff fehlt.',
    'Falsche Anrede: Sehr geehrter, nicht Hallo.',
    'Falsche Satzstellung: Nach deshalb kommt sofort das Verb.',
  ],
  layout: {
    type: 'compare',
    paare: [
      {falsch: 'Es tut uns leid. Wir melden uns bald.', richtig: 'Es tut uns leid. {g|Der Grund ist}, dass Kollegen krank waren. {g|Deshalb} kontrollieren wir jetzt jeden Abend.', warum: 'Aufgabenpunkt fehlt', at: 1},
      {falsch: 'Betreff: (leer)', richtig: 'Betreff: {g|Ihre Beschwerde über unseren Reinigungsservice}', warum: 'Betreff fehlt', at: 2},
      {falsch: 'Hallo Herr Stemmler,', richtig: '{g|Sehr geehrter} Herr Stemmler,', warum: 'Falsche Anrede', at: 3},
      {falsch: 'Deshalb wir haben Maßnahmen ergriffen.', richtig: 'Deshalb {g|haben wir} Maßnahmen ergriffen.', warum: 'Falsche Satzstellung', at: 4},
    ],
  },
};
