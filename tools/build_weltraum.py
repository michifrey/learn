#!/usr/bin/env python3
"""Original grade-5 NMG practice material based on the 17 supplied school goals."""
import html
import json
import math
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.graphics.shapes import Drawing, Circle, Line, Rect, Ellipse, Polygon, String
from reportlab.graphics import renderPDF, renderSVG

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'material/klasse-5/nmg/mission-weltraum'
IMG=ROOT/'content/img/nmg-weltraum'
OUT.mkdir(parents=True,exist_ok=True);IMG.mkdir(parents=True,exist_ok=True)
pdfmetrics.registerFont(TTFont('DV','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
NAVY='#17334c';TEAL='#087f8c';GOLD='#d89522';PALE='#e5edf3'

GOALS=[
('Atmosphäre','Ich kenne den Aufbau der Erdatmosphäre.','1'),
('Fixstern und Planet','Ich weiss, was einen Fixstern und einen Planeten ausmacht.','2'),
('Milchstrasse','Ich kenne die wichtigsten Merkmale der Milchstrasse beziehungsweise unserer Galaxie.','2'),
('Sonnensystem','Ich kenne die wichtigsten Eigenschaften des Sonnensystems.','3'),
('Die acht Planeten','Ich kenne die wichtigsten Eigenschaften und Farben der Planeten sowie ihre Reihenfolge.','4'),
('Begriffe erklären','Ich kann folgende Begriffe einordnen und definieren: Erdachse, Nordpol, Südpol, Äquator, Nordhalbkugel, Südhalbkugel, Lichtjahr, Astronomie, Ellipse und Trabant.','5'),
('Fünf Fakten zur Sonne','Ich kenne fünf Fakten zur Sonne (u.a. Entfernung zur Erde, Durchmesser, Temperaturen, Bestandteile).','7'),
('Jahreszeiten','Ich kann erklären und mit einer Zeichnung begründen, weshalb es unterschiedliche Jahreszeiten gibt.','8'),
('Schaltjahr','Ich kann die Einführung des Schaltjahres erklären und begründen.','8'),
('15 Merkmale des Mondes','Ich kenne 15 Merkmale des Mondes.','9'),
('Mondphasen','Ich verstehe den Wechsel der Mondphasen und kann diese korrekt benennen.','9'),
('Zwei Weltbilder','Ich kann das geozentrische und das heliozentrische Weltbild in eigenen Worten erklären.','10'),
('Sonnen- und Mondfinsternis','Ich kann die Sonnen- und Mondfinsternis erklären.','7, 9'),
('SpaceX und NASA','Ich kenne den Gründer von SpaceX und weiss, wie sich das private Raumfahrtunternehmen von der NASA unterscheidet.','11'),
('Die erste Mondlandung','Ich lerne alle wichtigen Eckdaten zur ersten Mondlandung kennen (Datum, Personen, Zitat).','11'),
('Sternbilder','Ich kann erklären, wie Sternbilder entstanden sind.','12'),
('Ein Sternenleben','Ich kann das Leben eines Sternes beschreiben.','12'),
]
PLANETS=[('Merkur','grau','Kleinster Planet; felsig, viele Krater.'),('Venus','hellgelb / weisslich','Dichte Wolken; heissester Planet.'),('Erde','blau, weiss, grün-braun','Flüssiges Wasser; bekanntes Leben.'),('Mars','rostrot','Felsiger Planet; Eisenoxide färben den Boden.'),('Jupiter','beige-braun, gestreift','Grösster Planet; Gasriese.'),('Saturn','blassgelb / beige','Gasriese mit auffälligen Ringen.'),('Uranus','hellblau / türkis','Eisriese; stark geneigte Drehachse.'),('Neptun','blau','Eisriese; äusserster der acht Planeten.')]
TERMS=[('Erdachse','Gedachte Linie durch Nordpol, Erdmittelpunkt und Südpol, um die sich die Erde dreht.'),('Nordpol','Nördlicher Schnittpunkt der Erdachse mit der Erdoberfläche.'),('Südpol','Südlicher Schnittpunkt der Erdachse mit der Erdoberfläche.'),('Äquator','Gedachter grösster Breitenkreis; teilt die Erde in Nord- und Südhalbkugel.'),('Nordhalbkugel','Die Hälfte der Erde nördlich des Äquators.'),('Südhalbkugel','Die Hälfte der Erde südlich des Äquators.'),('Lichtjahr','Eine Entfernung: die Strecke, die Licht in einem Jahr zurücklegt, ungefähr 9.5 Billionen Kilometer.'),('Astronomie','Wissenschaft, die Himmelskörper und das Weltall erforscht.'),('Ellipse','Geschlossene ovale Kurve; die Planetenbahnen sind annähernd Ellipsen.'),('Trabant','Begleiter eines Planeten; ein natürlicher Trabant ist ein Mond.')]
SUN=['Die Sonne ist rund 150 Millionen Kilometer von der Erde entfernt.','Ihr Durchmesser beträgt ungefähr 1.4 Millionen Kilometer.','Die sichtbare Oberfläche ist ungefähr 5500 °C heiss.','Im Kern sind es ungefähr 15 Millionen °C.','Sie besteht vor allem aus Wasserstoff und Helium.']
MOON=['Die Erde hat einen natürlichen Mond.','Er ist ein natürlicher Trabant der Erde.','Er ist ein felsiger Himmelskörper.','Seine Oberfläche trägt eine Schicht aus Staub und Gesteinstrümmern.','Auf seiner Oberfläche liegen viele Einschlagkrater.','Er besitzt auch Gebirge.','Sein Durchmesser ist rund 3475 km; er ist viel kleiner als die Erde.','Sein mittlerer Abstand zur Erde beträgt rund 384 400 km.','Seine Oberflächenschwerkraft beträgt ungefähr ein Sechstel derjenigen der Erde.','Er leuchtet nicht selbst, sondern reflektiert Sonnenlicht.','Er hat nur eine extrem dünne Gashülle und keine Atemluft.','Es ist kein Leben auf dem Mond bekannt.','Die Temperaturen unterscheiden sich sehr stark zwischen Tag und Nacht.','Ein Umlauf und eine Eigendrehung dauern je rund 27.3 Tage; deshalb zeigt er uns nahezu dieselbe Seite.','Seine Anziehungskraft ist wesentlich für Ebbe und Flut auf der Erde.']
PHASES=['Neumond','zunehmende Sichel','zunehmender Halbmond (erstes Viertel)','zunehmender Dreiviertelmond','Vollmond','abnehmender Dreiviertelmond','abnehmender Halbmond (letztes Viertel)','abnehmende Sichel']
ANS=[
 'Von unten nach oben: Troposphäre (Wetter), Stratosphäre (Ozonschicht), Mesosphäre (viele Meteore verglühen), Thermosphäre (sehr dünne Luft, u.a. Polarlichter). Darüber liegt die Exosphäre als äusserster Übergangsbereich. Im Dossier werden die ersten vier beschrieben.',
 'Ein Stern erzeugt selbst Licht und Wärme; unsere Sonne ist ein Stern. Ein Planet erzeugt kein eigenes sichtbares Sternlicht und umkreist einen Stern. Wir sehen ihn vor allem im reflektierten Licht. «Fixstern» bedeutet nur, dass seine Lage im Sternmuster fast unverändert erscheint. Auch Sterne bewegen sich.',
 'Die Milchstrasse ist unsere Galaxie: eine riesige Ansammlung von Sternen, Gas und Staub mit Spiralarmen. Zu ihren Sternen gehört unsere Sonne. An einem dunklen Himmel sehen wir einen Teil als milchiges Band. Unser Sonnensystem ist nur ein winziger Teil davon.',
 'Die Sonne ist der Stern im Zentrum unseres Sonnensystems. Acht Planeten umkreisen sie; dazu kommen Monde, Zwergplaneten, Asteroiden und Kometen. Die Schwerkraft der Sonne lenkt die Planeten auf ihren Bahnen. Zwischen Mars und Jupiter liegt der Asteroidengürtel. Pluto ist ein Zwergplanet.',
 'Reihenfolge von der Sonne aus: Merkur, Venus, Erde, Mars, Jupiter, Saturn, Uranus, Neptun. Die ersten vier sind Gesteinsplaneten. Jupiter und Saturn sind Gasriesen; Uranus und Neptun Eisriesen. Merksatz: Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.',
 '\n'.join(k+': '+v for k,v in TERMS),
 '\n'.join(SUN),
 'Die Erdachse ist gegenüber der Senkrechten zur Umlaufbahnebene um etwa 23.5° geneigt. Während des Umlaufs bleibt sie nahezu gleich ausgerichtet. Ist die Nordhalbkugel zur Sonne geneigt, treffen Sonnenstrahlen steiler auf und die Tage sind länger: bei uns ist Sommer. Auf der Südhalbkugel ist gleichzeitig Winter. Der Abstand zur Sonne ist nicht die Ursache der Jahreszeiten.',
 'Ein Umlauf um die Sonne dauert ungefähr 365 Tage und 6 Stunden. Ein normales Kalenderjahr hat 365 Tage. Nach ungefähr vier Jahren haben sich die zusätzlichen Stunden zu einem Tag angesammelt. Deshalb hat ein Schaltjahr den 29. Februar und 366 Tage. Meist ist die Jahreszahl durch 4 teilbar; bei vollen Jahrhunderten gilt zusätzlich die 400er-Regel.',
 '\n'.join(f'{i}. {v}' for i,v in enumerate(MOON,1)),
 'Die Sonne beleuchtet immer ungefähr eine Hälfte des Mondes. Beim Umlauf um die Erde sehen wir unterschiedlich viel von dieser hellen Hälfte. So entstehen Mondphasen, nicht durch den Erdschatten. Reihenfolge: '+', '.join(PHASES)+'. Ein vollständiger Phasenzyklus dauert ungefähr 29.5 Tage.',
 'Geozentrisch: Die Erde steht im Zentrum des historischen Weltbilds; Sonne und Planeten bewegen sich um sie. Heliozentrisch: Die Planeten, auch die Erde, umkreisen die Sonne. Die Sonne ist damit aber nicht der Mittelpunkt des ganzen Universums.',
 'Sonnenfinsternis: Sonne - Mond - Erde. Der Mond steht zwischen Sonne und Erde; sein Schatten trifft einen Teil der Erde. Mondfinsternis: Sonne - Erde - Mond. Der Mond gerät in den Erdschatten. Die Mondbahn ist geneigt; deshalb gibt es nicht bei jedem Neu- oder Vollmond eine Finsternis.',
 'Elon Musk gründete SpaceX 2002. SpaceX ist ein privates Raumfahrtunternehmen. NASA ist die staatliche US-Behörde für Luft- und Raumfahrt. NASA betreibt und beauftragt Forschung und Raumfahrtmissionen; Unternehmen wie SpaceX können dafür Leistungen erbringen.',
 'Apollo 11 landete am 20. Juli 1969 auf dem Mond. Neil Armstrong betrat ihn als erster Mensch am 21. Juli 1969 nach UTC und Schweizer Zeit; in den USA war noch der 20. Juli. Buzz Aldrin folgte ihm. Michael Collins blieb im Raumschiff in der Mondumlaufbahn. Armstrong sagte sinngemäss: «Ein kleiner Schritt für einen Menschen, ein riesiger Sprung für die Menschheit.»',
 'Menschen verbanden auffällige Sterne in ihrer Vorstellung zu Figuren und gaben ihnen Namen nach Tieren, Menschen oder Gegenständen. Die Sterne eines Sternbilds können in Wirklichkeit sehr weit voneinander entfernt sein. Sternbilder helfen bei der Orientierung. Verschiedene Kulturen sahen unterschiedliche Figuren.',
 'In einer Wolke aus Gas und Staub zieht die Schwerkraft Materie zusammen. Im heissen Inneren beginnt schliesslich Kernfusion: Ein Stern leuchtet lange Zeit. Ein Stern wie unsere Sonne wird später zum Roten Riesen, gibt seine äusseren Schichten ab und hinterlässt einen Weissen Zwerg. Sehr massereiche Sterne können als Supernova enden; zurück bleibt ein Neutronenstern oder ein Schwarzes Loch. Nicht jeder Stern wird ein Schwarzes Loch.',
]


class Art:
    def __init__(self,w=720,h=230):self.w=w;self.h=h;self.d=Drawing(w,h)
    def line(self,x,y,a,b,col=NAVY,width=2):self.d.add(Line(x,self.h-y,a,self.h-b,strokeColor=HexColor(col),strokeWidth=width))
    def rect(self,x,y,w,h,col='#ffffff',stroke=PALE):self.d.add(Rect(x,self.h-y-h,w,h,fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def circle(self,x,y,r,col='#ffffff',stroke=NAVY):self.d.add(Circle(x,self.h-y,r,fillColor=HexColor(col),strokeColor=HexColor(stroke),strokeWidth=1.5))
    def ellipse(self,x,y,rx,ry,col='#ffffff',stroke=NAVY):self.d.add(Ellipse(x,self.h-y,rx,ry,fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def text(self,x,y,text,size=17,col=NAVY):self.d.add(String(x,self.h-y,text,fontName='DV',fontSize=size,fillColor=HexColor(col)))
    def poly(self,points,col='#ffffff',stroke=NAVY):self.d.add(Polygon([v for x,y in points for v in (x,self.h-y)],fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def save(self,key):
        path=IMG/(key+'.svg');renderSVG.drawToFile(self.d,str(path))
        path.write_text(path.read_text().replace('font-family: DV','font-family: DejaVu Sans, Arial, sans-serif'))
        return str(path.relative_to(ROOT))
    def pdf(self,c,x,y,w,h):
        f=min(w/self.w,h/self.h);c.saveState();c.translate(x+(w-f*self.w)/2,y+(h-f*self.h)/2);c.scale(f,f);renderPDF.draw(self.d,c,0,0);c.restoreState()


def atmosphere(solution=False):
    a=Art(620,140)
    names=['Thermosphäre','Mesosphäre','Stratosphäre','Troposphäre']
    for i,name in enumerate(names):
        y=8+25*i;a.rect(20,y,580,24,['#e6edf8','#d6e3f7','#c4e1ef','#a8d1e0'][i])
        a.text(38,y+18,str(4-i)+'. '+(name if solution else '______________________________________'),17)
    a.text(25,132,'Erdboden · Schichtdicken nicht massstabsgetreu',15)
    return a

def planets(solution=False):
    a=Art(800,190);colors=['#9b9b98','#ead7a2','#5a9ccb','#b75b3f','#cda677','#d8c596','#9dcfda','#4983b3']
    a.circle(32,75,30,'#ffcb55',GOLD);a.text(6,132,'Sonne',13)
    for i,(p,col) in enumerate(zip(PLANETS,colors)):
        x=105+i*89;r=[9,13,13,10,24,20,16,16][i]
        if i==5:a.ellipse(x,75,32,8,'#f0e6bd',GOLD)
        a.circle(x,75,r,col);a.text(x-5,122,str(i+1),18)
        if solution:a.text(x-30,147,p[0],17)
    a.text(80,179,'Abstände, Grössen und Farben sind vereinfacht.',17)
    return a

def globe(solution=False):
    a=Art(620,230);a.circle(240,112,88,'#d5e7f1',TEAL)
    a.ellipse(240,112,88,18,'#d5e7f1',TEAL);a.line(240,8,240,216,TEAL)
    for no,xy,target in [(1,(365,32),(240,24)),(2,(365,112),(328,112)),(3,(365,205),(240,200))]:
        a.line(*target,xy[0]-10,xy[1]-5);name={1:'Nordpol',2:'Äquator',3:'Südpol'}[no]
        a.text(*xy,str(no)+'. '+(name if solution else '________________'),16)
    if solution:
        a.text(90,100,'Nordhalbkugel',13);a.text(90,150,'Südhalbkugel',13)
    a.text(20,225,'Die senkrechte Linie ist die gedachte Erdachse.',13)
    return a

def seasons(solution=False):
    a=Art(720,240);a.circle(360,110,36,'#ffd464',GOLD);a.text(333,163,'Sonne',16)
    for x,title in [(115,'A'),(605,'B')]:
        a.circle(x,110,47,'#d0e5f0',TEAL);a.line(x-22,162,x+22,58,TEAL,3)
        a.text(x+25,53,'N',15);a.text(x-34,183,'S',15)
        a.text(x-52,215,title+': '+(('Sommer' if x<360 else 'Winter') if solution else '________'),17)
    a.line(200,110,300,110,GOLD);a.line(420,110,520,110,GOLD)
    a.text(110,25,'Die Achsen bleiben in dieselbe Richtung geneigt.',15)
    return a

def phases(solution=False):
    a=Art(720,150);names=['Neumond','zunehmender','Vollmond','abnehmender']
    for i in range(4):
        x=90+i*180;a.circle(x,58,35,'#243852')
        if i==2:a.circle(x,58,35,'#fff5d8')
        if i in [1,3]:
            theta=[(-90+180*k/50) if i==1 else (90+180*k/50) for k in range(51)]
            a.poly([(x+35*math.cos(math.radians(t)),58+35*math.sin(math.radians(t))) for t in theta], '#fff5d8')
        a.text(x-65,120,names[i] if solution else f'{i+1}. __________',14)
        if solution and i in [1,3]:a.text(x-42,141,'Halbmond',14)
    return a

def eclipses(solution=False):
    a=Art(740,220)
    for row,items in enumerate([['Sonne','Mond','Erde'],['Sonne','Erde','Mond']]):
        y=45+100*row;a.text(15,y+7,'A' if row==0 else 'B',19)
        for x,n in zip([140,340,530],items):
            a.circle(x,y,{'Sonne':29,'Erde':19,'Mond':10}[n],{'Sonne':'#ffd464','Erde':'#83b8d2','Mond':'#bdc2c5'}[n]);a.text(x-29,y+46,n,14)
        a.line(177,y,310,y,GOLD);a.line(370,y,500,y,GOLD)
        a.text(585,y+6,('Sonnen-' if row==0 else 'Mond-') if solution else '________',15)
        if solution:a.text(585,y+26,'finsternis',15)
    a.text(55,213,'Schematisch: Grössen und Abstände nicht massstabsgetreu.',13)
    return a

ART={}
for key,fn in [('atmosphaere',atmosphere),('planeten',planets),('globus',globe),('jahreszeiten',seasons),('mondphasen',phases),('finsternisse',eclipses)]:
    ART[key]=fn(False);ART[key+'-loesung']=fn(True)
PATHS={k:v.save(k) for k,v in ART.items()}


def exercise(n,title,question,lz,answer,criteria,fig=None):
    a={'id':f'w{n:02}','nr':str(n),'titel':title,'typ':'offen','lernziel':str(lz),'frage':question,'musterloesung':answer,'punkte':sum(p for _,p in criteria),'kriterien':[{'text':t,'punkte':p} for t,p in criteria],'zeilen':5}
    if fig:a.update(bild=PATHS[fig],bildAlt=title,loesungBild=PATHS[fig+'-loesung'])
    return a

EXAM=[
exercise(1,'Unsere Lufthülle','Beschrifte die vier im Dossier beschriebenen Schichten von unten nach oben.',1,[ANS[0]],[('Troposphäre unten',1),('Stratosphäre darüber',1),('Mesosphäre darüber',1),('Thermosphäre oben',1)],'atmosphaere'),
exercise(2,'Stern oder Planet?','Erkläre den Unterschied zwischen einem Fixstern und einem Planeten. Nenne je ein Beispiel.',2,[ANS[1]],[('Stern: eigenes Licht, z.B. Sonne',1),('Planet: umläuft einen Stern und reflektiert Licht, z.B. Erde',1)]),
exercise(3,'Unser Platz im All','Was ist die Milchstrasse? Erkläre, wie unser Sonnensystem zu ihr gehört.',3,[ANS[2]],[('Galaxie aus sehr vielen Sternen, Gas und Staub',1),('Sonne und Sonnensystem gehören zu dieser Galaxie',1)]),
exercise(4,'Das Sonnensystem','Was steht im Zentrum unseres Sonnensystems? Wie viele Planeten gehören dazu, und warum bleiben sie auf Umlaufbahnen?',4,[ANS[3]],[('Sonne und acht Planeten genannt',1),('Schwerkraft lenkt die Bewegung auf Umlaufbahnen',1)]),
exercise(5,'Die Planetenreise','Schreibe die acht Planeten von innen nach aussen auf. Nenne dann zwei unterschiedliche Planeten mit je einer typischen Eigenschaft oder Farbe.',5,[ANS[4]]+[f'{p}: {c}; {e}' for p,c,e in PLANETS],[('Alle acht Planeten an der richtigen Stelle, je 0.5 Punkte',4),('Erster Planet mit passendem Merkmal',1),('Zweiter Planet mit passendem Merkmal',1)],'planeten'),
exercise(6,'Weltraum-Wörter','Erkläre in eigenen Worten: Erdachse, Lichtjahr, Astronomie und Trabant.',6,[f'{k}: {v}' for k,v in TERMS if k in ['Erdachse','Lichtjahr','Astronomie','Trabant']],[('Erdachse korrekt',1),('Lichtjahr als Entfernung korrekt',1),('Astronomie korrekt',1),('Trabant korrekt',1)]),
exercise(7,'Sonnenwissen','Schreibe fünf unterschiedliche Fakten zur Sonne auf. Berücksichtige Abstand zur Erde, Durchmesser, Temperaturen und Bestandteile.',7,SUN,[('Abstand rund 150 Mio. km',1),('Durchmesser rund 1.4 Mio. km',1),('Oberfläche rund 5500 °C',1),('Kern rund 15 Mio. °C',1),('Vor allem Wasserstoff und Helium',1)]),
exercise(8,'Warum gibt es Jahreszeiten?','Beschrifte A und B mit der Jahreszeit auf der Nordhalbkugel. Erkläre den Zusammenhang mit Achsneigung, Sonnenstrahlen und Tageslänge. Was ist dann auf der Südhalbkugel?',8,[ANS[7],'A: Sommer, B: Winter auf der Nordhalbkugel.'],[('A Sommer, B Winter',1),('Neigung der Erdachse als Ursache',1),('Steilere Strahlen im Sommer',1),('Längere Tage im Sommer',1),('Gegensätzliche Jahreszeiten auf der Südhalbkugel',1)],'jahreszeiten'),
exercise(9,'Ein zusätzlicher Tag','Warum braucht unser Kalender Schaltjahre? Nenne Datum und Gesamtzahl der Tage eines Schaltjahres.',9,[ANS[8]],[('Ungefähr sechs zusätzliche Stunden pro Umlauf sammeln sich an',1),('29. Februar und 366 Tage',1)]),
exercise(10,'Fünf aus fünfzehn Mondmerkmalen','Nenne fünf unterschiedliche, richtige Merkmale unseres Mondes. Schreibe ganze Sätze.',10,MOON,[('Fünf passende, verschiedene Fakten, je 1 Punkt',5)]),
exercise(11,'Die Gestalten des Mondes','Benenne die vier abgebildeten Hauptphasen. Erkläre, warum sich die sichtbare helle Fläche verändert.',11,[ANS[10]],[('Neumond, zunehmender Halbmond, Vollmond, abnehmender Halbmond',2),('Sonne beleuchtet ungefähr die Hälfte des Mondes',1),('Beim Umlauf sehen wir unterschiedlich viel der hellen Hälfte',1)],'mondphasen'),
exercise(12,'Zwei Weltbilder','Erkläre geozentrisches und heliozentrisches Weltbild. Was steht jeweils im Zentrum?',12,[ANS[11]],[('Geozentrisch: Erde im Zentrum',1),('Heliozentrisch: Planeten umkreisen Sonne',1)]),
exercise(13,'Wenn ein Schatten trifft','Welche Finsternis zeigt A, welche B? Erkläre bei beiden, wer wessen Licht abschirmt.',13,[ANS[12]],[('A Sonnenfinsternis',1),('Mondschatten trifft Erde',1),('B Mondfinsternis',1),('Erdschatten trifft Mond',1)],'finsternisse'),
exercise(14,'Staatliche Behörde oder Unternehmen?','Wer gründete SpaceX? Erkläre einen wesentlichen Unterschied zwischen SpaceX und NASA.',14,[ANS[13]],[('Elon Musk',1),('SpaceX privat, NASA staatliche US-Raumfahrtbehörde',1)]),
exercise(15,'Apollo 11','Nenne das Datum der Landung und den ersten Menschen auf dem Mond. Welche Rollen hatten die beiden anderen Besatzungsmitglieder? Gib den berühmten Satz sinngemäss wieder.',15,[ANS[14]],[('Landung 20. Juli 1969',1),('Neil Armstrong zuerst auf dem Mond',1),('Aldrin ebenfalls auf Mond, Collins in Mondumlaufbahn',1),('Kleiner Schritt für einen Menschen, riesiger Sprung für die Menschheit',1)]),
exercise(16,'Muster am Himmel','Wie entstanden Sternbilder? Sind die Sterne einer Figur im Weltall wirklich miteinander verbunden?',16,[ANS[15]],[('Menschen dachten sich Figuren aus und gaben ihnen Namen',1),('Sterne sind nicht durch Linien verbunden und können verschieden weit entfernt sein',1)]),
exercise(17,'Ein Stern wird geboren und altert','Beschreibe die Entstehung eines Sternes und das spätere Schicksal eines Sternes wie unserer Sonne. Was kann bei sehr massereichen Sternen anders sein?',17,[ANS[16]],[('Gas und Staub werden von Schwerkraft zusammengezogen',1),('Ein Stern beginnt zu leuchten, Energie entsteht im Innern',1),('Sonnenähnlicher Stern wird Roter Riese',1),('Hinterlässt nach Abgabe äusserer Schichten einen Weissen Zwerg',1),('Sehr massereicher Stern: Supernova, Neutronenstern oder Schwarzes Loch',1)]),
]
assert sum(a['punkte'] for a in EXAM)==60
EXAM[4]['kriterien']=[{'text':f'Position {i}: {p[0]}','punkte':0.5} for i,p in enumerate(PLANETS,1)]+[{'text':'Erster Planet mit passendem Merkmal','punkte':1},{'text':'Zweiter Planet mit passendem Merkmal','punkte':1}]
EXAM[9]['kriterien']=[{'text':f'{i}. unterschiedliches richtiges Mondmerkmal','punkte':1} for i in range(1,6)]
EXAM[10]['kriterien']=[{'text':name,'punkte':0.5} for name in ['Neumond','zunehmender Halbmond','Vollmond','abnehmender Halbmond']]+[{'text':'Sonne beleuchtet ungefähr die Hälfte des Mondes','punkte':1},{'text':'Beim Umlauf sehen wir unterschiedlich viel der hellen Hälfte','punkte':1}]

WORK=[
('Vier Schichten',1,'Beschrifte die Schichten der Atmosphäre. In welcher spielt sich fast das ganze Wetter ab? Wo liegt die Ozonschicht?', [ANS[0]],'atmosphaere'),
('Leuchtet selbst oder wird beleuchtet?',2,'Ordne Sonne, Erde, Mars und Mond zu: Stern, Planet oder natürlicher Trabant. Erkläre, weshalb wir jeden davon sehen können.', ['Sonne: Stern, erzeugt eigenes Licht. Erde und Mars: Planeten, reflektieren Sonnenlicht. Mond: natürlicher Trabant, reflektiert Sonnenlicht.'],None),
('Unsere kosmische Adresse',3,'Ordne vom Kleineren zum Grösseren: Milchstrasse, Erde, Sonnensystem. Beschreibe dann die Milchstrasse.', ['Erde → Sonnensystem → Milchstrasse.',ANS[2]],None),
('Was gehört zum Sonnensystem?',4,'Nenne den Stern im Zentrum, die Anzahl der Planeten und zwei weitere Arten von Himmelskörpern. Was hält die Planeten auf ihren Bahnen?', [ANS[3]],None),
('Acht Planeten in Reihenfolge',5,'Beschrifte die Planeten von der Sonne aus. Schreibe einen passenden Merksatz dazu.', [ANS[4]],'planeten'),
('Planeten-Steckbriefe',5,'Welcher Planet passt? a) rostrot, b) grösster Planet, c) auffällige Ringe, d) heissester Planet. Beschreibe zusätzlich Uranus und Neptun mit je einer Farbe.', ['a) Mars. b) Jupiter. c) Saturn. d) Venus. Uranus: hellblau/türkis. Neptun: blau.'],None),
('Die Erde beschriften',6,'Beschrifte die drei nummerierten Stellen. Markiere Nord- und Südhalbkugel. Erkläre Erdachse und Äquator.', [ANS[5].split('\n')[0],TERMS[3][1],'1 Nordpol, 2 Äquator, 3 Südpol.'],'globus'),
('Begriffe mit eigenen Worten',6,'Erkläre Lichtjahr, Astronomie, Ellipse und Trabant. Warum ist ein Lichtjahr keine Zeitdauer?', [f'{k}: {v}' for k,v in TERMS if k in ['Lichtjahr','Astronomie','Ellipse','Trabant']],None),
('Die Sonne in Zahlen',7,'Notiere fünf Fakten zur Sonne: Abstand zur Erde, Durchmesser, Oberflächen- und Kerntemperatur sowie Bestandteile.',SUN,None),
('Wahr oder falsch?',7,'Verbessere die falschen Aussagen: a) Die Sonne ist ein Planet. b) Sie besteht vor allem aus Wasserstoff und Helium. c) Ihre Energie ist für das Leben auf der Erde wichtig.', ['a) Falsch: Sie ist ein Stern. b) Richtig. c) Richtig.'],None),
('Sommer hier, Winter dort',8,'Beschrifte A und B für die Nordhalbkugel. Erkläre mit Sonnenstrahlen und Tageslänge, warum die Jahreszeiten verschieden sind.',[ANS[7],'A Sommer, B Winter auf der Nordhalbkugel.'],'jahreszeiten'),
('Der Kalender braucht Hilfe',9,'Erkläre das Schaltjahr. Welcher zusätzliche Tag wird eingefügt? Wie viele Tage hat ein solches Jahr?',[ANS[8]],None),
('Mondwissen sammeln',10,'Schreibe acht unterschiedliche Mondmerkmale auf. Beantworte auch: Warum braucht ein Mensch dort einen Raumanzug?',MOON+['Es gibt keine Atemluft und keinen ausreichenden Luftdruck; der Anzug schützt auch vor extremen Temperaturen.'],None),
('Vier Hauptphasen',11,'Benenne die vier abgebildeten Mondphasen. Zeichne zusätzlich eine zunehmende und eine abnehmende Sichel.', [', '.join([PHASES[i] for i in [0,2,4,6]])+'.','Auf der Nordhalbkugel ist die zunehmende Sichel rechts hell, die abnehmende links.'],'mondphasen'),
('Die Mondphasen erklären',11,'Warum sehen wir nicht immer die ganze beleuchtete Mondhälfte? Unterscheide einen Phasenzyklus und einen Umlauf des Mondes.', [ANS[10],'Phasenzyklus rund 29.5 Tage; Umlauf relativ zu den Sternen rund 27.3 Tage.'],None),
('Zwei Arten von Finsternissen',13,'Beschrifte A und B. Erkläre jeweils die Rolle des Schattens. Weshalb gibt es nicht jeden Monat eine Finsternis?',[ANS[12]],'finsternisse'),
('Erde oder Sonne im Zentrum?',12,'Zeichne je eine einfache Skizze zum geozentrischen und zum heliozentrischen Weltbild. Beschrifte Erde und Sonne.',[ANS[11]],None),
('NASA und SpaceX vergleichen',14,'Nenne den Gründer von SpaceX. Schreibe einen Satz über SpaceX und einen über NASA. Wie können beide zusammenarbeiten?',[ANS[13]],None),
('Wer war wo?',15,'Was taten bei Apollo 11 Neil Armstrong, Buzz Aldrin und Michael Collins? Schreibe zu jeder Person einen Satz.', ['Armstrong betrat als Erster den Mond. Aldrin folgte und erkundete ebenfalls die Oberfläche. Collins blieb im Kommandomodul in der Mondumlaufbahn.'],None),
('Zwei Daten und ein Satz',15,'Nenne Landedatum und Datum des ersten Schritts nach Schweizer Zeit. Schreibe Armstrongs berühmten Satz sinngemäss auf.',[ANS[14]],None),
('Sternbilder sind gedachte Figuren',16,'Wie entstanden Sternbilder? Nenne zwei bekannte Sternmuster aus dem Dossier und erkläre ihren Nutzen.', [ANS[15],'Beispiele: Grosser Wagen, Kleiner Wagen, Kassiopeia, Drache. Sie helfen bei der Orientierung. Grosser und Kleiner Wagen sind bekannte Muster innerhalb grösserer Sternbilder.'],None),
('Ein Sternenleben ordnen',17,'Ordne für einen Stern wie die Sonne: Weisser Zwerg, Gas- und Staubwolke, Roter Riese, lange leuchtender Stern. Erkläre jeden Übergang kurz.', ['Gas- und Staubwolke → lange leuchtender Stern → Roter Riese → Weisser Zwerg.',ANS[16]],None),
('Drei typische Denkfehler',8,'Verbessere: a) Sommer entsteht nur, weil die Erde näher bei der Sonne ist. b) Mondphasen entstehen durch den Erdschatten. c) Alle Sterne werden am Ende Schwarze Löcher.', [ANS[7],ANS[10],ANS[16]],None),
('Kleine Forscherfrage',16,'Eine Freundin meint: «Die Sterne eines Sternbilds sind Nachbarn und stehen still.» Erkläre, was daran irreführend ist.', ['Die Sterne können sehr verschieden weit entfernt sein. Die Verbindungslinien sind nur gedacht. Auch Sterne bewegen sich; ihre Muster verändern sich für uns meist erst über sehr lange Zeit.'],None),
]

CARD_DETAILS=[
(1,'Wo entsteht unser Wetter?','In der Troposphäre, der untersten Schicht der Atmosphäre.'),(1,'Wo liegt die Ozonschicht?','In der Stratosphäre. Sie nimmt einen grossen Teil der schädlichen UV-Strahlung auf.'),
(2,'Stehen Fixsterne wirklich still?','Nein. Sie erscheinen im Sternmuster nahezu unverändert, bewegen sich aber ebenfalls.'),(2,'Warum ist die Sonne ein Stern?','Sie erzeugt selbst Licht und Wärme.'),
(3,'Was ist eine Galaxie?','Eine riesige Ansammlung von Sternen, Gas und Staub.'),(3,'Wie heisst unsere Galaxie?','Milchstrasse. Unser Sonnensystem gehört zu ihr.'),
(4,'Wie viele Planeten hat unser Sonnensystem?','Acht. Pluto gehört zu den Zwergplaneten.'),(4,'Wo liegt der Asteroidengürtel?','Zwischen den Umlaufbahnen von Mars und Jupiter.'),
(5,'Wie lautet die Planetenreihenfolge?',ANS[4].split('. ')[0]+'.'),(5,'Welche vier Planeten sind Gesteinsplaneten?','Merkur, Venus, Erde und Mars.'),(5,'Wer ist grösster, heissester und roter Planet?','Grösster: Jupiter. Heissester: Venus. Rostrot: Mars.'),
]+[(6,k+' – was bedeutet das?',v) for k,v in TERMS]+[
(7,'Wie weit ist die Sonne von der Erde entfernt?','Im Mittel rund 150 Millionen Kilometer.'),(7,'Wie heiss ist die Sonne?','Sichtbare Oberfläche ungefähr 5500 °C; Kern ungefähr 15 Millionen °C.'),(7,'Wie gross ist die Sonne und woraus besteht sie?','Durchmesser rund 1.4 Millionen Kilometer. Vor allem Wasserstoff und Helium.'),
(8,'Was verursacht die Jahreszeiten?','Die Neigung der Erdachse zusammen mit dem Umlauf um die Sonne. Nicht hauptsächlich der Abstand zur Sonne.'),(8,'Warum ist der Sommer wärmer?','Auf der betreffenden Halbkugel treffen die Strahlen steiler auf und die Tage sind länger.'),
(9,'Wozu gibt es den 29. Februar?','Er gleicht die zusätzlichen Stunden des Erdenumlaufs gegenüber einem 365-Tage-Kalender aus.'),
(10,'Warum sieht man den Mond?','Er reflektiert Sonnenlicht; er erzeugt kein eigenes sichtbares Licht.'),(10,'Wie stark zieht der Mond an?','An seiner Oberfläche beträgt die Schwerkraft ungefähr ein Sechstel derjenigen auf der Erde.'),(10,'Gibt es auf dem Mond Wasser?','Ja, unter anderem Wassereis in dauerhaft schattigen Gebieten nahe den Polen. Es gibt dort keine Seen wie auf der Erde.'),
(11,'Umlauf oder Phasenzyklus – wie lange?','Umlauf um die Erde relativ zu den Sternen: rund 27.3 Tage. Von Neumond zu Neumond: rund 29.5 Tage.'),(11,'Macht der Erdschatten die normalen Mondphasen?','Nein. Wir sehen verschieden viel der von der Sonne beleuchteten Mondhälfte.'),
(12,'Was bedeutet geozentrisch?','Die Erde im Zentrum des historischen Weltbilds.'),(12,'Was bedeutet heliozentrisch?','Die Sonne im Zentrum der Planetenbahnen. Die Erde ist einer ihrer Planeten.'),
(13,'Sonnenfinsternis: Welche Reihenfolge?','Sonne - Mond - Erde. Der Mondschatten trifft einen Teil der Erde.'),(13,'Mondfinsternis: Welche Reihenfolge?','Sonne - Erde - Mond. Der Mond gerät in den Erdschatten.'),
(14,'Wer gründete SpaceX?','Elon Musk im Jahr 2002.'),(14,'Ist NASA eine private Firma?','Nein. NASA ist die staatliche US-Behörde für Luft- und Raumfahrt. SpaceX ist ein privates Unternehmen.'),
(15,'Apollo 11: Landung oder erster Schritt?','Landung: 20. Juli 1969. Erster Schritt: 21. Juli 1969 nach UTC und Schweizer Zeit, in den USA noch 20. Juli.'),(15,'Welche Rollen hatten Armstrong, Aldrin und Collins?','Armstrong zuerst auf dem Mond, Aldrin folgte; Collins blieb in der Mondumlaufbahn.'),(15,'Was sagte Armstrong sinngemäss?','Ein kleiner Schritt für einen Menschen, ein riesiger Sprung für die Menschheit.'),
(16,'Wer erfand die Linien zwischen den Sternen?','Menschen dachten sich Figuren aus und gaben ihnen Namen. Im Weltraum gibt es diese Verbindungslinien nicht.'),(16,'Warum sieht man nicht immer dieselben Sternbilder?','Unser Blick in den Nachthimmel ändert sich im Jahreslauf mit der Erdbahn. Auch Ort und Uhrzeit spielen eine Rolle.'),
(17,'Wie entsteht ein Stern?','Schwerkraft zieht Gas und Staub zusammen. Im heissen Inneren beginnt Kernfusion.'),(17,'Wie endet ein Stern wie unsere Sonne?','Er wird Roter Riese, gibt seine äusseren Schichten ab und hinterlässt einen Weissen Zwerg.'),(17,'Wird jeder Stern zum Schwarzen Loch?','Nein. Nur bestimmte sehr massereiche Sterne können so enden; andere hinterlassen z.B. Weisse Zwerge oder Neutronensterne.'),
]


def build_topic():
    goals=[{'id':str(i),'nr':str(i),'gruppe':'Schulische Lernziele','kurz':title,'text':text,'antwort':ANS[i-1],'posten':posten} for i,(title,text,posten) in enumerate(GOALS,1)]
    figs={1:'atmosphaere',5:'planeten',6:'globus',8:'jahreszeiten',11:'mondphasen',13:'finsternisse'}
    chapters=[]
    for i,(title,text,posten) in enumerate(GOALS,1):
        blocks=[{'t':'merke','titel':'Kurz erklärt','text':ANS[i-1]}]
        if i in figs:blocks.append({'t':'bild','src':PATHS[figs[i]+'-loesung'],'alt':title,'caption':'Eigene vereinfachte Lernzeichnung. Grössen und Abstände nicht massstabsgetreu.','gross':True})
        if i==5:blocks.append({'t':'tabelle','kopf':['Planet','Typische Farbe','Merkmal'],'zeilen':PLANETS})
        if i==6:blocks=[{'t':'tabelle','kopf':['Begriff','Erklärung'],'zeilen':TERMS}]+blocks[1:]
        if i==10:
            blocks=[{'t':'liste','items':[f'{j}. {v}' for j,v in enumerate(MOON,1)]},{'t':'merke','titel':'Präzisierung zum Dossier','text':'Auf dem Mond gibt es keine Atemluft und keine Seen wie auf der Erde. Die Aussage „kein Wasser“ ist zu pauschal: Es wurde unter anderem Wassereis nahe den Polen nachgewiesen.'}]
        if i==11:blocks.append({'t':'liste','items':PHASES})
        chapters.append({'id':f'lz-{i}','titel':title,'lernziele':[str(i)],'intro':text,'bloecke':blocks})
    training=[exercise(i,title,q,lz,sol,[('Passender Ansatz bzw. richtige Zuordnung',1),('Vollständige Erklärung oder passende Zeichnung',1)],fig) for i,(title,lz,q,sol,fig) in enumerate(WORK,1)]
    # A small, automatically graded retrieval task for every school goal.
    checks=[('Wo liegt die Ozonschicht?',['Stratosphäre','Troposphäre','Mesosphäre'],0),('Welcher Körper erzeugt selbst Sternlicht?',['Sonne','Mars','Mond'],0),('Was ist die Milchstrasse?',['Unsere Galaxie','Ein einzelner Planet','Eine Wolke in der Erdatmosphäre'],0),('Wie viele Planeten umkreisen die Sonne?',['Acht','Neun','Sieben'],0),('Welcher Planet steht direkt nach der Erde?',['Mars','Venus','Jupiter'],0),('Ein Lichtjahr misst …',['eine Entfernung','eine Zeitdauer','eine Temperatur'],0),('Die Sonne besteht vor allem aus …',['Wasserstoff und Helium','festem Eisen und Stein','Sauerstoff und Wasser'],0),('Jahreszeiten entstehen hauptsächlich durch …',['die geneigte Erdachse und den Umlauf','den wechselnden Abstand zum Mond','Sonnenfinsternisse'],0),('Wie viele Tage hat ein Schaltjahr?',['366','365','364'],0),('Weshalb leuchtet der Mond für uns?',['Er reflektiert Sonnenlicht','Er brennt','Die Erde erzeugt sein Licht'],0),('Der vollständige Phasenzyklus dauert ungefähr …',['29.5 Tage','24 Stunden','365 Tage'],0),('Heliozentrisch bedeutet …',['Die Planeten umkreisen die Sonne','Die Erde ist Zentrum des Universums','Der Mond erzeugt eigenes Licht'],0),('Bei einer Mondfinsternis steht in der Mitte …',['die Erde','der Mond','die Sonne'],0),('SpaceX wurde gegründet von …',['Elon Musk','Neil Armstrong','Michael Collins'],0),('Wer blieb bei Apollo 11 in der Mondumlaufbahn?',['Michael Collins','Neil Armstrong','Buzz Aldrin'],0),('Sternbilder sind …',['gedachte Figuren aus unserer Sicht','Sterne mit echten Verbindungslinien','Planetenbahnen'],0),('Ein Stern wie die Sonne hinterlässt später einen …',['Weissen Zwerg','neuen Planeten','grossen Gesteinsmond'],0)]
    for i,(q,options,right) in enumerate(checks,1):
        offset=i%3;options=options[offset:]+options[:offset];right=(right-offset)%3
        training.append({'id':f'check-{i}','lernziel':str(i),'typ':'mc','frage':q,'optionen':options,'richtig':right,'punkte':1,'erklaerung':ANS[i-1]})
    files=[('Übungsblätter Mission Weltraum','24 Aufgaben mit Zeichnungen und Schreibplatz',6,'Mission_Weltraum_Uebungsblaetter.pdf'),('Lösungen zu den Übungsblättern','Separate Musterlösungen',4,'Mission_Weltraum_Uebungsblaetter_Loesungen.pdf'),('Probeprüfung zu den 17 Lernzielen','60 Punkte, mit Bildern zum Beschriften',6,'Mission_Weltraum_Probepruefung.pdf'),('Lösungen zur Probeprüfung','Rechenfreie Erklärungen und Bewertungsraster',5,'Mission_Weltraum_Probepruefung_Loesungen.pdf')]
    cards=[]
    for i,(lz,front,back) in enumerate(CARD_DETAILS,1):
        card={'id':f'detail-{i}','lernziel':str(lz),'vorne':front,'hinten':back}
        key=figs.get(lz) if lz!=6 else ('globus' if front.split(' – ')[0] in [t[0] for t in TERMS[:6]] else None)
        if key:card.update(bildHinten=PATHS[key+'-loesung'],bildAlt=GOALS[lz-1][0])
        cards.append(card)
    topic={'quellen':[{'titel':t,'art':art,'seiten':n,'datei':str((OUT/f).relative_to(ROOT))} for t,art,n,f in files],
      'referenzen':[{'titel':'Unterrichtsdossier Mission Weltraum','hinweis':'17 Lernziele auf PDF-Seite 3. Der korrigierte Scan wird nicht öffentlich bereitgestellt.'},{'titel':'NASA: Mondfakten','url':'https://science.nasa.gov/moon/facts/'},{'titel':'NASA: Mondphasen','url':'https://science.nasa.gov/moon/moon-phases/'},{'titel':'NASA: Jahreszeiten','url':'https://spaceplace.nasa.gov/seasons/en/'},{'titel':'NASA: Sonnenfakten','url':'https://science.nasa.gov/sun/facts/'},{'titel':'NASA: Sterne','url':'https://science.nasa.gov/universe/stars/'},{'titel':'NASA: Apollo-11-Zeittafel','url':'https://www.nasa.gov/wp-content/uploads/static/history/ap11ann/ap11events.html'}],
      'hinweis':'Die 17 Lernziele folgen dem Dossier wörtlich. Die im Unterricht besprochenen Inhalte (Inputs und Videos) sind ebenfalls prüfungsrelevant. Eigene Erklärungen und Zeichnungen; fachliche Präzisierungen bei Mondwasser, Mondumlauf, Fixsternen und Sternentwicklung.','lernziele':goals,'lernen':chapters,
      'karten':cards,'uebungen':training,
      'pruefungen':[{'id':'probe-60','titel':'Mission Weltraum - Probeprüfung zu allen 17 Lernzielen','richtzeit':60,'hinweis':'60 Punkte. Antworte in eigenen Worten, zeichne auf Papier und beschrifte sorgfältig. Bei Bedarf in zwei Lernblöcke aufteilen. Das ist eine Übungsprüfung, keine Vorhersage der echten Prüfung. Lösungen erst nach dem Bearbeiten ansehen.','aufgaben':EXAM}]}
    (ROOT/'content/themen/nmg-mission-weltraum.json').write_text(json.dumps(topic,ensure_ascii=False,indent=2)+'\n')
    indexpath=ROOT/'content/index.json';index=json.loads(indexpath.read_text())
    if not any(t['id']=='nmg-mission-weltraum' for t in index['themen']):index['themen'].append({'id':'nmg-mission-weltraum','fach':'nmg','klasse':5,'stufen':[],'titel':'Mission Weltraum','untertitel':'Die 17 Schulziele: Sonnensystem, Mond, Jahreszeiten, Sterne und Raumfahrt','datei':'themen/nmg-mission-weltraum.json','lernzielBasis':'schulisch','angebot':['17 Kapitel','41 Übungen','1 Prüfung']})
    indexpath.write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
    return topic


W,H=595.276,841.89
STYLE=ParagraphStyle('body',fontName='DV',fontSize=10.4,leading=14.3,textColor=HexColor(NAVY))
SMALL=ParagraphStyle('small',parent=STYLE,fontSize=8.6,leading=11)
def text(c,t,x,y,w=515,small=False):
    p=Paragraph(html.escape(t).replace('\n','<br/>'),SMALL if small else STYLE);_,height=p.wrap(w,2000);p.drawOn(c,x,y-height);return y-height
def head(c,title,sub,page,total):
    c.setFillColor(HexColor(NAVY));c.rect(0,H-85,W,85,fill=1,stroke=0)
    c.setFillColor(HexColor('#8de3dc'));c.setFont('DVB',9);c.drawString(38,H-25,'NMG · 5. KLASSE · MISSION WELTRAUM')
    c.setFillColor(HexColor('#ffffff'));c.setFont('DVB',20);c.drawString(38,H-52,title)
    c.setFont('DV',9);c.drawString(38,H-71,sub)
    c.setFillColor(HexColor(NAVY));c.setFont('DV',8);c.drawString(38,24,'17 schulische Lernziele · Eigene Übungsaufgaben zum Dossier')
    c.drawRightString(W-38,24,f'{page} / {total}')
def writing(c,y,bottom,right=W-38):
    c.setStrokeColor(HexColor(PALE));c.setLineWidth(.5)
    while y>bottom+9:c.line(40,y,right,y);y-=15
def pdf_tasks(path,tasks,per_page,title,sub,solution=False):
    pages=math.ceil(len(tasks)/per_page);c=canvas.Canvas(str(path),pagesize=(W,H));c.setTitle(title+' - Mission Weltraum')
    for page in range(pages):
        head(c,title,sub,page+1,pages);y=H-108
        if not solution:
            y=text(c,'Name: ____________________    Datum: ____________    '+('Punkte: ____ / 60' if tasks is EXAM else 'Erkläre in eigenen Worten.'),38,y,small=True)-12
        group=tasks[page*per_page:page*per_page+per_page]
        weights=[1.5 if a.get('bild') else 1 for a in group]
        unit=(y-46)/sum(weights)
        for j,a in enumerate(group):
            i=page*per_page+j+1;slot=unit*weights[j]
            top=y;bottom=top-slot+13
            c.setFillColor(HexColor(TEAL));c.setFont('DVB',11.5);c.drawString(38,y,f"{i}. {a['titel']}")
            if tasks is EXAM:c.setFont('DVB',9);c.drawRightString(W-38,y,f"{a['punkte']} P.")
            y-=11
            if solution:
                content=a['musterloesung']
                if tasks is EXAM and a['nr']=='10':content=MOON
                y=text(c,'\n'.join(content),38,y,small=True)-8
                if tasks is EXAM:y=text(c,'Bewertung: '+'; '.join(f"{k['text']} ({k['punkte']} P.)" for k in a['kriterien']),38,y,small=True)-8
            else:
                y=text(c,a['frage'],38,y)-7
                if a.get('bild'):
                    key=next(k for k,v in PATHS.items() if v==a['bild']);height=100 if per_page==4 else 110
                    ART[key].pdf(c,65,y-height,465,height);y-=height+6
                writing(c,y-6,bottom)
            assert y>bottom-10,(path.name,page,i,y,bottom)
            y=top-slot
        c.showPage()
    c.save();return pages

def build_pdfs(topic):
    work=topic['uebungen'][:24]
    counts={}
    counts['Mission_Weltraum_Uebungsblaetter.pdf']=pdf_tasks(OUT/'Mission_Weltraum_Uebungsblaetter.pdf',work,4,'Übungsblätter','24 Aufgaben · Schreiben, zuordnen, zeichnen und erklären')
    counts['Mission_Weltraum_Probepruefung.pdf']=pdf_tasks(OUT/'Mission_Weltraum_Probepruefung.pdf',EXAM,3,'Probeprüfung · 60 Punkte','60 Minuten · Alle 17 Lernziele · Lösungen separat')
    # Solutions use flowing text so long goals (especially the 15 moon facts) remain complete.
    for filename,tasks,title in [('Mission_Weltraum_Uebungsblaetter_Loesungen.pdf',work,'Lösungen · Übungsblätter'),('Mission_Weltraum_Probepruefung_Loesungen.pdf',EXAM,'Lösungen · Probeprüfung')]:
        groups=[tasks[i:i+4] for i in range(0,len(tasks),4)] if tasks is EXAM else [tasks[i:i+6] for i in range(0,len(tasks),6)]
        c=canvas.Canvas(str(OUT/filename),pagesize=(W,H));c.setTitle(title);total=len(groups)
        for page,group in enumerate(groups,1):
            head(c,title,'Vollständige Antworten · Andere richtige Formulierungen gelten ebenfalls',page,total);y=H-110
            for a in group:
                c.setFillColor(HexColor(TEAL));c.setFont('DVB',11);c.drawString(38,y,f"{a['nr']}. {a['titel']}");y-=11
                answers=a['musterloesung']
                if a.get('lernziel')=='10' and tasks is EXAM:answers=MOON
                y=text(c,'\n'.join(answers),38,y,small=True)-9
                if tasks is EXAM:y=text(c,'Bewertung: '+'; '.join(f"{k['text']} ({k['punkte']} P.)" for k in a['kriterien']),38,y,small=True)-12
                assert y>47,(filename,page,a['nr'],y)
            c.showPage()
        c.save();counts[filename]=total
    for q in topic['quellen']:q['seiten']=counts[Path(q['datei']).name]
    (ROOT/'content/themen/nmg-mission-weltraum.json').write_text(json.dumps(topic,ensure_ascii=False,indent=2)+'\n')
    return counts

if __name__=='__main__':
    topic=build_topic();print(build_pdfs(topic));print('Cards:',len(topic['karten'])+len(topic['lernziele']));print('Exercises:',len(topic['uebungen']))
