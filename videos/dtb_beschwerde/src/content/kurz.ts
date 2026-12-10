import type {Slide} from './types';

/**
 * Kurzfassung: nur die Prüfungsaufgabe „Auf Beschwerden reagieren“ (Lesen und Schreiben, Teil 2).
 * Neue und überarbeitete Folien. Unveränderte Folien kommen aus k0_k1.ts … k8_k10.ts (siehe index.ts).
 */
export const KURZ: Record<string, Slide> = {
  // ───────────── Einstieg
  intro: {
    id: 'intro',
    kapitel: 'Einstieg',
    kapitelStart: true,
    titel: 'Einstieg',
    sprech: [
      'Stellen Sie sich vor: Sie sitzen in der Prüfung. Vor Ihnen liegt eine wütende Kunden-E-Mail, und Sie haben nur wenige Minuten, um eine perfekte Antwort zu schreiben.',
      'Genau diese Aufgabe schauen wir uns heute an. Und am Ende wissen Sie, wie Sie sie Schritt für Schritt lösen.',
    ],
    layout: {type: 'title', kicker: 'DTB B2 · Lesen und Schreiben', titel: 'Auf Beschwerden reagieren', untertitel: 'Die Prüfungsaufgabe Schritt für Schritt – mit Musterantwort'},
  },
  fragen: {
    id: 'fragen',
    kapitel: 'Einstieg',
    titel: 'Drei Fragen vorab',
    sprech: [
      'Liebe Teilnehmerinnen und Teilnehmer, bevor wir anfangen, stelle ich Ihnen drei Fragen. Überlegen Sie kurz, was Sie schon wissen. Am Ende des Videos lösen wir alle drei gemeinsam auf.',
      'Frage eins: Ihre Teamleiterin gibt Ihnen in der Aufgabe mehrere Anweisungen. Welche müssen Sie unbedingt umsetzen, und wo im Text stehen sie?',
      'Frage zwei: Der Grund für die Probleme steht gar nicht im Text. Was schreiben Sie dann?',
      'Frage drei: Welcher Fehler ist in dieser Aufgabe besonders teuer, weil er den Inhalt betrifft?',
      'Bleiben Sie bis zum Schluss dabei. Dort bekommen Sie die Antworten, und Sie testen sich in einem kurzen Quiz.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{y|Frage 1} Welche Anweisungen der Teamleitung müssen Sie umsetzen?', at: 1},
        {text: '{y|Frage 2} Der Grund steht nicht im Text – was schreiben Sie?', at: 2},
        {text: '{y|Frage 3} Welcher Fehler ist besonders teuer?', at: 3},
      ],
    },
  },
  wichtig_hinweis: {
    id: 'wichtig_hinweis',
    kapitel: 'Einstieg',
    titel: 'Wichtiger Hinweis',
    sprech: [
      'Ein kurzer Hinweis. Die Mustertexte in diesem Video sind Übungshilfen und keine offiziellen Lösungen.',
      'Die Angaben zum Prüfungsformat stammen aus dem offiziellen Übungstest zum Deutsch-Test für den Beruf B2. Was meine eigene Empfehlung ist, sage ich Ihnen immer dazu.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Feststehende Fakten', ton: 'b', phrasen: ['Quelle: telc-Übungstest 1 zum Deutsch-Test für den Beruf B2 (2022)', 'Aufgabenformat, Zeit, Punkte, Bewertung'], at: 0},
        {label: 'Meine Empfehlung', ton: 'r', phrasen: ['Länge des Textes', 'Strategien und Formulierungen', 'Mustertexte = Übungshilfen'], at: 1},
      ],
    },
  },

  // ───────────── Die Prüfung (kompakt)
  k1_was_ist_dtb: {
    id: 'k1_was_ist_dtb',
    kapitel: 'Die Prüfung',
    kapitelStart: true,
    titel: 'Was ist der DTB B2?',
    sprech: [
      'Der Deutsch-Test für den Beruf B2 ist die Abschlussprüfung des Berufssprachkurses B2. Er prüft Deutsch im Arbeitsalltag, zum Beispiel im Kontakt mit Kunden.',
      'Es gibt vier Fertigkeiten: Lesen, Hören, Schreiben und Sprechen. Jede zählt gleich viel, insgesamt sind es zweihundertvierzig Punkte.',
      'Verwechseln Sie ihn nicht mit dem Goethe-Zertifikat B2, dem allgemeinen telc B2 oder dem DTZ. Das sind andere Prüfungen.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{b|Abschlussprüfung} des Berufssprachkurses B2 · Deutsch im {y|Arbeitsalltag}'},
        {text: '4 Fertigkeiten, je 60 Punkte · {y|240 Punkte} insgesamt'},
        {text: 'Nicht dasselbe wie Goethe B2, telc B2 oder DTZ'},
      ],
    },
  },

  // ───────────── Redemittel (nur Reaktion)
  k3_start: {
    id: 'k3_start',
    kapitel: 'Redemittel',
    kapitelStart: true,
    titel: 'Redemittel 1: Danken, bedauern, entschuldigen',
    sprech: [
      'Jetzt zu den Redemitteln. Das sind feste Formulierungen, die Ihren Text sofort professionell machen. Wir ordnen sie nach den Absätzen Ihrer Antwort.',
      'Zuerst der Dank: Vielen Dank für Ihre E-Mail. Damit zeigen Sie, dass Sie die Beschwerde ernst nehmen.',
      'Dann das Bedauern: Es tut uns sehr leid, dass Sie nicht zufrieden waren. Nach leid tut kommt ein dass-Satz, und das Verb steht am Ende.',
      'Dann die Entschuldigung: Dafür möchte ich mich in aller Form entschuldigen. Das ist eine feste, sehr höfliche Wendung.',
      'Und die Wertschätzung, die Ihre Teamleiterin ausdrücklich möchte: Wir schätzen Ihre langjährige Treue sehr. Merken Sie sich diese Formulierung. Sie funktioniert bei jeder Kundenbeschwerde.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Danken', ton: 'g', phrasen: ['Vielen Dank für Ihre E-Mail.'], at: 1},
        {label: 'Bedauern', ton: 'g', phrasen: ['Es tut uns sehr leid, {y|dass} Sie nicht zufrieden {y|waren}.', 'dass-Satz: Verb am Ende'], at: 2},
        {label: 'Entschuldigen', ton: 'g', phrasen: ['Dafür möchte ich mich in aller Form entschuldigen.'], at: 3},
        {label: 'Wertschätzung', ton: 'g', phrasen: ['Wir schätzen Ihre langjährige Treue sehr.'], at: 4},
      ],
    },
  },
  k3_grund: {
    id: 'k3_grund',
    kapitel: 'Redemittel',
    titel: 'Redemittel 2: Den Grund nennen',
    sprech: [
      'Der zweite Absatz: der Grund. Ihre Teamleiterin schreibt, Sie können ruhig den Grund nennen. Das ist Pflicht.',
      'Die Probleme sind darauf zurückzuführen, dass. Das ist die formelle Variante. Danach folgt ein dass-Satz mit dem Verb am Ende. Zum Beispiel: Die Probleme sind darauf zurückzuführen, dass mehrere Mitarbeitende krank waren.',
      'Der Grund dafür ist, dass. Einfacher, aber auch gut. Zum Beispiel: Der Grund dafür ist, dass wir neues Personal einsetzen mussten.',
      'Das liegt daran, dass. Zum Beispiel: Das liegt daran, dass die neuen Kollegen die Abläufe noch nicht kannten.',
      'Der Grund steht nicht im Text. Sie dürfen ihn selbst formulieren. Er muss nur zum Problem passen und realistisch sein.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Die Probleme sind darauf zurückzuführen, dass …', ton: 'r', phrasen: ['sich zurückführen {y|auf} + Akk.', '… dass mehrere Mitarbeitende krank {y|waren}.'], at: 1},
        {label: 'Der Grund dafür ist, dass …', ton: 'r', phrasen: ['… dass wir neues Personal einsetzen {y|mussten}.'], at: 2},
        {label: 'Das liegt daran, dass …', ton: 'r', phrasen: ['… dass die Abläufe noch nicht bekannt {y|waren}.'], at: 3},
      ],
    },
  },
  k3_loesung: {
    id: 'k3_loesung',
    kapitel: 'Redemittel',
    titel: 'Redemittel 3: Die Lösung beschreiben',
    sprech: [
      'Der dritte Absatz ist der wichtigste: die Lösung. Ihre Teamleiterin sagt: Ganz wichtig.',
      'Damit sich das nicht wiederholt, haben wir Maßnahmen ergriffen. Mit damit nennen Sie das Ziel, und das Verb steht am Ende.',
      'Ab sofort wird jeden Abend kontrolliert. Hier benutzen Sie das Passiv, werden plus Partizip Zwei. Es klingt sachlich und professionell.',
      'Zukünftig werden wir die Räume täglich überprüfen. Das ist das Futur: werden plus Infinitiv.',
      'Nennen Sie mindestens zwei konkrete Maßnahmen, zum Beispiel eine Kontrolle mit Checkliste und eine bessere Einarbeitung. Nur Wir werden besser sein ist zu allgemein.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Damit sich das nicht wiederholt, haben wir Maßnahmen ergriffen.', ton: 'b', phrasen: ['{y|damit} = Ziel · Verb am Ende'], at: 1},
        {label: 'Ab sofort wird jeden Abend kontrolliert.', ton: 'b', phrasen: ['Passiv: {y|wird} + Partizip II'], at: 2},
        {label: 'Zukünftig werden wir die Räume täglich überprüfen.', ton: 'b', phrasen: ['Futur: {y|werden} + Infinitiv'], at: 3},
      ],
    },
  },
  k3_schluss: {
    id: 'k3_schluss',
    kapitel: 'Redemittel',
    titel: 'Redemittel 4: Schluss und Gruß',
    sprech: [
      'Zum Schluss ein höflicher Abschluss. Er zeigt, dass Sie den Kunden behalten möchten.',
      'Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden.',
      'Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.',
      'Wir würden uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken. Hier benutzen Sie den Konjunktiv Zwei, das macht den Satz besonders höflich.',
      'Und der Gruß: Mit freundlichen Grüßen, danach Ihr Name.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Hoffnung', ton: 'y', phrasen: ['Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden.'], at: 1},
        {label: 'Kontakt', ton: 'y', phrasen: ['Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.'], at: 2},
        {label: 'Vertrauen', ton: 'y', phrasen: ['Wir {y|würden} uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken.'], at: 3},
        {label: 'Gruß', ton: 'y', phrasen: ['Mit freundlichen Grüßen'], at: 4},
      ],
    },
  },

  // ───────────── Grammatik (auf die Antwort zugeschnitten)
  k4_nebensaetze: {
    id: 'k4_nebensaetze',
    kapitel: 'Grammatik',
    kapitelStart: true,
    titel: 'Nebensätze: weil · obwohl · dass · nachdem',
    sprech: [
      'Jetzt die Grammatik, die Sie in dieser Antwort wirklich brauchen. Nebensätze zeigen B2-Niveau. Achten Sie immer auf die Verbstellung: Im Nebensatz steht das konjugierte Verb am Ende.',
      'Weil nennt den Grund. Zum Beispiel: Die Räume waren nicht fertig, weil mehrere Kollegen krank waren.',
      'Obwohl nennt einen Gegensatz. Zum Beispiel: Obwohl wir uns bemüht haben, gab es Probleme.',
      'Dass leitet einen Inhalt ein. Zum Beispiel: Wir bedauern, dass Sie nicht zufrieden waren. Oder: Wir versichern Ihnen, dass sich das nicht wiederholt.',
      'Nachdem nennt etwas, das früher passiert ist, und steht meistens mit dem Plusquamperfekt. Zum Beispiel: Nachdem wir die Ursache gefunden hatten, haben wir Maßnahmen ergriffen.',
      'Steht der Nebensatz am Anfang, beginnt der Hauptsatz direkt mit dem Verb. Das sehen Sie bei obwohl und nachdem.',
    ],
    layout: {
      type: 'table',
      kopf: ['Wort', 'Beispiele'],
      breiten: [20, 80],
      zeilen: [
        ['{y|weil}\nGrund', 'Die Räume waren nicht fertig, weil Kollegen krank {y|waren}.\nWir führen eine Kontrolle ein, weil wir Ihren Service verbessern {y|wollen}.'],
        ['{y|obwohl}\nGegensatz', 'Obwohl wir uns bemüht {y|haben}, {g|gab} es Probleme.\nObwohl wir sonst pünktlich {y|sind}, {g|wurden} die Räume zu spät vorbereitet.'],
        ['{y|dass}\nInhalt', 'Wir bedauern, dass Sie nicht zufrieden {y|waren}.\nWir versichern Ihnen, dass sich das nicht wiederholen {y|wird}.'],
        ['{y|nachdem}\nvorher', 'Nachdem wir die Ursache gefunden {y|hatten}, {g|haben} wir Maßnahmen ergriffen.\nNachdem wir Ihre E-Mail gelesen {y|hatten}, {g|haben} wir das Team informiert.'],
      ],
    },
  },
  k4_konnektoren: {
    id: 'k4_konnektoren',
    kapitel: 'Grammatik',
    titel: 'Konnektoren: deshalb · daher · dennoch · außerdem',
    sprech: [
      'Konnektoren verbinden Sätze. Diese vier brauchen Sie ständig. Danach steht das Verb direkt an Position zwei.',
      'Deshalb und daher zeigen eine Folge. Zum Beispiel: Mehrere Kollegen waren krank. Deshalb wurden die Räume nicht rechtzeitig vorbereitet. Oder: Sie sind uns wichtig. Daher haben wir sofort reagiert.',
      'Dennoch zeigt einen Gegensatz. Zum Beispiel: Wir sind sonst sehr zuverlässig. Dennoch ist dieser Fehler passiert.',
      'Außerdem fügt etwas hinzu. Zum Beispiel: Außerdem mussten wir neues Personal einsetzen. Oder: Außerdem werden wir die Räume täglich kontrollieren.',
      'Achtung! Hier machen viele einen Fehler. Nach dem Konnektor steht das Verb an Position zwei, nicht am Ende. Also: Deshalb wurden die Räume nicht vorbereitet, und nicht: Deshalb die Räume nicht vorbereitet wurden.',
    ],
    layout: {
      type: 'table',
      kopf: ['Konnektor', 'Beispiele'],
      breiten: [22, 78],
      zeilen: [
        ['{g|deshalb / daher}\nFolge', 'Mehrere Kollegen waren krank. Deshalb {y|wurden} die Räume nicht vorbereitet.\nSie sind uns wichtig. Daher {y|haben} wir sofort reagiert.'],
        ['{g|dennoch}\nGegensatz', 'Wir sind sonst sehr zuverlässig. Dennoch {y|ist} dieser Fehler passiert.'],
        ['{g|außerdem}\nzusätzlich', 'Außerdem {y|mussten} wir neues Personal einsetzen.\nAußerdem {y|werden} wir die Räume täglich kontrollieren.'],
        ['{r|Regel}', 'Nach dem Konnektor steht das Verb an {y|Position 2}.'],
      ],
    },
  },
  k4_passiv: {
    id: 'k4_passiv',
    kapitel: 'Grammatik',
    titel: 'Passiv',
    sprech: [
      'Das Passiv ist in Ihrer Antwort sehr nützlich, wenn nicht wichtig ist, wer etwas getan hat, sondern was passiert ist oder passieren wird.',
      'Die Bildung: werden plus Partizip Zwei. Für das Problem benutzen Sie meist das Präteritum. Zum Beispiel: Die Konferenzräume wurden nicht rechtzeitig vorbereitet.',
      'Für die Lösung benutzen Sie das Präsens. Zum Beispiel: Ab sofort wird jeden Abend kontrolliert. Oder: Das neue Personal wird gründlich eingearbeitet.',
      'So klingt Ihre Antwort sachlich und professionell.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Bildung', ton: 'b', phrasen: ['{y|werden} + Partizip II'], at: 1},
        {label: 'Problem (Präteritum)', ton: 'r', phrasen: ['Die Räume {y|wurden} nicht rechtzeitig {y|vorbereitet}.', 'Die Büros {y|wurden} nicht gründlich {y|gereinigt}.'], at: 1},
        {label: 'Lösung (Präsens)', ton: 'g', phrasen: ['Ab sofort {y|wird} jeden Abend {y|kontrolliert}.', 'Neue Mitarbeitende {y|werden} gründlich {y|eingearbeitet}.'], at: 2},
      ],
    },
  },
  k4_konjunktiv: {
    id: 'k4_konjunktiv',
    kapitel: 'Grammatik',
    titel: 'Konjunktiv II für höfliche Angebote',
    sprech: [
      'Der Konjunktiv Zwei macht Ihre Sätze höflicher, vor allem bei Angeboten und Wünschen an den Kunden. Vergleichen Sie.',
      'Neutral: Melden Sie sich bei Fragen. Höflicher: Wenn Sie Fragen haben, würde ich mich über Ihren Anruf freuen.',
      'Neutral: Ich hoffe, dass Sie Kunde bleiben. Höflicher: Wir würden uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken würden.',
      'Und ein Angebot: Ich würde Ihnen gern einen Rückruf anbieten. Die wichtigsten Formen sind: würde, könnte, wäre, hätte.',
    ],
    layout: {
      type: 'compare',
      kopfLinks: 'Neutral',
      kopfRechts: 'Höflicher',
      paare: [
        {falsch: 'Melden Sie sich bei Fragen.', richtig: 'Wenn Sie Fragen haben, {g|würde} ich mich über Ihren Anruf freuen.', at: 1},
        {falsch: 'Ich hoffe, dass Sie Kunde bleiben.', richtig: 'Wir {g|würden} uns freuen, wenn Sie uns weiterhin Ihr Vertrauen schenken {g|würden}.', at: 2},
        {falsch: 'Ich biete Ihnen einen Rückruf an.', richtig: 'Ich {g|würde} Ihnen gern einen Rückruf anbieten.', at: 3},
      ],
    },
  },
  k4_formell: {
    id: 'k4_formell',
    kapitel: 'Grammatik',
    titel: 'Formelle Anrede und Höflichkeit',
    sprech: [
      'Zum Schluss dieses Kapitels: die formelle Anrede. Hier verlieren Sie schnell Punkte, denn die Aufgabe verlangt ausdrücklich Anrede, Höflichkeit und formelle Sprache.',
      'Die Anrede: Sehr geehrter Herr Stemmler, mit Komma. Danach beginnt der Text klein.',
      'Wenn Sie den Namen nicht kennen: Sehr geehrte Damen und Herren.',
      'Die Höflichkeitsform schreiben Sie groß: Sie, Ihnen, Ihr, Ihre.',
      'Die Grußformel: Mit freundlichen Grüßen. Danach folgt Ihr Name. Vermeiden Sie Hallo, Liebe Grüße, Tschüss und Smileys.',
    ],
    layout: {
      type: 'table',
      kopf: ['Bereich', 'So ist es richtig'],
      breiten: [28, 72],
      zeilen: [
        ['Anrede', '{g|Sehr geehrter Herr Stemmler,}\nSehr geehrte Frau Leon,'],
        ['Unbekannt', 'Sehr geehrte Damen und Herren,'],
        ['Groß schreiben', '{y|Sie, Ihnen, Ihr, Ihre}'],
        ['Gruß', '{g|Mit freundlichen Grüßen}\n{r|nicht:} Hallo · Liebe Grüße · Tschüss · Smiley'],
      ],
    },
  },

  // ───────────── Musterantwort
  k7_antwort: {
    id: 'k7_antwort',
    kapitel: 'Musterantwort',
    kapitelStart: true,
    titel: 'Die Musterantwort',
    sprech: [
      'Jetzt setzen wir alles zusammen. Hier ist eine Musterantwort an Herrn Stemmler. Sie ist eine Übungshilfe und keine offizielle Lösung.',
      'Zuerst die Anrede. Der Betreff steht oben und nennt den Anlass.',
      'Der erste Absatz: danken, bedauern, entschuldigen und Wertschätzung zeigen. Damit setzen wir den Wunsch der Teamleiterin um, den Kunden nicht zu verlieren.',
      'Der zweite Absatz nennt den Grund: krankheitsbedingte Ausfälle und neues Personal. Das ist Punkt eins der Teamleitung.',
      'Der dritte Absatz beschreibt die Lösung: eine tägliche Kontrolle mit Checkliste und eine bessere Einarbeitung. Das ist Punkt zwei.',
      'Der letzte Absatz zeigt Zuversicht, bietet Kontakt an und grüßt höflich.',
    ],
    layout: {
      type: 'mail',
      label: 'Antwort an den Kunden',
      kopf: {an: 'Frank Stemmler', betreff: 'Ihre Beschwerde über unseren Reinigungsservice'},
      legende: [
        {ton: 'g', text: 'danken · bedauern'},
        {ton: 'r', text: 'Grund'},
        {ton: 'b', text: 'Lösung'},
        {ton: 'y', text: 'Schluss'},
      ],
      absaetze: [
        {text: 'Sehr geehrter Herr Stemmler,', at: 1},
        {text: 'vielen Dank für Ihre E-Mail. Es tut uns sehr leid, dass Sie in den letzten Wochen mit unserem Service nicht zufrieden waren, denn wir schätzen Ihre langjährige Treue sehr. Dafür möchte ich mich in aller Form entschuldigen.', at: 2, ton: 'g'},
        {text: 'Die Probleme sind darauf zurückzuführen, dass mehrere Mitarbeitende krankheitsbedingt ausgefallen sind. Außerdem mussten wir neues Personal einsetzen, das die Abläufe noch nicht kannte. Deshalb wurden die Konferenzräume nicht rechtzeitig vorbereitet, und auch die Büros und Küchen wurden nicht so gründlich gereinigt wie sonst.', at: 3, ton: 'r'},
        {text: 'Damit sich das nicht wiederholt, haben wir bereits Maßnahmen ergriffen: Ab sofort kontrolliert unsere Schichtleiterin jeden Abend anhand einer Checkliste, ob alle Räume vollständig vorbereitet sind. Zudem wird das neue Personal so lange von erfahrenen Kolleginnen und Kollegen eingearbeitet, bis es alle Aufgaben sicher beherrscht.', at: 4, ton: 'b'},
        {text: 'Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden. Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.\n\nMit freundlichen Grüßen\nAnna Weber\nKundenservice', at: 5, ton: 'y'},
      ],
    },
  },
  k7_analyse_antwort: {
    id: 'k7_analyse_antwort',
    kapitel: 'Musterantwort',
    titel: 'Satz für Satz: Warum funktioniert sie?',
    sprech: [
      'Schauen wir uns die Antwort Satz für Satz an. Ich markiere die Funktion jedes Satzes, und ich erkläre, warum die Formulierung gut ist.',
      'Der erste Satz dankt. Das ist höflich und zeigt, dass wir uns auf die Beschwerde beziehen.',
      'Dann das Bedauern mit einem dass-Satz. Das Wort denn gibt gleich den Grund für unser Bedauern: Wir schätzen die Treue des Kunden. So setzen wir den Wunsch der Teamleiterin um.',
      'Die Entschuldigung ist eine feste, sehr formelle Wendung.',
      'Jetzt der Grund. Sich zurückführen auf ist typisch B2, und der dass-Satz hat das Verb am Ende.',
      'Der zweite Grund beginnt mit außerdem und hat einen Relativsatz.',
      'Dieser Satz verbindet Grund und Problem mit deshalb und benutzt das Passiv. Der Kunde sieht: Wir haben verstanden, was bei ihm schiefgelaufen ist.',
      'Die erste Maßnahme. Damit nennt das Ziel, ab sofort und jeden Abend machen sie konkret.',
      'Die zweite Maßnahme, wieder mit Passiv und einem bis-Satz. Zwei konkrete Maßnahmen sind genau das, was die Teamleiterin verlangt.',
      'Der Schluss zeigt Zuversicht und bietet Kontakt an.',
    ],
    layout: {
      type: 'analyse',
      kopf: {betreff: 'Ihre Beschwerde über unseren Reinigungsservice'},
      saetze: [
        {text: 'Vielen Dank für Ihre E-Mail.', label: 'Danken', ton: 'g', erklaerung: 'höflich · Bezug zur Beschwerde', at: 1},
        {text: 'Es tut uns sehr leid, dass Sie in den letzten Wochen mit unserem Service nicht zufrieden waren, denn wir schätzen Ihre langjährige Treue sehr.', label: 'Bedauern + Treue', ton: 'g', erklaerung: 'dass-Satz + denn · Kunde nicht verlieren', at: 2},
        {text: 'Dafür möchte ich mich in aller Form entschuldigen.', label: 'Entschuldigung', ton: 'g', erklaerung: 'feste, sehr formelle Wendung', at: 3},
        {text: 'Die Probleme sind darauf zurückzuführen, dass mehrere Mitarbeitende krankheitsbedingt ausgefallen sind.', label: 'Grund 1', ton: 'r', erklaerung: 'zurückführen auf + dass-Satz', at: 4},
        {text: 'Außerdem mussten wir neues Personal einsetzen, das die Abläufe noch nicht kannte.', label: 'Grund 2', ton: 'r', erklaerung: 'außerdem + Relativsatz', at: 5},
        {text: 'Deshalb wurden die Konferenzräume nicht rechtzeitig vorbereitet, und auch die Büros und Küchen wurden nicht so gründlich gereinigt wie sonst.', label: 'Folge', ton: 'r', erklaerung: 'deshalb + Passiv: verbindet Grund und Problem', at: 6},
        {text: 'Damit sich das nicht wiederholt, haben wir bereits Maßnahmen ergriffen: Ab sofort kontrolliert unsere Schichtleiterin jeden Abend anhand einer Checkliste, ob alle Räume vollständig vorbereitet sind.', label: 'Lösung 1', ton: 'b', erklaerung: 'damit-Satz (Ziel) + konkrete Maßnahme', at: 7},
        {text: 'Zudem wird das neue Personal so lange von erfahrenen Kolleginnen und Kollegen eingearbeitet, bis es alle Aufgaben sicher beherrscht.', label: 'Lösung 2', ton: 'b', erklaerung: 'Passiv + bis-Satz', at: 8},
        {text: 'Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden. Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.', label: 'Schluss', ton: 'y', erklaerung: 'Zuversicht + Kontaktangebot', at: 9},
      ],
    },
  },

  // ───────────── Fehler (kompakt)
  k8_fehler_a: {
    id: 'k8_fehler_a',
    kapitel: 'Fehler und Tipps',
    kapitelStart: true,
    titel: 'Typische Fehler 1–3',
    sprech: [
      'Achtung! Hier machen viele Prüfungsteilnehmende Fehler. Wir schauen uns die sechs wichtigsten an, jeweils falsch und richtig.',
      'Fehler eins: ein Aufgabenpunkt fehlt. Nur Es tut uns leid reicht nicht. Die Aufgabe will Grund und Lösung. Das ist der teuerste Fehler, denn er betrifft den Inhalt.',
      'Fehler zwei: Der Betreff fehlt. Schreiben Sie ihn immer, kurz und konkret.',
      'Fehler drei: zu einfache Sprache. Einzelne Sätze ohne Verbindung sind eher B1. Verbinden Sie mit weil, deshalb oder außerdem.',
    ],
    layout: {
      type: 'compare',
      paare: [
        {falsch: 'Es tut uns leid. Wir melden uns bald.', richtig: 'Es tut uns leid. {g|Der Grund ist}, dass Kollegen krank waren. {g|Deshalb} kontrollieren wir jetzt jeden Abend.', warum: 'Fehler 1: Aufgabenpunkte fehlen', at: 1},
        {falsch: 'Betreff: (leer)', richtig: 'Betreff: {g|Ihre Beschwerde über unseren Reinigungsservice}', warum: 'Fehler 2: Betreff fehlt', at: 2},
        {falsch: 'Wir haben wenig Personal. Die Räume sind nicht fertig. Das tut uns leid.', richtig: 'Es tut uns leid, dass die Räume nicht fertig {g|waren}, {g|weil} Kollegen krank {g|waren}.', warum: 'Fehler 3: zu einfache Sprache', at: 3},
      ],
    },
  },
  k8_fehler_b: {
    id: 'k8_fehler_b',
    kapitel: 'Fehler und Tipps',
    titel: 'Typische Fehler 4–6',
    sprech: [
      'Weiter mit den Fehlern vier bis sechs.',
      'Fehler vier: unpassende Anrede. Hallo ist für Kunden zu locker. Schreiben Sie Sehr geehrter Herr, mit Nachnamen.',
      'Fehler fünf: Umgangssprache. Wörter wie echt oder blöd passen nicht in eine formelle E-Mail. Benutzen Sie bedauern oder leider.',
      'Fehler sechs: falsche Satzstellung. Nach deshalb steht sofort das Verb. Im weil-Satz steht das Verb am Ende.',
    ],
    layout: {
      type: 'compare',
      paare: [
        {falsch: 'Hallo Herr Stemmler,', richtig: '{g|Sehr geehrter} Herr Stemmler,', warum: 'Fehler 4: unpassende Anrede', at: 1},
        {falsch: 'Das ist echt blöd gelaufen.', richtig: 'Das bedauern wir sehr.', warum: 'Fehler 5: Umgangssprache', at: 2},
        {falsch: 'Deshalb wir haben Maßnahmen ergriffen.', richtig: 'Deshalb {g|haben wir} Maßnahmen ergriffen.', warum: 'Fehler 6: falsche Satzstellung', at: 3},
      ],
    },
  },
  k8_tipps: {
    id: 'k8_tipps',
    kapitel: 'Fehler und Tipps',
    titel: '7 Tipps für Ihre Antwort',
    sprech: [
      'Und jetzt sieben Tipps, die Sie sich merken sollten.',
      'Eins: Lesen Sie die Aufgabe zweimal.',
      'Zwei: Markieren Sie die Anweisungen der Teamleitung.',
      'Drei: Schreiben Sie Stichpunkte, ein Absatz pro Aufgabenpunkt.',
      'Vier: Planen Sie die Zeit. Die zwanzig Minuten gelten auch für die zwei Multiple-Choice-Aufgaben.',
      'Fünf: Beginnen Sie mit Betreff und Anrede.',
      'Sechs: Verbinden Sie Ihre Sätze mit Nebensätzen und Konnektoren, aber bleiben Sie klar.',
      'Sieben: Kontrollieren Sie am Ende Inhalt, Form, Verben und Schreibung.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{y|1} Aufgabe zweimal lesen'},
        {text: '{y|2} Anweisungen der Teamleitung markieren'},
        {text: '{y|3} Stichpunkte: ein Absatz pro Punkt'},
        {text: '{y|4} Zeit planen: 20 Min. für Teil 1 und 2'},
        {text: '{y|5} Mit Betreff und Anrede beginnen'},
        {text: '{y|6} Nebensätze und Konnektoren – aber klar bleiben'},
        {text: '{y|7} Zum Schluss kontrollieren'},
      ],
    },
  },

  // ───────────── Quiz (kompakt)
  k9_q1: {
    id: 'k9_q1',
    kapitel: 'Quiz',
    kapitelStart: true,
    titel: 'Frage 1 · Welches Redemittel passt?',
    sprech: [
      'Jetzt ein kurzes Quiz mit vier Fragen. Pausieren Sie das Video, wenn Sie mehr Zeit brauchen. Frage eins: Sie möchten sich beim Kunden entschuldigen. Welches Redemittel passt?',
      'A: Sorry für den Mist. B: Dafür möchte ich mich in aller Form entschuldigen. C: Das ist nicht unser Problem.',
      'Überlegen Sie kurz. Welche Antwort ist formell und höflich?',
      'Die Lösung ist B. Das ist eine feste, höfliche Wendung. A ist Umgangssprache, und C ist unhöflich und löst das Problem nicht.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Sie möchten sich beim Kunden entschuldigen. Welches Redemittel passt?',
      optionen: ['Sorry für den Mist.', 'Dafür möchte ich mich in aller Form entschuldigen.', 'Das ist nicht unser Problem.'],
      loesung: 1,
      erklaerung: 'B ist formell und höflich. A ist Umgangssprache, C ist unhöflich.',
    },
  },
  k9_q2: {
    id: 'k9_q2',
    kapitel: 'Quiz',
    titel: 'Frage 2 · Welche Formulierung ist höflicher?',
    sprech: [
      'Frage zwei. Welche Formulierung ist höflicher?',
      'A: Melden Sie sich bei Fragen. B: Wenn Sie Fragen haben, würde ich mich über Ihren Anruf freuen. C: Ich will, dass Sie anrufen.',
      'Denken Sie an den Konjunktiv Zwei.',
      'Die Lösung ist B. Der Konjunktiv Zwei, würde, macht aus der Aufforderung eine freundliche Einladung.',
    ],
    layout: {
      type: 'quiz',
      frage: 'Welche Formulierung ist höflicher?',
      optionen: ['Melden Sie sich bei Fragen.', 'Wenn Sie Fragen haben, würde ich mich über Ihren Anruf freuen.', 'Ich will, dass Sie anrufen.'],
      loesung: 1,
      erklaerung: 'Konjunktiv II („würde“) macht die Aufforderung zu einer freundlichen Einladung.',
    },
  },

  // ───────────── Auflösung und Abschluss
  aufloesung: {
    id: 'aufloesung',
    kapitel: 'Abschluss',
    kapitelStart: true,
    titel: 'Auflösung der drei Fragen',
    sprech: [
      'Zeit für die Auflösung unserer drei Fragen vom Anfang. Haben Sie sich Ihre Antworten gemerkt?',
      'Frage eins: Sie müssen alle Anweisungen Ihrer Teamleitung umsetzen. Sie stehen in ihrer E-Mail: höflich antworten, den Kunden nicht verlieren, den Grund nennen und die Lösung für die Zukunft beschreiben.',
      'Frage zwei: Den Grund dürfen Sie selbst formulieren. Die Teamleiterin schreibt ausdrücklich, dass Sie ihn nennen können. Er muss nur plausibel sein und zum Problem passen, zum Beispiel krankheitsbedingte Ausfälle.',
      'Frage drei: Der teuerste Fehler ist ein fehlender Aufgabenpunkt, zum Beispiel die Lösung für die Zukunft. Der Inhalt wird zuerst bewertet.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Frage 1 · Anweisungen?', ton: 'g', phrasen: ['höflich · Kunde nicht verlieren · Grund · Lösung', 'Sie stehen in der E-Mail der Teamleiterin'], at: 1},
        {label: 'Frage 2 · Grund?', ton: 'g', phrasen: ['selbst formulieren: plausibel, passend zum Problem', 'z. B. krankheitsbedingte Ausfälle'], at: 2},
        {label: 'Frage 3 · Teuerster Fehler?', ton: 'g', phrasen: ['ein Aufgabenpunkt fehlt', 'Inhalt wird zuerst bewertet'], at: 3},
      ],
    },
  },
  k10_abschluss: {
    id: 'k10_abschluss',
    kapitel: 'Abschluss',
    titel: 'Bis zum nächsten Mal',
    sprech: [
      'Fassen wir zusammen. Lesen Sie die Aufgabe genau, und markieren Sie die Anweisungen. Planen Sie mit Stichpunkten. Schreiben Sie formell, nennen Sie den Grund und eine konkrete Lösung, und kontrollieren Sie am Ende.',
      'Mein wichtigster Rat: Üben Sie. Schreiben Sie jede Woche eine Antwort mit der Methode aus diesem Video, und vergleichen Sie sie mit der Musterantwort.',
      'Wenn Ihnen das Video geholfen hat, abonnieren Sie den Kanal, und aktivieren Sie die Glocke.',
      'Auf unserem Kanal finden Sie weitere Videos zur Vorbereitung auf den DTB B2. Ich wünsche Ihnen viel Erfolg bei der Prüfung. Bis zum nächsten Mal!',
    ],
    layout: {
      type: 'ende',
      titel: 'Viel Erfolg bei der Prüfung!',
      items: ['Lesen · Markieren · Planen · Schreiben · Kontrollieren', 'Kanal abonnieren · Glocke aktivieren', 'Weitere DTB-B2-Videos auf dem Kanal'],
      at: [0, 2, 3],
    },
  },
};
