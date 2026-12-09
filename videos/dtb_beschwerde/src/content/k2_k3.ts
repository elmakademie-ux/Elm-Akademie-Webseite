import type {Slide} from './types';

const LEON_ABSAETZE = [
  {text: 'Hallo,', at: 1},
  {text: 'unten stehende E-Mail erreichte mich gestern. Bitte kümmern Sie sich darum und antworten Sie dem Kunden {y2|höflich}. Herr Stemmler ist seit Jahren Kunde bei uns und ich möchte {g3|ihn ungern verlieren}. Sie können ihm ruhig {r4|den Grund für unsere aktuellen Probleme nennen}. Ganz wichtig: Bitte schreiben Sie Herrn Stemmler auch, {b5|wie wir diese Probleme zukünftig lösen werden}.', at: 1},
  {text: 'Vielen Dank und beste Grüße, Marisa Leon, Teamleiterin', at: 1},
];

const STEMMLER_KOPF = {von: 'Frank Stemmler', an: 'Marisa Leon', betreff: 'Beschwerde Verschlechterung des Services', info: 'Gesendet: gestern, 12:54 Uhr'};
const STEMMLER_ABSAETZE = [
  {text: 'Sehr geehrte Frau Leon,', at: 1},
  {text: 'leider bin ich mit Ihrem Service gar nicht mehr zufrieden. Sie führen bei uns die tägliche Reinigung aller Büroräume aus. Dazu gehört auch, in den Küchen aufzuräumen und die Konferenzräume für den nächsten Tag vorzubereiten. Bisher waren wir mit Ihrem Personal sehr zufrieden.', at: 1},
  {text: 'In den letzten {y2|drei Wochen} kam es immer wieder vor, dass vor allem die {y3|Konferenzräume nicht ordentlich} waren. Das führt zu Problemen, wenn dort am nächsten Tag bereits am Vormittag eine Besprechung stattfindet. Wir können uns nicht auf die Qualität Ihrer Arbeit verlassen und müssen selbst aufräumen. Auch die Reinigung der {y4|Büros und Küchen} war in letzter Zeit oft nicht zufriedenstellend.', at: 1},
  {text: 'Bitte sorgen Sie wieder für einen einwandfreien Service in gewohnter Qualität. Ich erwarte Ihre Antwort {r5|bis kommenden Freitag}.', at: 1},
  {text: 'Mit freundlichen Grüßen, Frank Stemmler', at: 1},
];

export const K2_K3: Slide[] = [
  // ───────────────────────────── 2 Aufgabe lesen
  {
    id: 'k2_kapitel',
    kapitel: 'Aufgabe lesen',
    kapitelStart: true,
    titel: 'Kapitel 2',
    sprech: ['Kapitel zwei: Die Aufgabe richtig lesen. Hier entscheidet sich, ob Sie später alle Punkte bekommen.'],
    layout: {type: 'kapitel', nr: '2', titel: 'Aufgabe richtig lesen', untertitel: 'Analyse einer echten Prüfungsaufgabe'},
  },
  {
    id: 'k2_aufgabe',
    kapitel: 'Aufgabe lesen',
    titel: 'Die Aufgabe im Original',
    sprech: [
      'Schauen wir uns die Aufgabenstellung gemeinsam an. Die Situation: Ihre Teamleiterin leitet Ihnen die E-Mail eines Kunden weiter und bittet Sie zu antworten.',
      'Oben schreibt Ihre Teamleiterin, Frau Leon. Darunter steht die Beschwerde des Kunden, Herrn Stemmler.',
      'Und das ist Ihr Auftrag: Schreiben Sie eine E-Mail an den Kunden. Setzen Sie dabei alle Punkte Ihrer Teamleitung um. Achten Sie auf eine angemessene Sprache: Anrede, Höflichkeit, formelle Sprache.',
    ],
    layout: {
      type: 'aufgabe',
      absaetze: [
        {text: 'Bitte kümmern Sie sich darum und antworten Sie dem Kunden höflich. [...] Sie können ihm ruhig den Grund für unsere aktuellen Probleme nennen. Ganz wichtig: Bitte schreiben Sie Herrn Stemmler auch, wie wir diese Probleme zukünftig lösen werden.', at: 1},
      ],
      mail2: {
        kopf: {von: 'Frank Stemmler', an: 'Marisa Leon', betreff: 'Beschwerde Verschlechterung des Services'},
        absaetze: [
          {text: 'Ich bin mit Ihrem Service gar nicht mehr zufrieden. [...] In den letzten drei Wochen waren die Konferenzräume oft nicht ordentlich. [...] Ich erwarte Ihre Antwort bis kommenden Freitag.', at: 1},
        ],
      },
      auftrag: {text: '{r|Schreiben Sie eine E-Mail an den Kunden. Setzen Sie dabei alle Punkte Ihrer Teamleitung um.}', at: 2},
    },
  },
  {
    id: 'k2_methode',
    kapitel: 'Aufgabe lesen',
    titel: 'Die 6-Schritte-Methode',
    sprech: [
      'Ich zeige Ihnen jetzt eine Strategie, mit der Sie die Aufgabe systematisch bearbeiten können. Sie hat sechs Schritte.',
      'Schritt eins: Lesen. Lesen Sie die ganze Aufgabe einmal in Ruhe durch.',
      'Schritt zwei: Markieren. Unterstreichen Sie Schlüsselwörter.',
      'Schritt drei: Verstehen. Fragen Sie sich: Wer schreibt mir? Was will diese Person? Wer bekommt meine E-Mail?',
      'Schritt vier: Stichpunkte notieren. Planen Sie Ihren Text in Stichpunkten, noch bevor Sie den ersten Satz schreiben.',
      'Schritt fünf: Schreiben. Jetzt schreiben Sie, und zwar mit Ihren Stichpunkten neben sich.',
      'Schritt sechs: Kontrollieren. Prüfen Sie, ob alle Punkte drin sind, und suchen Sie Fehler.',
    ],
    layout: {
      type: 'flow',
      schritte: [
        {nr: '1', titel: 'Lesen', text: 'ganz in Ruhe', at: 1},
        {nr: '2', titel: 'Markieren', text: 'Schlüsselwörter', at: 2},
        {nr: '3', titel: 'Verstehen', text: 'Wer? Was? An wen?', at: 3},
        {nr: '4', titel: 'Stichpunkte', text: 'Plan notieren', at: 4},
        {nr: '5', titel: 'Schreiben', text: 'mit Plan', at: 5},
        {nr: '6', titel: 'Kontrollieren', text: 'Punkte + Fehler', at: 6},
      ],
    },
  },
  {
    id: 'k2_leon',
    kapitel: 'Aufgabe lesen',
    titel: 'Schritt 2: Markieren – die Teamleitung',
    sprech: [
      'Schauen wir uns zuerst die E-Mail Ihrer Teamleiterin an. Sie enthält Ihre Arbeitsanweisungen.',
      'Lesen Sie den Text einmal komplett.',
      'Hier steht höflich. Das ist die Vorgabe für Ihren Ton.',
      'Hier steht, dass der Kunde nicht verloren gehen soll. Ihre E-Mail muss also freundlich und wertschätzend sein.',
      'Hier steht: Sie können ruhig den Grund nennen. Das ist Punkt eins. Sie müssen eine Ursache für die Probleme erklären.',
      'Und das ist ganz wichtig: Sie müssen schreiben, wie die Probleme in Zukunft gelöst werden. Das ist Punkt zwei.',
    ],
    layout: {
      type: 'aufgabe',
      absaetze: LEON_ABSAETZE,
    },
  },
  {
    id: 'k2_leon_tabelle',
    kapitel: 'Aufgabe lesen',
    titel: 'Was bedeuten die Schlüsselwörter?',
    sprech: [
      'Ich fasse die Schlüsselwörter jetzt in einer Tabelle zusammen und erkläre, was jedes davon für Ihre E-Mail bedeutet.',
      'Höflich: Sie schreiben formell, mit Anrede Sie und einer freundlichen Wortwahl.',
      'Ungern verlieren: Zeigen Sie, dass Ihnen der Kunde wichtig ist. Bedanken Sie sich und bedauern Sie die Probleme.',
      'Den Grund nennen: Erklären Sie ehrlich, warum es Probleme gab. Der Grund steht nicht im Text. Sie dürfen eine passende Ursache selbst formulieren.',
      'Wie wir die Probleme lösen: Nennen Sie konkrete Maßnahmen für die Zukunft. Das ist der wichtigste Punkt.',
    ],
    layout: {
      type: 'table',
      kopf: ['Schlüsselwort', 'Das bedeutet für Ihre E-Mail'],
      breiten: [34, 66],
      zeilen: [
        ['{y|höflich}', 'formelle Sprache, Sie-Form, freundliche Wortwahl'],
        ['{g|ungern verlieren}', 'Wertschätzung zeigen, Bedauern ausdrücken, danken'],
        ['{r|den Grund nennen}', 'Ursache ehrlich erklären (selbst plausibel formulieren)'],
        ['{b|wie wir lösen}', 'konkrete Maßnahmen für die Zukunft nennen'],
      ],
    },
  },
  {
    id: 'k2_stemmler',
    kapitel: 'Aufgabe lesen',
    titel: 'Das eigentliche Problem erkennen',
    sprech: [
      'Jetzt lesen wir die Beschwerde von Herrn Stemmler. Wir wollen herausfinden: Was ist das eigentliche Problem?',
      'Lesen Sie zuerst die Beschwerde einmal ganz.',
      'Wichtige Information eins: Das Problem besteht seit drei Wochen. Es ist also nicht ganz neu, aber auch noch nicht seit Jahren.',
      'Information zwei: Vor allem die Konferenzräume waren nicht ordentlich.',
      'Information drei: Auch Büros und Küchen waren oft nicht zufriedenstellend.',
      'Und noch ein Detail: Herr Stemmler erwartet eine Antwort bis Freitag. Das ist ein Hinweis für Ihren Text: Sie können zum Beispiel sagen, dass Sie schnell antworten.',
    ],
    layout: {
      type: 'aufgabe',
      absaetze: [],
      mail2: {kopf: STEMMLER_KOPF, absaetze: STEMMLER_ABSAETZE},
    },
  },
  {
    id: 'k2_fragen',
    kapitel: 'Aufgabe lesen',
    titel: 'Die 6 Leitfragen',
    sprech: [
      'Damit Sie nichts vergessen, stellen Sie sich diese Fragen. Sie funktionieren bei jeder Beschwerdeaufgabe.',
      'Erstens: Wer schreibt, und wer bekommt meine E-Mail? Hier ist es ein Kunde, also formell.',
      'Zweitens: Was ist das Problem? Hier: nicht ordentlich vorbereitete Konferenzräume, Büros und Küchen.',
      'Drittens: Seit wann besteht das Problem? Seit drei Wochen.',
      'Viertens: Welche Folgen hat es? Der Kunde muss selbst aufräumen, und die Besprechungen sind gestört.',
      'Fünftens: Was verlangt die Teamleitung? Höflich antworten, den Grund nennen, Lösungen beschreiben.',
      'Sechstens: Was erwartet der Kunde? Einen einwandfreien Service und eine Antwort bis Freitag.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{y|Wer} schreibt? An {y|wen} schreibe ich?', note: 'Kunde → formell'},
        {text: '{y|Was} ist das Problem?', note: 'Konferenzräume, Büros, Küchen'},
        {text: '{y|Seit wann}?', note: 'seit 3 Wochen'},
        {text: '{y|Welche Folgen} hat das?', note: 'Kunde räumt selbst auf · Besprechungen gestört'},
        {text: '{y|Was verlangt} die Teamleitung?', note: 'höflich · Grund · Lösung'},
        {text: '{y|Was erwartet} der Kunde?', note: 'guter Service · Antwort bis Freitag'},
      ],
    },
  },
  {
    id: 'k2_plan',
    kapitel: 'Aufgabe lesen',
    titel: 'Stichpunkte: Der Plan für die E-Mail',
    sprech: [
      'Jetzt machen wir daraus einen Plan. Das ist Schritt vier der Methode: Stichpunkte notieren.',
      'Absatz eins: Danken, bedauern, entschuldigen. Hier zeigen Sie, dass Ihnen der Kunde wichtig ist.',
      'Absatz zwei: Den Grund nennen. Zum Beispiel Krankheit im Team und neue Mitarbeitende, die die Abläufe noch nicht kennen.',
      'Absatz drei: Die Lösung beschreiben. Zum Beispiel eine tägliche Kontrolle mit Checkliste und eine bessere Einarbeitung.',
      'Absatz vier: Schluss. Hoffnung auf weitere Zusammenarbeit, Kontaktangebot und eine höfliche Grußformel.',
      'Mit diesem Plan können Sie keinen Aufgabenpunkt mehr vergessen. Die Stichpunkte kosten nur eine Minute und sparen Ihnen später viel Zeit.',
    ],
    layout: {
      type: 'aufbau',
      bausteine: [
        {nr: '1', titel: 'Danken · bedauern', text: 'Wertschätzung zeigen, Entschuldigung', ton: 'g', at: 1},
        {nr: '2', titel: 'Grund nennen', text: 'Personal krank · neue Mitarbeitende', ton: 'r', at: 2},
        {nr: '3', titel: 'Lösung beschreiben', text: 'Kontrolle mit Checkliste · Einarbeitung', ton: 'b', at: 3},
        {nr: '4', titel: 'Schluss', text: 'weiter zusammenarbeiten · Kontakt · Gruß', ton: 'y', at: 4},
      ],
    },
  },
  {
    id: 'k2_zusammenfassung',
    kapitel: 'Aufgabe lesen',
    titel: 'Zusammenfassung Kapitel 2',
    sprech: [
      'Fassen wir zusammen. Lesen, markieren, verstehen, Stichpunkte, schreiben, kontrollieren: Das sind die sechs Schritte.',
      'Markieren Sie vor allem die Anweisungen Ihrer Teamleitung. Daraus werden Ihre inhaltlichen Punkte.',
      'Und sammeln Sie immer zuerst Stichpunkte, bevor Sie schreiben.',
    ],
    layout: {
      type: 'ende',
      titel: 'Kapitel 2 – Das Wichtigste',
      items: [
        'Methode: Lesen → Markieren → Verstehen → Stichpunkte → Schreiben → Kontrollieren',
        'Die Anweisungen der Teamleitung = Ihre Pflichtpunkte',
        'Erst planen, dann schreiben',
      ],
    },
  },

  // ───────────────────────────── 3 Redemittel
  {
    id: 'k3_kapitel',
    kapitel: 'Redemittel',
    kapitelStart: true,
    titel: 'Kapitel 3',
    sprech: ['Kapitel drei: Redemittel. Das sind feste Formulierungen, die Ihren Text sofort professioneller machen.'],
    layout: {type: 'kapitel', nr: '3', titel: 'Wichtige Redemittel', untertitel: 'Formulierungen für B2 – geordnet nach Funktion'},
  },
  {
    id: 'k3_hinweis',
    kapitel: 'Redemittel',
    titel: 'Zwei Situationen',
    sprech: [
      'Zuerst eine wichtige Unterscheidung. Es gibt zwei Situationen.',
      'In der Prüfung, die wir gerade angeschaut haben, reagieren Sie auf eine Beschwerde. Sie sind die Firma und antworten dem Kunden.',
      'Aber Sie sollten auch wissen, wie man selbst eine Beschwerde schreibt. Diese Redemittel helfen Ihnen beim Verstehen von Beschwerden. Außerdem brauchen Sie sie auch im Berufsalltag, zum Beispiel im Sprechen-Teil, wenn über Kundenbeschwerden gesprochen wird.',
      'Wir lernen deshalb beides: Redemittel für die Beschwerde und Redemittel für die Antwort.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Sie reagieren (Prüfung)', ton: 'r', phrasen: ['Sie sind die Firma', 'Sie antworten dem Kunden', 'danken · bedauern · erklären · lösen'], at: 1},
        {label: 'Sie beschweren sich', ton: 'b', phrasen: ['Sie sind der Kunde', 'Sie schreiben eine Beschwerde', 'Problem · Folgen · Forderung'], at: 2},
      ],
    },
  },
  {
    id: 'k3_einleitung',
    kapitel: 'Redemittel',
    titel: 'A · Einleitung',
    sprech: [
      'Gruppe A: die Einleitung. Hier sagen Sie, warum Sie schreiben.',
      'Ich wende mich an Sie, weil. Danach folgt ein Nebensatz mit weil, und das Verb steht am Ende. Zum Beispiel: Ich wende mich an Sie, weil ich mit Ihrem Service nicht zufrieden bin.',
      'Hiermit möchte ich mich über etwas beschweren. Nach über steht der Akkusativ. Zum Beispiel: Hiermit möchte ich mich über die ständigen Änderungen der Unterrichtszeiten beschweren.',
      'Mit großem Bedauern muss ich feststellen, dass. Das klingt sehr förmlich. Danach steht ein dass-Satz, und das Verb steht am Ende.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Ich wende mich an Sie, weil …', ton: 'b', phrasen: ['{y|weil} → Verb am Ende', '… weil ich nicht zufrieden {y|bin}.'], at: 1},
        {label: 'Hiermit möchte ich mich über … beschweren.', ton: 'b', phrasen: ['über + {y|Akkusativ}', '… über die Änderungen beschweren.'], at: 2},
        {label: 'Mit großem Bedauern muss ich feststellen, dass …', ton: 'b', phrasen: ['sehr formell', 'dass → Verb am Ende'], at: 3},
      ],
    },
  },
  {
    id: 'k3_problem',
    kapitel: 'Redemittel',
    titel: 'B · Problem beschreiben',
    sprech: [
      'Gruppe B: das Problem beschreiben. Hier sind Sie konkret und sachlich.',
      'Leider musste ich feststellen, dass. Danach folgt wieder ein dass-Satz. Zum Beispiel: Leider musste ich feststellen, dass die Materialien unvollständig waren.',
      'Besonders enttäuschend war, dass. Mit besonders heben Sie den schlimmsten Punkt hervor.',
      'Obwohl mir zugesichert wurde, dass, ist. Hier benutzen Sie das Passiv und einen Gegensatz mit obwohl. Zum Beispiel: Obwohl mir zugesichert wurde, dass der Kurs abends stattfindet, wurde er auf den Vormittag verschoben.',
      'Zu meinem Bedauern. Das passt, wenn Sie etwas Unangenehmes mitteilen. Zum Beispiel: Zu meinem Bedauern habe ich bis heute keine Antwort erhalten.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Leider musste ich feststellen, dass …', ton: 'b', phrasen: ['… dass die Materialien unvollständig {y|waren}.'], at: 1},
        {label: 'Besonders enttäuschend war, dass …', ton: 'b', phrasen: ['hebt den größten Punkt hervor'], at: 2},
        {label: 'Obwohl mir zugesichert wurde, dass …, ist …', ton: 'b', phrasen: ['{y|obwohl} = Gegensatz', '+ Passiv: zugesichert {y|wurde}'], at: 3},
        {label: 'Zu meinem Bedauern …', ton: 'b', phrasen: ['… habe ich bis heute keine Antwort erhalten.'], at: 4},
      ],
    },
  },
  {
    id: 'k3_unzufrieden',
    kapitel: 'Redemittel',
    titel: 'C · Unzufriedenheit ausdrücken',
    sprech: [
      'Gruppe C: Unzufriedenheit ausdrücken. Bleiben Sie dabei immer höflich.',
      'Ich bin mit etwas keineswegs zufrieden. Nach zufrieden mit steht der Dativ. Zum Beispiel: Ich bin mit der Organisation keineswegs zufrieden.',
      'Diese Situation ist für mich äußerst ärgerlich. Äußerst verstärkt das Adjektiv.',
      'Ich hatte mir deutlich mehr erwartet. Das ist eine freundlichere Art, Kritik zu äußern. Sie zeigen Ihre Enttäuschung, ohne unhöflich zu werden.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Ich bin mit … keineswegs zufrieden.', ton: 'r', phrasen: ['zufrieden {y|mit + Dativ}', '… mit der Organisation.'], at: 1},
        {label: 'Diese Situation ist für mich äußerst ärgerlich.', ton: 'r', phrasen: ['äußerst = sehr (verstärkt)'], at: 2},
        {label: 'Ich hatte mir deutlich mehr erwartet.', ton: 'r', phrasen: ["höflich, aber klar", "Plusquamperfekt"], at: 3},
      ],
    },
  },
  {
    id: 'k3_forderung',
    kapitel: 'Redemittel',
    titel: 'D · Forderungen und Lösungsvorschläge',
    sprech: [
      'Gruppe D: Forderungen und Lösungsvorschläge. Das ist der Teil, der in der Praxis am wichtigsten ist.',
      'Daher bitte ich Sie, zu. Zum Beispiel: Daher bitte ich Sie, die Unterrichtszeiten verbindlich festzulegen. Beachten Sie den Infinitiv mit zu.',
      'Ich erwarte von Ihnen, dass. Das ist deutlicher, aber noch höflich. Danach folgt ein dass-Satz.',
      'Ich möchte Sie darum bitten, zu. Das klingt etwas weicher. Es ist eine feste Verbindung: bitten um.',
      'Als angemessene Lösung würde ich vorschlagen. Hier benutzen Sie den Konjunktiv Zwei. Er macht Ihren Vorschlag höflicher.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Daher bitte ich Sie, … zu …', ton: 'g', phrasen: ['Infinitiv mit {y|zu}', '… die Zeiten festzulegen.'], at: 1},
        {label: 'Ich erwarte von Ihnen, dass …', ton: 'g', phrasen: ['deutlich, aber höflich'], at: 2},
        {label: 'Ich möchte Sie darum bitten, … zu …', ton: 'g', phrasen: ['bitten {y|um}'], at: 3},
        {label: 'Als angemessene Lösung würde ich … vorschlagen.', ton: 'g', phrasen: ['{y|Konjunktiv II} = höflicher'], at: 4},
      ],
    },
  },
  {
    id: 'k3_schluss',
    kapitel: 'Redemittel',
    titel: 'E · Schluss',
    sprech: [
      'Gruppe E: der Schluss. Hier zeigen Sie, was Sie erwarten oder anbieten.',
      'Ich bitte Sie um eine zeitnahe Rückmeldung. Zeitnah heißt: bald.',
      'Ich hoffe auf eine zufriedenstellende Lösung.',
      'Für Ihre Bemühungen bedanke ich mich im Voraus. Merken Sie sich diesen Satz. Sie können ihn auch bei anderen Aufgaben verwenden.',
      'In unserer Prüfungsaufgabe, in der Sie die Firma sind, passt auch dieser Schluss: Bei Fragen erreichen Sie mich jederzeit telefonisch oder per E-Mail.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Ich bitte Sie um eine zeitnahe Rückmeldung.', ton: 'y', phrasen: ['zeitnah = bald'], at: 1},
        {label: 'Ich hoffe auf eine zufriedenstellende Lösung.', ton: 'y', phrasen: ['höflicher Abschluss'], at: 2},
        {label: 'Für Ihre Bemühungen bedanke ich mich im Voraus.', ton: 'y', phrasen: ['bedanken {y|für} + Akkusativ'], at: 3},
        {label: 'Bei Fragen erreichen Sie mich jederzeit …', ton: 'y', phrasen: ['passt für die Antwort der Firma'], at: 4},
      ],
    },
  },
  {
    id: 'k3_reaktion',
    kapitel: 'Redemittel',
    titel: 'F · Redemittel für die Antwort der Firma',
    sprech: [
      'Jetzt kommen die Redemittel, die Sie in der echten Prüfungsaufgabe am häufigsten brauchen. Sie reagieren ja auf eine Beschwerde.',
      'Zum Danken und Bedauern: Vielen Dank für Ihre E-Mail. Es tut uns sehr leid, dass Sie nicht zufrieden waren. Dafür möchte ich mich in aller Form entschuldigen.',
      'Zum Erklären des Grundes: Die Probleme sind darauf zurückzuführen, dass. Der Grund dafür ist, dass. Das liegt daran, dass.',
      'Zum Lösen des Problems: Damit sich das nicht wiederholt, haben wir Maßnahmen ergriffen. Ab sofort wird. Zukünftig werden wir.',
      'Merken Sie sich diese Sätze. Sie können sie bei jeder Antwort auf eine Beschwerde verwenden.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Danken und bedauern', ton: 'g', phrasen: ['Vielen Dank für Ihre E-Mail.', 'Es tut uns sehr leid, dass …', 'Dafür möchte ich mich in aller Form entschuldigen.'], at: 1},
        {label: 'Grund erklären', ton: 'r', phrasen: ['Die Probleme sind darauf zurückzuführen, dass …', 'Der Grund dafür ist, dass …', 'Das liegt daran, dass …'], at: 2},
        {label: 'Lösung nennen', ton: 'b', phrasen: ['Damit sich das nicht wiederholt, haben wir …', 'Ab sofort wird …', 'Zukünftig werden wir …'], at: 3},
      ],
    },
  },
  {
    id: 'k3_zusammenfassung',
    kapitel: 'Redemittel',
    titel: 'Zusammenfassung Kapitel 3',
    sprech: [
      'Fassen wir zusammen. Redemittel helfen Ihnen, schnell und sicher zu formulieren.',
      'Lernen Sie je Gruppe zwei bis drei Formulierungen auswendig, aber verstehen Sie auch die Grammatik dahinter.',
      'Und denken Sie daran: In der Prüfung reagieren Sie meist auf eine Beschwerde. Danken, bedauern, Grund nennen, Lösung anbieten.',
    ],
    layout: {
      type: 'ende',
      titel: 'Kapitel 3 – Das Wichtigste',
      items: [
        '5 Gruppen: Einleitung · Problem · Unzufriedenheit · Forderung · Schluss',
        'Für die Antwort: danken · bedauern · Grund erklären · Lösung nennen',
        'Redemittel immer mit ihrer Grammatik lernen',
      ],
    },
  },
];
