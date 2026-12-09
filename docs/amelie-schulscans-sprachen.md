# Aktuelle Sprachunterlagen: Double Decker 3 und dis donc! 5

Die beiden im Chat bereitgestellten Scans bestätigen Double Decker **3**, Units **2 Music** und **3 Sports**, sowie dis donc! **5**, Unité **2 Drôle de famille**. Das bestehende Training bleibt erhalten; neue Pakete kennzeichnen ausdrücklich die Auswahl aus den Schulunterlagen.

## Wortpakete

- Französisch: 55 Wort- und Satzpaare aus Vocabulaire / Vocabulaire plus, Buchseiten 72–73. Vier Pakete: Familie, Personen vorstellen, Steckbrief und Sprachen, Vocabulaire plus. Der Zusatzwortschatz ist getrennt; aus den Scans wird kein verbindlicher Prüfungsumfang abgeleitet.
- Englisch: 105 Wort- und Satzpaare aus den sichtbaren Music-/Sports-Seiten. Sechs Pakete: Instrumente, Musik beschreiben einschliesslich Musikarten und Instrumentenfamilien, Mehrzahl, Sport und Ausrüstung, über Sport sprechen, Vergangenheit. Keine vollständige offizielle Unit-Wortliste behaupten.

In jedem neuen Paket hält `quelle` die sichtbaren Scan- und gegebenenfalls Buchseiten fest. `schulmaterial: true` und ein eigener `hinweis` unterscheiden diese Auswahl von den früheren eigenen Übungswörtern. Die Originalscans mit persönlichen Angaben sowie Buchgeschichten, Liedtexte und Verlagsillustrationen werden nicht ins öffentliche Repository kopiert.

## Auswahl und Korrektur

Der neue Einstieg «Aus deinen Schulunterlagen» führt zu den aktuellen Units. Bei Auswahl einer Unit stehen passende selbst importierte Listen zuerst, danach Schulscan-Pakete, danach allgemeines Unit-Training. Alte Paket- und Wort-IDs sowie die bisherigen Speicher-Schlüssel bleiben erhalten.

Bei statischen Wortpaaren sind nun `deAlternatives` für den Rückweg Fremdsprache → Deutsch möglich, z. B. «la fille» → «die Tochter» oder «das Mädchen». Französische Alternativformen wie mère/maman oder père/papa sind beim Hinweg hinterlegt. Artikel und Akzente bleiben für das Schreiben relevant. Die vorhandene Normalisierung akzeptiert œ/oe und beide Apostrophformen.

## Erklärungen und Aufgaben

Die vier bisherigen eigenen Lernziele jeder Sprache bleiben unverändert; je vier eigene Ziele zum sichtbaren Stoff kommen hinzu. Französisch ergänzt zehn Aufgaben zu Familie, Vorstellung und Steckbrief. Englisch ergänzt 14 Aufgaben zu Instrumenten, Häufigkeiten, this/that/these/those, Mehrzahl, play/go/do, need to, was/were und regelmässigen Vergangenheitsformen. Eigene beschriftete SVGs veranschaulichen einen fiktiven französischen Stammbaum und die vier englischen Zeigewörter.

Die sechs kurzen Music-Review-Ziele aus Activity Book S. 20 sind zusätzlich als Buchreferenz aufgeführt. Hördateien, Videos und nicht gescannte Teile der Story fehlen. Das Spiel verwendet ausdrücklich die Gerätstimme; es gibt keine erfundenen Original-Hörtexte oder Lösungsschlüssel zu fehlenden Medien. Zahlen aus dem älteren Olympia-Lesetext werden nicht als heutige Statistiken abgefragt.

## Prüfen

`python3 tools/validate.py --fix`, `node tools/test_woertchenspiel.cjs` sowie alle vorhandenen Tests. Der Wortspieltest prüft weiterhin die 180 früheren Wörter pro Sprache, deren Paketstruktur und lokale Fortschritte; zusätzliche Fälle prüfen neue Quellenpakete, direkte Unit-Auswahl, korrekte Alternativen und Grammatikabdeckung.
