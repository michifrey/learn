# 🎓 Lernen

Lern-App für die 1. bis 9. Klasse (Primar · Bez · Sek · Real). Aus hochgeladenem Unterrichtsmaterial entstehen Lerninhalte, Lernziele mit Antworten, Karteikarten, Übungen und Testprüfungen. Statische Seite auf GitHub Pages – gleicher Aufbau wie [books](https://github.com/michifrey/books): reines HTML/CSS/JS, kein Build-Schritt.

## Funktionen

- **Klasse & Stufe wählen** (ab der 7. Klasse Bez/Sek/Real) → passende Fächer und Themen
- Pro Thema:
  - **Lernen** – Kapitel mit Erklärungen, Beispielen, Merke-Boxen und Abbildungen
  - **Lernziele** – Lernspick zum Aufdecken, druckbar, mit Fortschritt pro Lernziel
  - **Karteikarten** – umdrehen, «Gewusst / Fast / Nochmal» (einfache Lernboxen)
  - **Üben** – Multiple Choice, Zahlen, Lückentext, Zuordnen/Beschriften, Reihenfolge, offene Fragen mit Selbstbewertung; Filter nach Lernziel, «nur noch nicht gekonnte»
  - **Testprüfung** – mit Richtzeit/Uhr, Punkten, automatischer Korrektur, Bewertungsraster für offene Aufgaben, **Note** und «Das solltest du nochmals anschauen»; leer oder mit Lösungen **ausdruckbar**
  - **Material** – die Original-Unterlagen
- Hell/Dunkel, mobil optimiert; Fortschritt bleibt im Browser (localStorage)

## Mathe-Tricks

Der Bereich **[Mathe-Tricks](https://michifrey.github.io/learn/#/mathe-tricks)** ist unabhängig von der Klassenwahl auf der Startseite und über die Navigation erreichbar. Er enthält 24 eigene Rechentricks zu Kopfrechnen, Brüchen, Prozenten und Zahlenmustern mit Beispielen, Begründungen, Anwendungsgrenzen und 72 Mini-Übungen. Filter unterscheiden Bereich und Lernstand (Start, Aufbau, Knobel). Ein interaktiver Prozentrechner zeigt `a % von b = b % von a`; `%` bedeutet «von hundert». Selbst gelöste Aufgaben bleiben im Browser gespeichert; aufgedeckte Lösungen zählen nicht dazu. Inhalte: `content/mathe-tricks.json`, Oberfläche: `assets/mathe-tricks.js`. Prüfung: `node tools/test_mathe_tricks.cjs`.

## Neues Material → neuer Lerninhalt

1. Unterlagen hochladen nach `material/klasse-<n>[-bez|-sek|-real]/<fach>/<thema>/` (GitHub: *Add file → Upload files*) oder direkt im Chat an Claude anhängen.
2. Claude Code mit diesem Repo: *«Ich habe neues Material hochgeladen: material/…  Bitte erstelle daraus Lerninhalt und eine Testprüfung.»*
3. Claude erstellt `content/themen/<id>.json` (+ Abbildungen) nach der Anleitung in [`CLAUDE.md`](CLAUDE.md) und öffnet einen PR. Nach dem Merge ist das Thema online.

## Aufbau

```
index.html, assets/        App
content/index.json         Stufen, Fächer, Themenliste
content/themen/*.json      ein Thema = Lernziele, Kapitel, Karten, Übungen, Prüfungen
content/img/<thema>/       Abbildungen
material/                  Original-Unterlagen (PDF, Fotos)
tools/validate.py          prüft alle Inhalte (läuft auch in GitHub Actions)
```

## Lokal ansehen

```bash
python3 -m http.server 8000
```

## Veröffentlichen

1. Branch nach `main` mergen.
2. Im Repo unter **Settings → Pages → Build and deployment → Source** «GitHub Actions» wählen.
3. Der Workflow `.github/workflows/pages.yml` prüft die Inhalte und deployt bei jedem Push auf `main` → `https://michifrey.github.io/learn/`.

## Inhalte bisher

| Klasse | Fach | Thema |
|---|---|---|
| 8 | Mathematik | Thales und Pythagoras (14 Kapitel, 106 Übungen, fünf Prüfungen und Simulatoren in einem Thema) |
| 8 | Biologie / NT | Kapitel 8: Wachstum von Pflanzen (14 Lernziele, 41 Übungen, Testprüfung 80 P) |
| 8 | Musik | Quintenzirkel (10 Lernziele, 11 Kapitel, 40 Übungen, Testprüfung 40 P + 12-seitiges Dossier) |

## Prisma 1-3: Natur und Technik

Die öffentliche Themenübersicht ist mit allen **21 Themen für Klasse 7-9** hinterlegt (`content/prisma.json`). Unter Natur und Technik stehen die sieben Themen von Prisma 1 und die sechs Themen von Prisma 3 vorerst als **Geplant**. Diese Einträge zeigen eine Vorschau ohne leere Übungs- oder Prüfungsansichten.

Für **Prisma 2 / Klasse 8** sind alle acht Themen verfügbar. Das bestehende Pflanzenthema behält seine 14 schulischen Lernziele. Die sieben neuen Themen bieten jeweils **8 eigene Lernziele, 9 Kapitel einschliesslich Lernspick, 12 zusätzliche Begriffskarten, 24 Übungen, eine Testprüfung mit 32 Punkten sowie ein 12-seitiges PDF-Dossier**:

- Atombau und Periodensystem
- Chemische Reaktionen
- Ein Mensch entsteht
- Gesundheit und Krankheit
- Kräfte und Bewegung
- Ernährung und Verdauung
- Nervensystem, Akustik und Optik

Die neuen Texte, Aufgaben und SVG-Skizzen wurden eigenständig erstellt. Die Themenübersicht dient als Orientierung; die Inhalte bilden das Lehrbuch nicht vollständig ab. Noch nicht mit den Prüfungszielen der Schule abgeglichene Lernziele sind in der App und im PDF als **Eigene Lernziele** gekennzeichnet. Fachliche Referenzen stehen in den Themen und Dossiers.

Prüfen:

```bash
python3 tools/validate.py
node tools/test_prisma.cjs
```

## Ideen

- [ ] Mehrere Kinder/Profile auf einem Gerät
- [ ] Fortschritt exportieren/teilen
- [ ] Spaced Repetition über mehrere Tage
- [ ] Hörtexte/Vokabeltrainer für Sprachen



## Mathematik 2: Grundlagen auf Niveau III

Neun eigene Grundlagen-Dossiers für Klasse 8 orientieren sich an der [öffentlichen LMVZ-Themenübersicht](https://003.lmvz.ch/lehrmittelsites/mathe_sek/de/m2/index.html). Das genannte Arbeitsheft III hat ISBN 978-3-03713-508-2. Die Kapitelbündel und Lernziele sind selbst formuliert und noch nicht mit dem Arbeitsheft oder den Prüfungszielen der Schule vollständig abgeglichen. Niveau III wird nicht automatisch einer Aargauer Schulstufe gleichgesetzt; die Inhalte sind in allen Profilen der Klasse 8 sichtbar.

1. Brüche, Gleichungen und Wurzeln (einschliesslich Zahlenfolgen)
2. Thales und Pythagoras
3. Zuordnungen und Proportionalität
4. Prisma und Pyramide
5. Preise, Währungen und Budget (einschliesslich Rabatt und Mehrwertsteuer)
6. Kreis und Kreissektor
7. Wahrscheinlichkeit und Statistik
8. Zylinder
9. Geschwindigkeit, Steigung und Gefälle

Je Thema: **8 Lernziele, 9 Lernkapitel mit Lernspick, 12 Zusatzkarten, 24 Übungen, ein Test mit 32 Punkten und ein 12-seitiges PDF**. Die PDFs enthalten drei Lernseiten, einen A4-Lernspick, zwei Übungsblätter, eine dreiseitige Testprüfung und zwei Lösungsseiten. 18 eigene SVGs bieten Lernskizzen und Vorlagen zum Beschriften.

Thales und Pythagoras sind in einem gemeinsamen Mathematik-Thema zusammengeführt: 106 Übungen, fünf Prüfungen, Grundlagen, Simulatoren und Nachbesprechung. Dazu gehören der Grundlagentest, die Probeprüfung nach Schultest, Probeprüfung B, der Schnelltest und die Übungsprüfung mit 60 Punkten. Vorhandene PDFs stehen unter Material. Alte Themenlinks werden weitergeleitet und gespeicherte Lernfortschritte einmalig übernommen. Details: [Zusammenführung](docs/mathematik-thales-pythagoras.md). Steuersätze und Wechselkurse sind ausdrücklich vorgegebene Rechenbeispiele. Für Kreise wird mit der π-Taste gerechnet; Ergebnisse werden erst am Schluss gerundet.

Zusätzliche Prüfung: `node tools/test_mathematik2.cjs` (Rechnungen unabhängig nachgerechnet, Korrektur positiver/falscher Eingaben, Dezimalkomma und offene Punkteraster).

## Deutsch Primarschule

Drei eigene Pakete zu den hochgeladenen Unterlagen: Blitzlesen für Klasse 1 und 2 (gleicher Inhalt in zwei Klassenansichten; 8 Ziele, 24 Übungen, Lernkontrolle 16 P, Dossier 12 Seiten), Deutsch Grundlagen für Klasse 2 (12 Ziele, 36 Übungen, Lernkontrolle 24 P, Dossier 14 Seiten) und direkte/indirekte Rede für Klasse 3 (8 Ziele, 24 Übungen, eigener Test 32 P und überarbeitete Klassenarbeit nach der Vorlage 45 P, Dossier 12 Seiten mit dem eigenen Test).

Alle Pakete enthalten Erklärungen, Lernspick, Arbeitsblätter und Lösungen. Die Lernziele wurden selbst formuliert. Bei Blitzlesen hat Genauigkeit Vorrang vor Tempo; eine Begleitperson hört bei der Lesekontrolle zu. Die App misst keine Lesegeschwindigkeit. Indirekte Rede wird mit einfachen dass-Sätzen eingeführt; Konjunktiv ist Zusatzwissen. Die bearbeitete Klassenarbeit folgt den zehn Aufgabengruppen der Vorlage, mit neuem Gitter, gekürztem Dialog und korrigierten Lösungen. Originalsammlungen werden nicht im öffentlichen Repository veröffentlicht; ihre Dateinamen stehen in herkunft.dateien, quellen verlinkt die eigenen Dossiers.

Lückentexte mit `exakt: true` prüfen Gross-/Kleinschreibung, Umlaute und Satzzeichen. Äussere Leerzeichen und Unicode-Normalform werden vereinheitlicht. Ohne Flag bleibt die bisherige tolerante Korrektur erhalten. Prüfung: `node tools/test_deutsch_primar.cjs`.

## Deutsch Klasse 5 und 6

Zwei weitere eigene Pakete, jeweils für Klasse 5 und Klasse 6 sichtbar, mit 12 Lernzielen, 13 Lernkapiteln, 12 Zusatzkarten, 36 Übungen, eigenem Test (48 P) und 15-seitigem Dossier. Kommas und Zeichensetzung bündelt die überlappenden Königspakete und ergänzt zwei überarbeitete Vorlagentests (25 P und 28 P) in der App. Rechtschreibung bündelt die Sammlung 2: als/wie, Apostroph, das/dass, Dehnung/Schärfung, getrennt/zusammen, Grossschreibung, im/ihm/in/ihn, seit/seid, wen/wenn, wieder/wider und Wortproben. Kommaübungen aus dieser Sammlung werden im gemeinsamen Zeichenpaket behandelt.

Regelabgleich mit dem Amtlichen Regelwerk 2024 (grammis/IDS). Satzwertige Infinitivgruppen werden als Nebensätze abgetrennt; nicht erweiterte Infinitive und mehrteilige Prädikate haben Ausnahmen. Partizipgruppen sind nicht pauschal kommapflichtig. Der nachgebildete Kommatest erhält wegen des nun verlangten Kommas nach nicht vor keine Angst zu haben 25 statt 24 Punkte. Die Vorlagentests stehen in der App; die PDFs enthalten den eigenen Test. Beide Jahrgänge teilen denselben Inhalt; Kapitel zu Infinitiven und Partizipien sind anspruchsvollere Vertiefung.

## Personal Learning System (Learn 2.0)

«Mein Lernen» bietet lokale Lernprofile, Übungsübersicht und Empfehlungen. Fertige Themen haben einen Lernpfad, der bestehende Kapitel, Karten, Übungen, Simulatoren und Prüfungen verknüpft. Alte Daten bleiben im ersten Profil erhalten. Neue Profile beginnen leer. Details und Roadmap: [docs/personal-learning-system.md](docs/personal-learning-system.md).

### Differenziertes Training (Phase 2a)

[Math-Challenge](https://michifrey.github.io/learn/#/training/mathe-tricks) und [Pythagoras-Training](https://michifrey.github.io/learn/#/training/pythagoras): je neun Rechenarten, drei Niveaus, Einstiegscheck, freiwillige 5-Minuten-Runde, neue Aufgaben und lokale Wiederholungsplanung. Test: `node tools/test_learning_training.cjs`.

### Prüfungskalender und Lernplanung (Phase 2b)

[Mein Lernplan](https://michifrey.github.io/learn/#/lernplan): Prüfungen pro lokalem Lernprofil mit Thema, Datum und optionalen Lernzielen erfassen. Gemeinsames Tagesbudget, offene Aufgaben, Lerntexte, Probeprüfung und Wiederholung werden vor dem Prüfungsdatum verteilt. Zeitkonflikte bleiben sichtbar. Test: `node tools/test_exam_planner.cjs`.

### Wiederholungszentrum (Phase 2c)

[Wiederholen](https://michifrey.github.io/learn/#/wiederholen): fällige Aufgaben aus bestehenden Lernpaketen, Lernzielübersicht und getrennte Nachweise für selbstständige, unterstützte und selbst bewertete Antworten. Alte Ergebnisse bleiben erhalten. Test: `node tools/test_learning_review.cjs`.

### Curriculum Center (Phase 3a)

[Curriculum](https://michifrey.github.io/learn/#/curriculum): ausgewählte offizielle Aargauer Lehrplanreferenzen mit Teilzuordnungen zu Lernpaketen und Lernzielen, Fach-/Zyklusfilter und redaktionelle Lücken. Keine vollständige Abdeckung oder Kompetenzmessung. Test: `node tools/test_curriculum.cjs`.

### Content Studio (Phase 3c)

[Studio](https://michifrey.github.io/learn/#/studio): vorhandene Lernpakete redaktionell bearbeiten, lokale Entwürfe speichern, Struktur prüfen und JSON exportieren. Veröffentlichung erst nach fachlicher Prüfung, Git-Diff und CI; keine Repository-Schreibrechte im Browser. Test: `node tools/test_content_studio.cjs`.

### Learning Path Designer (Phase 3d)

[Designer](https://michifrey.github.io/learn/#/designer): bestehende Lernstationen auswählen, anordnen, mit Voraussetzungen, Niveau und Zeitbudget konfigurieren; gezielte Aufgabenauswahl, lokale Vorschau und JSON-Import/Export. Redaktionelle Pilotpfade sind in Pythagoras und Atombau wählbar, automatische Pfade bleiben Standard. Test: `node tools/test_path_designer.cjs`.

### Elternübersicht und Profilsicherung (Phase 4a)

[Elternübersicht](https://michifrey.github.io/learn/#/eltern) und [Profilsicherung](https://michifrey.github.io/learn/#/sicherung): lokale Lernstände pro Profil, Prüfungstermine und Lernzeitkonflikte. Passwortverschlüsselte Profil-Backups (AES-256-GCM), Wiederherstellung als neues Profil. Keine Cloud-Synchronisation oder Zugangskontrolle. Redaktionelle Entwürfe sind separat zu exportieren. Test: `node tools/test_family_backup.cjs`.

### Persönlicher Lerncoach (Phase 4b)

[Lerncoach](https://michifrey.github.io/learn/#/coach): lokale Tagesempfehlungen aus Prüfungskalender, offenen Wiederholungen und bisherigen Lernnachweisen; gezielte Links zu Erklärungen und Aufgaben, Hinweise zur Unterstützung durch Eltern. Regelbasiert, keine KI-API oder Notenprognose. Test: `node tools/test_learning_coach.cjs`.

### Learn UX 2.0

Drei Arbeitsbereiche: [Learn](https://michifrey.github.io/learn/#/), [Family](https://michifrey.github.io/learn/#/family) und [Studio](https://michifrey.github.io/learn/#/redaktion). Schülernavigation fokussiert Lerncoach, Themen, Prüfungen, Wiederholen und Training; Profilverwaltung und Datensicherung liegen in Family, Curriculum und Inhaltsredaktion in Studio. Bestehende Direktlinks und lokale Daten bleiben erhalten. Navigation ist keine Zugriffskontrolle.

### Lernmissionen

[Lernmissionen](https://michifrey.github.io/learn/#/missionen): freiwillige Tagesziele (3, 5 oder 8 unterschiedliche Aufgaben/Rechenarten), Wiederholungen, Lernvorschläge und eine lokale Sieben-Tage-Übersicht. Keine Rangliste, Streaks oder Belohnung für wiederholtes Klicken. Test: `node tools/test_learning_missions.cjs`.

### Learning Game Engine

[Lernspiele](https://michifrey.github.io/learn/#/lernspiele): Match Master, Memory und Quiz Adventure aus geeigneten vorhandenen Lernkarten und eindeutigen Multiple-Choice-Aufgaben. Abgeschlossene Runden werden lokal gespeichert und zählen einmal pro Lernpaket und Tag in den Lernmissionen. Bestehende Fachspiele und Lernnachweise bleiben unverändert. Test: `node tools/test_learning_games.cjs`.

### Word Builder und Timeline Challenge

Die Spiel-Engine unterstützt zusätzlich Schreibtraining aus bestehendem Wortschatz und geeigneten Lückentexten sowie chronologisches Einordnen historischer Ereignisse. 24 redaktionell hinterlegte Ereignisse in Napoleon und Französische Revolution. Schreibweisen behalten Akzente und Gross-/Kleinschreibung; die hinterlegten Varianten werden akzeptiert. Beide Modi zählen als abgeschlossene Lernspielrunde, nicht als Kompetenznachweis.

### Science Explorer

[Atomlabor](https://michifrey.github.io/learn/#/science/atom) und [Periodensystem-Labor](https://michifrey.github.io/learn/#/science/pse): frei erkunden und je fünf generierte Lernmissionen zu Teilchenzahlen, Isotopen, Ionen, Hauptgruppen, Aussenelektronen und Flammenfärbung. Erste 18 Elemente, vereinfachtes Schalenmodell; abgeschlossene Runden zählen in Lernmissionen und Profilsicherung. Keine realen Experimente und kein Kompetenznachweis.

### Chemielabor

[Molekülbau](https://michifrey.github.io/learn/#/chemielabor/molecule) und [Reaktionsgleichungen](https://michifrey.github.io/learn/#/chemielabor/balance): sieben Molekülzusammensetzungen, sechs symbolische Reaktionen, Live-Atombilanz und Prüfung der kleinsten ganzzahligen Koeffizienten. Je fünf Missionen, freie Erkundung und lokale Lernspielhistorie. Keine realen Versuchsanleitungen.

### Weltraumlabor

[Weltraumlabor](https://michifrey.github.io/learn/#/weltraumlabor): Planetenreihenfolge, acht Mondphasen und vier Jahrespositionen mit Breitengradregler, theoretischer Sonnenhöhe und Tageslänge. Drei Modi mit je fünf Lernmissionen, lokale Lernspielhistorie und Links zu den bestehenden detaillierten Simulatoren.

### Pflanzenlabor

[Pflanzenlabor](https://michifrey.github.io/learn/#/pflanzenlabor): vier qualitative Modelle (Fotosynthese, Osmose, Xylem/Wassertransport und Wachstumsvergleich über 0–14 Modelltage), je fünf Lernmissionen und Anbindung an Prisma 2 Thema 8. Keine realen Messwerte oder biologischen Prognosen.

### Physiklabor

[Reflexion](https://michifrey.github.io/learn/#/physiklabor/reflection), [Brechung](https://michifrey.github.io/learn/#/physiklabor/refraction) und [Akustik](https://michifrey.github.io/learn/#/physiklabor/sound): idealisierte Strahlenmodelle und relative Druckschwankungen, je fünf Lernmissionen zu Prisma 2 Thema 15. Keine Audioausgabe, keine reale Messung. Mechanik und Elektrizität sind nicht Teil dieser Version.

### Geo Explorer

[Koordinaten](https://michifrey.github.io/learn/#/geoexplorer/coordinates), [Kontinente und Ozeane](https://michifrey.github.io/learn/#/geoexplorer/world) und [Zeitzonen](https://michifrey.github.io/learn/#/geoexplorer/time): Natural-Earth-Karte mit Gradnetz, Kartenpunkte und Schieberegler, feste UTC-Offsets und gesetzliche Ortszeiten an zwei Beispieldaten. Drei Runden zu je fünf Missionen; vorhandener Zeitzonen-Simulator bleibt verlinkt. Klima, Schweiz und Europa folgen separat.

### Geo Explorer – Klima und Schweiz

[Klima und Vegetation](https://michifrey.github.io/learn/#/geoexplorer/climate) zeigt neun Landschaften auf der Weltkarte mit synthetischen Klimadiagrammen für fünf vereinfachte Klimazonen. Im [Kantonslexikon](https://michifrey.github.io/learn/#/geoexplorer/swiss) lassen sich alle 26 Kantone nach Name, Kürzel und Hauptort durchsuchen. Pro Quizrunde stehen fünf gemischte Fragen oder fünf Fragen zu einem gewählten Fragetyp bereit.

### Visual Labs – neue Gestaltung

[Periodensystem](https://michifrey.github.io/learn/#/science/pse): 118 Elemente, Familienfarben, Suche, Steckbriefe und wissenschaftliche Illustrationen; einzelne externe Originalfotos mit Herkunftsnachweis. Atomlabor und bisherige Missionen bleiben auf 18 Elemente begrenzt. [Mechaniklabor](https://michifrey.github.io/learn/#/physiklabor/circle): animierte Zentripetalkraft mit Freigabe, Vergleich zweier Bezugssysteme beim Corioliseffekt und idealisierte Flugbahn ohne Luftwiderstand. Quellen: NIST PSE, RSC, OpenStax und NOAA. Visual Labs Standard: [docs/visual-labs.md](docs/visual-labs.md).

### Physics Visual Labs 2.1

[22 interaktive Physikmodelle](https://michifrey.github.io/learn/#/physiklabor/newton) in vier Fachbereichen, gemeinsame Visual-Labs-Oberfläche mit Live-Werten, Experimenten, Formeln und expliziten Modellgrenzen. Details: [Visual Labs](docs/visual-labs.md). Tests: `node tools/test_physics_visual_labs.cjs`.

## Mathematik 3. Klasse: Plus und Minus bis 1’000

[Lernpaket öffnen](https://michifrey.github.io/learn/#/t/mathe-plus-minus-1000/lernen): drei originale schulische Lernziele, 37 Übungen, 14 zusätzliche Lernkarten sowie Mini-Probe (15 Minuten / 12 Punkte) und Schulprobe (45 Minuten / 56 Punkte). Geführter Trainer mit fünf Aufgaben pro Runde, drei Niveaus, zwei Rechenwegen, H/Z/E-Zerlegung, Tipp, Gegenprobe und Zahlenmauern. Neue Aufgaben bleiben im Zahlenraum bis 1’000. Die schwierige Zahlenmauer mit unbekannter unterer Mitte wird im Lernkapitel und in den Übungen erklärt.

Das siebenseitige PDF im Materialbereich enthält Lernspick, vier kurze Übungsblätter und Lösungen. Die benoteten Originalfotos bleiben privat. Fortschritt der geführten Übungen wird pro aktivem Profil lokal gespeichert und kann mit dem bestehenden verschlüsselten Profil-Backup gesichert werden.

Erzeugen: `python3 tools/build_plus_minus_1000.py`, danach `python3 tools/validate.py --fix`. Prüfen: `node tools/test_plus_minus_1000.cjs` und `node tools/test_plus_minus_1000_browser.cjs`.

Die [Recheninsel](https://michifrey.github.io/learn/#/t/mathe-plus-minus-1000/spiel) ergänzt das Paket um drei Spiele: Schatzinsel (Zahlenschlösser), Roboter-Baustelle (Zahlenblöcke einsetzen) und Frosch-Sprung (H/Z/E-Sprünge planen und Zielzahlen berechnen). Je fünf Aufgaben, drei Niveaus, neue Zahlen, Tipps und Lösungen; keine Zeitlimits oder verlorenen Leben. Spielversuche und abgeschlossene Runden werden lokal pro Profil gespeichert, mit Unterscheidung zwischen selbst gelöst, erneut versucht und Hilfe. Die Spielrunden sind keine Kompetenzmessung. Der bestehende verschlüsselte Profil-Export nimmt diese Daten mit. Tests: `node tools/test_recheninsel.cjs` und `node tools/test_recheninsel_browser.cjs`.

### Schweiz-Kartentrainer, Aarau und Planeten-Steckbriefe

[Schweiz-Kartentrainer](https://michifrey.github.io/learn/#/geoexplorer/cantons): 26 Kantone und Hauptorte, 9 Flüsse, 14 Seen, 14 Berge. Generalisierte BFS-Grenzen Stand 1.1.2025 (vor Kantonswechsel Moutier); Flüsse und Seen als repräsentative Punkte. [NMG-Spezial Meine Stadt Aarau](https://michifrey.github.io/learn/#/t/nmg-aarau/lernpfad): acht eigene Lernziele, 24 Karten, 24 Übungen, 16 Prüfungsfragen, [Aarau-Kartentrainer](https://michifrey.github.io/learn/#/geoexplorer/aarau) mit sieben ungefähren Ortspositionen. [Mission Weltraum: acht Planeten-Steckbriefe](https://michifrey.github.io/learn/#/t/nmg-mission-weltraum/lernen/lz-5) mit eigenen Skizzen und gerundeten NASA-Daten.
