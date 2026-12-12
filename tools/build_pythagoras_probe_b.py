#!/usr/bin/env python3
"""Add an independent second exam; keep scans and personal assessment private."""
import ast
import json
import math
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main():
    # Reuse drawing functions without the older generator's module-level writes.
    source = ast.parse((ROOT / 'tools/build_pythagoras_testtraining.py').read_text())
    helpers = {'Scene', 'region', 'coord', 'gridspace', 'pyramid', 'tree'}
    definitions = [n for n in source.body if isinstance(n, (ast.Import, ast.ImportFrom)) or isinstance(n, (ast.ClassDef, ast.FunctionDef)) and n.name in helpers]
    ns = {'__file__': str(ROOT / 'tools/build_pythagoras_testtraining.py'), 'INK': '#172b46', 'BLUE': '#2563a6', 'TEAL': '#087f8c', 'LIGHT': '#e6edf4'}
    exec(compile(ast.Module(body=definitions, type_ignores=[]), '<drawing helpers>', 'exec'), ns)
    ns.update(IMG=ROOT / 'content/img/mathe-pythagoras/probe-b', INK='#172b46', BLUE='#2563a6', TEAL='#087f8c', LIGHT='#e6edf4')
    ns['IMG'].mkdir(parents=True, exist_ok=True)
    drawings = {
        'koordinaten': ns['coord']([(-2, -1), (0, 5), (5, 1)]),
        'raum': ns['gridspace'](3, 2, 4),
        'pyramide': ns['pyramid']('18 m', '12 m'),
        'baum': ns['tree']('3 m', '12 m'),
    }
    images = {}
    for name, scene in drawings.items():
        scene.svg(name + '.svg', {'koordinaten': 'Dreieck A(-2|-1), B(0|5), C(5|1)', 'raum': 'Würfelgitter: x als Bodendiagonale, y als Raumdiagonale', 'pyramide': 'Pyramide mit Grundkante 18 m und Körperhöhe 12 m', 'baum': 'Baum mit Bruchstelle auf 3 m und Bodenabstand 12 m'}[name])
        images[name] = f'content/img/mathe-pythagoras/probe-b/{name}.svg'

    tasks = []
    def task(n, title, goal, question, solution, criteria, image=None, explanation=None):
        a = {'id': f'probe-b-{n}', 'nr': str(n), 'titel': title, 'typ': 'offen', 'lernziel': goal,
             'frage': question, 'punkte': sum(p for _, p in criteria), 'musterloesung': solution,
             'kriterien': [{'text': t, 'punkte': p} for t, p in criteria], 'zeilen': 6, 'skizze': True}
        if image:
            a['bild'] = images.get(image, image)
            a['bildAlt'] = title
        if explanation:
            a['erklaerung'] = explanation
        tasks.append(a)
        return a

    a = task(1, 'Zwei Thaleskreise: gemeinsamer Bereich', '2',
         'Zeichne die Thaleskreise über AB und BC. Markiere im Innern des Vierecks alle Punkte P, für die ∠APB stumpf und gleichzeitig ∠BPC spitz ist. Begründe, ob die Kreislinien dazugehören.',
         ['∠APB ist stumpf: P liegt innerhalb des Kreises mit Durchmesser AB.',
          '∠BPC ist spitz: P liegt ausserhalb des Kreises mit Durchmesser BC.',
          'Markiere nur die Schnittmenge dieser Bereiche im Viereck. Punkte auf den Kreislinien und auf den Geraden AB oder BC sind ausgeschlossen.'],
         [('Thaleskreis über AB korrekt', 1), ('Thaleskreis über BC korrekt', 1), ('Gemeinsamer Bereich im Viereck richtig markiert', 1), ('Kreislinien ausgeschlossen und mit 90° begründet', 1)],
         'content/img/mathe-pythagoras/testtraining/region.svg',
         'Beide Bedingungen müssen am selben Punkt erfüllt sein. Prüfe einen Punkt in deiner markierten Fläche.')
    # Reverse the older exam's region: shade inside AB and outside BC.
    scene = ns['region']()
    raw = (ns['IMG'] / 'region-temp.svg')
    scene.svg('region-temp.svg', 'Lösung: innerhalb AB, ausserhalb BC')
    svg = raw.read_text()
    t = (350 - 55) * (290 - 55) / ((290 - 55)**2 + (75 - 260)**2)
    qx, qy = 55 + t * 235, 260 - t * 185
    radius_bc = math.hypot(30, 92.5)
    shade = f'<path d="M55 260 A147.5 147.5 0 0 1 {qx} {qy} A{radius_bc} {radius_bc} 0 0 0 350 260 Z" fill="#a5e3d9"/>'
    circles = f'<g fill="none" stroke="#2563a6" stroke-width="1.5" stroke-dasharray="5 4"><path d="M55 260 A147.5 147.5 0 0 1 350 260"/><circle cx="320" cy="167.5" r="{radius_bc}"/></g>'
    svg = svg.replace('<rect width="100%" height="100%" fill="white"/>', '<rect width="100%" height="100%" fill="white"/>' + shade + circles)
    (ns['IMG'] / 'region-loesung.svg').write_text(svg)
    raw.unlink()
    a['loesungBild'] = 'content/img/mathe-pythagoras/probe-b/region-loesung.svg'
    task(2, 'Winkel begründen', '2',
         'AB ist ein Kreisdurchmesser, M der Mittelpunkt und C liegt auf dem oberen Halbkreis. a) ∠CAB = 32°. Berechne ∠ACB und ∠ABC. b) In einer zweiten Figur gilt ∠ACM = 28°. Berechne ∠MAC und ∠ABC. Zeichne beide Figuren selbst.',
         ['a) ∠ACB = 90° nach Thales; ∠ABC = 180° - 90° - 32° = 58°.',
          'b) MA = MC (Radien). Deshalb ist ∠MAC = 28°. ∠ABC = 180° - 90° - 28° = 62°.'],
         [('a) 90° mit Thales begründet', 1), ('a) 58° mit Winkelsumme', 1), ('b) 28° mit gleichen Radien begründet', 1), ('b) 62° mit Thales und Winkelsumme', 1)])
    task(3, 'Rechteckdiagonale', '6', 'Ein Rechteck ist 8 cm lang und 15 cm breit. Berechne die Diagonale.',
         ['d² = 8² + 15² = 289; d = √289 = 17 cm.'], [('Ansatz mit beiden Seitenquadraten', 1), ('d = 17 cm', 1)])
    task(4, 'Würfel: Fläche oder Körper?', '11', 'Ein Würfel hat die Kantenlänge √6 cm. Berechne zuerst die Flächendiagonale d und dann die Körperdiagonale r. Gib beide exakt und mit vereinfachten Wurzeln an.',
         ['d = √((√6)² + (√6)²) = √12 = 2√3 cm.', 'r = √(d² + (√6)²) = √18 = 3√2 cm.'],
         [('Flächendiagonale d = 2√3 cm', 1), ('Körperdiagonale mit d² und dritter Kante angesetzt', 1), ('r = 3√2 cm exakt', 1)],
         explanation='Die Körperdiagonale führt durch das Innere des Würfels. Sie ist länger als die Flächendiagonale.')
    task(5, 'Gleichseitiges Dreieck: exakt rechnen', '7', 'Ein gleichseitiges Dreieck hat Seiten von 12 cm. Berechne die Höhe exakt und vereinfache die Wurzel.',
         ['Die Höhe halbiert die Basis: 12 : 2 = 6 cm.', 'h = √(12² - 6²) = √108 = 6√3 cm.'],
         [('Halbe Basis 6 cm und Subtraktion', 1), ('h = 6√3 cm, ohne Dezimalnäherung', 1)])
    task(6, 'Höhe und Fläche mit Einheiten', ['5', '7'], 'Ein gleichschenkliges Dreieck hat Basis 8 m und Schenkel von je 7 m. Berechne die Höhe auf cm genau und die Fläche auf 0.01 m². Verwende für die Fläche die ungerundete Höhe.',
         ['Halbe Basis = 4 m. h = √(7² - 4²) = √33 m.', 'h ≈ 5.74 m = 574 cm (auf cm genau).', 'A = 8 × √33 : 2 = 4√33 m² ≈ 22.98 m².'],
         [('Halbe Basis und h = √33 m', 1), ('h ≈ 5.74 m = 574 cm', 1), ('Fläche aus exakter Höhe: 22.98 m²', 1)])
    perimeter = math.sqrt(40) + math.sqrt(41) + math.sqrt(53)
    task(7, 'Umfang im Koordinatensystem', '8', 'Berechne den Umfang von A(-2|-1), B(0|5), C(5|1). Gib ihn zuerst als exakten Wurzelausdruck und dann auf 0.01 LE an. Eine Gittereinheit entspricht einer Längeneinheit.',
         ['AB = √(2² + 6²) = √40 = 2√10 LE.', 'BC = √(5² + (-4)²) = √41 LE; CA = √((-7)² + (-2)²) = √53 LE.', f'U = √40 + √41 + √53 LE ≈ {perimeter:.2f} LE.'],
         [('AB = √40 LE', 1), ('BC = √41 und CA = √53 LE', 1), ('Exakter Umfang als Wurzelsumme', 1), (f'Erst die Summe gerundet: {perimeter:.2f} LE', 1)], 'koordinaten')
    task(8, 'Buchstaben und Flächen', '9', 'x und y sind positiv. a) Berechne die Fläche eines rechtwinkligen Dreiecks mit Katheten 5y und 12y. b) Berechne die Hypotenuse eines rechtwinkligen Dreiecks mit Katheten 15x und 20x.',
         ['a) A = (5y × 12y) : 2 = 30y².', 'b) c = √((15x)² + (20x)²) = √(625x²) = 25x.'],
         [('a) Fläche 30y²', 1), ('b) Seiten vollständig quadriert', 1), ('b) Hypotenuse 25x', 1)])
    task(9, 'Würfelgitter: zwei Hilfsdreiecke', '11', 'Jede kleine Würfelkante ist 1 cm lang. Lies Länge, Tiefe und Höhe aus der Zeichnung ab. x = AB ist die Diagonale am Boden; y = AC führt durch den Körper. Berechne x und y exakt.',
         ['Länge = 3 cm, Tiefe = 2 cm, Höhe = 4 cm.', 'x² = 3² + 2² = 13; x = √13 cm.', 'y² = x² + 4² = 13 + 16 = 29; y = √29 cm.'],
         [('Drei Kantenlängen 3, 2, 4 abgelesen', 1), ('Bodendreieck richtig angesetzt', 1), ('x = √13 cm', 1), ('Zweites Dreieck mit Höhe 4 angesetzt', 1), ('y = √29 cm', 1)], 'raum')
    task(10, 'Pyramide: Mantelfläche', ['7', '11'], 'Eine gerade Pyramide hat eine quadratische Grundfläche mit Kantenlänge 18 m. Die Spitze liegt senkrecht 12 m über der Grundflächenmitte. Alle vier Seitenflächen werden gestrichen, der Boden bleibt frei. Berechne die benötigte Fläche.',
         ['Von der Grundflächenmitte zur Mitte einer Grundkante: 18 : 2 = 9 m.', 'Seitenflächenhöhe hₛ = √(12² + 9²) = √225 = 15 m.', 'Eine Dreiecksfläche: A₁ = 18 × 15 : 2 = 135 m².', 'Vier Seitenflächen: M = 4 × 135 = 540 m².'],
         [('Halbe Grundkante 9 m', 1), ('Rechtwinkliges Dreieck mit Katheten 12 m und 9 m', 1), ('Seitenflächenhöhe 15 m', 1), ('Eine Dreiecksfläche 135 m²', 1), ('Alle vier Seitenflächen, Boden weggelassen', 1), ('Mantelfläche 540 m²', 1)], 'pyramide',
         'Für eine Fläche brauchst du eine Dreiecksfläche, nicht bloss eine schräge Länge. Körperhöhe, Seitenflächenhöhe und Seitenkante sind verschiedene Strecken.')
    task(11, 'Abgeknickter Baum: richtig runden', '5', 'Ein Baum bricht 3 m über dem Boden ab. Seine Spitze berührt den waagrechten Boden 12 m vom Stamm entfernt. Berechne die ursprüngliche Höhe in Metern auf cm genau.',
         ['Der abgeknickte Teil ist die Hypotenuse: l = √(3² + 12²) = √153 m.', 'Ursprüngliche Höhe: H = 3 + √153 m ≈ 15.3693169 m.', 'Auf cm genau: H ≈ 15.37 m.'],
         [('Abgeknickten Teil als Hypotenuse erkannt', 1), ('l = √153 m korrekt', 1), ('Stammrest 3 m addiert', 1), ('Erst am Schluss auf cm gerundet: 15.37 m', 1)], 'baum')

    exam = {'id': 'probe-b-40', 'titel': 'Probeprüfung B: Thales, Pythagoras und Körper - 40 Punkte', 'richtzeit': 50,
            'hinweis': 'Neue Aufgaben im Stil der Schulprüfung. Papier, Taschenrechner, Zirkel und Geodreieck bereitlegen. Beschrifte Skizzen, zeige Rechenwege und rechne mit exakten Werten weiter. Runde erst das Schlussresultat wie verlangt. Die Lösungen erscheinen nach der Abgabe; bewerte danach jeden Rechenschritt mit den Kriterien. Prüfung und Lösungen kannst du in der Übersicht getrennt ausdrucken.', 'aufgaben': tasks}
    assert sum(t['punkte'] for t in tasks) == 40
    chapter = {'id': 'pruefung-nachbesprechen', 'titel': 'Prüfung nachbesprechen: die nächsten Schritte', 'lernziele': ['2', '5', '7', '8', '10', '11'],
               'intro': 'Suche die Ursache eines Fehlers und übe dann genau diesen Schritt. Die neue Probeprüfung B findest du unter Testprüfung.', 'bloecke': [
                   {'t': 'tabelle', 'kopf': ['Fehlerbild', 'So gehst du vor'], 'zeilen': [
                       ['Thalesbereiche passen nicht zu beiden Bedingungen', 'Für jede Strecke einen Kreis zeichnen. Stumpf: innerhalb. Spitz: ausserhalb. Dann nur den gemeinsamen Bereich markieren.'],
                       ['Flächendiagonale statt Körperdiagonale berechnet', 'Bodendreieck zeichnen und danach die Höhe ergänzen: r² = Länge² + Tiefe² + Höhe².'],
                       ['Wurzel zu früh gerundet', 'Exakt bedeutet: √48 = 4√3 stehen lassen. Ist eine Näherung verlangt, erst das Schlussresultat runden.'],
                       ['Eine Höhe berechnet, die Fläche vergessen', 'Jeden Teilauftrag abhaken: h bestimmen; danach A = g × h / 2. Längen in m, Flächen in m².'],
                       ['Pyramidenkante mit Flächenhöhe verwechselt', 'Grundflächenmitte mit der Seitenmitte verbinden: hₛ = √(h² + (a/2)²). Danach M = 4 × a × hₛ / 2.'],
                       ['Seiten gefunden, Umfang falsch addiert', 'Alle drei Längen ungerundet addieren. Erst die Summe runden und mit einer Überschlagsrechnung prüfen.'],
                       ['Baumhöhe nur ungefähr angegeben', 'Stammrest zur Länge des abgeknickten Teils addieren. Auf cm genau in Metern heisst: zwei Nachkommastellen.'] ]},
                   {'t': 'schritte', 'titel': 'Drei kurze Trainingsrunden', 'items': [
                       '10 Minuten: Thaleskreise und Winkel. Begründe jeden Winkel mit einem Satz.',
                       '15 Minuten: Flächendiagonale, Körperdiagonale und Pyramide. Zeichne jeweils das verwendete rechtwinklige Dreieck.',
                       '10 Minuten: exakte Wurzeln, Einheiten und Runden. Danach Probeprüfung B ohne Unterlagen in 50 Minuten lösen.']},
                   {'t': 'merke', 'titel': 'Vor der Abgabe', 'text': 'Habe ich alle Teilaufträge gelöst? Ist meine Hypotenuse die längste Seite? Passen Länge und Flächeneinheit? Habe ich die verlangte Genauigkeit eingehalten?'}]}

    path = ROOT / 'content/themen/mathe-pythagoras.json'
    original = path.read_text()
    data = json.loads(original)
    # Insert only the new objects, preserving the surrounding content formatting.
    if not any(e['id'] == exam['id'] for e in data['pruefungen']):
        original = original.replace('"pruefungen": [', '"pruefungen": [\n' + json.dumps(exam, ensure_ascii=False, indent=2) + ',', 1)
    if not any(c['id'] == chapter['id'] for c in data['lernen']):
        original = original.replace('"lernen": [', '"lernen": [\n' + json.dumps(chapter, ensure_ascii=False, indent=2) + ',', 1)
    path.write_text(original)
    print('Added Probeprüfung B: 11 tasks, 40 points, 50 minutes; five independent diagrams.')


if __name__ == '__main__':
    main()
