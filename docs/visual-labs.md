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
