# Gradnetz und Zeit: Zusatztraining zum Schulblatt

Ergänzung zu Lernziel 4 des Themas «Sonnensystem und Bewegungen der Erde», 8. Klasse Bez. Die fünf offiziellen Lernzielobjekte, die bisherigen 32 Bildkarten, 20 Übungen und zwei Gesamtprüfungen bleiben unverändert. Die Fotos mit handschriftlichen Einträgen werden nicht veröffentlicht.

## Einstieg und Lernfolge

1. `#/t/rzg-sonnensystem-erde-9/aktiv/schulzeit`: Gradnetz an sieben Städten auf der Natural-Earth-Karte lesen (Toleranz 3°; keine vorgetäuschte Bogenminuten-Ablesegenauigkeit).
2. `#/t/rzg-sonnensystem-erde-9/aktiv/zeit`: Schulaufgaben d1–f im Aufgabenmenü wählen. Vier Schritte mit fortschreitend beschrifteter Skizze. Die zusätzliche Uhrzeitaufgabe nimmt ausdrücklich 12:00:00 wahre Ortszeit in A an; die Vorlage verlangt nur Zeitdifferenzen.
3. Im Schulblatt-Trainer «Zeitzonen und Sommerzeit» wählen. Bezug 12:00 MEZ fest und 12:00 gesetzliche Schweizer Uhrzeit ausdrücklich trennen. Datum 15. Januar bzw. 15. August 2026.
4. Zusätzliche Teilprüfung «Gradnetz, Ortszeit und Sommerzeit – 34 Punkte», dann Lösungen anhand der Kriterien vergleichen.

## Rechenvorgaben aus dem Arbeitsblatt

| Vergleich | Abstand | Wahre Zeitdifferenz | Voraus |
|---|---:|---:|---|
| Berlin–Warschau | 7°42′ / 462′ | 30 min 48 s | Warschau |
| Berlin–Madrid | 17°05′ / 1025′ | 1 h 08 min 20 s | Berlin |
| Warschau–Madrid | 24°47′ / 1487′ | 1 h 39 min 08 s | Warschau |
| Schanghai–Ürümqi | 33°50′ / 2030′ | 2 h 15 min 20 s | Schanghai |
| Kolkata–Mumbai | 15°26′ / 926′ | 1 h 01 min 44 s | Kolkata |

1° = 60′; 1′ Winkelunterschied entspricht 4 s Zeit. Breitengrade sind für diese Zeitdifferenzen irrelevant. Gleiche E/W-Seite: Differenz; verschiedene Seiten: über den Nullmeridian addieren. Nicht den kürzeren Bogen über die Datumsgrenze verwenden, wenn eine lokale Zeitrechnung ohne solchen Grenzübertritt verlangt wird.

## Gesetzliche Uhrzeiten

Die sieben Offsets im Modul sind für die beiden ausdrücklich genannten Daten hinterlegt und unabhängig von der möglicherweise älteren Zeitzonendatenbank des Browsers. Gegenprüfung: Python `zoneinfo`, jeweils 11:00 UTC, Zonen America/Los_Angeles, America/New_York, Europe/London, Europe/Berlin, Africa/Cairo, Asia/Tokyo, Pacific/Auckland.

| Stadt | 15. Januar, 11:00 UTC | 15. August, 11:00 UTC |
|---|---|---|
| San Francisco | 03:00 | 04:00 |
| New York | 06:00 | 07:00 |
| London | 11:00 | 12:00 |
| Berlin | 12:00 | 13:00 |
| Kairo | 13:00 | 14:00 |
| Tokio | 20:00 | 20:00 |
| Wellington | 00:00 am Folgetag | 23:00 am gleichen Tag |

Normalzeit-Modell: Wellington UTC+12. Das ist keine weltweite Januar-Tabelle. In Neuseeland ist im Januar Sommer. Bei Bezug 12:00 MESZ ist es erst 10:00 UTC; die August-Zielzeiten liegen dann eine Stunde früher.

Quellen: [IANA](https://www.iana.org/time-zones), [neuseeländische Regierung](https://www.govt.nz/browse/recreation-and-the-environment/daylight-saving/), [ägyptischer State Information Service](https://sis.gov.eg/en/media-center/news/egypt-gets-ready-to-turn-back-the-clocks-as-daylight-saving-time-ends-this-week/). Historische, ungeprüfte Länderbehauptungen auf dem Schulblatt werden nicht übernommen.

## Druckmaterial und Wartung

`tools/build_ortszeit_training.py` erstellt drei eigene SVG-Skizzen und drei PDFs in `material/klasse-8-bez/rzg/sonnensystem-erde/`: einseitiges Merkblatt, zweiseitiger Übungstest, zweiseitige Lösungen. Abhängigkeiten: reportlab und svglib. Inhalte der Schulaufgaben sind im Topic-JSON und im Modul als Rechenvorgaben hinterlegt; bei Änderungen mit den unabhängigen Erwartungswerten abgleichen.

`node tools/test_ortszeit_schule.cjs` prüft alle fünf Vergleichspaare, alte Inhalte per Snapshot-Hash, zwei Bezugsuhren, Winter/Sommer, Tageswechsel, Kartenantworten, Aufgabenwahl und die realen UI-Handler. Die neue Route wird dynamisch geladen. Bei Änderungen an Modulen die Importversion in `assets/app.js` erhöhen.
