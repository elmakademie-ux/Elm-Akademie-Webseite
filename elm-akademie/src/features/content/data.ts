// Generated from the lesson videos (videos/*). Texts are practice aids, not official exam solutions.

export type Vocabulary = { article: 'der' | 'die' | 'das'; noun: string };
export type DailyStep = { time: string; spoken: string; verb: string; sentence: string };
export type WritingTask = { id: number; topic: string; text: string; points: string[] };
export type EmailParagraph = { text: string; point: number | null };
export type ModelEmail = {
  task: number;
  example: number;
  subject: string;
  greeting: string;
  paragraphs: EmailParagraph[];
  closing: string;
  name: string;
};

export const apartmentVocabulary: Vocabulary[] = [
  {
    article: 'die',
    noun: 'Wohnung',
  },
  {
    article: 'das',
    noun: 'Wohnzimmer',
  },
  {
    article: 'die',
    noun: 'Küche',
  },
  {
    article: 'das',
    noun: 'Schlafzimmer',
  },
  {
    article: 'das',
    noun: 'Badezimmer',
  },
  {
    article: 'das',
    noun: 'Kinderzimmer',
  },
  {
    article: 'der',
    noun: 'Balkon',
  },
  {
    article: 'das',
    noun: 'Sofa',
  },
  {
    article: 'der',
    noun: 'Tisch',
  },
  {
    article: 'der',
    noun: 'Kühlschrank',
  },
  {
    article: 'das',
    noun: 'Bett',
  },
  {
    article: 'der',
    noun: 'Schrank',
  },
  {
    article: 'die',
    noun: 'Dusche',
  },
  {
    article: 'das',
    noun: 'Waschbecken',
  },
];

export const dailyRoutine: DailyStep[] = [
  {
    time: '06:30',
    spoken: 'halb sieben',
    verb: 'aufstehen',
    sentence: 'Um halb sieben stehe ich auf.',
  },
  {
    time: '06:40',
    spoken: 'zwanzig vor sieben',
    verb: 'Zähne putzen',
    sentence: 'Danach putze ich mir die Zähne.',
  },
  {
    time: '07:00',
    spoken: 'sieben Uhr',
    verb: 'frühstücken',
    sentence: 'Um sieben Uhr frühstücke ich.',
  },
  {
    time: '07:20',
    spoken: 'zwanzig nach sieben',
    verb: 'sich anziehen',
    sentence: 'Anschließend ziehe ich mich an.',
  },
  {
    time: '07:45',
    spoken: 'Viertel vor acht',
    verb: 'zur Arbeit gehen',
    sentence: 'Um Viertel vor acht gehe ich zur Arbeit.',
  },
  {
    time: '17:00',
    spoken: 'fünf Uhr nachmittags',
    verb: 'einkaufen gehen',
    sentence: 'Am Nachmittag gehe ich einkaufen.',
  },
  {
    time: '18:30',
    spoken: 'halb sieben abends',
    verb: 'Fitness machen',
    sentence: 'Am Abend mache ich Fitness.',
  },
];

export const writingTasks: WritingTask[] = [
  {
    id: 1,
    topic: 'Fernsehzeitschrift kündigen',
    text: 'Sie haben die Fernsehzeitschrift „TV aktuell“ abonniert. Die Zeitschrift gefällt Ihnen nicht mehr und Sie möchten das Abonnement kündigen.',
    points: ['Grund', 'Was gefällt nicht?', 'Kündigungstermin', 'Bestätigung'],
  },
  {
    id: 2,
    topic: 'Termin beim Jobcenter',
    text: 'Sie möchten mehr über Ihre Berufsmöglichkeiten erfahren und einen Termin bei Frau Heberlein vom Jobcenter vereinbaren.',
    points: ['Grund', 'Wer Sie sind', 'Schule & Fächer', 'Interessen & Hobbys'],
  },
  {
    id: 3,
    topic: 'Das Auto des Nachbarn ausleihen',
    text: 'Sie möchten am nächsten Samstag im Baumarkt einkaufen. Ihr Auto ist kaputt. Sie möchten das Auto Ihres Nachbarn, Herrn Scholz, ausleihen.',
    points: ['Grund', 'Wie lange?', 'Etwas mitbringen', 'Zum Essen einladen'],
  },
  {
    id: 4,
    topic: 'Kollegin zum Essen einladen',
    text: 'Sie sind aufs Land gezogen und möchten nächstes Wochenende eine Kollegin oder einen Kollegen zum Essen einladen.',
    points: ['Warum aufs Land?', 'Neue Wohnung', 'Wann ist das Essen?', 'Etwas mitbringen'],
  },
  {
    id: 5,
    topic: 'Einen kranken Kollegen vertreten',
    text: 'Ihr Kollege Herr Müller ist krank. Sie übernehmen seine Arbeit und informieren ihn über die Neuigkeiten.',
    points: ['Was gearbeitet?', 'Neuigkeiten', 'Problem', 'Gesundheit'],
  },
];

export const modelEmails: ModelEmail[] = [
  {
    task: 1,
    example: 1,
    subject: 'Kündigung meines Abonnements',
    greeting: 'Sehr geehrte Damen und Herren,',
    paragraphs: [
      {
        text: 'ich schreibe Ihnen, weil ich mein Abonnement kündigen möchte.',
        point: 0,
      },
      {
        text: 'Die Zeitschrift gefällt mir nicht mehr, weil die Artikel oft langweilig sind. Außerdem bekomme ich sie manchmal zu spät.',
        point: 1,
      },
      {
        text: 'Ich möchte mein Abonnement zum nächsten Monat kündigen. Bitte sagen Sie mir, wann das möglich ist.',
        point: 2,
      },
      {
        text: 'Könnten Sie mir bitte eine Bestätigung schicken?',
        point: 3,
      },
      {
        text: 'Vielen Dank für Ihre Hilfe.',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Ali Hassan',
  },
  {
    task: 1,
    example: 2,
    subject: 'Ich möchte mein Abo kündigen',
    greeting: 'Sehr geehrte Damen und Herren,',
    paragraphs: [
      {
        text: 'seit einem Jahr bekomme ich Ihre Zeitschrift. Jetzt möchte ich das Abonnement kündigen, weil ich sie nicht mehr lese.',
        point: 0,
      },
      {
        text: 'Die Zeitschrift ist mir zu teuer. Außerdem habe ich nicht genug Zeit zum Lesen.',
        point: 1,
      },
      {
        text: 'Deshalb möchte ich mein Abo zum nächstmöglichen Termin beenden.',
        point: 2,
      },
      {
        text: 'Bitte schicken Sie mir eine Bestätigung, damit ich weiß, dass alles erledigt ist.',
        point: 3,
      },
      {
        text: 'Vielen Dank im Voraus.',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Sara Ahmed',
  },
  {
    task: 1,
    example: 3,
    subject: 'Kündigung der Zeitschrift',
    greeting: 'Sehr geehrte Damen und Herren,',
    paragraphs: [
      {
        text: 'ich möchte meine Zeitschrift „TV aktuell“ kündigen, weil ich nicht mehr zufrieden bin.',
        point: 0,
      },
      {
        text: 'Früher habe ich die Zeitschrift gerne gelesen, aber jetzt interessieren mich die Themen nicht mehr. Außerdem möchte ich Geld sparen.',
        point: 1,
      },
      {
        text: 'Bitte kündigen Sie mein Abonnement zum nächsten möglichen Termin.',
        point: 2,
      },
      {
        text: 'Könnten Sie mir bitte schriftlich bestätigen, dass Sie meine Kündigung bekommen haben?',
        point: 3,
      },
      {
        text: 'Vielen Dank.',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Mohammed Ali',
  },
  {
    task: 2,
    example: 1,
    subject: 'Bitte um einen Termin',
    greeting: 'Sehr geehrte Frau Heberlein,',
    paragraphs: [
      {
        text: 'ich schreibe Ihnen, weil ich mehr über meine Berufsmöglichkeiten wissen möchte.',
        point: 0,
      },
      {
        text: 'Mein Name ist Ahmad Karim. Ich bin 19 Jahre alt und besuche zurzeit einen Deutschkurs.',
        point: 1,
      },
      {
        text: 'In meinem Heimatland war ich in der Schule. Meine Lieblingsfächer waren Mathematik und Informatik, weil ich gerne mit Computern arbeite.',
        point: 2,
      },
      {
        text: 'In meiner Freizeit spiele ich Fußball und höre Musik. Außerdem möchte ich gerne eine Ausbildung machen.',
        point: 3,
      },
      {
        text: 'Könnten Sie mir bitte einen Termin geben, damit wir darüber sprechen können?',
        point: null,
      },
      {
        text: 'Vielen Dank.',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Ahmad Karim',
  },
  {
    task: 2,
    example: 2,
    subject: 'Beratung über meine berufliche Zukunft',
    greeting: 'Sehr geehrte Frau Heberlein,',
    paragraphs: [
      {
        text: 'ich möchte gerne einen Termin bei Ihnen machen, weil ich eine Ausbildung finden möchte.',
        point: 0,
      },
      {
        text: 'Mein Name ist Fatima Ali. Ich bin 22 Jahre alt und wohne seit zwei Jahren in Deutschland.',
        point: 1,
      },
      {
        text: 'In meinem Heimatland habe ich die Schule besucht. Meine Lieblingsfächer waren Deutsch und Englisch, weil ich gerne Sprachen lerne.',
        point: 2,
      },
      {
        text: 'In meiner Freizeit lese ich Bücher und treffe meine Freunde. Außerdem möchte ich gerne als Erzieherin arbeiten.',
        point: 3,
      },
      {
        text: 'Könnten Sie mir bitte sagen, welche Möglichkeiten ich habe?',
        point: null,
      },
      {
        text: 'Ich freue mich auf Ihre Antwort.',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Fatima Ali',
  },
  {
    task: 2,
    example: 3,
    subject: 'Anfrage für einen Beratungstermin',
    greeting: 'Sehr geehrte Frau Heberlein,',
    paragraphs: [
      {
        text: 'ich schreibe Ihnen, weil ich einen passenden Beruf finden möchte.',
        point: 0,
      },
      {
        text: 'Mein Name ist Omar Hassan. Ich bin 20 Jahre alt und habe in meinem Heimatland die Schule besucht.',
        point: 1,
      },
      {
        text: 'Biologie und Chemie waren meine Lieblingsfächer. Ich interessiere mich für Medizin, weil ich gerne Menschen helfen möchte.',
        point: 2,
      },
      {
        text: 'In meiner Freizeit treibe ich Sport und lese Bücher. Außerdem möchte ich später im Krankenhaus arbeiten.',
        point: 3,
      },
      {
        text: 'Ich möchte gerne wissen, ob ich eine Ausbildung im Krankenhaus machen kann.',
        point: null,
      },
      {
        text: 'Könnten Sie mir bitte einen Termin geben?',
        point: null,
      },
    ],
    closing: 'Mit freundlichen Grüßen',
    name: 'Omar Hassan',
  },
  {
    task: 3,
    example: 1,
    subject: 'Eine kleine Bitte',
    greeting: 'Lieber Herr Scholz,',
    paragraphs: [
      {
        text: 'ich habe eine kleine Bitte. Am Samstag möchte ich zum Baumarkt fahren, weil ich einige Sachen kaufen muss.',
        point: 0,
      },
      {
        text: 'Leider ist mein Auto kaputt. Deshalb möchte ich Sie fragen, ob ich Ihr Auto ausleihen kann.',
        point: 0,
      },
      {
        text: 'Ich brauche das Auto ungefähr drei Stunden. Danach bringe ich es Ihnen zurück.',
        point: 1,
      },
      {
        text: 'Wenn Sie auch etwas kaufen möchten, kann ich es gerne für Sie mitbringen.',
        point: 2,
      },
      {
        text: 'Als Dankeschön möchte ich Sie am Samstag zum Essen einladen.',
        point: 3,
      },
      {
        text: 'Vielen Dank für Ihre Hilfe!',
        point: null,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Ali',
  },
  {
    task: 3,
    example: 2,
    subject: 'Darf ich Ihr Auto benutzen?',
    greeting: 'Lieber Herr Scholz,',
    paragraphs: [
      {
        text: 'am nächsten Samstag muss ich zum Baumarkt fahren. Leider funktioniert mein Auto nicht mehr.',
        point: 0,
      },
      {
        text: 'Könnten Sie mir bitte Ihr Auto leihen? Ich brauche es nur von 10 bis 13 Uhr.',
        point: 1,
      },
      {
        text: 'Wenn Sie etwas aus dem Baumarkt brauchen, kann ich es auch für Sie kaufen.',
        point: 2,
      },
      {
        text: 'Ich möchte mich bei Ihnen bedanken, deshalb lade ich Sie gerne am Sonntag zum Mittagessen ein.',
        point: 3,
      },
      {
        text: 'Bitte schreiben Sie mir, ob das möglich ist.',
        point: null,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Mohammed',
  },
  {
    task: 3,
    example: 3,
    subject: 'Bitte um Ihr Auto',
    greeting: 'Lieber Herr Scholz,',
    paragraphs: [
      {
        text: 'mein Auto ist leider kaputt, deshalb brauche ich Ihre Hilfe.',
        point: 0,
      },
      {
        text: 'Am Samstag möchte ich im Baumarkt einkaufen, weil ich neue Möbel brauche. Darf ich dafür Ihr Auto benutzen?',
        point: 0,
      },
      {
        text: 'Ich brauche es ungefähr vier Stunden. Natürlich werde ich vorsichtig fahren und das Auto wieder zurückbringen.',
        point: 1,
      },
      {
        text: 'Möchten Sie auch etwas aus dem Baumarkt haben? Dann kann ich es gerne mitbringen.',
        point: 2,
      },
      {
        text: 'Als Dankeschön möchte ich Sie zum Abendessen einladen.',
        point: 3,
      },
      {
        text: 'Ich freue mich auf Ihre Antwort.',
        point: null,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Ahmad',
  },
  {
    task: 4,
    example: 1,
    subject: 'Einladung zum Essen',
    greeting: 'Liebe Anna,',
    paragraphs: [
      {
        text: 'wie geht es dir?',
        point: null,
      },
      {
        text: 'Ich bin vor zwei Wochen aufs Land gezogen, weil es dort ruhiger ist.',
        point: 0,
      },
      {
        text: 'Meine neue Wohnung ist sehr schön. Sie hat drei Zimmer und einen großen Balkon. Außerdem gibt es einen kleinen Garten.',
        point: 1,
      },
      {
        text: 'Ich möchte dich gerne am Samstag um 18 Uhr zum Abendessen einladen.',
        point: 2,
      },
      {
        text: 'Kannst du bitte einen Salat mitbringen, wenn du Zeit hast?',
        point: 3,
      },
      {
        text: 'Ich freue mich auf deinen Besuch!',
        point: null,
      },
    ],
    closing: 'Liebe Grüße',
    name: 'Fatima',
  },
  {
    task: 4,
    example: 2,
    subject: 'Besuch in meiner neuen Wohnung',
    greeting: 'Lieber Michael,',
    paragraphs: [
      {
        text: 'ich habe eine neue Wohnung auf dem Land. Ich bin umgezogen, weil es in der Stadt zu laut war.',
        point: 0,
      },
      {
        text: 'Meine Wohnung ist nicht sehr groß, aber sie ist gemütlich. Besonders schön finde ich den Balkon.',
        point: 1,
      },
      {
        text: 'Am Sonntag möchte ich dich zum Mittagessen einladen. Wir können zusammen essen und danach spazieren gehen.',
        point: 2,
      },
      {
        text: 'Könntest du vielleicht einen Kuchen mitbringen? Ich möchte gerne einen Nachtisch haben.',
        point: 3,
      },
      {
        text: 'Ich hoffe, dass du kommen kannst.',
        point: null,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Omar',
  },
  {
    task: 4,
    example: 3,
    subject: 'Einladung zum Essen',
    greeting: 'Liebe Sara,',
    paragraphs: [
      {
        text: 'ich möchte dich gerne in meine neue Wohnung einladen.',
        point: null,
      },
      {
        text: 'Ich bin aufs Land gezogen, weil ich mehr Ruhe haben möchte. Außerdem ist die Luft hier besser.',
        point: 0,
      },
      {
        text: 'Meine neue Wohnung hat vier Zimmer und eine große Küche. Sie gefällt mir sehr gut.',
        point: 1,
      },
      {
        text: 'Hast du am nächsten Samstag Zeit? Ich möchte dich um 13 Uhr zum Mittagessen einladen.',
        point: 2,
      },
      {
        text: 'Wenn du möchtest, kannst du etwas zu trinken mitbringen. Ich werde das Essen vorbereiten.',
        point: 3,
      },
      {
        text: 'Ich freue mich, wenn du kommst.',
        point: null,
      },
    ],
    closing: 'Liebe Grüße',
    name: 'Maryam',
  },
  {
    task: 5,
    example: 1,
    subject: 'Neuigkeiten von der Arbeit',
    greeting: 'Lieber Herr Müller,',
    paragraphs: [
      {
        text: 'wie geht es Ihnen? Ich hoffe, dass Sie bald wieder gesund werden.',
        point: 3,
      },
      {
        text: 'In den letzten Tagen habe ich Ihre Arbeit übernommen. Ich habe E-Mails beantwortet und mit Kunden telefoniert.',
        point: 0,
      },
      {
        text: 'Es gibt auch eine Neuigkeit: Wir haben einen neuen Mitarbeiter. Er ist sehr nett und arbeitet gerne mit uns.',
        point: 1,
      },
      {
        text: 'Leider gibt es ein Problem mit dem Drucker, weil er nicht mehr funktioniert. Deshalb können wir keine Dokumente drucken.',
        point: 2,
      },
      {
        text: 'Sie müssen sich aber keine Sorgen machen. Wir kümmern uns darum.',
        point: null,
      },
      {
        text: 'Ich wünsche Ihnen gute Besserung!',
        point: 3,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Ahmad',
  },
  {
    task: 5,
    example: 2,
    subject: 'Informationen aus der Firma',
    greeting: 'Lieber Herr Müller,',
    paragraphs: [
      {
        text: 'ich hoffe, dass es Ihnen besser geht.',
        point: 3,
      },
      {
        text: 'Ich möchte Ihnen kurz erzählen, was bei uns passiert ist.',
        point: null,
      },
      {
        text: 'Zuerst habe ich Ihre Termine gemacht. Danach habe ich einige wichtige Dokumente vorbereitet. Außerdem habe ich mit unseren Kunden gesprochen.',
        point: 0,
      },
      {
        text: 'Unser Chef hat eine neue Mitarbeiterin eingestellt. Sie beginnt nächste Woche bei uns.',
        point: 1,
      },
      {
        text: 'Im Moment haben wir viel Arbeit, aber wir schaffen alles zusammen.',
        point: 2,
      },
      {
        text: 'Können Sie sich gut erholen? Ich hoffe, dass Sie bald wiederkommen können.',
        point: 3,
      },
    ],
    closing: 'Gute Besserung und viele Grüße!',
    name: 'Mohammed',
  },
  {
    task: 5,
    example: 3,
    subject: 'Wie geht es Ihnen?',
    greeting: 'Lieber Herr Müller,',
    paragraphs: [
      {
        text: 'wie geht es Ihnen? Ich hoffe, dass Sie nicht mehr so krank sind.',
        point: 3,
      },
      {
        text: 'Während Ihrer Krankheit habe ich Ihre Aufgaben gemacht. Ich habe Rechnungen kontrolliert und neue Bestellungen bearbeitet.',
        point: 0,
      },
      {
        text: 'Es gibt eine gute Nachricht: Unsere Firma bekommt nächste Woche zwei neue Computer.',
        point: 1,
      },
      {
        text: 'Leider haben wir auch ein kleines Problem. Ein Kunde hat seine Rechnung noch nicht bezahlt. Deshalb habe ich ihm eine E-Mail geschrieben.',
        point: 2,
      },
      {
        text: 'Wenn Sie wieder gesund sind, können wir darüber sprechen.',
        point: null,
      },
      {
        text: 'Bitte ruhen Sie sich gut aus. Sie sollen schnell wieder gesund werden!',
        point: 3,
      },
    ],
    closing: 'Viele Grüße',
    name: 'Sara',
  },
];

export const connectors = [
  'weil',
  'dass',
  'wenn',
  'obwohl',
  'damit',
  'deshalb',
  'außerdem',
  'aber',
  'ob',
  'danach',
  'zuerst',
];
export const modalVerbs = [
  'möchte',
  'möchten',
  'möchtest',
  'kann',
  'kannst',
  'können',
  'könnten',
  'könntest',
  'muss',
  'müssen',
  'darf',
  'dürfen',
  'soll',
  'sollen',
  'will',
  'wollen',
];
