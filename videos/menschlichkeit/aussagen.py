"""
Serie: Kritik an Aussagen von Omid Mouazzen im Podcast "ungeskriptet"
("Wir sind bereit, alles zu verlieren.", https://youtu.be/d5gOStU_gQ8).

Ein Kurzvideo (9:16) pro Aussage: Zitat-Karte mit Zeitmarke, danach Kritik
an Widersprüchen, Pauschalisierungen und doppelten Maßstäben. Frauenstimme,
ohne Deutschlern-Teil. Zitate sind mit dem Transkript abgeglichen
(transkripte/ungeskriptet_d5gOStU_gQ8.md).

Aufruf:  python3 aussagen.py            -> alle Videos nach aussagen/
         python3 aussagen.py 3 7        -> nur Video 3 und 7
         python3 aussagen.py --preview 3
"""
import sys

import render as r
from massstaebe import voice_model

DARK = ((20, 34, 64), (6, 10, 22))
RED = ((60, 18, 24), (16, 4, 6))
TEAL = ((14, 52, 70), (4, 14, 22))
WARM = ((44, 36, 22), (14, 10, 6))
SLATE = ((30, 40, 58), (8, 12, 20))


def S(text, icons, bg=DARK, **kw):
    return dict(text=text, say=text.replace("Mouazzen", "Muazzen"), icons=icons, bg=bg, **kw)


def Q(zeit, zitat):
    """Einstieg: Zitat-Karte, gesprochen als 'Omid Mouazzen sagt: ...'."""
    return dict(text=f"Omid Mouazzen sagt: {zitat}", say=f"Omid Muazzen sagt: {zitat}",
                icons="", bg=SLATE, quote=f"„{zitat}“",
                source=f"Omid Mouazzen · ungeskriptet [{zeit}]")


VIDEOS = [
    dict(slug="01_mut_oder_marketing", headline="Mut oder Marketing?", scenes=[
        Q("03:07", "Das, was ich sagen werde, kann mich vielleicht auch Kopf, Kragen und Karriere kosten, aber es ist mir egal."),
        S("Ehrlich? Er sitzt als einer der größten YouTuber Deutschlands in einem der größten Podcasts und spricht fast drei Stunden ungestört.", "🎙️", WARM),
        S("Das ist kein Risiko. Das ist Reichweite.", "📈"),
        S("Das echte Risiko tragen andere: die Syrer und Afghanen, über die er spricht.", "⚠️", RED),
        S("Sie lesen am nächsten Tag in den Kommentaren, was seine Zuschauer aus seinen Worten machen.", "💬", RED),
        S("Mutig wäre es, dem eigenen Publikum zu widersprechen. Nicht, ihm nach dem Mund zu reden.", "🦁", TEAL),
     ], cards=["Courage heißt: für die Schwächeren einstehen.", "Nicht gegen sie."],
     question="Was ist für euch echter Mut?"),

    dict(slug="02_wer_gehoert_dazu", headline="Wer gehört dazu?", scenes=[
        Q("03:48", "Mir blutet das Herz für Deutschland."),
        S("Dann zählt er auf, wem dieses Land gehört: Türken, Italiener, Polen, Russen, Albaner, Osteuropäer.", "🧩", WARM),
        S("Auffällig ist, wer in dieser Liste fehlt: Syrer und Afghanen.", "❓", RED),
        S("Die kommen in seinem Gespräch vor allem dann vor, wenn es um Verbrechen geht.", "🗞️", RED),
        S("Dabei wurde früher genau so über Türken und Italiener geredet. Heute zählt er sie stolz zu Deutschland.", "🔁", SLATE),
        S("Wer vergisst, dass die Gastarbeiter von gestern auch einmal die Fremden waren, wiederholt dieselbe Ausgrenzung. Nur mit neuen Namen.", "🪞", DARK),
     ], cards=["Heimat ist kein Clubausweis für die, die früher da waren."],
     question="Wer gehört für euch dazu?"),

    dict(slug="03_kein_nazi_aber", headline="„Kein Nazi, aber …“", scenes=[
        Q("06:05", "Man ist kein Nazi, wenn man dieses Land verteidigt."),
        S("Stimmt. Aber das hat auch niemand behauptet.", "🤷", SLATE),
        S("Niemand wird kritisiert, weil er Deutschland liebt.", "❤️", TEAL),
        S("Kritisiert wird, wer Verbrechen nach Nationalität sortiert. Das ist ein Unterschied.", "⚖️", RED),
        S("Der Satz: Ich bin kein Nazi, aber, ist eine Schutzbehauptung. Er soll jede Kritik schon vorher entwerten.", "🛡️", DARK),
        S("Wer seine Aussagen für richtig hält, braucht keinen Freifahrtschein. Er muss sie begründen.", "📝", WARM),
     ], cards=["Kritik ist kein Nazi-Vorwurf.", "Kritik ist Demokratie."],
     question="Was meint ihr?"),

    dict(slug="04_gewalt_hat_keinen_pass", headline="Gewalt hat keinen Pass", scenes=[
        Q("12:10", "Wir dürfen nicht zulassen, dass wir die vermischen mit den Asozialen."),
        S("Schüler und Studenten von Randalierern trennen? Richtig. Da hat er recht.", "✅", TEAL),
        S("Aber dann sortiert er weiter: deutsche Asoziale, ausländische Asoziale und die, die erst seit ein paar Jahren hier sind, schutzsuchend.", "🗂️", RED),
        S("Warum muss bei einer eingeschlagenen Scheibe erwähnt werden, wer schutzsuchend ist? Für die Tat spielt das keine Rolle.", "🪟", RED),
        S("Und Asoziale ist kein Argument, sondern ein Etikett. Wer Menschen so nennt, will nicht verstehen, sondern abstempeln.", "🏷️", DARK),
        S("Wer Gewalt verurteilt, braucht dafür keine Herkunftsliste.", "🛑", SLATE),
     ], cards=["Straftat ist Straftat.", "Egal, woher jemand kommt."],
     question="Was meint ihr?"),

    dict(slug="05_verteidigen_aber_wer", headline="Verteidigen – aber wer?", scenes=[
        Q("10:09", "Wenn dann bitte ein richtiges Militär, wenn dann bitte richtige Berufssoldaten."),
        S("Gleichzeitig sagt er: Man muss dieses Land verteidigen und für Deutschland aufstehen.", "🇩🇪", SLATE),
        S("Verteidigen ja, aber bitte die anderen? Auch Berufssoldaten sind Söhne und Töchter dieses Landes.", "🪖", WARM),
        S("Und dann fragt er: Wofür sollen sie sterben? Für Trump, für Putin, für die NATO?", "❓", RED),
        S("Putin und die NATO in einem Atemzug. Das ist kein kleiner Ausrutscher.", "⚠️", RED),
        S("Die NATO ist ein Verteidigungsbündnis, in dem Deutschland Mitglied ist. Putin führt einen Angriffskrieg gegen die Ukraine.", "🛡️", DARK),
     ], cards=["Wer Deutschland verteidigen will,", "muss wissen, gegen wen."],
     question="Was meint ihr?"),

    dict(slug="06_bergab_seit_2018", headline="Bergab seit 2018?", scenes=[
        Q("20:21", "2018 ging es dann offiziell bergab."),
        S("Davor seien Themen aufgekommen, die niemals Beachtung finden dürften. Welche Themen? Das sagt er nicht.", "🤐", SLATE),
        S("Was danach wirklich passiert ist: eine Pandemie, ein Krieg in Europa, eine Energiekrise.", "🌍", RED),
        S("Das waren Schocks von außen. Keine Folge von Luxusproblemen.", "💥", RED),
        S("Wer einen Absturz beschreibt, ohne Ursachen zu nennen, liefert keine Analyse. Er liefert ein Gefühl.", "📉", DARK),
        S("Und ein Gefühl lässt sich leicht auf Sündenböcke umlenken.", "🎯", WARM),
     ], cards=["Fakten statt Stimmung."],
     question="Was meint ihr?"),

    dict(slug="07_schuld_ist_bruessel", headline="Schuld ist Brüssel?", scenes=[
        Q("24:38", "Wir haben das, was wir am besten konnten, uns verbieten lassen mit dem Verbrennerverbot."),
        S("Schuld sind für ihn Brüssel, piepende Autos und Deckel an Flaschen.", "🇪🇺", SLATE),
        S("Aber die Elektromobilität haben deutsche Hersteller jahrelang selbst verschlafen. Das hat ihnen keine EU verboten.", "🔌", WARM),
        S("Und beim Dieselskandal hat nicht Brüssel betrogen.", "🚗", RED),
        S("Ausgerechnet ein Auto-YouTuber, der mit dieser Branche groß geworden ist, schiebt die Verantwortung nach außen.", "🎬", DARK),
        S("Wer nur Brüssel beschuldigt, muss selbst nichts ändern.", "🙈", RED),
     ], cards=["Ehrliche Kritik fängt bei den eigenen Fehlern an."],
     question="Was meint ihr?"),

    dict(slug="08_erst_geld_dann_umwelt", headline="Erst Geld, dann Umwelt?", scenes=[
        Q("1:17:49", "Um Umweltschutz zu betreiben, brauchen wir eins: Geld, wir brauchen eine starke Wirtschaft."),
        S("Klingt logisch. Aber es gilt auch umgekehrt.", "🔄", SLATE),
        S("Hitzewellen, Dürren und Fluten kosten jedes Jahr Milliarden.", "🌊", RED),
        S("Er sagt selbst, andere hätten beim Umweltschutz ein stärkeres Empfinden als er.", "🤷", WARM),
        S("Wer Umweltschutz erst bezahlen will, wenn die Wirtschaft brummt, wird ihn nie bezahlen. Es gibt immer einen Grund zu warten.", "⏳", DARK),
        S("Und die Rechnung bezahlt dann die Generation Z, die er angeblich so unterstützt.", "🧾", RED),
     ], cards=["Eine starke Wirtschaft braucht eine bewohnbare Welt."],
     question="Was meint ihr?"),

    dict(slug="09_abschieben_nach_gefuehl", headline="Abschieben nach Gefühl?", scenes=[
        Q("39:08", "Jeder, der die deutschen Werte mit Füßen tritt, gehört abgeschoben."),
        S("Ohne Wenn und Aber, sagt er. Aber wer entscheidet, was deutsche Werte sind? Omid? Ein Beamter? Ein Gefühl?", "❓", SLATE),
        S("Und was ist mit Deutschen, die diese Werte mit Füßen treten? Die kann man nicht abschieben.", "🇩🇪", RED),
        S("Also gilt seine Regel nur für eine Gruppe. Gleiche Tat, andere Strafe, je nach Pass.", "⚖️", RED),
        S("Genau das ist ein doppelter Maßstab.", "✌️", DARK),
        S("Im Rechtsstaat entscheiden Gesetze und Gerichte. Nicht Werte ohne Definition.", "🏛️", TEAL),
     ], cards=["Gleiches Recht für alle.", "Keine Werte-Tests für manche."],
     question="Was meint ihr?"),

    dict(slug="10_die_harte_hand", headline="Die harte Hand", scenes=[
        Q("38:05", "Nicht straffällig, ruhiges Leben, macht einen Job, den viele in diesem Land nicht mehr machen wollen."),
        S("So beschreibt er eine Pflegeschülerin aus Tunesien. Um vier Uhr morgens wurde sie abgeschoben.", "🏥", SLATE),
        S("Eine bittere Geschichte. Und sie zeigt genau das Problem seiner eigenen Forderung.", "💔", RED),
        S("Denn im selben Atemzug ruft er: Wir müssen mit ganz harter Hand durchgreifen.", "✊", RED),
        S("Aber die harte Hand trifft nicht zuerst die Gefährlichen. Sie trifft die, die man leicht findet: die Pflegeschülerin mit fester Adresse.", "🚪", DARK),
        S("Wer mehr Härte fordert, bekommt mehr solche Fälle. Das ist das Paradox.", "🔁", WARM),
     ], cards=["Weniger Parolen.", "Mehr Rechtsstaat."],
     question="Was meint ihr?"),

    dict(slug="11_weihnachten_ist_deutsch", headline="Weihnachten = deutsch?", scenes=[
        Q("46:04", "Weihnachten ist Deutsch, ich feiere auch Weihnachten."),
        S("Ostern und Weihnachten, das seien deutsche Werte, sagt er.", "🎄", SLATE),
        S("Kurz danach erzählt er: In seiner eigenen Kindheit gab es kein Weihnachten. Keinen Baum, keine Geschenke.", "🎁", WARM),
        S("War der kleine Omid deshalb weniger deutsch? Nach seinem eigenen Maßstab schon.", "🧒", RED),
        S("Millionen Muslime, Juden und Atheisten in Deutschland feiern kein Weihnachten. Sind sie Deutsche zweiter Klasse?", "❓", RED),
        S("Deutsche Werte sind Menschenwürde, Gleichberechtigung, Religionsfreiheit. Kein Tannenbaum.", "📜", TEAL),
     ], cards=["Deutsch sein steht im Grundgesetz.", "Nicht im Festkalender."],
     question="Was meint ihr?"),

    dict(slug="12_polizei_wie_im_iran", headline="Polizei wie im Iran?", scenes=[
        Q("1:41:22", "Selbst wenn sie respektlos mir gegenüber waren, habe ich die Uniform immer [respektiert] und die gehört auch respektiert."),
        S("Da stimmen wir zu. Respekt vor der Polizei ist richtig.", "👮", TEAL),
        S("Aber dann sagt er: Wer Polizisten beleidigt, bei dem würde er das gleiche Maß ansetzen wie die Polizei in dessen Herkunftsland.", "⚠️", RED),
        S("Als Beispiel nennt er den Iran und die Türkei.", "🌍", RED),
        S("Im Iran hat die Polizei Demonstrantinnen geschlagen, verhaftet und getötet. Und das soll unser Maßstab werden?", "🚨", RED),
        S("Und nur für Menschen mit Herkunftsland? Der Deutsche bekommt deutsches Recht, der Migrant die Methoden seiner Herkunft?", "⚖️", DARK),
        S("Das ist das Gegenteil von deutschen Werten. Das ist Rechtsstaat für die einen und Willkür für die anderen.", "🏛️", SLATE),
     ], cards=["Respekt vor der Polizei heißt Respekt vor dem Rechtsstaat.", "Für alle."],
     question="Was meint ihr?"),

    dict(slug="13_stimmen_ignoriert", headline="Stimmen ignoriert?", scenes=[
        Q("1:11:35", "Ich bin kein AfD-Wähler, aber es ist 30, 40 Prozent der Wählerstimmen zu ignorieren. Verdammt noch mal, es sind freie Wahlen."),
        S("Gemeint ist die Brandmauer zur AfD. Erstens: Bei der Bundestagswahl 2025 lag die AfD bei rund 20 Prozent. Nicht bei 30 oder 40.", "🗳️", SLATE),
        S("Zweitens: Ignoriert werden diese Stimmen nicht. Die Abgeordneten sitzen im Parlament, reden und stimmen ab.", "🏛️", DARK),
        S("Keine Koalition mit einer Partei einzugehen, ist kein Ignorieren. Das ist das Recht jeder Partei.", "🤝", TEAL),
        S("Und das Paradox: Er sagt selbst, er ist kein AfD-Wähler. Aber die anderen sollen mit ihr regieren?", "🔁", RED),
     ], cards=["Mitregieren ist kein Anspruch.", "Mehrheiten muss man gewinnen."],
     question="Was meint ihr?"),

    dict(slug="14_land_wie_firma", headline="Land wie eine Firma?", scenes=[
        Q("2:08:00", "Ich finde, eine Nation muss zunächst wie ein Wirtschaftsunternehmen geführt werden."),
        S("Und weiter: Wer sich um Umwelt oder Kultur kümmert, kann nicht Chef sein. Ein Unternehmen kann nur ein Unternehmer führen.", "💼", SLATE),
        S("Ein Unternehmen hat Chefs und Angestellte. Wer nicht passt, wird entlassen.", "📦", RED),
        S("Eine Demokratie hat Bürger. Die kann man nicht entlassen.", "🗳️", TEAL),
        S("In einer Firma zählt, wer mehr Kapital hat. In einer Demokratie zählt jede Stimme gleich.", "⚖️", DARK),
        S("Wer den Staat wie eine Firma denkt, denkt Menschen als Kostenfaktor. Und Kostenfaktoren werden aussortiert.", "✂️", RED),
     ], cards=["Ein Land ist kein Konzern.", "Menschen sind keine Kostenstellen."],
     question="Was meint ihr?"),

    dict(slug="15_der_winter_naht", headline="Der Winter naht?", scenes=[
        Q("1:55:44", "Ich sehe die Ebbe, aber ich sehe keine Flut."),
        S("Und weiter: Der Winter naht, und es wird ein sehr langer, sehr kalter Winter.", "❄️", SLATE),
        S("Das ist Game of Thrones, keine Politik. Er sagt selbst, dass er die Serie gerade wieder schaut.", "📺", WARM),
        S("Untergangsstimmung ist bequem. Wer nur Katastrophen sieht, muss keine Lösungen vorlegen.", "🌧️", DARK),
        S("Und Angst ist das beste Werkzeug für alle, die Sündenböcke suchen.", "🎯", RED),
        S("Wer Menschen bewegen will, sollte nicht nur den Winter beschwören, sondern sagen, wie der Frühling aussehen soll.", "🌱", TEAL),
     ], cards=["Angst ist kein Programm."],
     question="Was meint ihr?"),

    dict(slug="16_welches_deutschland", headline="Welches Deutschland?", scenes=[
        Q("2:37:58", "Wir geben nicht uns die Hand, sondern wir geben Deutschland die Hand."),
        S("Ein schönes Bild. Aber wer ist dieses Deutschland, dem man die Hand gibt?", "🤝", SLATE),
        S("Nach fast drei Stunden Gespräch ist klar: Nicht alle sind gemeint.", "🚪", RED),
        S("Syrer und Afghanen kamen vor allem als Täter vor. Ihre Ärzte und Ingenieure nur als Ausnahme.", "🗞️", RED),
        S("Und junge Männer mit Vollbart standen unter Generalverdacht.", "🧔", DARK),
        S("Eine Hand, die nur manchen gereicht wird, ist keine Hand für Deutschland. Sie ist eine Hand für einen Teil davon.", "✋", WARM),
     ], cards=["Wer Deutschland die Hand gibt,", "muss allen die Hand geben."],
     question="Was meint ihr?"),

    dict(slug="17_buehne_ohne_programm", headline="Bühne ohne Programm", scenes=[
        Q("2:38:08", "Eine Großveranstaltung in Berlin im Frühjahr 2027 mit vereinten Kräften."),
        S("Am liebsten am Reichstag, sagen Omid und Ben.", "🏛️", SLATE),
        S("Wofür genau? Nach fast drei Stunden gibt es viel Wut, aber kein Programm.", "❓", WARM),
        S("Mehr Abschiebungen, weniger Brüssel, Staat wie eine Firma. Das ist kein Konzept. Das ist eine Stimmung.", "🌫️", DARK),
        S("Am Reichstag haben 2020 Demonstranten versucht, die Treppe zu stürmen. Wer dort auftreten will, muss genau sagen, wer mitläuft und wer nicht.", "⚠️", RED),
        S("Wer auf einer Bühne Verbrechen nach Nationalität sortiert, bekommt genau das Publikum, das so denkt.", "📣", RED),
     ], cards=["Erst Inhalte.", "Dann die Bühne."],
     question="Was meint ihr?"),

    dict(slug="18_guter_mensch", headline="Ein guter Mensch?", scenes=[
        Q("2:39:58", "Versuche immer ein guter Mensch zu bleiben."),
        S("Ein schöner Satz zum Schluss.", "🕊️", TEAL),
        S("Aber derselbe Omid spricht von Asozialen und von 25-Jährigen mit Vollbart, die angeblich 16 sind.", "🏷️", RED),
        S("Und bei Verbrechen nennt er zuerst die Nationalität.", "🗞️", RED),
        S("Ein guter Mensch beurteilt andere nach ihren Taten. Nicht nach Bart, Pass oder Herkunft.", "⚖️", DARK),
        S("Er selbst war mit seiner Familie im Asylheim. Er sagt, er ist diesem Land dankbar.", "🏠", WARM),
        S("Dann sollte er den Menschen, die heute dort leben, dieselbe Chance geben, die er bekommen hat.", "🤝", TEAL),
     ], cards=["Gut sein heißt: anderen die Chance geben,", "die man selbst bekommen hat."],
     question="Was meint ihr?"),

    dict(slug="19_der_bart_test", headline="Der Bart-Test", scenes=[
        Q("39:16", "Priorität Frauen, Familien, Kinder. Nicht die 25-Jährigen mit Vollbart, die angeblich 16 Jahre alt sind."),
        S("Im nächsten Satz sagt er: Ich bin selbst Ausländer. Ich war mit meiner Familie im Asylheim.", "🏠", WARM),
        S("Ein Bart sagt nichts über Alter, Schutzbedarf oder Charakter.", "🧔", SLATE),
        S("Genau so funktioniert Rassismus: Man schließt vom Aussehen auf den Menschen.", "⚠️", RED),
        S("Junge Männer fliehen oft gerade deshalb, weil sie verfolgt oder in einen Krieg gezwungen werden sollen.", "🏃", DARK),
        S("Asyl ist ein Recht für Verfolgte. Nicht nur für die, die uns sympathisch aussehen.", "📜", TEAL),
     ], cards=["Schutz hängt an Verfolgung.", "Nicht am Bart."],
     question="Was meint ihr?"),
]


def setup(v):
    r.OUT_NAME = f"aussagen/{v['slug']}"
    r.HEADLINE = v["headline"]
    r.HEADLINE_TAIL = ""
    r.LENGTH_SCALE = 0.95
    r.CARD_SIZE = 70
    r.VOCAB = []
    r.INTRO_CLIP = None
    r.SCENES = v["scenes"]
    r.FINAL_CARDS = v["cards"]
    r.FINAL_VOICE = list(v["cards"])
    r.QUESTION = (v["question"], "Schreibt es in die Kommentare.")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    pick = [int(a) for a in args] or range(1, len(VIDEOS) + 1)
    r.VOICE_MODEL = voice_model()
    for n in pick:
        v = VIDEOS[n - 1]
        print(f"\n=== {n:02d}/{len(VIDEOS)} {v['slug']}", flush=True)
        setup(v)
        r.main()
