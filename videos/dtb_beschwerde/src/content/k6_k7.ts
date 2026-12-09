import type {Slide} from './types';

/* ===== Übungsaufgabe (selbst erstellt, kein offizieller Prüfungstext) – Beschwerde schreiben ===== */
export const BESCHWERDE = {
  betreff: 'Beschwerde über den Deutschkurs B2 (Abendkurs)',
  anrede: 'Sehr geehrte Frau Dr. Keller,',
  absaetze: [
    'ich wende mich an Sie, weil ich mit dem Deutschkurs B2, den ich vor zwei Monaten bei Ihnen begonnen habe, leider nicht zufrieden bin.',
    'Zunächst wurden die Unterrichtszeiten bereits dreimal geändert, obwohl mir bei der Anmeldung feste Zeiten zugesichert wurden. Weil ich im Schichtdienst arbeite, kann ich oft nicht am Unterricht teilnehmen. Außerdem waren die Unterrichtsmaterialien unvollständig: Nachdem ich das Kursbuch erhalten hatte, stellte ich fest, dass mehrere Kapitel fehlten. Besonders enttäuschend ist, dass ich bei Rückfragen im Sekretariat tagelang keine Antwort bekommen habe.',
    'Diese Situation ist für mich äußerst ärgerlich, denn ich brauche den Kurs für meine berufliche Weiterbildung.',
    'Daher bitte ich Sie, die Unterrichtszeiten verbindlich festzulegen und mir die fehlenden Materialien bis Ende der Woche zukommen zu lassen. Als angemessene Lösung würde ich außerdem vorschlagen, dass mir die versäumten Stunden in einem anderen Kurs angeboten werden.',
    'Ich bitte Sie um eine zeitnahe Rückmeldung und bedanke mich im Voraus für Ihre Bemühungen.',
    'Mit freundlichen Grüßen\nKarim Yilmaz',
  ],
};

/* ===== Musterantwort zur Original-Aufgabe (Herr Stemmler) ===== */
export const ANTWORT = {
  betreff: 'Ihre Beschwerde über unseren Reinigungsservice',
  anrede: 'Sehr geehrter Herr Stemmler,',
  absaetze: [
    'vielen Dank für Ihre E-Mail. Es tut uns sehr leid, dass Sie in den letzten Wochen mit unserem Service nicht zufrieden waren, denn wir schätzen Ihre langjährige Treue sehr. Dafür möchte ich mich in aller Form entschuldigen.',
    'Die Probleme sind darauf zurückzuführen, dass mehrere Mitarbeitende krankheitsbedingt ausgefallen sind. Außerdem mussten wir neues Personal einsetzen, das die Abläufe noch nicht kannte. Deshalb wurden die Konferenzräume nicht rechtzeitig vorbereitet, und auch die Büros und Küchen wurden nicht so gründlich gereinigt wie sonst.',
    'Damit sich das nicht wiederholt, haben wir bereits Maßnahmen ergriffen: Ab sofort kontrolliert unsere Schichtleiterin jeden Abend anhand einer Checkliste, ob alle Räume vollständig vorbereitet sind. Zudem wird das neue Personal so lange von erfahrenen Kolleginnen und Kollegen eingearbeitet, bis es alle Aufgaben sicher beherrscht.',
    'Ich hoffe, dass Sie mit diesen Maßnahmen wieder zufrieden sein werden. Wenn Sie Fragen haben, erreichen Sie mich jederzeit telefonisch oder per E-Mail.',
    'Mit freundlichen Grüßen\nAnna Weber\nKundenservice',
  ],
};

export const K6_K7: Slide[] = [
  // ───────────────────────────── 6 Gemeinsam lösen
  {
    id: 'k6_kapitel',
    kapitel: 'Gemeinsam lösen',
    kapitelStart: true,
    titel: 'Kapitel 6',
    sprech: ['Kapitel sechs: Jetzt sind Sie dran. Wir lösen gemeinsam eine Übungsaufgabe, Schritt für Schritt.'],
    layout: {type: 'kapitel', nr: '6', titel: 'Gemeinsam eine Aufgabe lösen', untertitel: 'Übungsaufgabe: Beschwerde über einen Sprachkurs'},
  },
  {
    id: 'k6_aufgabe',
    kapitel: 'Gemeinsam lösen',
    titel: 'Die Übungsaufgabe',
    sprech: [
      'Das ist unsere Übungsaufgabe. Sie ist von uns erstellt und keine offizielle Prüfungsaufgabe. Aber sie ist so gebaut wie eine echte Aufgabe.',
      'Die Situation: Sie haben vor zwei Monaten einen Abendkurs Deutsch B2 bei der Sprachschule Lingua Plus begonnen. Sie sind unzufrieden. Sie schreiben eine E-Mail an die Schulleiterin, Frau Dr. Keller.',
      'Punkt eins: Erklären Sie, warum Sie schreiben.',
      'Punkt zwei: Nennen Sie die Probleme. Die Unterrichtszeiten wurden mehrfach geändert, die Materialien sind unvollständig, und die Kommunikation mit der Schule ist schwierig.',
      'Punkt drei: Beschreiben Sie, welche Folgen das für Sie hat.',
      'Punkt vier: Machen Sie einen Lösungsvorschlag und bitten Sie um eine Antwort.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{b|Situation:} Abendkurs Deutsch B2 bei „Lingua Plus“ · Sie sind unzufrieden', note: 'Schreiben Sie an die Schulleiterin, Frau Dr. Keller', at: 1},
        {text: '{y|1} Warum schreiben Sie?', at: 2},
        {text: '{y|2} Probleme: Zeiten · Materialien · Kommunikation', at: 3},
        {text: '{y|3} Welche Folgen hat das für Sie?', at: 4},
        {text: '{y|4} Lösungsvorschlag + Bitte um Antwort', at: 5},
      ],
    },
  },
  {
    id: 'k6_analyse',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 1–3: Analysieren, markieren, verstehen',
    sprech: [
      'Wir wenden jetzt die Methode an. Zuerst lesen und markieren wir. Ich erkläre dabei, warum.',
      'Wer schreibt, und an wen? Sie schreiben an die Schulleiterin. Also formell, mit Sie und Frau Doktor Keller.',
      'Der Anlass ist Ihre Unzufriedenheit mit dem Kurs. Das gehört in die Einleitung.',
      'Die drei Probleme sind das Herz des Briefes. Jedes Problem bekommt mindestens einen konkreten Satz.',
      'Die Folgen müssen Sie selbst finden. Das Wort Folgen ist ein Signal: Erklären Sie, warum die Probleme für Sie wichtig sind.',
      'Und am Ende wird eine Lösung erwartet. Nicht nur meckern, sondern einen Vorschlag machen. Das ist der Unterschied zwischen einem schwachen und einem starken Text.',
    ],
    layout: {
      type: 'table',
      kopf: ['Schlüsselwort', 'Das bedeutet'],
      breiten: [36, 64],
      zeilen: [
        ['{y|Schulleiterin · Frau Dr. Keller}', 'Empfängerin → formell, Sie-Form'],
        ['{y|warum Sie schreiben}', 'Einleitung: Anlass nennen'],
        ['{r|Probleme (3 Stück)}', 'Zeiten · Materialien · Kommunikation → je ein konkreter Satz'],
        ['{b|Folgen für Sie}', 'selbst erfinden: Schichtdienst, Prüfung, Weiterbildung'],
        ['{g|Lösungsvorschlag}', 'konkrete Bitte + Alternative · Antwort erbitten'],
      ],
    },
  },
  {
    id: 'k6_ideen',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 4: Ideen sammeln',
    sprech: [
      'Jetzt sammeln wir Ideen. Wichtig: Sie dürfen für Folgen und Details realistische Informationen erfinden. Sie müssen keine wahre Geschichte erzählen.',
      'Unterrichtszeiten: Sie wurden schon dreimal geändert. Bei der Anmeldung wurden feste Zeiten zugesichert. Folge: Sie arbeiten im Schichtdienst und können oft nicht teilnehmen.',
      'Materialien: Im Kursbuch fehlen mehrere Kapitel. Folge: Sie können sich nicht richtig auf die Prüfung vorbereiten.',
      'Kommunikation: Im Sekretariat bekommen Sie tagelang keine Antwort auf Ihre Fragen.',
      'Lösung: Feste Zeiten, die fehlenden Materialien bis Ende der Woche, und die versäumten Stunden in einem anderen Kurs nachholen.',
    ],
    layout: {
      type: 'cards',
      cards: [
        {label: 'Unterrichtszeiten', ton: 'r', phrasen: ['3× geändert', 'feste Zeiten zugesichert', 'Folge: Schichtdienst → Fehlzeiten'], at: 1},
        {label: 'Materialien', ton: 'r', phrasen: ['Kapitel fehlen im Kursbuch', 'Folge: keine gute Prüfungsvorbereitung'], at: 2},
        {label: 'Kommunikation', ton: 'r', phrasen: ['Sekretariat antwortet tagelang nicht'], at: 3},
        {label: 'Lösung', ton: 'g', phrasen: ['feste Zeiten', 'Materialien bis Ende der Woche', 'versäumte Stunden nachholen'], at: 4},
      ],
    },
  },
  {
    id: 'k6_stichpunkte',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 4: Stichpunkte ordnen',
    sprech: [
      'Jetzt ordnen wir die Ideen. Jeder Absatz bekommt eine Aufgabe. So entsteht ein klarer Plan.',
      'Absatz eins: Einleitung. Anlass und Kurs nennen.',
      'Absatz zwei: Die drei Probleme. Zeiten, Materialien, Kommunikation.',
      'Absatz drei: Folgen und Unzufriedenheit. Warum ist das für mich wichtig?',
      'Absatz vier: Forderung und Lösungsvorschlag.',
      'Absatz fünf: Schluss. Um schnelle Antwort bitten und danken.',
      'Wenn Sie diesen Plan neben sich haben, schreiben Sie viel schneller und vergessen nichts.',
    ],
    layout: {
      type: 'aufbau',
      bausteine: [
        {nr: '1', titel: 'Einleitung', text: 'Kurs · seit 2 Monaten · unzufrieden', ton: 'y', at: 1},
        {nr: '2', titel: 'Probleme', text: 'Zeiten · Materialien · Kommunikation', ton: 'r', at: 2},
        {nr: '3', titel: 'Folgen · Ärger', text: 'Schichtdienst · Weiterbildung', ton: 'r', at: 3},
        {nr: '4', titel: 'Forderung · Lösung', text: 'feste Zeiten · Material · Stunden nachholen', ton: 'g', at: 4},
        {nr: '5', titel: 'Schluss', text: 'Rückmeldung · Dank', ton: 'y', at: 5},
      ],
    },
  },
  {
    id: 'k6_redemittel',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 5: Redemittel auswählen',
    sprech: [
      'Jetzt wählen wir passende Redemittel aus. Wir haben sie in Kapitel drei gesammelt.',
      'Für die Einleitung nehmen wir: Ich wende mich an Sie, weil.',
      'Für die Probleme: Obwohl mir zugesichert wurde, dass. Und: Besonders enttäuschend ist, dass.',
      'Für die Unzufriedenheit: Diese Situation ist für mich äußerst ärgerlich.',
      'Für die Forderung: Daher bitte ich Sie, zu. Und: Als angemessene Lösung würde ich vorschlagen.',
      'Für den Schluss: Ich bitte Sie um eine zeitnahe Rückmeldung. Und: Für Ihre Bemühungen bedanke ich mich im Voraus.',
      'Sie sehen: Die Redemittel passen genau zu den Bausteinen. Deshalb lernen wir sie nach Funktion.',
    ],
    layout: {
      type: 'table',
      kopf: ['Baustein', 'Redemittel'],
      breiten: [26, 74],
      zeilen: [
        ['Einleitung', 'Ich wende mich an Sie, weil …'],
        ['Probleme', 'Obwohl mir zugesichert wurde, dass … · Besonders enttäuschend ist, dass …'],
        ['Ärger', 'Diese Situation ist für mich äußerst ärgerlich.'],
        ['Lösung', 'Daher bitte ich Sie, … zu … · Als angemessene Lösung würde ich … vorschlagen.'],
        ['Schluss', 'Ich bitte Sie um eine zeitnahe Rückmeldung. · Für Ihre Bemühungen bedanke ich mich im Voraus.'],
      ],
    },
  },
  {
    id: 'k6_schreiben',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 6: Den Brief schreiben',
    sprech: [
      'Jetzt schreiben wir den Brief. Achten Sie darauf, wie die Stichpunkte zu vollständigen Sätzen werden.',
      'Zuerst der Betreff, die Anrede und die Einleitung. Der Betreff nennt Anlass und Kurs. Die Einleitung benutzt unser Redemittel mit weil, und ein Relativsatz gibt die Zeit an.',
      'Jetzt der Hauptteil mit den drei Problemen. Beachten Sie die Verbindungen: zunächst, obwohl, weil, außerdem, nachdem. So entsteht ein zusammenhängender Text.',
      'Im dritten Absatz zeige ich meine Unzufriedenheit, mit dem Redemittel äußerst ärgerlich, und nenne den Grund mit denn.',
      'Dann die Forderung. Ich bitte höflich mit daher bitte ich Sie, und mache einen Vorschlag mit dem Konjunktiv.',
      'Und zum Schluss: Rückmeldung erbitten, danken, grüßen.',
    ],
    layout: {
      type: 'mail',
      label: 'Beschwerde-E-Mail',
      kopf: {an: 'Dr. Keller (Schulleitung)', betreff: BESCHWERDE.betreff},
      absaetze: [
        {text: `${BESCHWERDE.anrede}\n\n${BESCHWERDE.absaetze[0]}`, at: 1},
        {text: BESCHWERDE.absaetze[1], at: 2},
        {text: BESCHWERDE.absaetze[2], at: 3},
        {text: BESCHWERDE.absaetze[3], at: 4},
        {text: BESCHWERDE.absaetze[4] + '\n\n' + BESCHWERDE.absaetze[5], at: 5},
      ],
    },
  },
  {
    id: 'k6_kontrolle',
    kapitel: 'Gemeinsam lösen',
    titel: 'Schritt 7: Kontrollieren',
    sprech: [
      'Jetzt der letzte Schritt: Kontrollieren. Das dauert nur eine Minute, bringt aber viele Punkte.',
      'Erstens: Sind alle Aufgabenpunkte drin? Warum ich schreibe, Probleme, Folgen, Lösung, Bitte um Antwort.',
      'Zweitens: Stimmen Anrede, Betreff und Grußformel?',
      'Drittens: Steht in jedem Nebensatz das Verb am Ende?',
      'Viertens: Stimmen Kommas, Großschreibung und Endungen?',
      'Wenn Sie nur wenig Zeit haben, kontrollieren Sie diese vier Dinge, in dieser Reihenfolge.',
    ],
    layout: {
      type: 'bullets',
      items: [
        {text: '{g|Inhalt:} Sind alle Aufgabenpunkte da?', at: 1},
        {text: '{g|Form:} Betreff · Anrede · Gruß', at: 2},
        {text: '{g|Verb:} Nebensatz → Verb am Ende?', at: 3},
        {text: '{g|Schreibung:} Kommas · Groß/Klein · Endungen', at: 4},
      ],
    },
  },

  // ───────────────────────────── 7 Musterbrief
  {
    id: 'k7_kapitel',
    kapitel: 'Musterbriefe',
    kapitelStart: true,
    titel: 'Kapitel 7',
    sprech: ['Kapitel sieben: Die Musterbriefe. Wir analysieren Satz für Satz, warum diese Formulierungen funktionieren.'],
    layout: {type: 'kapitel', nr: '7', titel: 'Musterbriefe analysieren', untertitel: 'Beschwerde schreiben · Beschwerde beantworten'},
  },
  {
    id: 'k7_analyse1',
    kapitel: 'Musterbriefe',
    titel: 'Musterbrief 1 – Satz für Satz',
    sprech: [
      'Hier der Musterbrief. Ich markiere die einzelnen Funktionen farbig. Er ist mit Absicht ausführlich, damit Sie viele Strukturen sehen. In der Prüfung ist Ihre Zeit knapper, darum dürfen Sie kürzer schreiben.',
      'Satz eins ist die Einleitung. Ich wende mich an Sie, weil: Das sagt sofort, warum Sie schreiben. Der Relativsatz gibt den Kurs und die Zeit an.',
      'Satz zwei ist das erste Problem. Mit obwohl zeigen Sie einen Gegensatz zwischen Versprechen und Wirklichkeit. Das Passiv, zugesichert wurden, klingt sachlich.',
      'Satz drei ist die Begründung. Mit weil erklären Sie, warum die Änderungen für Sie ein Problem sind. Das zeigt dem Leser, dass das Problem echte Folgen hat.',
      'Satz vier ist das zweite Problem. Nachdem mit Plusquamperfekt zeigt die Reihenfolge. Und stellte ich fest, dass zeigt eine genaue Beobachtung.',
      'Satz fünf ist das dritte Problem. Besonders enttäuschend ist, dass hebt den schlimmsten Punkt hervor.',
      'Satz sechs ist die Beschwerde, also die Unzufriedenheit. Äußerst ärgerlich ist deutlich, aber höflich.',
      'Satz sieben ist die Forderung. Daher bitte ich Sie, zu. Klar und freundlich.',
      'Satz acht ist der Lösungsvorschlag. Der Konjunktiv würde vorschlagen macht ihn höflich, und das Passiv ist sachlich.',
      'Satz neun ist der Schluss. Er bittet um schnelle Antwort und bedankt sich im Voraus.',
    ],
    layout: {
      type: 'analyse',
      kopf: {betreff: BESCHWERDE.betreff},
      saetze: [
        {text: BESCHWERDE.absaetze[0], label: 'Einleitung', ton: 'y', erklaerung: 'weil-Satz + Relativsatz: Anlass sofort klar', at: 1},
        {text: 'Zunächst wurden die Unterrichtszeiten bereits dreimal geändert, obwohl mir bei der Anmeldung feste Zeiten zugesichert wurden.', label: 'Problem 1', ton: 'r', erklaerung: 'obwohl = Gegensatz · Passiv wirkt sachlich', at: 2},
        {text: 'Weil ich im Schichtdienst arbeite, kann ich oft nicht am Unterricht teilnehmen.', label: 'Begründung', ton: 'b', erklaerung: 'weil-Satz zeigt die Folge für Sie', at: 3},
        {text: 'Außerdem waren die Unterrichtsmaterialien unvollständig: Nachdem ich das Kursbuch erhalten hatte, stellte ich fest, dass mehrere Kapitel fehlten.', label: 'Problem 2', ton: 'r', erklaerung: 'nachdem + Plusquamperfekt · dass-Satz', at: 4},
        {text: 'Besonders enttäuschend ist, dass ich bei Rückfragen im Sekretariat tagelang keine Antwort bekommen habe.', label: 'Problem 3', ton: 'r', erklaerung: 'hebt den größten Kritikpunkt hervor', at: 5},
        {text: BESCHWERDE.absaetze[2], label: 'Beschwerde', ton: 'r', erklaerung: 'äußerst ärgerlich: deutlich, aber höflich', at: 6},
        {text: 'Daher bitte ich Sie, die Unterrichtszeiten verbindlich festzulegen und mir die fehlenden Materialien bis Ende der Woche zukommen zu lassen.', label: 'Forderung', ton: 'g', erklaerung: 'Daher + Infinitiv mit zu · konkrete Frist', at: 7},
        {text: 'Als angemessene Lösung würde ich außerdem vorschlagen, dass mir die versäumten Stunden in einem anderen Kurs angeboten werden.', label: 'Lösungsvorschlag', ton: 'g', erklaerung: 'Konjunktiv II + Passiv: höflich und sachlich', at: 8},
        {text: BESCHWERDE.absaetze[4], label: 'Schluss', ton: 'y', erklaerung: 'zeitnah + Dank im Voraus', at: 9},
      ],
    },
  },
  {
    id: 'k7_antwort',
    kapitel: 'Musterbriefe',
    titel: 'Musterantwort zur Prüfungsaufgabe',
    sprech: [
      'Und jetzt zur Original-Aufgabe von Herrn Stemmler. Hier ist eine Musterantwort. Sie ist eine Übungshilfe und keine offizielle Lösung.',
      'Zuerst der Betreff und die Anrede. Der Betreff nennt den Anlass, die Anrede ist formell.',
      'Im ersten Absatz danken wir, bedauern und entschuldigen uns. Und wir zeigen Wertschätzung: Wir schätzen Ihre langjährige Treue. Damit setzen wir den Wunsch der Teamleiterin um, den Kunden nicht zu verlieren.',
      'Im zweiten Absatz nennen wir den Grund: krankheitsbedingte Ausfälle und neues Personal. Das ist Punkt eins der Teamleitung.',
      'Im dritten Absatz beschreiben wir die Lösung: eine tägliche Kontrolle mit Checkliste und eine bessere Einarbeitung. Das ist Punkt zwei der Teamleitung.',
      'Im letzten Absatz zeigen wir Zuversicht, bieten Kontakt an und grüßen höflich.',
    ],
    layout: {
      type: 'mail',
      label: 'Antwort an den Kunden',
      kopf: {an: 'Frank Stemmler', betreff: ANTWORT.betreff},
      legende: [
        {ton: 'g', text: 'danken · bedauern'},
        {ton: 'r', text: 'Grund'},
        {ton: 'b', text: 'Lösung'},
        {ton: 'y', text: 'Schluss'},
      ],
      absaetze: [
        {text: ANTWORT.anrede, at: 1},
        {text: ANTWORT.absaetze[0], at: 2, ton: 'g'},
        {text: ANTWORT.absaetze[1], at: 3, ton: 'r'},
        {text: ANTWORT.absaetze[2], at: 4, ton: 'b'},
        {text: ANTWORT.absaetze[3] + '\n\n' + ANTWORT.absaetze[4], at: 5, ton: 'y'},
      ],
    },
  },
  {
    id: 'k7_antwort_analyse',
    kapitel: 'Musterbriefe',
    titel: 'Musterantwort – warum sie funktioniert',
    sprech: [
      'Prüfen wir die Musterantwort gegen die Aufgabe. Hat sie alle Punkte der Teamleitung?',
      'Höflich antworten: Ja. Anrede, Dank, Entschuldigung und Grußformel sind formell.',
      'Den Kunden nicht verlieren: Ja. Wir schätzen Ihre langjährige Treue.',
      'Den Grund nennen: Ja. Krankheit und neues Personal.',
      'Die Lösung für die Zukunft nennen: Ja. Checkliste, Kontrolle und Einarbeitung.',
      'Und die Sprache: Es gibt Nebensätze, Konnektoren, Passiv und Nominalisierung. Das ist B2.',
    ],
    layout: {
      type: 'table',
      kopf: ['Aufgabe der Teamleitung', 'In der Antwort'],
      breiten: [38, 62],
      zeilen: [
        ['{y|höflich} antworten', '✓ Anrede · Dank · Entschuldigung · Gruß'],
        ['{g|Kunden nicht verlieren}', '✓ „Wir schätzen Ihre langjährige Treue sehr.“'],
        ['{r|Grund nennen}', '✓ krankheitsbedingter Ausfall + neues Personal'],
        ['{b|Lösung beschreiben}', '✓ Checkliste · tägliche Kontrolle · Einarbeitung'],
        ['Sprache B2', '✓ denn · dass · deshalb · Passiv · Nominalisierung'],
      ],
    },
  },
  {
    id: 'k7_zusammenfassung',
    kapitel: 'Musterbriefe',
    titel: 'Zusammenfassung Kapitel 7',
    sprech: [
      'Zusammenfassung: Gute Briefe haben für jede Funktion einen klaren Satz. Setzen Sie jeden Aufgabenpunkt in einen eigenen Absatz um, und verbinden Sie Ihre Gedanken mit Nebensätzen und Konnektoren.',
    ],
    layout: {
      type: 'ende',
      titel: 'Kapitel 7 – Das Wichtigste',
      items: [
        'Jede Funktion = ein klarer Satz oder Absatz',
        'Aufgabenpunkte der Teamleitung nacheinander abarbeiten',
        'Verbinden: weil · obwohl · deshalb · außerdem',
      ],
    },
  },
];
