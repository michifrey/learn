#!/usr/bin/env python3
"""Create original practice material matching the task types in the supplied test.

The submitted test, handwriting, names and marks are not published.
"""
import html
import json
import math
import re
from pathlib import Path

from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, Color
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

ROOT = Path(__file__).resolve().parents[1]
IMG = ROOT / 'content/img/mathe-pythagoras/testtraining'
OUT = ROOT / 'material/klasse-8/mathe/pythagoras'
IMG.mkdir(parents=True, exist_ok=True)
OUT.mkdir(parents=True, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
pdfmetrics.registerFont(TTFont('DV', FONT))
pdfmetrics.registerFont(TTFont('DVB', FONT.replace('.ttf', '-Bold.ttf')))
INK, BLUE, TEAL, LIGHT = '#172b46', '#2563a6', '#087f8c', '#e6edf4'


class Scene:
    def __init__(self, w=440, h=280):
        self.w, self.h, self.ops = w, h, []

    def line(self, x1, y1, x2, y2, color=INK, width=2, dash=False):
        self.ops.append(('line', (x1, y1, x2, y2, color, width, dash)))

    def circle(self, x, y, r, color=INK, width=1.5):
        self.ops.append(('circle', (x, y, r, color, width)))

    def text(self, x, y, text, size=16, color=INK):
        self.ops.append(('text', (x, y, text, size, color)))

    def poly(self, points, color=INK, width=2):
        for a, b in zip(points, points[1:] + points[:1]):
            self.line(*a, *b, color, width)

    def shade_region(self):
        self.ops.append(('shade', ()))

    def svg(self, name, title):
        s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" role="img"><title>{html.escape(title)}</title><rect width="100%" height="100%" fill="white"/>']
        for typ, args in self.ops:
            if typ == 'line':
                a,b,c,d,col,w,dash = args
                s.append(f'<line x1="{a}" y1="{b}" x2="{c}" y2="{d}" stroke="{col}" stroke-width="{w}"'+(' stroke-dasharray="6 5"' if dash else '')+'/>')
            elif typ == 'circle':
                x,y,r,col,w = args
                s.append(f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{col}" stroke-width="{w}" fill="none"/>')
            elif typ == 'shade':
                s.append('<defs><clipPath id="quadrilateral"><polygon points="55,260 350,260 290,75 55,40"/></clipPath><mask id="outside"><rect width="440" height="300" fill="white"/><circle cx="202.5" cy="260" r="147.5" fill="black"/></mask></defs><g clip-path="url(#quadrilateral)"><circle cx="320" cy="167.5" r="97.24325169388363" fill="#a5e3d9" mask="url(#outside)"/></g>')
            else:
                x,y,t,size,col = args
                s.append(f'<text x="{x}" y="{y}" font-family="DejaVu Sans,Arial,sans-serif" font-size="{size}" fill="{col}">{html.escape(t)}</text>')
        (IMG / name).write_text(''.join(s)+'</svg>')
        return 'content/img/mathe-pythagoras/testtraining/' + name

    def pdf(self, c, x, y, w, h):
        scale = min(w/self.w, h/self.h)
        c.saveState()
        c.translate(x+(w-self.w*scale)/2, y+h)
        c.scale(scale, scale)
        viewport=c.beginPath();viewport.rect(0,-self.h,self.w,self.h)
        c.clipPath(viewport,stroke=0,fill=0)
        for typ, args in self.ops:
            if typ == 'line':
                a,b,d,e,col,lw,dash = args
                c.setStrokeColor(HexColor(col)); c.setLineWidth(lw)
                c.setDash([6,5] if dash else [])
                c.line(a,-b,d,-e)
            elif typ == 'circle':
                a,b,r,col,lw=args
                c.setStrokeColor(HexColor(col));c.setLineWidth(lw);c.setDash([])
                c.circle(a,-b,r,stroke=1,fill=0)
            elif typ == 'shade':
                c.saveState()
                path=c.beginPath();path.rect(0,-300,440,300);path.circle(202.5,-260,147.5)
                c.clipPath(path,stroke=0,fill=0,fillMode=0)
                path=c.beginPath();path.moveTo(55,-260)
                for x0,y0 in [(350,260),(290,75),(55,40)]:path.lineTo(x0,-y0)
                path.close();c.clipPath(path,stroke=0,fill=0)
                c.setFillColor(HexColor('#a5e3d9'));c.circle(320,-167.5,math.hypot(30,92.5),fill=1,stroke=0)
                c.restoreState()
            else:
                a,b,t,size,col=args
                c.setFillColor(HexColor(col));c.setFont('DV',size);c.drawString(a,-b,t)
        c.restoreState()


def region():
    s=Scene(440,300)
    pts=[(55,260),(350,260),(290,75),(55,40)]
    s.poly(pts)
    for p,n in zip(pts,'ABCD'): s.text(p[0]-16,p[1]+(23 if n in 'AB' else -10),n)
    s.text(194,282,'a = AB',15,BLUE);s.text(330,160,'b = BC',15,TEAL)
    s.text(75,24,'Konstruiere die beiden Thaleskreise.',13)
    return s


def angles():
    s=Scene(780,230)
    for k,(theta,label) in enumerate([(74,'a'),(48,'b'),(68,'c')]):
        cx=130+k*260;cy=130;r=85
        A=(cx-r,cy);B=(cx+r,cy)
        C=(cx+r*math.cos(math.radians(theta)),cy-r*math.sin(math.radians(theta)))
        s.circle(cx,cy,r,'#8193a8');s.poly([A,B,C]);s.text(A[0]-14,cy+20,'A');s.text(B[0]+3,cy+20,'B');s.text(C[0],C[1]-8,'C');s.text(cx-5,cy+20,'M',13)
        s.text(cx-100,22,f'{label})',17,BLUE)
        if k==0:
            s.text(A[0]+32,cy-8,'37°',14);s.text(B[0]-36,cy-10,'ε',17,TEAL)
        elif k==1:
            s.line(cx,cy,*C,BLUE,1.5);s.text(C[0]-48,C[1]+29,'24°',14)
            s.text(B[0]-33,cy-8,'ε',17,TEAL)
            s.text(cx-110,225,'24° = Winkel ACM',13)
        else:
            D=(cx+r*math.cos(math.radians(126)),cy-r*math.sin(math.radians(126)))
            s.line(*D,*B);s.text(D[0]-14,D[1]-8,'D')
            # AC and DB intersect; calculate their common point.
            def cross(a,b):return a[0]*b[1]-a[1]*b[0]
            u=(C[0]-A[0],C[1]-A[1]);v=(B[0]-D[0],B[1]-D[1]);v0=(D[0]-A[0],D[1]-A[1])
            t=cross(v0,v)/cross(u,v);E=(A[0]+t*u[0],A[1]+t*u[1])
            s.text(E[0]+7,E[1]-5,'E',14);s.text(E[0]-6,E[1]+22,'ε',17,TEAL)
            s.text(A[0]+30,cy-7,'34°',13);s.text(B[0]-49,cy-8,'27°',13)
            s.text(cx-110,225,'ε = Winkel AEB',13)
    return s


def coord(pts=None):
    s=Scene(390,285)
    def p(x,y):return (150+30*x,205-30*y)
    for x in range(-4,6):s.line(*p(x,-3),*p(x,6),LIGHT,1)
    for y in range(-3,7):s.line(*p(-4,y),*p(5,y),LIGHT,1)
    s.line(*p(-4,0),*p(5,0),INK,1);s.line(*p(0,-3),*p(0,6),INK,1)
    for x in range(-3,6):s.text(p(x,0)[0]-4,p(x,0)[1]+16,str(x),10)
    for y in range(-2,7):
        if y:s.text(p(0,y)[0]+5,p(0,y)[1]+3,str(y),10)
    pts=pts or [(-3,-2),(-1,5),(4,2)]
    s.poly([p(*v) for v in pts],BLUE,2.5)
    for v,n in zip(pts,'ABC'):q=p(*v);s.text(q[0]-16,q[1]-8,n,16)
    s.text(315,220,'x',12);s.text(155,18,'y',12)
    return s


def gridspace(nx=4,ny=2,nz=3):
    s=Scene(430,290)
    def p(x,y,z):return (80+48*x+22*y,250-17*y-48*z)
    # Visible front, side and top faces are subdivided into unit squares.
    for x in range(nx+1):
        s.line(*p(x,0,0),*p(x,0,nz),'#8193a8',1)
        s.line(*p(x,0,nz),*p(x,ny,nz),'#8193a8',1)
    for z in range(nz+1):
        s.line(*p(0,0,z),*p(nx,0,z),'#8193a8',1)
        s.line(*p(nx,0,z),*p(nx,ny,z),'#8193a8',1)
    for y in range(ny+1):
        s.line(*p(nx,y,0),*p(nx,y,nz),'#8193a8',1)
        s.line(*p(0,y,nz),*p(nx,y,nz),'#8193a8',1)
    A=p(0,0,0);B=p(nx,ny,0);C=p(nx,ny,nz)
    s.line(*A,*B,BLUE,3,True);s.line(*A,*C,TEAL,3)
    for q,n in [(A,'A'),(B,'B'),(C,'C')]:s.text(q[0]+5,q[1]+18,n)
    s.text((A[0]+B[0])/2,(A[1]+B[1])/2+20,'x',18,BLUE)
    s.text((A[0]+C[0])/2-15,(A[1]+C[1])/2-8,'y',18,TEAL)
    s.text(18,23,'Jede kleine Würfelkante: 1 cm',15)
    return s


def pyramid(a='30 m',h='18 m'):
    s=Scene(430,270);A=(45,210);B=(300,240);C=(385,175);D=(130,145);S=(215,30);O=(215,193);F=(172,225)
    s.poly([A,B,C,D]);
    for q in [A,B,C,D]:s.line(*S,*q)
    s.line(*S,*O,BLUE,2,True);s.line(*O,*F,BLUE,2,True);s.line(*S,*F,TEAL,2)
    s.text(235,115,'h = '+h,16,BLUE);s.text(115,258,'a = '+a,16)
    s.text(176,141,'hₛ',18,TEAL);s.text(215,211,'O',13);s.text(169,241,'F',13)
    s.text(25,22,'O: Mitte der Grundfläche; F: Seitenmitte',13)
    return s


def tree(break_h='6 m',distance='14 m'):
    s=Scene(440,230);s.line(40,195,400,195,INK,2);s.line(80,195,80,50,INK,5);s.line(80,50,370,195,TEAL,5)
    s.line(95,195,95,180,BLUE,1);s.line(95,180,80,180,BLUE,1)
    s.text(15,125,break_h,18,BLUE);s.text(200,220,distance,18,BLUE);s.text(180,92,'abgeknickter Teil',14,TEAL)
    return s


def cube():
    s=Scene(400,250)
    A=(65,220);B=(250,220);C=(325,160);D=(140,160)
    E=(65,65);F=(250,65);G=(325,5);H0=(140,5)
    s.poly([A,B,C,D]);s.poly([E,F,G,H0])
    for p,q in zip([A,B,C,D],[E,F,G,H0]):s.line(*p,*q)
    s.line(*A,*C,BLUE,2,True);s.line(*A,*G,TEAL,3)
    s.text(185,202,'d',20,BLUE);s.text(177,110,'r',20,TEAL);s.text(115,242,'Kantenlänge a',16)
    return s


def triangle(base='12 cm',side='12 cm'):
    s=Scene(400,240);A=(45,205);B=(355,205);C=(200,25);F=(200,205)
    s.poly([A,B,C]);s.line(*C,*F,TEAL,2,True)
    s.text(170,232,base,17);s.text(285,107,side,17);s.text(210,130,'h',20,TEAL)
    s.line(200,190,215,190,BLUE,1);s.line(215,190,215,205,BLUE,1)
    return s


FIG = {'region':region(),'winkel':angles(),'koordinaten':coord(),'raum':gridspace(),'pyramide':pyramid(),'baum':tree()}
PATHS={k:s.svg(k+'.svg', {'region':'Viereck mit den Strecken AB und BC','winkel':'Drei Winkelfiguren: AB ist jeweils ein Durchmesser','koordinaten':'Dreieck A(-3|-2), B(-1|5), C(4|2)','raum':'Würfelgitter mit Grundflächendiagonale x und Raumdiagonale y','pyramide':'Quadratische Pyramide mit Körperhöhe h und Seitenflächenhöhe hₛ','baum':'Abgeknickter Baum mit rechtwinkligem Hilfsdreieck'}[k]) for k,s in FIG.items()}
solution_scene=region()
solution_scene.ops=[op for op in solution_scene.ops if not (op[0]=='text' and 'Konstruiere' in op[1][2])]
solution_scene.ops.insert(0,('shade',()))
solution_scene.circle(202.5,260,147.5,BLUE,1.3)
solution_scene.circle(320,167.5,math.hypot(30,92.5),TEAL,1.3)
solution_scene.text(20,22,'Grün: beide Bedingungen zugleich',14,TEAL)
FIG['region-loesung']=solution_scene
PATHS['region-loesung']=solution_scene.svg('region-loesung.svg','Lösung: innerhalb des BC-Kreises, ausserhalb des AB-Kreises und innerhalb des Vierecks')


def task(id,nr,title,q,lz,solution,criteria,fig=None):
    a={'id':id,'nr':nr,'titel':title,'typ':'offen','lernziel':lz,'frage':q,'punkte':sum(p for _,p in criteria),'musterloesung':solution,'kriterien':[{'text':t,'punkte':p} for t,p in criteria],'zeilen':6,'skizze':True}
    if fig:a.update(bild=PATHS[fig],bildAlt=title)
    return a


EXAM=[
task('test23-1','1','Thales als Flächenbereich','Zeichne beide Thaleskreise über a = AB und b = BC. Markiere im Innern des Vierecks alle Punkte P, für die Winkel BPC stumpf und Winkel APB gleichzeitig spitz ist. Die Kreisbögen selbst gehören nicht zur Lösung.','2',
 ['Thaleskreis über BC: Winkel BPC ist im Kreisinnern stumpf.','Thaleskreis über AB: Winkel APB ist ausserhalb des Kreises spitz.','Gesucht ist der Teil innerhalb des Vierecks, der im Kreis über BC und ausserhalb des Kreises über AB liegt. Die Kreislinien sind ausgeschlossen.'],
 [('Kreis mit Durchmesser AB korrekt',1),('Kreis mit Durchmesser BC korrekt',1),('Gemeinsamer Bereich innerhalb BC-Kreis und ausserhalb AB-Kreis markiert',2)],'region'),
task('test23-2','2','Winkelketten statt Messen','AB ist in allen drei Figuren ein Durchmesser und M sein Mittelpunkt. Bestimme jeweils ε und begründe mit Thales, Winkelsumme oder gleichschenkligem Dreieck. a) Winkel CAB = 37°. b) Winkel ACM = 24°. c) E ist der Schnittpunkt von AC und DB; Winkel EAB = 34°, Winkel ABE = 27°, gesucht ist Winkel AEB.','2',
 ['a) Winkel ACB = 90° (Thales). ε = 180° - 90° - 37° = 53°.','b) MA = MC, also Winkel MAC = Winkel ACM = 24°. Wegen Thales: ε = 180° - 90° - 24° = 66°.','c) Im Dreieck AEB: ε = 180° - 34° - 27° = 119°.'],
 [('a) 53° mit Thales und Winkelsumme',2),('b) 66° mit gleicher Radiuslänge und Winkelsumme',2),('c) 119° mit Winkelsumme im passenden Teildreieck',2)],'winkel'),
task('test23-3','3','Diagonalen und Dreieckshöhen','Skizziere jede Teilaufgabe und markiere das rechtwinklige Hilfsdreieck. a) Rechteck 9 cm × 12 cm: Diagonale d. b) Würfel mit Kante √5 cm: Körperdiagonale r exakt. c) Gleichseitiges Dreieck mit Seite 10 cm: Höhe h exakt, Wurzel vereinfachen. d) Gleichschenkliges Dreieck mit Basis 6 m und Schenkeln 8 m: Höhe auf cm genau und Fläche auf 0.01 m². Rechne die Fläche mit der ungerundeten Höhe.',['6','7','9','11'],
 ['a) d = √(9² + 12²) = √225 = 15 cm.','b) r² = (√5)² + (√5)² + (√5)² = 15; r = √15 cm. Die Flächendiagonale wäre nur √10 cm.','c) Halbe Basis = 5 cm. h = √(10² - 5²) = √75 = 5√3 cm.','d) Halbe Basis = 3 m. h = √(8² - 3²) = √55 m ≈ 7.42 m = 742 cm.','A = 6 × √55 : 2 = 3√55 m² ≈ 22.25 m².'],
 [('a) d = 15 cm mit Ansatz',2),('b) r = √15 cm mit drei Dimensionen',2),('c) h = 5√3 cm mit halber Basis',2),('d) Halbe Basis und h = √55 m',1),('d) Höhe auf cm genau',1),('d) A ≈ 22.25 m² aus exakter Höhe',1)]),
task('test23-4','4','Dreiecksumfang im Koordinatensystem','Bestimme den Umfang des Dreiecks mit A(-3|-2), B(-1|5), C(4|2). Eine Gittereinheit ist eine Längeneinheit. Gib zuerst den exakten Wurzelausdruck und danach den Umfang auf 0.01 LE an.','8',
 ['AB = √(2² + 7²) = √53. BC = √(5² + (-3)²) = √34. CA = √((-7)² + (-4)²) = √65.','U = √53 + √34 + √65 LE ≈ 21.17 LE. Erst die Summe runden.'],
 [('Alle drei Seiten aus Koordinatendifferenzen richtig',1),('Exakter Umfang als Summe dreier Wurzeln',1),('U ≈ 21.17 LE',1)],'koordinaten'),
task('test23-5','5','Rechnen mit Buchstaben','Alle Variablen sind positiv. a) Ein rechtwinkliges Dreieck hat Katheten 6t und 8t. Bestimme die Fläche. b) Ein rechtwinkliges Dreieck hat Katheten 20z und 21z. Bestimme die Hypotenuse exakt.','9',
 ['a) A = (6t × 8t) : 2 = 24t². Dafür wird die Hypotenuse nicht benötigt.','b) c = √((20z)² + (21z)²) = √(841z²) = 29z, weil z > 0.'],
 [('a) Flächenformel und 24t²',2),('b) Quadrate korrekt und 29z',2)]),
task('test23-6','6','Zweimal Pythagoras im Würfelgitter','Jede kleine Würfelkante ist 1 cm lang. A ist die vordere linke untere Ecke, B die hintere rechte untere Ecke und C liegt senkrecht über B ganz oben. Bestimme x = AB und y = AC exakt. Lies die drei Kantenlängen aus dem Gitter ab.','11',
 ['Der Körper ist 4 cm lang, 2 cm tief und 3 cm hoch.','x² = 4² + 2² = 20; x = √20 = 2√5 cm.','y² = x² + 3² = 20 + 9 = 29; y = √29 cm.'],
 [('Kantenlängen 4, 2, 3 korrekt gelesen',1),('x = 2√5 cm',1),('Zweites rechtwinkliges Dreieck mit Höhe 3 verwendet',1),('y = √29 cm',1)],'raum'),
task('test23-7','7','Pyramide: Nur die Seitenflächen','Ein Modell hat eine quadratische Grundfläche mit a = 30 m und die senkrechte Körperhöhe h = 18 m. Alle vier Seitenflächen sollen gestrichen werden, der Boden nicht. Berechne die gesamte Fläche auf ganze m². Unterscheide Körperhöhe h, Seitenflächenhöhe hₛ und Seitenkante.',['7','11'],
 ['Von der Grundflächenmitte O zur Seitenmitte F sind es a : 2 = 15 m.','hₛ = √(18² + 15²) = √549 = 3√61 m.','Eine Seitenfläche: A₁ = 30 × √549 : 2. Vier Seitenflächen: M = 4 × A₁ = 60√549 m².','M ≈ 1405.8449 m², also 1406 m². Die Grundfläche wird nicht addiert; mit der Seitenkante würde die Dreiecksfläche falsch berechnet.'],
 [('a/2 = 15 m als waagrechte Kathete',1),('Ansatz für hₛ aus h und a/2',1),('hₛ = √549 m, exakt weiterverwendet',1),('Fläche einer Dreiecksseite a × hₛ / 2',1),('Vier Seitenflächen ohne Boden',1),('Ergebnis 1406 m²',1)],'pyramide'),
task('test23-8','8','Abgeknickter Baum','Ein Baum bricht 6 m über dem Boden ab. Seine Spitze berührt den waagrechten Boden 14 m vom Stamm entfernt. Bestimme die ursprüngliche Baumhöhe auf cm genau und gib sie in Metern an. Zeichne eine beschriftete Skizze.','5',
 ['Der abgeknickte Teil ist die Hypotenuse: l = √(6² + 14²) = √232 = 2√58 m.','Die ursprüngliche Höhe besteht aus Stammrest UND abgeknicktem Teil: H = 6 + √232 m.','H ≈ 21.231546 m, auf cm genau: 21.23 m.'],
 [('Rechtwinklige Skizze, abgeknickter Teil als Hypotenuse',1),('l = √232 m',1),('Stammrest von 6 m addiert',1),('H ≈ 21.23 m',1)],'baum'),
]
assert sum(a['punkte'] for a in EXAM)==40
EXAM[0]['loesungBild']=PATHS['region-loesung']


# Six pages, three tasks per page, with deliberately varied numbers and transfer.
WORK=[
('Thales und Winkel','2','AB ist ein Durchmesser, C liegt auf dem Kreis. Winkel CAB = 41°. Berechne Winkel ACB und Winkel CBA mit Begründung.', ['ACB = 90° (Thales). CBA = 180° - 90° - 41° = 49°.'],None),
('Zwei Bedingungen gleichzeitig','2','Zeichne über AB und BC die Thaleskreise. Markiere im Viereck den Bereich: Winkel BPC stumpf, Winkel APB spitz. Erkläre, ob die Kreisbögen dazugehören.', ['Stumpf über BC: innerhalb des BC-Kreises. Spitz über AB: ausserhalb des AB-Kreises.','Beide Bedingungen müssen gleichzeitig gelten; nur der gemeinsame Bereich im Viereck zählt.','Die Kreisbögen liefern 90° und gehören nicht dazu.'],'region'),
('Winkelsumme im Teildreieck','2','Zwei Sehnen schneiden sich in E. Im Dreieck AEB sind die Winkel bei A und B 29° und 36°. Berechne Winkel AEB. Zeichne nur das benötigte Teildreieck.', ['AEB = 180° - 29° - 36° = 115°.','Die übrigen Linien der Kreisfigur werden für diese Teilrechnung nicht benötigt.'],None),
('Rechteckdiagonale','6','Ein Rechteck ist 7 cm breit und 24 cm lang. Skizziere die Diagonale und berechne ihre Länge.', ['d² = 7² + 24² = 625. d = 25 cm.','Die Diagonale ist die Hypotenuse.'],None),
('Flächen- oder Körperdiagonale?','11','Ein Würfel hat die Kantenlänge √7 cm. Bestimme die Diagonale einer Seitenfläche und die Körperdiagonale exakt.', ['Flächendiagonale: d² = 7 + 7 = 14; d = √14 cm.','Körperdiagonale: r² = d² + 7 = 21; r = √21 cm.'],None),
('Gleichseitiges Dreieck','7','Ein gleichseitiges Dreieck hat die Seitenlänge 12 cm. Zeichne die Höhe ein und gib ihre Länge als vereinfachte Wurzel an.', ['Die Höhe halbiert die Basis: 6 cm.','h = √(12² - 6²) = √108 = 6√3 cm.'],None),
('Höhe und Fläche','7','Ein gleichschenkliges Dreieck hat Basis 10 cm und Schenkel 13 cm. Berechne Höhe und Flächeninhalt.', ['Halbe Basis = 5 cm. h = √(13² - 5²) = 12 cm.','A = 10 × 12 : 2 = 60 cm².'],None),
('Wurzeln exakt lassen','9','Vereinfache √108, √200 und √(50q²), wobei q > 0 gilt. Schreibe jeweils auf, welche Quadratzahl du aus der Wurzel ziehst.', ['√108 = √(36 × 3) = 6√3.','√200 = √(100 × 2) = 10√2.','√(50q²) = √(25 × 2 × q²) = 5q√2.'],None),
('Drei Seiten, ein Umfang','8','A(-2|-1), B(1|3), C(5|-1): Skizziere das Dreieck und berechne den Umfang zuerst exakt und dann auf 0.01 LE.', ['AB = √(3² + 4²) = 5. BC = √(4² + (-4)²) = 4√2. CA = 7.','U = 12 + 4√2 LE ≈ 17.66 LE.'],None),
('Fläche mit Variablen','9','Die Katheten eines rechtwinkligen Dreiecks messen 7y und 8y, y > 0. Berechne die Fläche. Erkläre, warum im Resultat y² vorkommt.', ['A = 7y × 8y : 2 = 28y².','Länge mal Länge ergibt eine Fläche; y × y = y².'],None),
('Hypotenuse mit Variablen','9','Die Katheten messen 9x und 40x, x > 0. Berechne die Hypotenuse exakt und zeige das Quadrieren der ganzen Terme.', ['c² = (9x)² + (40x)² = 81x² + 1600x² = 1681x².','c = 41x. Nicht 9x² + 40x² rechnen.'],None),
('Eine Wurzel als Kantenlänge','11','Ein Würfel hat die Kantenlänge 2√2 cm. Berechne die Körperdiagonale exakt. Beginne mit dem Quadrat der Kantenlänge.', ['(2√2)² = 4 × 2 = 8 cm².','r = √(8 + 8 + 8) = √24 = 2√6 cm.'],None),
('Bodenstrecke und Raumstrecke','11','Ein Quader aus 1-cm-Würfeln ist 3 cm lang, 4 cm tief und 2 cm hoch. Zeichne Boden- und Raumdiagonale und berechne beide exakt.', ['d = √(3² + 4²) = 5 cm.','r = √(d² + 2²) = √29 cm.'],None),
('Mantelfläche einer Pyramide','11','Eine quadratische Pyramide hat Grundkante 24 m und Körperhöhe 9 m. Berechne die Fläche der vier Dreiecksseiten ohne Boden.', ['Halbe Grundkante = 12 m. hₛ = √(9² + 12²) = 15 m.','M = 4 × (24 × 15 : 2) = 720 m².'],None),
('Pyramide ohne frühes Runden','11','Eine quadratische Pyramide hat Grundkante 20 m und Körperhöhe 12 m. Berechne die Mantelfläche auf 0.01 m². Benutze die exakte Seitenflächenhöhe.', ['hₛ = √(12² + 10²) = √244 = 2√61 m.','M = 2 × 20 × √244 = 80√61 m² ≈ 624.82 m².'],None),
('Stammrest nicht vergessen','5','Ein Baum knickt 4 m über dem Boden ab. Seine Spitze liegt 15 m vom Stamm entfernt. Berechne die ursprüngliche Höhe auf cm genau.', ['Abgeknickter Teil: l = √(4² + 15²) = √241 m.','Ursprüngliche Höhe H = 4 + √241 m ≈ 19.52 m.'],None),
('Hypotenuse oder Kathete?','4','Ein 13 m langes Seil verbindet die Spitze eines senkrechten Masts mit einem Bodenpunkt 5 m vom Mast entfernt. Berechne die Masthöhe.', ['Das Seil ist die Hypotenuse. h² = 13² - 5² = 144.','h = 12 m. Die 5 m sind keine zusätzliche Masthöhe.'],None),
('Dach: halbe Spannweite','7','Ein symmetrischer Dachquerschnitt ist 10 m breit; der First liegt 3 m über der waagrechten Grundlinie. Berechne beide schrägen Dachseiten zusammen, zuerst exakt und dann auf 0.01 m.', ['Eine Dachseite hat Katheten 5 m und 3 m: l = √34 m.','Beide Seiten zusammen: 2√34 m ≈ 11.66 m.'],None),
]
extra_figures={'wuerfel':cube(),'gleichseitig':triangle(),'gleichschenklig':triangle('10 cm','13 cm'),
    'koordinaten-training':coord([(-2,-1),(1,3),(5,-1)]),'raum-training':gridspace(3,4,2),
    'pyramide-training':pyramid('24 m','9 m'),'pyramide-training2':pyramid('20 m','12 m'),
    'baum-training':tree('4 m','15 m')}
for key,scene in extra_figures.items():
    FIG[key]=scene;PATHS[key]=scene.svg(key+'.svg','Hilfsskizze zur Übungsaufgabe '+key)
work_figures={5:'wuerfel',6:'gleichseitig',7:'gleichschenklig',9:'koordinaten-training',12:'wuerfel',13:'raum-training',14:'pyramide-training',15:'pyramide-training2',16:'baum-training'}
WORK=[(*a[:4],work_figures.get(i,a[4])) for i,a in enumerate(WORK,1)]


STYLE=ParagraphStyle('body',fontName='DV',fontSize=10.1,leading=14,textColor=HexColor(INK))
SMALL=ParagraphStyle('small',parent=STYLE,fontSize=9,leading=12)
W,H=595.276,841.89

def para(c,text,x,y,w,style=STYLE):
    p=Paragraph(html.escape(text).replace('\n','<br/>'),style)
    _,h=p.wrap(w,1000);p.drawOn(c,x,y-h);return y-h

def header(c,title,sub,page,total,solution=False):
    c.setFillColor(HexColor(INK));c.rect(0,H-83,W,83,fill=1,stroke=0)
    c.setFillColor(HexColor('#7ee0d3'));c.setFont('DVB',9);c.drawString(38,H-27,'MATHEMATIK 2 · THALES UND PYTHAGORAS')
    c.setFillColor(HexColor('#ffffff'));c.setFont('DVB',19);c.drawString(38,H-53,title)
    c.setFont('DV',9);c.drawString(38,H-70,sub)
    c.setFillColor(HexColor(INK));c.setFont('DV',9)
    c.drawString(38,25,'Lösungen separat vergleichen' if not solution else 'Musterlösungen · Gleichwertige exakte Schreibweisen gelten ebenfalls.')
    c.drawRightString(W-38,25,f'{page} / {total}')

def lines(c,y,n=4,right=None):
    c.setStrokeColor(HexColor(LIGHT));c.setLineWidth(.5)
    for i in range(n):c.line(40,y-i*15,right or W-40,y-i*15)

def write_exam():
    p=OUT/'Pythagoras_Probepruefung_nach_Schultest.pdf';c=canvas.Canvas(str(p),pagesize=(W,H))
    c.setTitle('Probeprüfung nach Schultest - Thales und Pythagoras')
    for page in range(4):
        header(c,'Probeprüfung · 40 Punkte','60 Minuten · Neue Zahlen, gleiche Aufgabentypen wie im Schultest',page+1,4)
        y=H-105
        if page==0:
            y=para(c,'Name: ______________________    Datum: ____________    Punkte: ____ / 40',38,y,520,SMALL)-8
            y=para(c,'Rechenweg zeigen. Mit exakten Werten weiterrechnen. Erst das Schlussresultat wie verlangt runden. Lineal, Zirkel und Taschenrechner verwenden.',38,y,520,SMALL)-13
        for task_i in range(2):
            slot_top=y
            slot_height=295 if page==0 else 326
            a=EXAM[page*2+task_i]
            c.setFillColor(HexColor(TEAL));c.setFont('DVB',12);c.drawString(38,y,f"{a['nr']}. {a['titel']}")
            c.setFont('DVB',10);c.drawRightString(W-38,y,f"{a['punkte']} P.");y-=10
            y=para(c,a['frage'],38,y,520)-8
            if a.get('bild'):
                key=next(k for k,v in PATHS.items() if v==a['bild']);height=130 if key=='winkel' else 150
                FIG[key].pdf(c,80,y-height,435,height);y-=height+8
            n=max(2,int((y-(slot_top-slot_height+25))/15))
            lines(c,y,n);y=slot_top-slot_height
        assert y>42,(page,y)
        c.showPage()
    c.save();return p

def write_exam_solutions():
    p=OUT/'Pythagoras_Probepruefung_nach_Schultest_Loesungen.pdf';c=canvas.Canvas(str(p),pagesize=(W,H));c.setTitle('Musterlösungen zur Probeprüfung - 40 Punkte')
    for page in range(2):
        header(c,'Lösungen zur Probeprüfung','40 Punkte · Rechenwege und Bewertung',page+1,2,True);y=H-110
        for a in EXAM[page*4:page*4+4]:
            c.setFillColor(HexColor(TEAL));c.setFont('DVB',12);c.drawString(38,y,f"{a['nr']}. {a['titel']} ({a['punkte']} P.)");y-=14
            for t in a['musterloesung']:y=para(c,t,38,y,520)-7
            y=para(c,'Bewertung: '+'; '.join(f"{v['text']} ({v['punkte']} P.)" for v in a['kriterien']),38,y,520,SMALL)-20
            if a['nr']=='1':
                FIG['region-loesung'].pdf(c,170,y-105,255,105)
                y-=115
        assert y>45,(page,y)
        c.showPage()
    c.save();return p

def write_work(solutions=False):
    p=OUT/('Pythagoras_Uebungsblaetter_Loesungen.pdf' if solutions else 'Pythagoras_Uebungsblaetter_nach_Schultest.pdf')
    c=canvas.Canvas(str(p),pagesize=(W,H));c.setTitle('Übungsblätter nach Schultest'+(' - Lösungen' if solutions else ''))
    themes=['Thales und Winkelbereiche','Diagonalen und exakte Wurzeln','Höhen, Wurzeln und Koordinaten','Variablen sicher verwenden','Im Raum und an der Pyramide','Textaufgaben mit Skizze']
    pages=3 if solutions else 6
    count=6 if solutions else 3
    for page in range(pages):
        theme=' / '.join(themes[page*2:page*2+2]) if solutions else themes[page]
        header(c,('Lösungen' if solutions else 'Übungsblatt')+f' {page+1} · Training',theme,page+1,pages,solutions)
        y=H-109
        if not solutions:y=para(c,'Name: ____________________  Rechenweg zeigen; erst am Schluss runden.',38,y,520,SMALL)-16
        for i,(title,lz,q,ans,fig) in enumerate(WORK[page*count:page*count+count],start=page*count+1):
            c.setFillColor(HexColor(TEAL));c.setFont('DVB',11.5);c.drawString(38,y,f'{i}. {title}');y-=12
            if solutions:
                for t in ans:y=para(c,t,38,y,520)-6
                y-=24
            else:
                y=para(c,q,38,y,520)-9
                if fig:
                    FIG[fig].pdf(c,325,y-110,210,110);lines(c,y-15,6,right=305);y-=120
                else:lines(c,y-12,6);y-=112
                y-=16
        assert y>43,(page,y)
        c.showPage()
    c.save();return p


def update_content():
    path=ROOT/'content/themen/mathe-pythagoras.json';original=path.read_text();d=json.loads(original)
    old_goals=json.dumps(d['lernziele'],sort_keys=True)
    exam=next(e for e in d['pruefungen'] if e['id']=='probe')
    exam.update(titel='Probeprüfung nach Schultest - 40 Punkte',richtzeit=60,
        hinweis='An den Aufgabentypen des Schultests vom 23.11.2026 orientiert, mit neuen Zahlen und eigenen Zeichnungen. 40 Punkte. Rechenwege zeigen und Skizzen auf Papier anfertigen. Exakt weiterrechnen; nur Schlussresultate wie verlangt runden. PDF und separate Lösungen unter Material. Offene Aufgaben anhand der Kriterien selbst bewerten.',aufgaben=EXAM)
    d['uebungen']=[a for a in d['uebungen'] if not a['id'].startswith('testtraining-')]
    for i,(title,lz,q,ans,fig) in enumerate(WORK,1):
        a=task(f'testtraining-{i}',str(i),title,q,lz,ans,[('Passende Skizze oder Gleichung',1),('Vollständiger Rechenweg und korrektes Ergebnis',1)],fig)
        d['uebungen'].append(a)
    refs=[('Probeprüfung nach Schultest - 40 Punkte','Neue Aufgaben im Stil des Schultests',4,'Pythagoras_Probepruefung_nach_Schultest.pdf'),
        ('Lösungen zur Probeprüfung nach Schultest','Rechenwege und Bewertungsraster',2,'Pythagoras_Probepruefung_nach_Schultest_Loesungen.pdf'),
        ('Sechs Übungsblätter zum Schultest','18 Aufgaben mit Platz für Skizzen und Rechnungen',6,'Pythagoras_Uebungsblaetter_nach_Schultest.pdf'),
        ('Lösungen zu den sechs Übungsblättern','Separate Musterlösungen zu allen 18 Aufgaben',3,'Pythagoras_Uebungsblaetter_Loesungen.pdf')]
    newfiles={str((OUT/f).relative_to(ROOT)) for _,_,_,f in refs}
    # Keep earlier downloads and make the updated test and worksheets easy to find.
    d['quellen']=[{'titel':t,'art':art,'seiten':n,'datei':str((OUT/f).relative_to(ROOT))} for t,art,n,f in refs]+[q for q in d['quellen'] if q.get('datei') not in newfiles]
    additions={
      'thales':[{'t':'h','text':'Winkelbereiche: innerhalb, auf oder ausserhalb des Thaleskreises'},
        {'t':'tabelle','kopf':['Lage von P zum Kreis über AB','Winkel APB'],'zeilen':[['Im Kreisinnern (P nicht auf AB)','Stumpf: grösser als 90°'],['Auf dem Kreis, ausser A und B','Recht: genau 90°'],['Ausserhalb, nicht auf der Geraden AB','Spitz: kleiner als 90°']]},
        {'t':'p','text':'Bei zwei Bedingungen zeichnest du beide Kreise und suchst die **Schnittmenge der erlaubten Bereiche**. Ein stumpfer Winkel über BC und gleichzeitig ein spitzer über AB bedeutet: innerhalb des BC-Kreises, ausserhalb des AB-Kreises. Beschränke die Markierung auf die verlangte Figur. Kreisränder gehören bei „spitz“ und „stumpf“ nicht dazu.'}],
      'pythagoras-im-raum':[{'t':'h','text':'Körperhöhe, Seitenflächenhöhe und Seitenkante einer Pyramide'},
        {'t':'p','text':'Für die Mantelfläche einer quadratischen Pyramide brauchst du die **Höhe eines Seitendreiecks hₛ**. Das passende rechtwinklige Dreieck hat die Körperhöhe h und die halbe Grundkante a/2 als Katheten: **hₛ = √(h² + (a/2)²)**. Eine Dreiecksfläche ist a × hₛ / 2. Vier Dreiecke ergeben **M = 2a × hₛ**. Die schräge Seitenkante zur Ecke ist eine andere Strecke. Rechne mit der exakten Wurzel weiter und runde erst die Gesamtfläche.'},
        {'t':'bild','src':PATHS['pyramide'],'alt':'Pyramide mit Körperhöhe und Seitenflächenhöhe','caption':'Die Seitenflächenhöhe endet in der Mitte einer Grundkante, nicht in einer Ecke.'}],
    }
    for ch in d['lernen']:
        for b in additions.get(ch['id'],[]):
            if b not in ch['bloecke']:ch['bloecke'].append(b)
    assert json.dumps(d['lernziele'],sort_keys=True)==old_goals
    # Preserve original formatting for unaffected goals, chapters and tasks.
    decoder=json.JSONDecoder(); replacements=[]
    for key in ['quellen','lernen','uebungen','pruefungen']:
        match=re.search(r'^  "'+key+r'":\s*',original,re.M);start=match.end()
        old_array,end=decoder.raw_decode(original,start)
        if old_array==d[key]:continue
        raw_items=[];pos=start+1
        while True:
            while original[pos].isspace() or original[pos]==',':pos+=1
            if original[pos]==']':break
            obj,stop=decoder.raw_decode(original,pos);raw_items.append((obj,original[pos:stop]));pos=stop
        items=[]
        for obj in d[key]:
            old=next((raw for previous,raw in raw_items if previous==obj),None)
            items.append('    '+old if old is not None else '\n'.join('    '+line for line in json.dumps(obj,ensure_ascii=False,indent=2).splitlines()))
        replacements.append((start,end,'[\n'+',\n'.join(items)+'\n  ]'))
    for start,end,replacement in sorted(replacements,reverse=True):original=original[:start]+replacement+original[end:]
    path.write_text(original)


if __name__=='__main__':
    outputs=[write_exam(),write_exam_solutions(),write_work(),write_work(True)]
    update_content()
    for p in outputs:print(p)
