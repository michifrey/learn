# Wendekreise, Polarkreise und Sonnenstand

Zusatz zu Lernziel 5 von Zoës Thema «Sonnensystem und Bewegungen der Erde», 8. Klasse Bez. Die fünf offiziellen Lernziele bleiben unverändert. Die neue Schulabbildung zeigt die Dezember-Sonnenwende; die Inhalte verwenden eigene Zeichnungen mit zusätzlichen Gradangaben, ein Juni-Gegenbild und die Sonnenhöhen-Kurve eines ausgewählten Ortes.

## Einstieg

`#/t/rzg-sonnensystem-erde-9/aktiv/polar` ist im Menü «Entdecken & üben» und aus der Jahreszeitenansicht erreichbar. Erst Juni/Dezember wählen, dann eine der vorgegebenen Breiten oder den Regler benutzen. Der Zeitregler verfolgt einen Ort durch 24 Stunden wahre Ortszeit. Kreisprojektion, Sonnenhöhe, Tageslänge und Rückmeldung verändern sich gemeinsam. Mit ausgeschalteten Beschriftungen kann die Darstellung selbst erklärt werden.

- Wendekreise: 23.5° N/S; Äquator: 0°; Polarkreise: 66.5° N/S; Pole: 90° N/S.
- Achsneigung: 23.5° zur Senkrechten auf der Bahnebene. 90° − 23.5° = 66.5°.
- Juni: Zenit bei 23.5° N, nördliches Polargebiet Polartag, südliches Polargebiet Polarnacht.
- Dezember: umgekehrt; Zenit bei 23.5° S.
- Die zwei Solstitien werden jeweils von der Sonnenseite aus betrachtet; die Achse kippt während des Jahres nicht um.
- 70° N im Juni: Sonnenhöhe mittags 43.5°, mitternachts 3.5°. Im Dezember mittags −3.5°, mitternachts −43.5°.

## Modellgrenzen

Gerundetes Schulmodell, keine Refraktion, kein Sonnenrand, kein Gelände. Am geometrischen Polarkreis berührt die Sonnenmitte im Grenzfall den Horizont. Polarnacht ist kein Synonym für ununterbrochene vollständige Dunkelheit. Breitengrad und Sonnenhöhe sind ausdrücklich getrennte Winkel; «90° Zenit» bedeutet nicht «90° geografische Breite».

Die Vorlagen-Passatpfeile sind ergänzend erklärt. Ein Hinweis unterscheidet Luftbewegung und Sonnenstrahlen; die tropische Aufstiegszone folgt nicht überall genau dem Zenitpunkt. Das ist kein zusätzliches offizielles Lernziel.

## Dateien und Prüfung

- `assets/polar-sonnenstand.js`: Sonnengeometrie, Kreisprojektion und UI.
- `tools/build_polar_plakat.py`: erstellt vier SVGs sowie `material/klasse-8-bez/rzg/sonnensystem-erde/Wendekreise_Polarkreise_Lernplakat_A4.pdf` (zwei Seiten). Abhängigkeiten: Node.js, reportlab, svglib.
- Vier zusätzliche Bildkarten und vier offene Übungen im Topic-JSON.
- `node tools/test_polar_sonnenstand.cjs`: Zenit, Polarkreisgrenzen, alle Breiten in 0.5°-Schritten, Sonnenhöhe versus Beleuchtung, Juni/Dezember, Regler und Beschriftungen.
- Bei Änderungen die dynamischen Importversionen in `assets/app.js` erhöhen. Bestehendes Zeit- und Jahreszeitentraining bleibt erreichbar.

Fachliche Grundlage: [NOAA/NASA – What Is a Solstice?](https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-solstice) und [NOAA – Global Atmospheric Circulations](https://www.noaa.gov/jetstream/global/global-atmospheric-circulations). Das bereitgestellte Originalbild wird nicht veröffentlicht.
