# Visual Labs – verbindlicher Gestaltungsstandard

Referenz: der neue Periodensystem-Entwurf vom 15.12.2026. Wissenschaftliche Genauigkeit hat Vorrang vor optischer Wirkung.

## Aufbau

1. Gemeinsamer Learn-Header und klarer Fachtitel mit fachbezogener Illustration.
2. Grosse interaktive Hauptansicht; Parameter, Live-Messwerte, Formel und fachliche Erklärung in einer eigenen Spalte, auf Smartphones untereinander.
3. Bedienelemente: Start/Pause, Reset, Zeitregler, beschriftete Regler mit SI-Einheiten, sinnvolle Wertebereiche, sichtbare Auswahl.
4. Darstellung: konsistente Farbsemantik, klare Beschriftungen und Legende, räumliche Tiefe ohne falsche Geometrie. Fotos mit Bildnachweis; Illustrationen als solche kennzeichnen. Vektoren sind beschriftet und nicht ohne Hinweis massstabsgetreu.
5. Lernweg: frei erkunden, gezielte Experimente, Merksätze, Verknüpfung mit vorhandenen Lernzielen. Keine Behauptung eines Kompetenznachweises durch blosses Spielen.
6. Qualität: mobile Ansichten bis 320 px, Dark Mode, Tastatursteuerung, mathematische Invarianten, klare Modellgrenzen; Animation stoppt beim Verlassen.

## Bestandsaufnahme und Umbau

| Simulator | Ausgangslage | Nächster Ausbau |
|---|---|---|
| Periodensystem / Atom | 18 Elemente; Schalenmodell | Vollständige Tabelle und Steckbrief umgesetzt; Atomlabor bleibt 18-Elemente-Modell. Weitere reale Fotos und Isotopen-/Elektronenkonfigurationen separat. |
| Mechanik | noch kein Kraft-/Bewegungslabor | Zentripetalkraft, Coriolis, schräger Wurf umgesetzt; weitere Modelle unten. |
| Optik/Akustik | idealisierte Strahlen, Druckwellen | visuelle Standardoberfläche und Verknüpfung; später Linsen, Farbe, Schallausbreitung. |
| Chemie | Zählmodelle und Reaktionsbilanz | Molekülgeometrie, Stoffbilder, Teilchenanimation, Erhaltungssätze. |
| Weltraum / Erde | Planeten, Mond, Jahreszeiten, Tiden, Polarregion, Sonnenstand, Zeitzonen | realistischere Oberflächen, gekoppelte Ansichten, deutlich sichtbare Skalen. |
| Pflanzen | qualitative Modelle für Fotosynthese, Osmose, Transport und Wachstum | realistische Blatt-/Wurzelquerschnitte, Teilchen und Transportanimation. |
| Geografie | Karten, Koordinaten, Klima, Kantone | einheitliche Kartenlegenden, Relief, Datenquellen und Steuerelemente. |
| Pythagoras | geometrische Modelle mit Anwendungsaufgaben | gemeinsame Laborstruktur, realistische Anwendungskontexte bei unveränderter mathematischer Geometrie. |

## Mechanik – Modellgrenzen und Quellen

- Zentripetalkraft: horizontale reibungsfreie Kreisbewegung, Kraft zum Zentrum und tangentiale Geschwindigkeit; Freigabe ohne weitere Horizontalkraft. OpenStax: https://openstax.org/books/college-physics/pages/6-3-centripetal-force
- Coriolis: Koordinatentransformation eines geradlinig bewegten Körpers in gleichförmig rotierendem ebenem System. Keine vollständige Erdatmosphären-Simulation. NOAA: https://oceanservice.noaa.gov/education/tutorial_currents/04currents1.html
- Schräger Wurf: konstantes g = 9.81 m/s², keine Luftreibung, gleiche Start-/Landehöhe. OpenStax: https://openstax.org/books/university-physics-volume-1/pages/4-3-projectile-motion
- Periodensystem: https://www.nist.gov/pml/periodic-table-elements ; https://www.acs.org/explore/periodictable.html ; https://periodic-table.rsc.org/. Schulübliche Gruppierung der Familien; f-Block separat; schwere Elemente ohne sichere Zustandsangabe.
- Fotos: externe Wikimedia-Bilddateien für Fluorit, Kupfer und Gold mit Quellenlink, Public-Domain-Kennzeichnung und lokal gerenderter Illustration als Fallback; weitere Bilder schrittweise und mit Lizenzprüfung. Fluorit ist eine Verbindung, kein elementares Fluor.

## Roadmap Mechanik und physikalische Effekte

Trägheit und Newtonsche Gesetze; Zentrifugalkraft im rotierenden Bezugssystem; Reibung, Bremsweg und Haftung; freier Fall und schiefer Wurf mit Luftwiderstand; Pendel und Resonanz; Impuls und Stösse; Hebel und Drehmoment; Energieerhaltung; Auftrieb und Druck; Elektromagnetismus und Stromkreise; Wellen, Interferenz und Doppler-Effekt. Neue Modelle jeweils mit expliziten Annahmen und Referenztests.


## Physics Visual Labs 2.1 – 22 Modelle

Vier Etappen, gemeinsame Oberfläche und getrennte, analytische Modelle. Die folgenden Simulatoren werden über den gemeinsamen Renderer bereitgestellt; Veröffentlichung über die CI von GitHub Pages. Stationäre Modelle besitzen absichtlich keinen Zeitregler. Animationen sind schematisch und stoppen beim Routenwechsel. Aufgaben sind freie Experimente mit aufdeckbarer Erklärung, kein Kompetenznachweis. Fachquelle: https://openstax.org/details/books/college-physics-2e.

### Mechanik

- [Newtonsche Gesetze und Trägheit](https://michifrey.github.io/learn/#/physiklabor/newton): ΣF = m · a; v = v₀ + at; F₁₂ = −F₂₁. Reibungsfreie horizontale Bewegung, konstante Kraft. Gegenkraft wirkt auf den Kraftgeber, nicht auf denselben Körper.
- [Zentrifugalkraft](https://michifrey.github.io/learn/#/physiklabor/centrifugal): Fzf = mω²r; Fz = mω²r. Gleichförmige Rotation; Körper ruht relativ zur Scheibe. Pfeile schematisch.
- [Reibung, Haftung und Bremsweg](https://michifrey.github.io/learn/#/physiklabor/friction): FHaft,max = μs mg; μk = 0,8 μs; sB = v₀²/(2 μk g). Ebene, konstante Reibung; Gleitreibungszahl als Modell 0,8 × Haftreibungszahl; ohne Reaktionsweg, kein reales Fahrzeugmodell.
- [Freier Fall mit Luftwiderstand](https://michifrey.github.io/learn/#/physiklabor/drag): F = mg − kv²; v∞ = √(mg/k). Start aus Ruhe, konstantes g und k, Fall ohne Boden; k=0 entspricht Vakuum.
- [Pendel und Resonanz](https://michifrey.github.io/learn/#/physiklabor/pendulum): f₀ = √(g/L)/(2π); A/Astat = 1/√((1−r²)²+(2ζr)²). Kleinwinkelnäherung, stationäre lineare erzwungene Schwingung, keine Einschwingphase; statische Winkelauslenkung 1°.
- [Impuls und Kollisionen](https://michifrey.github.io/learn/#/physiklabor/collision): p = m₁v₁ + m₂v₂; v₂′−v₁′ = e(v₁−v₂). Eindimensionaler idealer momentaner Stoss bei t=2 s; Darstellung normiert, keine Verformungsberechnung.
- [Hebel und Drehmoment](https://michifrey.github.io/learn/#/physiklabor/lever): M = F · r; Mnetto = F₂r₂ − F₁r₁ (Uhrzeigersinn positiv). Statischer masseloser Hebel, senkrechte Kräfte, reibungsfreies Lager; keine dynamische Rotation.
- [Energieerhaltung](https://michifrey.github.io/learn/#/physiklabor/energy): Epot = mgh; Ekin = ½mv²; Egesamt = konstant. Fall aus Ruhe ohne Widerstand bis zum Boden; nach Erreichen nur Zustand unmittelbar vor Aufprall.

### Elektrizität und Magnetismus

- [Elektrische Stromkreise](https://michifrey.github.io/learn/#/physiklabor/circuit): I = U/R (geschlossen); I = 0 (offen). Ideale Gleichspannungsquelle und ohmscher Widerstand; keine realen Versuche mit Netzspannung.
- [Ohmsches Gesetz](https://michifrey.github.io/learn/#/physiklabor/ohm): U = RI; P = UI. Konstanter temperaturunabhängiger Widerstand, ideale Gleichspannung.
- [Reihen- und Parallelschaltung](https://michifrey.github.io/learn/#/physiklabor/series): Reihe: Rges = R₁+R₂; parallel: 1/Rges = 1/R₁+1/R₂. Ideale Gleichspannungsquelle, zwei ohmsche Widerstände.
- [Magnetfelder](https://michifrey.github.io/learn/#/physiklabor/magnetic): B = μ₀I/(2πr); |B| = μ₀|I|/(2πr). Unendlich langer gerader Leiter, Luft als Vakuumnäherung; Feldlinien symbolisch.
- [Elektromagnetische Induktion](https://michifrey.github.io/learn/#/physiklabor/induction): Φ = BA cos(ωt); Uind = NBAω sin(ωt). Ideal drehende Spule im homogenen Feld, Leerlaufspannung ohne Last.

### Wellen, Optik und Akustik

- [Dopplereffekt](https://michifrey.github.io/learn/#/physiklabor/doppler): fvor = fc/(c−v); fhinter = fc/(c+v). Ruhende Beobachter, Quelle unter Schallgeschwindigkeit, c=343 m/s, kein Wind.
- [Interferenz](https://michifrey.github.io/learn/#/physiklabor/interference): y = y₁+y₂; Ares = 2A |cos(Δφ/2)|. Zwei kohärente gleich starke sinusförmige Wellen gleicher Frequenz und Richtung, v=1 m/s.
- [Linsen und Brennpunkte](https://michifrey.github.io/learn/#/physiklabor/lens): 1/f = 1/g + 1/b; V = −b/g. Dünne Sammellinse, paraxiale Näherung; Strahlbild mit begrenztem Sichtfeld.
- [Farben und Lichtspektrum](https://michifrey.github.io/learn/#/physiklabor/spectrum): f = c/λ; E = hf. Vakuum; RGB-Farbe nur grobe Bildschirmannäherung, keine farbmetrische Simulation.
- [Schallausbreitung](https://michifrey.github.io/learn/#/physiklabor/soundwave): λ = c/f; cLuft ≈ 343 m/s; cWasser ≈ 1480 m/s. Idealisierte Schallgeschwindigkeiten, keine realistische Lautstärke; Animation zeitlich stark verlangsamt.

### Flüssigkeiten und Gase

- [Auftrieb und archimedisches Prinzip](https://michifrey.github.io/learn/#/physiklabor/buoyancy): FA = ρFl g Vverdrängt; FG = ρK g VK. Statisches Modell, homogener Körper, keine Oberflächenspannung; bei Sinken vollständig eingetaucht, ohne Bodenreaktion.
- [Hydrostatischer Druck](https://michifrey.github.io/learn/#/physiklabor/pressure): püber = ρgh; pabs = patm + ρgh. Ruhende Flüssigkeit, konstante Dichte, atmosphärischer Druck 101325 Pa.
- [Bernoulli-Effekt](https://michifrey.github.io/learn/#/physiklabor/bernoulli): A₁v₁ = A₂v₂; p₁ + ½ρv₁² = p₂ + ½ρv₂². Stationär, horizontal, reibungsfrei, inkompressibles Wasser ρ=1000 kg/m³; Druckdifferenz, kein absoluter Druck.
- [Gasgesetze](https://michifrey.github.io/learn/#/physiklabor/gas): pV = nRT; R = 8,314462618 J/(mol·K). Ideales Gas im thermischen Gleichgewicht; Temperatur in Kelvin; Teilchenzahl symbolisch.

Tests: `node tools/test_physics_visual_labs.cjs`; Browser-Smoke-Test in `tools/test_workspace_browser.cjs` für alle 22 Routen bei 1440, 834, 390 und 320 px. Kein Anspruch auf vollständige manuelle Didaktik-/Accessibility-Abnahme.

## Physics Visual Labs 2.1.1 – fachliche Visualisierung

- Zentrifugalkraft: synchronisierte Inertial- und mitrotierende Ansicht; Scheinkraft nur in letzterer, Relativgeschwindigkeit null.
- Konventionelle Stromrichtung: bereits korrigierte Bewegungsrichtung durch SVG-Regression abgesichert.
- Bernoulli: Markierungen nutzen in beiden Rohrabschnitten eine gemeinsame (bei hohen Geschwindigkeiten adaptive) Geschwindigkeitsskala. Die Abschnitte werden separat dargestellt.
- Auftrieb: Pfeillängen proportional zur Kraft innerhalb einer gemeinsamen adaptiven Skala; Sinken als Momentaufnahme, keine Bodenreaktion.
- SVG-Geometrie-Regressionen laufen im bestehenden `tools/test_physics_visual_labs.cjs` und damit in der CI. Manuelle Fach- und Accessibility-Abnahme bleibt separat.


## Physics Visual Labs 2.2 – Quality & Didactic Experience

Fachlicher statischer Review aller 22 Modelle (keine formale pädagogische Abnahme). Zusätzliche unabhängige Invarianten und SVG-Tests laufen mit der bestehenden CI. Die Browser-Suite prüft alle 22 Routen in vier Viewports und die neuen Interaktionen.

| Modell | Prüfkriterium / explizite Grenze |
|---|---|
| Newton | F/m, Trägheit; separates Wechselwirkungspaar A/B, Geberbewegung nicht modelliert |
| Zentrifugal | ω², stationärer Körper im mitrotierenden System |
| Reibung | Haftgrenze, v²-Bremsweg; Bremsdauer kann die sichtbaren 6 s überschreiten |
| Luftwiderstand | Vakuumgrenze, sinkende Geschwindigkeit bei grösserem k |
| Pendel | Eigenfrequenz ∝ 1/√L; stationäre Kleinwinkelnäherung |
| Kollision | Impulserhaltung und nichtnegative Energieumwandlung |
| Hebel | Momentengleichheit, Pfeile enden am Hebel |
| Energie | Konstante Gesamtenergie, massenunabhängiges Falltempo |
| Stromkreis | Offener Schalter als tatsächliche Unterbrechung, Polung, Richtung |
| Ohm | I ∝ U/R |
| Schaltungen | Kirchhoff, zwei explizite Widerstände; Teilströme beschriftet |
| Magnetfeld | Betrag ∝ 1/r, Richtungsumkehr; Feldlinien symbolisch |
| Induktion | Spitzenspannung ∝ Drehfrequenz |
| Doppler | Frequenzdifferenz wächst mit Quelltempo; Wellenfronten symbolisch |
| Interferenz | Phasengleiche Verstärkung, Gegenphase Auslöschung |
| Linse | Hauptstrahlen, virtuelle Rückverlängerung, Brennpunkt und Ausschnittgrenze |
| Spektrum | Energie ∝ 1/λ, RGB nur Annäherung |
| Schall | Mediumabhängige Wellenlänge, kein Schall im Vakuum; Teilchenauslenkung symbolisch |
| Auftrieb | Kräfteverhältnis, Schwimmgleichgewicht |
| Druck | Überdruck ∝ Tiefe |
| Bernoulli | Kontinuität und Druckdifferenz auch bei Erweiterung |
| Gas | p ∝ nT/V; symbolische Teilchen mit Tempo ∝ √T, keine Molekulardynamik |

Bedienung: verständliche Auswahllisten für Schalter, Schaltung und Medium; native Tastaturbedienung, zugängliche Wertebeschriftung, explizite Animation und Einzelschritt (+0,25 s). Für jedes Modell eine fachliche Vorhersage mit drei Antworten, Beobachtungsvergleich und erklärendes Feedback. Keine Bewertung oder Speicherung persönlicher Lerndaten. Eine manuelle Prüfung mit echten Mobilgeräten, Screenreadern und Lernenden bleibt erforderlich.

## Elektromagnetische Induktion mit Drehspule

Der SVG-Versuchsaufbau zeigt zwei Magnetpole, das Feld und eine Drehspule mit Flächennormale. Spulenlage, Fluss, Spannung und die Marker beider Kurven folgen derselben Modellzeit. Die Windungen sind symbolisch und die Spulenfläche skaliert mit dem eingestellten Wert. Beide Diagramme haben eine gemeinsame Zeitachse und eine eigene beschriftete Amplitudenskala.

Bei 1 Hz liegt am Start die Spulennormale in Feldrichtung. Der Fluss ist maximal und die Spannung ist null. Nach einem Einzelschritt von 0,25 s steht die Normale senkrecht zum Feld und die positive Spannung ist maximal. Gemessen wird die Leerlaufspannung.

Die Zeichnung wird einmal aufgebaut. Während der Wiedergabe ändern sich nur die bewegten SVG-Elemente und die Messwerte. Gestaltungsideen aus [Anatomy](https://github.com/wheresryan22/anatomy) und [Teardown](https://github.com/elvarofficial/teardown) sind in einer eigenen SVG-Szene ohne zusätzliche Bibliothek umgesetzt.

Der offene Versuchsaufbau zeigt den Rotor mit sichtbarer Spulenfläche, Lagerung und Schleifringen für die Spannungsabnahme. Die räumliche Ansicht verändert sich synchron zum Diagramm.

## Interferenz in der Wellenwanne

Das Interferenzlabor bietet neben den Wellenkurven eine [räumliche Wellenwanne](https://michifrey.github.io/learn/#/physiklabor/interference/wellenwanne). Zwei punktförmige Erreger erzeugen Kreiswellen im idealisierten Modell. Quellenabstand, Wellenlänge, Phasenverschiebung von B und Messposition sind einstellbar. Quelle B lässt sich abschalten.

Bei zwei aktiven Quellen gilt `y = cos(ωt − krₐ) + cos(ωt − krᵦ + φ)`. Die Canvas-Wasserfläche und der Messwert verwenden dieselbe Superposition. Die Farbe zeigt die momentane Auslenkung. Der Messwert für die Amplitude zeigt die grösstmögliche Auslenkung am ausgewählten Ort. Am symmetrischen Messpunkt ergeben 0° und 180° die Amplituden 2 und 0. Mit einer aktiven Quelle ergibt sich 1.

Das Modell setzt ein konstantes Ausbreitungstempo von 8 cm/s und gleiche, ortsunabhängige Amplituden voraus. Die Kreiswellen sind bereits ausgebildet. Reflexion, Dämpfung und Dispersion werden nicht modelliert. SVG und Canvas 2D laufen lokal im Browser.

Die Erreger sitzen an einer Schiene über dem Glasbecken. Im Modus **Amplitude anzeigen** zeigt die Oberfläche die maximale Auslenkung an jedem Ort. Dunkle Zonen markieren anhaltende Auslöschung. Das Muster bleibt bei unveränderten Parametern stehen, während sich die momentane Auslenkung weiter ändert.
