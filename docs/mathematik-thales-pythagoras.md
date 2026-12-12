# Ein gemeinsames Mathematik-Thema

Unter Mathematik steht einmal **Thales und Pythagoras** als Kapitel 2 von Mathematik 2. Die gemeinsame Inhaltsdatei ist `content/themen/mathe-pythagoras.json` mit 11 Lernzielen, 14 Kapiteln, 106 Übungen, 35 digitalen Karten inklusive Lernzielkarten, acht Simulator-Stationen und fünf Prüfungen. Das zusätzliche Grundlagen-PDF bleibt unter Material verfügbar.

Die elf Lernziele decken die acht früheren Grundlagenziele ab. Zusätzliche Beispiele und Hinweise zu typischen Fehlern sind in die passenden Kapitel eingefügt. Alle bisherigen Übungen und Prüfungen behalten ihre IDs; ergänzte Grundlagenkarten erhalten eigene IDs.

`#/t/mathe-pythagoras` bleibt der dauerhafte Einstieg. Die früheren Links unter `#/t/mathe2-thales-pythagoras` werden anhand von `themenAliase` im Index weitergeleitet. Kapitel und Übungsfilter werden dabei auf die entsprechenden gemeinsamen Lernziele abgebildet. Der Grundlagen-Prüfungslink führt weiterhin zur gleichen Prüfung.

Beim Laden des Index werden lokale Übungsergebnisse, Kartenstände und Prüfungsversuche einmalig in das gemeinsame Thema übertragen. Die ursprünglichen Browserdaten bleiben als Rücklage bestehen. Bei zusammengeführten Lernzielkarten wird der höhere Kartenstand übernommen; eine einmalige Markierung verhindert, dass spätere Lernfortschritte erneut überschrieben werden.

Die neue Regression `node tools/test_topic_consolidation.cjs` prüft einen einzigen Themeneintrag, den vollständigen Aufgaben- und Prüfungsbestand, eindeutige IDs, alte Kapitel- und Prüfungslinks sowie die einmalige Fortschrittsübernahme. Der vorhandene Mathematik-Test prüft weiterhin die ursprünglichen Grundlagenrechnungen innerhalb des gemeinsamen Themas.
