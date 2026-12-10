# Gezeitenkurve und Spring-/Nipptide

Ergänzung zu Lernziel 3 von Zoës Erdthema (8. Klasse Bez). Die beiden neuen Vorlagen werden in eigenen Diagrammen erklärt; die Originalbilder werden nicht veröffentlicht. Die fünf offiziellen Lernziele, bisherigen Gesamtprüfungen und bestehenden Bildtrainer bleiben erhalten.

## Benutzen

`#/t/rzg-sonnensystem-erde-9/aktiv/tidenkurve`: Zwischen «Gezeitenkurve lesen» und «Sonne–Erde–Mond» wechseln. Mondphase auswählen: Neu-/Vollmond ergibt im Modell 4 m Tidenhub, erstes/letztes Viertel 1.8 m. Die beiden Kurven verwenden dieselbe feste Höhenskala. Zeitregler startet bei Niedrigwasser; der Knopf springt zum nächsten Hoch-/Niedrigwasser. Die bisherige Ansicht «Gezeiten entdecken» startet weiterhin bei Hochwasser; der neue Anfangspunkt ist ausdrücklich anders benannt.

Die Tidedauer beträgt im idealisierten halbtägigen Modell 745 Minuten; Flut und Ebbe jeweils 372.5 Minuten. Höhe = 2 − (Hub/2) × cos(2πt/745). Hoch- und Niedrigwasser sind Extremstände, Flut und Ebbe Zeiträume mit steigendem bzw. fallendem Wasserstand.

## Stromkenterung

Die orange markierten Kenterpunkte benutzen einen **frei gewählten** Zeitversatz von 0, 60 oder 120 Minuten. Sie werden nicht aus der Wasserstandskurve abgeleitet. Ebbstromkenterpunkt: Ebbstrom endet, Flutstrom beginnt; Flutstromkenterpunkt umgekehrt. Die gezeigten Zeiten sind keine Hafenprognose. Die Flutstromdauer ist zwischen Ebbstrom- und Flutstromkenterpunkt eingezeichnet. Tidefall bezeichnet die Abnahme vom Hochwasser zum nächsten Niedrigwasser. Strömungsdaten und Wasserstandsdaten sind für einen wirklichen Ort getrennt zu bestimmen.

Spring-/Nipptide wird nicht als exakte, überall sofortige Reaktion auf die Mondphase verkauft. Örtliche Gezeiten verzögern sich; Küstengeometrie, Tiefe und andere Einflüsse ändern Zeiten und Höhen. Die Mondstellung variiert über Wochen, die Tageskurve zählt Stunden. Die Mondbahn wird um eine einzige Erde gezeigt; dadurch werden die vier Stellungen direkt vergleichbar.

## Material

- `assets/gezeiten-training.js`: Berechnung, Kurve, Mondstellungen und Oberfläche.
- `tools/build_gezeiten_training.py`: drei eigene SVGs und ein zweiseitiges A4-Lernblatt, abhängig von Node.js, Pillow, reportlab und svglib. SVGs betten eine kleine Kopie der bestehenden Erdtextur für eine portable Darstellung ein.
- Drei zusätzliche Bildkarten und drei offene Übungen.
- `tools/test_gezeiten_training.cjs`: Wasserstandsextrema, Zeiträume, periodische Wiederholung, Hub bei allen vier Mondphasen, unabhängige Stromkenterung, Bedienelemente und Integration. Dynamische Importversionen bei Änderungen erhöhen.

Quellen: [NOAA Tides & Currents FAQ](https://tidesandcurrents.noaa.gov/faq.html) und [NOAA Tidal Variations](https://oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html).
