# Kantonsschule und Berufsmaturität in Learn

Die beiden Bildungswege sind als Struktur für echte Unterrichtsunterlagen vorbereitet. Es gibt noch keine ausgearbeiteten Sek-II-Lernpakete. Die Fächerauswahl ist eine Orientierung und keine Aussage über den vollständigen Stundenplan einer Schule.

## Vorgehen für das erste Lernpaket

1. Schule, Ausbildungsjahr und Fach festhalten. Bei der BM Modell (BM 1 / BM 2) und Ausrichtung, beim Gymnasium gegebenenfalls das Schwerpunktfach angeben.
2. Ein aktuelles Dossier oder Skript und die Lernziele aus dem Unterricht bereitstellen. Eine frühere Prüfung oder bearbeitete Aufgaben helfen beim Abgleich des Niveaus.
3. Unter «Lernpaket vorbereiten» eine Anfrage erstellen und zusammen mit den Dateien im Chat einreichen. Der Anfrageentwurf wird nur im Browser gespeichert und nicht automatisch versendet. Keine automatische Dokumentverarbeitung oder Upload-Funktion behaupten.
4. Lernziele im Originalwortlaut und in der Originalreihenfolge übernehmen. Abgeleitete Ziele ausdrücklich kennzeichnen, solange der Abgleich fehlt.
5. Erklärungen, Skizzen und Beispiele, Lernkarten, mehrschrittige Übungen und eine Probeprüfung mit Musterlösungen und Bewertungskriterien ausarbeiten. Fehleranalyse nur auf Grundlage tatsächlich vorliegender Lösungen erstellen.
6. Mit den Lernenden prüfen, ob Niveau, Verständlichkeit und Prüfungsvorbereitung passen.

## Eintrag eines ausgearbeiteten Themas

Wie bisher gehören die Inhalte in `content/themen/<id>.json`. Sek-II-Metadaten stehen im Themenindex. Das bestehende Inhaltsschema für Lernziele, Kapitel, Karten, Übungen und Prüfungen bleibt nutzbar.

```json
{
  "id": "bm-mathe-beispiel",
  "bildungsweg": "bm",
  "jahr": 1,
  "modelle": ["bm1"],
  "ausrichtungen": ["technik"],
  "fach": "mathe",
  "titel": "Titel aus dem Unterricht",
  "datei": "themen/bm-mathe-beispiel.json"
}
```

Das Beispiel ist eine Metadatenvorlage und kein bereits veröffentlichtes Thema.

- `bildungsweg`: `kanti` oder `bm`. Bestehende Volksschulthemen behalten `klasse` und `stufen` und benötigen kein neues Feld.
- `jahr`: 1–4; `null` oder weglassen für jahrübergreifende Inhalte. Sek-II-Themen verwenden weder `klasse` noch Bez/Sek/Real-Stufen.
- `modelle`: optional `bm1`, `bm2`; fehlend bedeutet beide Modelle.
- `ausrichtungen`: optional `technik`, `wirtschaft`, `gesundheit`, `gestaltung`, `natur`; fehlend bedeutet alle BM-Ausrichtungen.
- `schwerpunkte`: optional bei `kanti`, Liste der Fachbezeichnungen. Der Vergleich zum frei eingegebenen Schwerpunktfach ignoriert Grossschreibung und Akzente. Ohne Eingrenzung gilt das Thema allgemein für den Bildungsweg.
- `fach`: eine für den Bildungsweg im Index konfigurierte Fach-ID.
- `status: "geplant"`: nur verwenden, wenn ein konkretes Thema tatsächlich vorgemerkt werden soll; keine Inhaltsdatei oder leeren Prüfungen vortäuschen.

Ordner für Quellen: `material/kanti/jahr-<n>/<fach>/<thema>/` bzw. `material/bm/jahr-<n>/<ausrichtung>/<fach>/<thema>/`. Bei offenen Angaben `jahr-offen` verwenden und die Ausrichtung weglassen.

Die Profilwahl «Alle Ausbildungsjahre» unterstützt die erste Orientierung und abweichende Ausbildungsverläufe. BM-Jahre meinen die Jahre des BM-Unterrichts, nicht automatisch das EFZ-Lehrjahr. Die Jahresauswahl für Kanti orientiert sich am regulären vierjährigen Gymnasium im Aargau.

## Quellen und Prüfung

- Kanton Aargau, Fächer und Aufbau: https://www.ag.ch/de/themen/bildung-forschung/mittelschulen/gymnasium/faecher-aufbau
- SBFI, Berufsmaturität: https://www.sbfi.admin.ch/de/berufsmaturitaet

Bei Inhalten den an Schule und Jahrgang geltenden Lehrplan anhand der Unterlagen prüfen. Die allgemeinen Quellen ersetzen keine konkreten Unterrichtsziele.

Prüfen mit `python3 tools/validate.py --fix`, `node tools/test_bildungswege.cjs` und den bestehenden Tests.
