# Weltkarte

`weltkarte-natural-earth.svg` verwendet die geografischen Küstenlinien von **Natural Earth**, Massstab 1:110 Millionen. Das sind echte Kartendaten; die Kontinente wurden nicht von Hand skizziert.

- Datensatz: https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_land.geojson
- Anbieter: https://www.naturalearthdata.com/
- Nutzungsbedingungen: https://www.naturalearthdata.com/about/terms-of-use/ – Public Domain
- Projektion: equirektangulare Plattkarte, 360° × 180°, auf 1440 × 720 Einheiten; Nullmeridian in der Mitte.
- Verarbeitung: GeoJSON-Ringe in SVG-Pfade umgerechnet; Koordinaten auf zwei Nachkommastellen gerundet. Keine politischen Zeitzonengrenzen abgebildet.

Die darübergelegten 15°-Zonen sind ein ausdrücklich bezeichnetes Schulmodell. Der Nullmeridian ist die Mitte der UTC±0-Zone; die Modellgrenzen liegen bei ±7.5° und danach alle 15°. Die bei 180° geteilte Randzone hat auf ihren beiden Kalenderseiten UTC−12 bzw. UTC+12.
