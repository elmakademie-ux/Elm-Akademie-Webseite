"""
Politische Videoserie (6 Shorts, 9:16) nach den Vorgaben aus
"Claude_Code_Videoprompts_Deutschlandkritik.pdf" – kritische Analyse des Gesprächs
"Wir sind bereit, alles zu verlieren." (ungeskriptet, https://youtu.be/d5gOStU_gQ8).

Regeln: männliche Stimme (Piper "Thorsten"), Originalzitate exakt nach dem Transkript
(transkripte/ungeskriptet_d5gOStU_gQ8.md) mit Zeitmarke, Zitat / Zusammenfassung /
eigene Kritik getrennt, Zahlen nur mit Quelle im Bild.

Aufruf:  python3 sechs.py        -> out/01_… bis out/06_…
         python3 sechs.py 3      -> nur Video 3
"""
import sys

import render as r
from aussagen import DARK, RED, SLATE, TEAL, WARM, Q, S


def H(text, bg=DARK):
    """Hook / Leitfrage als große Karte (eigener Kommentar, kein Zitat)."""
    return dict(text=text, icons="", bg=bg, quote=text, source="")


def K(text, icons, bg=SLATE):
    """Zusammenfassung einer Interviewstelle (kein wörtliches Zitat)."""
    return S(text, icons, bg)


BIP = [(2018, 1.1), (2019, 1.0), (2020, -4.1), (2021, 3.9),
       (2022, 1.9), (2023, -1.0), (2024, 0.0), (2025, 0.2)]

VIDEOS = [
    dict(slug="01_wem_gehoert_deutschland", headline="Wem gehört Deutschland?", scenes=[
        H("Kann man Deutschland lieben, ohne deutsche Vorfahren zu haben?"),
        Q("03:48", "Mir blutet das Herz für Deutschland."),
        Q("06:05", "Man ist kein Nazi, wenn man dieses Land verteidigt."),
        K("Im Interview sagt Omid Mouazzen außerdem, seine Worte könnten ihn Kopf, Kragen und Karriere kosten. Er nehme das in Kauf, weil man Courage zeigen müsse.", "🎙️", WARM),
        S("Unsere Einordnung: Deutschlandliebe hängt nicht von der Abstammung ab. Omid selbst ist das beste Beispiel dafür.", "🇩🇪", TEAL),
        S("Menschen mit Migrationsgeschichte können sich diesem Land genauso verbunden fühlen wie alle anderen. Man kann seine Herkunft schätzen und Deutschland trotzdem Heimat nennen.", "🏠", TEAL),
        S("Aber dann muss das für alle gelten. Auch für Syrer und Afghanen, die er im selben Gespräch vor allem als Täter erwähnt.", "⚖️", RED),
        S("Patriotismus heißt auch, Menschenwürde, Demokratie und Gleichberechtigung zu verteidigen. Für jeden, nicht nur für die, die schon länger hier sind.", "📜", DARK),
        S("Und noch etwas: Dass jemand ein persönliches Risiko betont, macht seine Aussage nicht richtiger. Mut ersetzt keine Argumente.", "🧠", SLATE),
     ], cards=["Heimat entsteht durch Zugehörigkeit.", "Nicht durch Abstammung."],
     question="Wenn Deutschland unsere gemeinsame Heimat ist, warum sollte die Herkunft entscheiden, wer dieses Land lieben darf?"),

    dict(slug="02_generation_z_und_wehrpflicht", headline="Gen Z & Wehrpflicht", scenes=[
        H("Wer friedlich demonstriert, darf nicht mit Gewalttätern gleichgesetzt werden. Aber gilt das für alle?"),
        Q("12:10", "Wir dürfen nicht zulassen, dass wir die vermischen mit den Asozialen."),
        K("Im Interview unterscheidet Omid zwischen Schülern und Studenten, die zu Recht demonstrieren, und Randalierern. Dabei zählt er deutsche, ausländische und schutzsuchende Randalierer einzeln auf.", "🗂️", WARM),
        S("Unsere Einordnung: Die Trennung zwischen friedlichem Protest und Gewalt ist richtig. Gewalt ist abzulehnen, egal von wem und aus welcher politischen Richtung.", "✅", TEAL),
        S("Junge Menschen haben berechtigte Anliegen: Bildung, bezahlbarer Wohnraum, Ausbildung, Arbeitsplätze und Zukunftsperspektiven.", "🎓", TEAL),
        S("Aber das Wort asozial ersetzt keine Auseinandersetzung. Und für eine Straftat spielt es keine Rolle, ob jemand schutzsuchend ist.", "🏷️", RED),
        Q("10:09", "Wenn dann bitte ein richtiges Militär, wenn dann bitte richtige Berufssoldaten."),
        S("Wer die Wehrpflicht ablehnt, braucht eine konkrete Alternative. Berufssoldaten und Wehrpflichtige erfüllen unterschiedliche Aufgaben.", "🪖", SLATE),
        S("Und im selben Atemzug fragt er, ob junge Menschen für Trump, für Putin oder für die NATO sterben sollen. Die NATO ist aber ein Verteidigungsbündnis, in dem Deutschland Mitglied ist.", "🛡️", RED),
     ], cards=["Demonstrationsfreiheit gilt für alle Meinungen.", "Gewalt darf nicht nach Gesinnung bewertet werden."],
     question="Wer entscheidet eigentlich, welche Proteste legitim sind?"),

    dict(slug="03_niedergang_seit_2018", headline="Niedergang seit 2018?", scenes=[
        H("2018 ging es bergab? Das klingt eindeutig. Aber wo sind die Zahlen?"),
        Q("20:21", "2018 ging es dann offiziell bergab."),
        S("Das Statistische Bundesamt zeigt ein anderes Bild. 2018 und 2019 ist die Wirtschaft gewachsen. Den Einbruch 2020 brachte die Corona-Pandemie.", "", SLATE,
          bars=BIP, bars_title="Bruttoinlandsprodukt, preisbereinigt",
          bars_source="Veränderung zum Vorjahr · Destatis, PM 017/2026 und PM 303/2026"),
        S("Ab 2023 folgen Rückgang und Stagnation, nach Pandemie, Krieg in der Ukraine und Energiekrise. Ein einzelnes Jahr als Beginn des Niedergangs geben die Zahlen nicht her.", "", SLATE,
          bars=BIP, bars_title="Bruttoinlandsprodukt, preisbereinigt",
          bars_source="Veränderung zum Vorjahr · Destatis, PM 017/2026 und PM 303/2026"),
        S("Und Wachstum ist nicht alles: Industrieproduktion, Beschäftigung und Wettbewerbsfähigkeit muss man getrennt betrachten. Die Industrie hat nach Destatis drei Jahre in Folge verloren und 2026 erstmals wieder zugelegt.", "🏭", WARM),
        Q("24:38", "Wir haben das, was wir am besten konnten, uns verbieten lassen mit dem Verbrennerverbot."),
        S("Die EU-Regel von 2023 betrifft neue Autos ab 2035, nicht die Autos auf der Straße. Im Dezember 2025 hat die EU-Kommission vorgeschlagen, das Ziel von 100 auf 90 Prozent weniger CO2 zu senken.", "🇪🇺", DARK),
        S("Elektromobilität bedeutet nicht das Ende deutscher Ingenieurskunst. Die Frage ist, ob die deutschen Hersteller vorne mitfahren oder hinterher.", "🔋", TEAL),
        Q("1:17:49", "Um Umweltschutz zu betreiben, brauchen wir eins: Geld, wir brauchen eine starke Wirtschaft."),
        S("Richtig, aber kein Gegensatz. Eine starke Wirtschaft und Umweltschutz können sich gegenseitig stärken.", "🌱", TEAL),
     ], cards=["Industrielle Vergangenheit verteidigen?", "Oder technologische Zukunft gestalten?"],
     question="Warum sollte Deutschland nicht beides versuchen?"),

    dict(slug="04_kein_generalverdacht", headline="Kein Generalverdacht", scenes=[
        H("Wer eine Straftat begeht, muss Verantwortung übernehmen. Aber warum sollen Millionen andere deshalb unter Verdacht stehen?"),
        Q("39:08", "Jeder, der die deutschen Werte mit Füßen tritt, gehört abgeschoben."),
        S("Unsere Einordnung: Kriminalität muss konsequent verfolgt werden. Aber jeder Täter wird nach seinen eigenen Taten beurteilt. Seine Herkunft ist kein Beweis für die Schuld anderer.", "⚖️", TEAL),
        S("Abschiebungen richten sich nach dem Aufenthaltsgesetz und nach einer Entscheidung im Einzelfall. Nicht nach einem Gefühl, wer deutsche Werte achtet.", "🏛️", SLATE),
        K("Im Interview schildert Omid eine Pflegeschülerin aus Tunesien. Nicht straffällig, ruhiges Leben. Sie sei nachts abgeschoben worden. Das ist seine Schilderung, unabhängig belegt ist der Fall nicht.", "🏥", WARM),
        S("Wenn es so war, zeigt es genau das Problem harter Parolen: Sie treffen oft die, die man leicht findet, nicht die Gefährlichen.", "🚪", RED),
        Q("46:04", "Weihnachten ist Deutsch, ich feiere auch Weihnachten."),
        S("Weihnachten gehört zu deutschen Traditionen. Aber es ist kein Maßstab dafür, wer deutsch ist. Omid erzählt selbst, dass es in seiner Kindheit kein Weihnachten gab.", "🎄", SLATE),
        S("Man kann Deutschland lieben und muslimisch sein. Man kann Traditionen respektieren, ohne sie selbst zu feiern. Man kann Migration kritisch diskutieren und trotzdem Migranten respektieren.", "🤝", TEAL),
        Q("1:41:22", "Selbst wenn sie respektlos mir gegenüber waren, habe ich die Uniform immer [respektiert] und die gehört auch respektiert."),
        S("Respekt vor der Polizei ist richtig. Aber Omid will Beleidigungen bei Menschen mit Migrationsgeschichte so ahnden, wie es die Polizei in deren Herkunftsland täte, und nennt den Iran und die Türkei.", "👮", RED),
        S("Zur Demokratie gehören beide: Respekt vor der Polizei und Kontrolle staatlicher Macht. Und das gleiche Recht für alle.", "📜", DARK),
     ], cards=["Ein Täter ist ein Täter.", "Nicht eine ganze Herkunftsgruppe."],
     question="Wenn ein Mensch hier arbeitet, Verantwortung übernimmt und dieses Land liebt, warum sollte seine Herkunft entscheiden, ob er dazugehört?"),

    dict(slug="05_brandmauer_und_demokratie", headline="Brandmauer & Demokratie", scenes=[
        H("Wer Wähler respektiert, muss nicht jede Partei unterstützen, die sie gewählt haben."),
        Q("1:11:35", "Ich bin kein AfD-Wähler, aber es ist 30, 40 Prozent der Wählerstimmen zu ignorieren. Verdammt noch mal, es sind freie Wahlen."),
        S("Unsere Einordnung: Wähler verdienen Respekt, egal wie sie wählen. Man kann die AfD politisch kritisieren und ihre Wähler trotzdem ernst nehmen.", "🗳️", TEAL),
        S("Aber eine Wahl verpflichtet keine andere Partei zu einer Koalition. Miteinander reden und miteinander regieren sind zwei verschiedene Dinge.", "🤝", SLATE),
        S("Ignoriert werden die Stimmen auch nicht: Die gewählten Abgeordneten sitzen im Parlament, reden und stimmen ab.", "🏛️", DARK),
        S("Und das Paradox: Omid sagt selbst, er wählt die AfD nicht. Aber andere Parteien sollen mit ihr zusammenarbeiten?", "🔁", RED),
        Q("2:08:00", "Ich finde, eine Nation muss zunächst wie ein Wirtschaftsunternehmen geführt werden."),
        S("Ein Unternehmen verfolgt wirtschaftliche Ziele. Ein demokratischer Staat muss die Rechte aller Menschen schützen, auch derer, die nichts zum Gewinn beitragen.", "💼", WARM),
        S("Fachleute sind wichtig. Aber Gewaltenteilung, demokratische Kontrolle und freie Wahlen sind nicht verhandelbar. Bürger sind keine Angestellten.", "⚖️", TEAL),
     ], cards=["Demokratie heißt nicht, dass alle miteinander regieren.", "Sie heißt, die Spielregeln zu respektieren."],
     question="Brandmauer: Widerspruch oder demokratische Entscheidung?"),

    dict(slug="06_deutschland_zusammenbringen", headline="Wirklich alle?", scenes=[
        H("Wer gehört zu diesem gemeinsamen Deutschland?"),
        Q("1:55:44", "Ich sehe die Ebbe, aber ich sehe keine Flut."),
        Q("2:37:58", "Wir geben nicht uns die Hand, sondern wir geben Deutschland die Hand."),
        K("Angekündigt wird im Interview eine Großveranstaltung in Berlin im Frühjahr 2027, idealerweise am Reichstag. Bestätigt ist bisher nur die Ankündigung.", "📣", WARM),
        K("Als Zielgruppe heißt es im Gespräch: Menschen, die deutsche Werte, was auch immer das sind, für wichtig halten. Und an anderer Stelle: Ich habe keine Lösung.", "❓", WARM),
        S("Unsere Einordnung: Eine Großveranstaltung schafft Aufmerksamkeit. Aber sie löst keine Probleme, solange es kein Programm gibt.", "🎤", SLATE),
        S("Junge Menschen brauchen konkrete Antworten: Bildung, Wohnraum, Ausbildung, Arbeitsplätze.", "🎓", TEAL),
        S("Zusammenhalt entsteht nicht, wenn Menschen mit derselben Meinung zusammenkommen. Er entsteht, wenn unterschiedliche Perspektiven Platz haben, mit und ohne Migrationsgeschichte.", "🤝", TEAL),
        S("Wer Deutschland die Hand geben will, muss auch die Hand derer nehmen, die anders glauben, anders aussehen oder anders wählen.", "✋", DARK),
     ], cards=["Patriotismus ist keine Eintrittskarte.", "Zugehörigkeit gilt für alle."],
     question="Ist die ausgestreckte Hand wirklich für alle gedacht, auch für andere Herkunft, Religion oder Meinung?"),
]


def setup(v):
    r.OUT_NAME = f"out/{v['slug']}"
    r.HEADLINE = v["headline"]
    r.HEADLINE_TAIL = ""
    r.LENGTH_SCALE = 1.0
    r.CARD_SIZE = 64
    r.VOCAB = []
    r.INTRO_CLIP = None
    r.VOICE_MODEL = None           # Standard: männliche Stimme "Thorsten"
    r.BG_IMAGES = sorted((r.ROOT / "bilder_omid").glob("omid_*.png"))
    r.SCENES = v["scenes"]
    r.FINAL_CARDS = v["cards"]
    r.FINAL_VOICE = list(v["cards"])
    r.QUESTION = (v["question"], "Schreibt es in die Kommentare.")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    pick = [int(a) for a in args] or range(1, len(VIDEOS) + 1)
    for n in pick:
        v = VIDEOS[n - 1]
        print(f"\n=== {n}/{len(VIDEOS)} {v['slug']}", flush=True)
        setup(v)
        r.main()
