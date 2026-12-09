# RZG: Frankreich-Nacharbeit und Napoleon (8. Klasse Bez)

## Bestehendes Thema Frankreich

Alle 16 schulischen Lernziele einschliesslich Wortlaut und Reihenfolge bleiben unverändert. Die Ergänzung «Prüfungswerkstatt» erklärt Antwortaufbau, Bildbeschreibung und Deutung, Merkantilismus mit beschrifteten Warenwegen, Gewaltentrennung, Ursachen und Folgen sowie quellenbezogene Vergleiche. Zehn zusätzliche Übungen trainieren diese Fähigkeiten.

Die neue, zuerst angezeigte Probeprüfung `frankreich-schulstil-41` hat wie der zurückgegebene Test elf Aufgaben mit insgesamt 41 Punkten. Sie verwendet eigene Formulierungen, eine eigene schematische Ständeskizze und einen neuen Gegenwartsfall. Jede offene Aufgabe hat ein Bewertungsraster mit genau passender Punktesumme. Die zwei bisherigen Prüfungen bleiben als zusätzliche Übung erhalten. Dossier, neue Probeprüfung und Musterlösungen liegen bei den Materialien.

Die persönliche Prüfung mit Namen, Handschrift, Note und Lehrerkommentaren wird nicht veröffentlicht. Ebenso bleibt die individuelle Rückmeldung separat. Die öffentlichen Ergänzungen enthalten allgemeine, eigenständig formulierte Lernhilfen.

## Neues Thema Napoleon

`rzg-napoleon` ist RZG, 8. Klasse, Bez. Grundlage ist das im Chat bereitgestellte Napoleon-Dossier (sechs Scan-Seiten, zehn Original-Dossierseiten, 32 Aufträge). Ein separates schulisches Lernzielblatt liegt nicht vor. Daher stehen in Index und Inhalt ausdrücklich `lernzielBasis: "selbst-formuliert"` und sichtbare Hinweise zur Ableitung. Die zwölf Ziele decken alle 32 Aufträge ab; die Kapitel nennen die Auftragsnummern.

Enthalten sind 13 Kapitel einschliesslich Chronologie, 24 zusätzliche Karten, 28 Übungen und eine 40-Punkte-Probeprüfung. Die Lernzielkarten kommen in der App zusätzlich hinzu. Eigene beschriftete Skizzen zeigen Zeitfolge, Rechte und Macht sowie Ursache/Mittel/Ziel/Nebenwirkungen der Kontinentalsperre. Druckmaterial umfasst Lerndossier, Übungsblätter, Probeprüfung und Lösungen.

## Fachliche Berichtigungen gegenüber ungesicherten Notizen

- Die Sphinx-Nase fehlte vor Napoleons Ägyptenfeldzug; die Abschussgeschichte ist ein Mythos.
- Code Civil: einheitliches Zivilrecht und Eigentumsschutz; keine volle rechtliche Gleichheit von Frauen und Männern.
- Kaisertum rechtlich ab 18. Mai 1804; Krönung am 2. Dezember 1804. Erbliche, autoritäre Monarchie statt einer Gleichsetzung mit freiheitlicher Demokratie.
- Code Civil (März 1804) vor der Krönung (Dezember 1804). Reichsumordnung 1803 und Reichsende 1806 trennen.
- Deutsche Staaten hatten unterschiedliche Bündnisse. Keine pauschale Einheit «Deutschland» im Koalitionskrieg 1805.
- Auflösung der zivilen Ehe mit Joséphine bereits im Dezember 1809; neue Heirat 1810, Sohn 1811.
- Russlandverluste: Versorgung, Krankheiten und Kämpfe bereits vor der Winterkälte. Keine ungesicherte einzige Rückkehrerzahl als Lernziel festschreiben; Brand Moskaus differenziert behandeln.
- Leere Dossierantworten sind nicht als nachgewiesene Wissensfehler zu werten.

Fachquellen stehen mit URLs im Napoleon-Inhalt und im abschliessenden Kapitel: Fondation Napoléon, Assemblée nationale, National Army Museum, Historisches Lexikon der Schweiz und German Historical Institute.

## Reproduzieren und prüfen

PDFs: `python3 tools/build_rzg_frankreich.py` (benötigt ReportLab, svglib und DejaVu-Schriften). Danach PDFs rendern und Seitenaufteilung visuell prüfen. Die Vorlagen enthalten keine persönlichen Prüfungsdaten.

Inhalt: `python3 tools/validate.py --fix` und `node tools/test_rzg_frankreich_napoleon.cjs`. Der neue Test prüft unter anderem die unveränderten ursprünglichen Ziele, die Abdeckung aller abgeleiteten Ziele, Punktesummen, echte App-Darstellung und Korrekturlogik.
