#!/usr/bin/env python3
"""New, illustrated practice variant for the eleven existing chemistry goals."""
import html,json,math
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.graphics.shapes import Drawing,Line,Rect,Circle,Ellipse,Polygon,String
from reportlab.graphics import renderSVG,renderPDF

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'material/klasse-8/prisma/atombau-periodensystem'
IMG=ROOT/'content/img/prisma/chemie-probe-b'
OUT.mkdir(parents=True,exist_ok=True);IMG.mkdir(parents=True,exist_ok=True)
pdfmetrics.registerFont(TTFont('DV','/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'))
pdfmetrics.registerFont(TTFont('DVB','/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'))
NAVY='#19364c';TEAL='#087f8c';PALE='#e3ebf2';RED='#d65a53';GREY='#b2bbc4'
class Art:
    def __init__(self,w=720,h=220):self.w=w;self.h=h;self.d=Drawing(w,h)
    def line(self,x,y,a,b,col=NAVY,width=2):self.d.add(Line(x,self.h-y,a,self.h-b,strokeColor=HexColor(col),strokeWidth=width))
    def rect(self,x,y,w,h,col='#ffffff',stroke=NAVY):self.d.add(Rect(x,self.h-y-h,w,h,fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def circle(self,x,y,r,col='#ffffff',stroke=NAVY):self.d.add(Circle(x,self.h-y,r,fillColor=HexColor(col),strokeColor=HexColor(stroke),strokeWidth=1.2))
    def ellipse(self,x,y,rx,ry,col='#ffffff',stroke=NAVY):self.d.add(Ellipse(x,self.h-y,rx,ry,fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def text(self,x,y,t,size=17,col=NAVY):self.d.add(String(x,self.h-y,t,fontName='DV',fontSize=size,fillColor=HexColor(col)))
    def poly(self,points,col,stroke=NAVY):self.d.add(Polygon([v for x,y in points for v in (x,self.h-y)],fillColor=HexColor(col),strokeColor=HexColor(stroke)))
    def save(self,key):
        p=IMG/(key+'.svg');renderSVG.drawToFile(self.d,str(p))
        p.write_text(p.read_text().replace('font-family: DV','font-family: DejaVu Sans, Arial, sans-serif'))
        return str(p.relative_to(ROOT))
    def pdf(self,c,x,y,w,h):
        scale=min(w/self.w,h/self.h);c.saveState();c.translate(x+(w-self.w*scale)/2,y+(h-self.h*scale)/2);c.scale(scale,scale);renderPDF.draw(self.d,c,0,0);c.restoreState()

def gold():
    a=Art(720,190);a.rect(28,73,85,45,'#d5dfe7');a.rect(275,23,9,140,'#f3cf6b')
    for dy in [-8,0,8]:a.line(114,95+dy,275,95+dy,TEAL)
    for y in [78,87,95,103,112]:a.line(284,95,600,y,TEAL)
    a.line(284,95,500,24,TEAL);a.line(284,95,470,167,TEAL)
    a.line(630,15,630,175,NAVY,5)
    a.text(40,148,'1: __________',17);a.text(214,185,'2: __________',17);a.text(563,185,'3: __________',17)
    a.text(22,23,'Schematischer Streuversuch; Bahnen nicht massstabsgetreu.',14)
    return a
def atom():
    a=Art(700,205);a.circle(210,104,86,'#ecf4fa','#8fb7ce')
    a.circle(195,102,19,RED);a.text(187,108,'+',21)
    a.circle(230,102,19,GREY);a.text(224,108,'0',19)
    a.circle(269,46,12,'#7cb7d9');a.text(264,51,'−',17)
    for label,x,y,tx,ty in [('A',195,95,390,58),('B',230,108,390,108),('C',269,46,390,158)]:
        a.line(x,y,tx-12,ty-5);a.text(tx,ty,label+': __________________',17)
    a.text(28,198,'Beispielatom zur Beschriftung; die Rechnung betrifft ein anderes Atom.',14)
    return a
def gas():
    a=Art(720,170);a.rect(25,25,300,100);a.rect(440,25,160,100)
    for x,y in [(55,50),(140,55),(260,52),(80,100),(180,98),(290,100)]:a.circle(x,y,8,'#85b8cf')
    for x,y in [(465,50),(510,55),(570,52),(475,100),(530,98),(580,100)]:a.circle(x,y,8,'#85b8cf')
    a.text(120,155,'vorher',18);a.text(470,155,'nachher',18);a.line(352,75,410,75);a.line(397,65,410,75);a.line(397,85,410,75)
    return a
def water(a,x,y):
    a.line(x,y,x-17,y+18);a.line(x,y,x+17,y+18)
    a.circle(x,y,14,RED);a.circle(x-17,y+18,9);a.circle(x+17,y+18,9)
def oxygen(a,x,y):a.line(x-12,y,x+12,y);a.circle(x-12,y,12,RED);a.circle(x+12,y,12,RED)
def substances():
    a=Art(720,220)
    for i in range(3):a.rect(15+i*235,25,215,145);a.text(110+i*235,20,['I','II','III'][i],20)
    for x,y in [(70,65),(170,85),(100,132)]:oxygen(a,x,y)
    for x,y in [(295,65),(390,95),(305,133)]:water(a,x,y)
    water(a,530,60);water(a,630,122);oxygen(a,640,55);oxygen(a,530,132)
    a.circle(95,202,9,RED);a.text(110,208,'O-Atom',15);a.circle(260,202,8);a.text(274,208,'H-Atom',15)
    return a
def reaction():
    a=Art(720,200);a.text(125,24,'vorher',18);a.text(525,24,'nachher',18)
    a.circle(60,75,14,'#525961');a.circle(60,140,14,'#525961')
    oxygen(a,235,75);oxygen(a,235,140)
    a.text(137,114,'+',28);a.line(335,108,405,108);a.line(393,98,405,108);a.line(393,118,405,108)
    for y in [75,140]:
        a.line(510,y,620,y);a.circle(565,y,14,'#525961');a.circle(530,y,12,RED);a.circle(600,y,12,RED)
    a.circle(80,185,7,'#525961');a.text(92,191,'C-Atom',14);a.circle(235,185,7,RED);a.text(248,191,'O-Atom',14)
    return a
def pse():
    a=Art(600,210);a.rect(170,12,230,185,'#e7f2ed',TEAL)
    a.text(185,48,'16',26);a.text(250,107,'S',60);a.text(225,144,'Schwefel',23);a.text(235,181,'32.06',24)
    a.text(5,75,'Periode 3',18);a.text(427,110,'Gruppe 16',18);a.text(427,136,'(Hauptgruppe VI)',15)
    return a
def flames():
    a=Art(720,205)
    for x,label,col,word in [(120,'A','#b12642','karminrot'),(360,'B','#f1c830','gelb'),(600,'C','#9a74bc','violett')]:
        a.rect(x-15,137,30,26,'#c3cbd2');a.poly([(x,24),(x+25,74),(x+17,115),(x,137),(x-19,110),(x-25,76)],col,col)
        a.text(x-9,187,label,20);a.text(x-52,18,word,16)
    return a
ART={'goldfolie':gold(),'atom':atom(),'gas':gas(),'stoffe':substances(),'reaktion':reaction(),'pse':pse(),'flammen':flames()}
PATHS={k:a.save(k) for k,a in ART.items()}

def task(n,title,q,answers,criteria,fig=None):
    a={'id':f'probe-b-{n}','nr':str(n),'lernziel':f'schule-{n}','typ':'offen','titel':title,'frage':q,'musterloesung':answers,'kriterien':[{'text':t,'punkte':p} for t,p in criteria],'punkte':sum(p for _,p in criteria),'zeilen':7}
    if fig:a.update(bild=PATHS[fig],bildAlt=title)
    return a
TASKS=[
task(1,'Vom Versuch zum Atommodell','Benenne 1 bis 3 im Bild. Erkläre dann, was der fast gerade Durchgang der meisten Teilchen und die starke Ablenkung weniger Teilchen über den Aufbau des Atoms verraten.',
 ['1: Alpha-Quelle; 2: dünne Goldfolie; 3: Detektorschirm.','Fast gerader Durchgang: Atome enthalten viel leeren Raum.','Starke Ablenkung: positive Ladung und fast die gesamte Masse sind in einem sehr kleinen Kern konzentriert.'],
 [('1 Alpha-Quelle',1),('2 dünne Goldfolie',1),('3 Detektorschirm',1),('Gerader Durchgang mit viel leerem Raum erklärt',1),('Starke Ablenkung mit kleinem, positivem und massereichem Kern erklärt',1)],'goldfolie'),
task(2,'Teilchen im Atom und Aluminium-27','a) Benenne A bis C. Gib zu jedem Teilchen Ladung und Ort im Atom an. b) Ein neutrales Aluminium-27-Atom hat Z = 13 und A = 27. Berechne Protonen, Neutronen und Elektronen. c) Bestimme seine ungefähre Atommasse in u und begründe die Näherung.',
 ['A: Proton, positiv, Kern. B: Neutron, neutral, Kern. C: Elektron, negativ, Hülle.','Aluminium-27: p = 13, n = 27 − 13 = 14, e = 13.','Die Masse beträgt ungefähr 27 u. Protonen und Neutronen haben jeweils ungefähr 1 u; Elektronen tragen sehr wenig bei.'],
 [('A Proton, +, Kern',1),('B Neutron, 0, Kern',1),('C Elektron, −, Hülle',1),('13 Protonen',1),('14 Neutronen mit A − Z',1),('13 Elektronen wegen Neutralität',1),('Ungefähr 27 u',1),('Masse mit Protonen/Neutronen und kleiner Elektronenmasse begründet',1)],'atom'),
task(3,'Welches Modell erklärt was?','Eine verschlossene Spritze enthält Luft und wird zusammengedrückt. a) Welches Modell hilft, das Bild zu erklären? b) Was ändert sich, was bleibt gleich? c) Welches Modell brauchst du für die Frage, wo die Protonen eines Luftteilchens sitzen? Erkläre den grundsätzlichen Unterschied.',
 ['a) Das Teilchenmodell. b) Die Abstände werden kleiner. Anzahl und Grösse der dargestellten Teilchen bleiben im einfachen Modell gleich.','c) Das Atommodell erklärt den inneren Aufbau eines Atoms. Das Teilchenmodell beschreibt Anordnung, Abstände und Bewegung vieler Stoffteilchen. Ein Luftmolekül kann aus mehreren Atomen bestehen; Protonen sitzen in deren Kernen.'],
 [('Teilchenmodell für die Spritze',1),('Abstände kleiner, Teilchen nicht kleiner und nicht weniger',1),('Atommodell für den inneren Aufbau',1),('Unterschied zwischen vielen Stoffteilchen und innerem Atomaufbau erklärt',1)],'gas'),
task(4,'Reinstoff oder Gemisch?','Ordne I, II und III als Element, Verbindung oder Gemisch ein. Zeichne danach den Stoffbaum mit Stoffen, Reinstoffen, Gemischen, Elementen und Verbindungen. Erkläre: Warum kann II trotz zwei Atomsorten ein Reinstoff sein?',
 ['I: Element (O₂); II: Verbindung (H₂O); III: Gemisch aus Wasser und Sauerstoff.','Stoffe → Reinstoffe oder Gemische. Reinstoffe → Elemente oder Verbindungen.','II enthält nur Wasser als Stoff; alle dargestellten Moleküle besitzen denselben Aufbau.'],
 [('I Element',1),('II Verbindung',1),('III Gemisch',1),('Stoffe in Reinstoffe und Gemische geteilt',1),('Elemente und Verbindungen unter Reinstoffe',1),('Gleiche Wassermoleküle als ein Stoff erklärt',1)],'stoffe'),
task(5,'Isotope und gewichteter Mittelwert','Eine erfundene Modellprobe enthält 60 % Neon-20 mit einer angenommenen Masse von 20 u und 40 % Neon-22 mit 22 u. Beide haben Z = 10. a) Erkläre den Begriff Isotope. b) Bestimme die Neutronenzahl beider Isotope. c) Berechne die mittlere Atommasse dieser Modellprobe. Die Anteile sind keine natürlichen Neonhäufigkeiten.',
 ['Isotope gehören zum gleichen Element: gleiche Protonenzahl, unterschiedliche Neutronenzahl.','Neon-20: 20 − 10 = 10 Neutronen. Neon-22: 22 − 10 = 12 Neutronen.','Mittlere Masse = 0.60 × 20 u + 0.40 × 22 u = 12 u + 8.8 u = 20.8 u.'],
 [('Gleiche Protonenzahl',1),('Unterschiedliche Neutronenzahl',1),('Neon-20: 10 Neutronen',1),('Neon-22: 12 Neutronen',1),('Gewichteter Ansatz mit 0.60 und 0.40',1),('20.8 u',1)]),
task(6,'Atome werden neu angeordnet','Das Bild zeigt Kohlenstoff und Sauerstoff vor einer Reaktion sowie Kohlenstoffdioxid danach. a) Was verändert sich, was bleibt erhalten? b) Zähle C- und O-Atome auf beiden Seiten. c) 6 g Kohlenstoff reagieren vollständig mit 16 g Sauerstoff. Welche Produktmasse entsteht? Begründe mit einem geschlossenen System.',
 ['Es entstehen neue Bindungen und ein neuer Stoff. Jede Atomsorte bleibt erhalten.','Vorher: 2 C-Atome und 4 O-Atome. Nachher: ebenfalls 2 C-Atome und 4 O-Atome.','6 g + 16 g = 22 g Kohlenstoffdioxid. In einem geschlossenen System gelangt kein Stoff hinein oder hinaus; die Gesamtmasse bleibt erhalten.'],
 [('Neue Bindungen und neuer Stoff',1),('Atome bzw. Atomsorten bleiben erhalten',1),('C: vorher 2, nachher 2',1),('O: vorher 4, nachher 4',1),('Produktmasse 22 g',1),('Massenerhaltung im geschlossenen System erklärt',1)],'reaktion'),
task(7,'Ein Reaktionsschema in Worten','Zink reagiert mit Sauerstoff. Dabei entsteht Zinkoxid. Schreibe das Wortschema auf und erkläre die Bedeutung von Pluszeichen und Pfeil.',
 ['Zink + Sauerstoff → Zinkoxid.','Das Plus verbindet Ausgangsstoffe auf derselben Seite. Der Pfeil bedeutet „reagieren zu“.'],
 [('Zink und Sauerstoff links, Zinkoxid rechts',1),('Stoffnamen im korrekten Wortschema',1),('Plus und Pfeil richtig erklärt',1)]),
task(8,'Ausgangsstoffe und Produkt','Magnesium + Chlor → Magnesiumchlorid. Nenne die Ausgangsstoffe und das Reaktionsprodukt. Erkläre die beiden Begriffe allgemein.',
 ['Ausgangsstoffe: Magnesium und Chlor. Produkt: Magnesiumchlorid.','Ausgangsstoffe werden bei der Reaktion umgesetzt; das Reaktionsprodukt ist der dabei neu entstandene Stoff.'],
 [('Magnesium und Chlor als Edukte',1),('Magnesiumchlorid als Produkt',1),('Beide Begriffe mit vorher/neu entstanden erläutert',1)]),
task(9,'Vier Schritte zum Periodensystem','Ordne die Leistungen den Personen zu: Döbereiner, Newlands, Mendelejew/Meyer, Moseley. A: ähnliche Elemente in Dreiergruppen. B: wiederkehrende Eigenschaften als Oktaven. C: periodische Ordnung nach Masse und Eigenschaften; Mendelejew sagt fehlende Elemente voraus. D: Ordnungszahl erklärt die Reihenfolge.',
 ['Döbereiner: A (1829). Newlands: B (1864/65). Mendelejew/Meyer: C (1869). Moseley: D (1913).'],
 [('Döbereiner → A',1),('Newlands → B',1),('Mendelejew/Meyer → C',1),('Moseley → D',1)]),
task(10,'Das Schwefel-Kästchen lesen','Schwefel steht in Periode 3, Gruppe 16 (Hauptgruppe VI). a) Erkläre die beiden Zahlen im Elementkästchen: Welche zählt Protonen, welche ist eine mittlere Masse? Warum ist die Dezimalzahl keine Massenzahl eines einzelnen Atoms? b) Bestimme p, e und n für ein neutrales Schwefel-34-Atom. c) Gib die Anzahl besetzter Schalen, die Aussenelektronen und die Elektronenverteilung an.',
 ['16 ist Z und damit die Protonenzahl. 32.06 u ist die mittlere Atommasse; sie berücksichtigt verschiedene Isotope und ihre Häufigkeiten. Eine Massenzahl A zählt Kernteilchen eines bestimmten Isotops und ist ganzzahlig.','Schwefel-34: p = 16, e = 16, n = 34 − 16 = 18.','Periode 3: drei besetzte Schalen. Hauptgruppe VI / Gruppe 16: sechs Aussenelektronen. Elektronenverteilung: 2 | 8 | 6.'],
 [('Z = 16, 16 Protonen',1),('Mittlere Atommasse 32.06 u',1),('Mittelwert über Isotope, keine ganzzahlige Massenzahl A',1),('16 Elektronen und 18 Neutronen',1),('Drei besetzte Schalen',1),('Sechs Aussenelektronen',1),('Elektronenverteilung 2 | 8 | 6',2)],'pse'),
task(11,'Elementfamilien und Flammenfarben','a) Beschreibe Alkalimetalle, Halogene und Edelgase: Nenne jeweils die Aussenelektronen und eine typische Eigenschaft. b) Welche Alkalimetalle passen zu den Flammen A bis C? Die Farben sind zusätzlich ausgeschrieben. c) Wie viele Aussenelektronen besitzt Helium?',
 ['Alkalimetalle: ein Aussenelektron, weich und reaktionsfreudig. Halogene: sieben Aussenelektronen, reaktionsfreudige Nichtmetalle, bilden mit Metallen Salze. Edelgase: volle Aussenschale, unter normalen Bedingungen sehr reaktionsträge.','A karminrot: Lithium. B gelb: Natrium. C violett: Kalium.','Helium hat zwei Aussenelektronen; seine erste Schale ist damit voll.'],
 [('Alkalimetalle: 1 Aussenelektron und passende Eigenschaft',1),('Halogene: 7 und passende Eigenschaft',1),('Edelgase: volle Aussenschale und reaktionsträge',1),('A Lithium',1),('B Natrium',1),('C Kalium',1),('Helium 2',1)],'flammen'),
]
assert sum(a['punkte'] for a in TASKS)==60
GROUPS=[[0,1],[2,3],[4,5],[6,7,8],[9,10]]
STYLE=ParagraphStyle('body',fontName='DV',fontSize=10.4,leading=14,textColor=HexColor(NAVY))
SMALL=ParagraphStyle('small',parent=STYLE,fontSize=9.2,leading=12.6)
W,H=595.276,841.89
def para(c,t,y,small=False):
    p=Paragraph(html.escape(t).replace('\n','<br/>'),SMALL if small else STYLE);_,h=p.wrap(W-76,2000);p.drawOn(c,38,y-h);return y-h
def head(c,page,solution=False):
    c.setFillColor(HexColor(NAVY));c.rect(0,H-86,W,86,fill=1,stroke=0)
    c.setFillColor(HexColor('#8fe3d8'));c.setFont('DVB',9);c.drawString(38,H-26,'NATUR UND TECHNIK · ATOMBAU UND PERIODENSYSTEM')
    c.setFillColor(HexColor('#ffffff'));c.setFont('DVB',20);c.drawString(38,H-53,'Lösungen · Chemie B' if solution else 'Probeprüfung B · Chemie')
    c.setFont('DV',9);c.drawString(38,H-72,'Elf unveränderte Schulziele · 60 Punkte · 60 Minuten')
    c.setFillColor(HexColor(NAVY));c.setFont('DV',8);c.drawString(38,24,'Eigene Aufgaben · Rechenwege zeigen · Lösungen separat vergleichen')
    c.drawRightString(W-38,24,f'{page} / {len(GROUPS)}')
def pdf(solution=False):
    path=OUT/('Chemie_Probepruefung_B_Loesungen.pdf' if solution else 'Chemie_Probepruefung_B.pdf')
    c=canvas.Canvas(str(path),pagesize=(W,H),invariant=1);c.setTitle('Chemie Probeprüfung B'+(' - Lösungen' if solution else ''))
    for page,indices in enumerate(GROUPS,1):
        head(c,page,solution);y=H-111
        if not solution:
            y=para(c,'Name: _____________________   Datum: __________   Punkte: ____ / 60',y,True)-9
            if page==1:y=para(c,'Rechne mit sichtbarem Lösungsweg und passenden Einheiten. Beschrifte sauber. Skizzen sind vereinfacht und nicht massstabsgetreu.',y,True)-11
        weights=[1.4 if TASKS[i].get('bild') else 1 for i in indices];unit=(y-45)/sum(weights)
        for j,i in enumerate(indices):
            a=TASKS[i];top=y;slot=unit*weights[j]
            c.setFillColor(HexColor(TEAL));c.setFont('DVB',11.5);c.drawString(38,y,f"{a['nr']}. {a['titel']}")
            c.setFont('DVB',9);c.drawRightString(W-38,y,f"{a['punkte']} P.");y-=12
            if solution:
                y=para(c,'\n'.join(a['musterloesung']),y,True)-7
                y=para(c,'Bewertung: '+'; '.join(f"{k['text']} ({k['punkte']} P.)" for k in a['kriterien']),y,True)-12
                assert y>45,(page,i,y)
            else:
                y=para(c,a['frage'],y)-7
                if a.get('bild'):
                    key=next(k for k,v in PATHS.items() if v==a['bild']);height=105
                    ART[key].pdf(c,48,y-height,W-96,height);y-=height+5
                c.setStrokeColor(HexColor(PALE));c.setLineWidth(.5)
                line=y-5
                while line>top-slot+22:c.line(40,line,W-40,line);line-=15
                assert y>top-slot+10,(page,i,y,top-slot)
                y=top-slot
        c.showPage()
    c.save();return path
def content():
    path=ROOT/'content/themen/prisma-atombau-periodensystem.json';data=json.loads(path.read_text())
    before={k:v for k,v in data.items() if k not in ['quellen','pruefungen']}
    exam={'id':'probepruefung-b-60','titel':'Probeprüfung B - neue Aufgaben zu den elf Lernzielen','richtzeit':60,'hinweis':'60 Punkte. Zusätzliche Prüfungsvariante mit neuen Beispielen, Rechnungen und Bildern. Rechenwege und Skizzen auf Papier; Antworten in eigenen Worten. PDF und separate Musterlösungen unter Material. Die elf Schulziele bleiben unverändert.','aufgaben':TASKS}
    data['pruefungen']=[p for p in data['pruefungen'] if p['id']!=exam['id']]+[exam]
    newfiles={'Chemie_Probepruefung_B.pdf','Chemie_Probepruefung_B_Loesungen.pdf'}
    data['quellen']=[{'titel':'Chemie - Probeprüfung B','art':'Neue Aufgaben, 60 Punkte, Bilder zum Beschriften','seiten':5,'datei':str((OUT/'Chemie_Probepruefung_B.pdf').relative_to(ROOT))},{'titel':'Musterlösungen zur Chemie-Probeprüfung B','art':'Separate Lösungen und Bewertungsraster','seiten':5,'datei':str((OUT/'Chemie_Probepruefung_B_Loesungen.pdf').relative_to(ROOT))}]+[q for q in data['quellen'] if Path(q.get('datei','')).name not in newfiles]
    assert before=={k:v for k,v in data.items() if k not in ['quellen','pruefungen']}
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':
    print(pdf());print(pdf(True));content()
