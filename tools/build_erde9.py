#!/usr/bin/env python3
"""Original visual cards and grade-8 Earth-system revision, from school goals."""
import json,math,html,re
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4,A3,landscape
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.graphics.shapes import Drawing,Circle,Ellipse,Line,Rect,Polygon,String
from reportlab.graphics import renderPDF,renderSVG

ROOT=Path(__file__).resolve().parents[1];IMG=ROOT/'content/img/erde-bildkarten'
OUT=ROOT/'material/klasse-9-bez/rzg/sonnensystem-erde';AM=ROOT/'material/klasse-5/nmg/mission-weltraum'
for p in [IMG,OUT,AM]:p.mkdir(parents=True,exist_ok=True)
for n,f in [('E','DejaVuSans.ttf'),('EB','DejaVuSans-Bold.ttf'),('ES','DejaVuSerif-Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,'/usr/share/fonts/truetype/dejavu/'+f))
pdfmetrics.registerFontFamily('E',normal='E',bold='EB',italic='E',boldItalic='EB')
N='#17334c';B='#428eb5';G='#d69a35';P='#e8f1f6';C='#a85a32';GREY='#aeb9c4'
class Art:
 def __init__(self,w=720,h=270):self.w=w;self.h=h;self.d=Drawing(w,h)
 def line(self,x,y,u,v,color=N,width=2):self.d.add(Line(x,self.h-y,u,self.h-v,strokeColor=HexColor(color),strokeWidth=width))
 def circle(self,x,y,r,col=P):self.d.add(Circle(x,self.h-y,r,fillColor=HexColor(col),strokeColor=HexColor(N),strokeWidth=1))
 def ellipse(self,x,y,rx,ry,col=P):self.d.add(Ellipse(x,self.h-y,rx,ry,fillColor=HexColor(col),strokeColor=HexColor(B)))
 def rect(self,x,y,w,h,col=P):self.d.add(Rect(x,self.h-y-h,w,h,fillColor=HexColor(col),strokeColor=HexColor(N)))
 def text(self,x,y,t,s=20,col=N):self.d.add(String(x,self.h-y,t,fontName='E',fontSize=s,fillColor=HexColor(col)))
 def poly(self,pts,col):self.d.add(Polygon([v for x,y in pts for v in (x,self.h-y)],fillColor=HexColor(col),strokeColor=HexColor(col)))
 def arrow(self,x,y,u,v,col=C):
  self.line(x,y,u,v,col,2);t=math.atan2(v-y,u-x)
  for d in [-.5,.5]:self.line(u,v,u-10*math.cos(t+d),v-10*math.sin(t+d),col)
 def earth(self,x,y,r=40):
  self.circle(x,y,r,'#79afd0');self.ellipse(x,y,r,r*.23,'#79afd0');self.line(x,y-r-12,x,y+r+12,N,2)
 def moon(self,x,y,r=30):
  self.circle(x,y,r,'#c5cbd1')
  for dx,dy,rr in [(-.4,-.2,.18),(.3,.35,.22),(.4,-.35,.12),(-.3,.5,.11)]:self.circle(x+dx*r,y+dy*r,rr*r,'#a5afb8')
 def sun(self,x,y,r=34):
  for k in range(12):
   t=k*math.pi/6;self.line(x+1.15*r*math.cos(t),y+1.15*r*math.sin(t),x+1.4*r*math.cos(t),y+1.4*r*math.sin(t),G,3)
  self.circle(x,y,r,'#f5c55b')
 def draw(self,c,x,y,w,h):
  f=min(w/self.w,h/self.h);c.saveState();c.translate(x+(w-self.w*f)/2,y+(h-self.h*f)/2);c.scale(f,f);renderPDF.draw(self.d,c,0,0);c.restoreState()
 def save(self,key):
  p=IMG/(key+'.svg');renderSVG.drawToFile(self.d,str(p));p.write_text(p.read_text().replace('font-family: E','font-family: DejaVu Sans, Arial, sans-serif'));return str(p.relative_to(ROOT))
def phases():
 a=Art(720,260)
 for k in range(8):
  x=62+(k%4)*195;y=65+(k//4)*130;r=31;a.circle(x,y,r,N)
  if k==4:a.circle(x,y,r,'#d6d9dc')
  elif k:
   alpha=k*math.pi/4;pts=[]
   for i in range(65):
    yy=-r+2*r*i/64;q=math.sqrt(max(0,r*r-yy*yy));pts.append((x+(q if k<4 else -q),y+yy))
   for i in range(64,-1,-1):
    yy=-r+2*r*i/64;q=math.sqrt(max(0,r*r-yy*yy));pts.append((x+(math.cos(alpha)*q if k<4 else -math.cos(alpha)*q),y+yy))
   a.poly(pts,'#d6d9dc')
  a.text(x-6,y+55,str(k+1),18)
 return a
def eclipse(solar=True):
 a=Art();a.sun(90,135,47)
 if solar:
  a.poly([(305,115),(670,40),(670,230),(305,155)],'#e5ebf0');a.poly([(305,115),(650,135),(305,155)],'#7c8c9c');a.moon(290,135,20);a.earth(570,135,43);a.circle(530,135,5,'#617284')
 else:
  a.poly([(315,92),(690,25),(690,245),(315,178)],'#e5ebf0');a.poly([(315,92),(690,114),(690,156),(315,178)],'#7c8c9c');a.earth(290,135,43);a.moon(570,135,20)
 a.arrow(160,52,650,52,G);return a
def build_art():
 art={}
 a=Art();names=['Troposphäre','Stratosphäre','Mesosphäre','Thermosphäre','Exosphäre']
 for k in range(5):a.rect(130,225-k*44,460,39,['#b4d8e9','#8cb6d0','#7896b4','#60778f','#384d64'][k]);a.text(70,250-k*44,str(k+1))
 for x,y in [(230,247),(243,238),(255,247)]:a.circle(x,y,10,'#ffffff')
 a.text(230,208,'UV',18);a.arrow(300,195,350,195,G);a.line(355,185,355,210,C,4)
 a.arrow(230,145,290,168,C)
 for k in range(6):a.line(440+k*12,102,446+k*12,124,'#78c7a3',4)
 a.text(270,25,'Weltall',17);art['luft']=a
 a=Art();a.sun(120,130,55);a.earth(445,130,50);a.arrow(210,90,370,90,G);a.arrow(370,170,530,200,G);art['stern-planet']=a
 a=Art();
 for arm in range(3):
  for i in range(70):
   t=i*.15+arm*math.tau/3;r=10+i*1.3;a.circle(300+r*math.cos(t)*1.8,130+r*math.sin(t),1.8+(70-i)*.025,'#90b7d2')
 a.circle(300,130,20,'#f8d190');a.circle(440,180,5,C);a.text(456,186,'Wir',18);art['galaxie']=a
 a=Art(800,250);a.sun(40,100,25)
 for i,(r,col) in enumerate(zip([8,12,13,10,28,23,18,18],['#a8adb0','#ddc289','#6ea7c6','#bc6f51','#d1a679','#e3d0a0','#8cbfc0','#7098bd'])):
  x=110+i*92
  if i==5:a.ellipse(x,100,r*1.6,r*.35,'#e1d2a8')
  a.circle(x,100,r,col);a.text(x-5,170,str(i+1),19)
 a.text(80,220,'Grössen und Abstände vereinfacht',17);art['planeten']=a
 a=Art();a.earth(255,130,90)
 for i,(x,y,u,v) in enumerate([(255,40,440,45),(345,130,440,135),(255,220,440,225)],1):a.line(x,y,u-15,v-7);a.text(u,v,f'{i}: ?')
 a.text(180,106,'A',24);a.text(180,180,'B',24);art['globus']=a
 a=Art();a.ellipse(150,115,90,43);a.text(92,210,'Ellipse',21);a.earth(405,110,39);a.moon(500,110,15);a.text(382,210,'Trabant',21);a.arrow(550,80,690,80,G);a.text(552,210,'Lichtjahr',21);art['begriffe']=a
 a=Art();a.sun(350,135,82)
 for x,y,t in [(40,50,'150 Mio. km'),(450,50,'1.4 Mio. km'),(40,230,'5500 °C'),(470,230,'15 Mio. °C')]:a.text(x,y,t,24)
 a.text(307,141,'H + He',25);art['sonne']=a
 a=Art();a.sun(360,130,34)
 for x in [130,590]:
  a.circle(x,130,54,'#80b3d0');a.line(x-26,192,x+26,68,N,3);a.text(x+31,65,'N',20);a.text(x-41,215,'S',20)
 a.arrow(300,130,205,130,G);a.arrow(420,130,515,130,G);a.text(104,254,'A',20);a.text(565,254,'B',20);art['jahreszeiten']=a
 a=Art();
 for i in range(4):
  x=55+i*115;a.circle(x,105,34,'#ffffff');a.line(x,105,x,78);a.line(x,105,x+20,105);a.text(x-14,165,'6 h',21)
 a.arrow(485,105,545,105);a.rect(565,50,115,110,'#ffffff');a.text(586,97,'29.',34);a.text(579,139,'Februar',20);art['schaltjahr']=a
 a=Art();a.moon(140,125,85)
 a.poly([(300,205),(360,95),(405,160),(450,80),(515,205)],GREY);a.text(330,250,'Gebirge und Staub',21);art['mond-boden']=a
 a=Art();a.earth(105,125,60);a.moon(580,125,28);a.line(190,125,530,125);a.text(240,100,'384 400 km',26);a.text(430,230,'27.3 Tage',24);a.text(65,230,'1/6',25);art['mond-zahlen']=a
 art['phasen']=phases();art['sonnenfinsternis']=eclipse(True);art['mondfinsternis']=eclipse(False)
 a=Art();
 for x,geo in [(185,True),(535,False)]:
  a.ellipse(x,135,110,75,'#ffffff')
  if geo:a.earth(x,135,30);a.sun(x+105,135,18)
  else:a.sun(x,135,30);a.earth(x+105,135,18)
  a.text(x-50,250,'A' if geo else 'B',22)
 art['weltbilder']=a
 a=Art();
 for x,name in [(180,'NASA'),(520,'SpaceX')]:
  a.rect(x-64,130,128,75);a.poly([(x-78,128),(x,87),(x+78,128)],'#dbe7ef');a.text(x-51,240,name,25)
  for k in range(4):a.rect(x-49+k*27,140,12,54,'#ffffff')
 art['raumfahrt']=a
 a=Art();a.moon(350,140,70)
 for x in [140,560]:
  a.circle(x,85,21,'#e5edf3');a.rect(x-22,110,44,65,'#ffffff');a.line(x-10,175,x-22,225,N,8);a.line(x+10,175,x+22,225,N,8)
 a.circle(350,40,14);a.ellipse(350,140,170,110,'#ffffff');a.moon(350,140,68);a.circle(350,29,11,C)
 a.text(90,260,'Armstrong',19);a.text(292,260,'Collins',19);a.text(527,260,'Aldrin',19);art['apollo']=a
 a=Art();pts=[(50,90),(155,70),(255,150),(370,155),(475,225),(600,140)]
 for p,q in zip(pts,pts[1:]):a.line(*p,*q,B)
 for x,y in pts:a.circle(x,y,8,'#f6d087')
 a.text(20,260,'Gedachte Linien - keine echten Verbindungen',19);art['sternbilder']=a
 a=Art();
 for x,y,r in [(75,135,26),(245,135,35),(430,80,49),(620,80,14),(430,210,42),(620,210,14)]:a.circle(x,y,r,'#e1c18b' if x<500 else '#afcbdc')
 for p,q in [((108,135),(200,135)),((280,135),(370,80)),((280,135),(370,210)),((485,80),(587,80)),((478,210),(587,210))]:a.arrow(*p,*q)
 a.text(20,45,'Gas / Staub',19);a.text(210,45,'Stern',19);a.text(530,130,'kleiner Rest',18);art['sternleben']=a
 # Grade-9-specific pictures.
 a=Art();a.ellipse(310,135,160,64,'#b9dced');a.earth(310,135,58);a.moon(635,135,23)
 a.arrow(220,135,170,135);a.arrow(400,135,455,135);a.text(180,40,'zwei Flutberge',25);art['gezeiten']=a
 a=Art();
 for i in range(2):
  y=68+i*135;a.sun(70,y,26);a.earth(335,y,28);a.moon(520 if i==0 else 335,y if i==0 else y-60,14)
  a.line(110,y,610,y,G)
  if i:a.line(335,y,335,y-62,G)
  a.text(625,y+5,'A' if i==0 else 'B',23)
 art['spring-nipp']=a
 a=Art();a.line(65,200,675,200);a.line(65,30,65,200)
 pts=[(65+i*5,128-63*math.cos(i*math.tau/60)) for i in range(121)]
 for p,q in zip(pts,pts[1:]):a.line(*p,*q,B,3)
 for x,t in [(65,'0'),(365,'12 h 25'),(665,'24 h 50')]:a.text(x-18,240,t,17)
 a.text(80,32,'Wasserstand',20);art['tidenkurve']=a
 a=Art();a.sun(70,135,30);a.earth(380,135,90);a.poly([(380,45)]+[(380+90*math.cos(-math.pi/2+i*math.pi/60),135+90*math.sin(-math.pi/2+i*math.pi/60)) for i in range(61)],N)
 a.text(270,260,'12 Uhr',20);a.text(465,260,'0 Uhr',20);a.arrow(135,130,240,130,G);art['rotation']=a
 a=Art();
 for i,(x,t) in enumerate([(100,'30° W'),(270,'0°'),(440,'15° E'),(610,'30° E')]):a.line(x,35,x,185,B);a.text(x-40,225,t,23)
 a.arrow(120,100,590,100);a.text(190,75,'nach Osten: Zeit dazu',23);art['zeit']=a
 a=Art();a.earth(355,135,92)
 for x,t in [(50,'Westen'),(555,'Osten')]:a.text(x,210,t,22)
 a.line(355,25,355,245,C,3);a.text(298,28,'180°',21);a.arrow(220,100,480,100);a.text(225,76,'−1 Tag',24);a.arrow(480,180,220,180);a.text(225,240,'+1 Tag',24);art['datum']=a
 a=Art();a.earth(250,130,90)
 for dy,lab in [(-82,'66.5° N'),(-36,'23.5° N'),(0,'0°'),(36,'23.5° S'),(82,'66.5° S')]:
  rr=math.sqrt(90**2-dy**2);a.line(250-rr,130+dy,250+rr,130+dy,C);a.text(375,137+dy,lab,22)
 art['breiten']=a
 a=Art();a.earth(250,130,90)
 for dy,lab in [(-82,'A'),(-36,'B'),(0,'C'),(36,'D'),(82,'E')]:
  rr=math.sqrt(90**2-dy**2);a.line(250-rr,130+dy,250+rr,130+dy,C);a.text(375,137+dy,lab,22)
 art['breiten-leer']=a
 a=Art();a.earth(310,135,58);a.moon(635,135,23);art['gezeiten-leer']=a
 a=Art();a.sun(360,130,34)
 for x,t in [(130,'A'),(590,'B')]:a.circle(x,130,54,'#80b3d0');a.text(x-8,250,t,22)
 art['jahreszeiten-leer']=a
 return art
ART=build_art();PATH={k:a.save(k) for k,a in ART.items()}
PHOTO={k:IMG/(k+'-illustration.jpg') for k in ['galaxie','mond-boden','sonne','apollo']}
def spaced(s):
 s=re.sub(r'(?<=[A-Za-zÀ-ÖØ-öø-ÿ])(?=\d)',' ',s)
 return re.sub(r'(?<=\d)(?=[A-Za-zÀ-ÖØ-öø-ÿ])',' ',s)

def para(c,s,x,y,w,size=11,leading=None,gap=6):
 s=spaced(s)
 s=html.escape(s).replace('**','@@') if '<' not in s else s
 if '@@' in s:
  parts=s.split('@@');s=''.join(('<b>' if i%2 else '</b>')+v if i else v for i,v in enumerate(parts))
 st=ParagraphStyle('t',fontName='E',fontSize=size,leading=leading or size*1.28,textColor=HexColor(N))
 p=Paragraph(s,st);_,h=p.wrap(w,3000);p.drawOn(c,x,y-h);return y-h-gap
def txt(c,s,x,y,size=11,font='E',color=N):c.setFont(font,size);c.setFillColor(HexColor(color));c.drawString(x,y,spaced(s))
def rule(c,x,y,w,col=C):c.setStrokeColor(HexColor(col));c.setLineWidth(.5);c.line(x,y,x+w,y)
def head(c,title,sub,page,total,W,H):
 txt(c,'SONNENSYSTEM · BEWEGUNGEN DER ERDE',35,H-30,9,'EB',C);txt(c,title,35,H-59,21,'ES');txt(c,sub,35,H-78,9)
 rule(c,35,29,W-70);txt(c,f'{page} / {total}',W-65,16,8);txt(c,'Eigene Lernmaterialien · Skizzen nicht massstabsgetreu',35,16,7)
def card_pdf(cards,path,title,subtitle):
 W,H=A4;c=canvas.Canvas(str(path),pagesize=A4,invariant=1);c.setTitle(title);pages=math.ceil(len(cards)/4)
 for batch in range(pages):
  group=cards[batch*4:(batch+1)*4]
  for back in [False,True]:
   head(c,title,subtitle+(' · Rückseiten (gespiegelt)' if back else ' · Vorderseiten'),batch*2+int(back)+1,pages*2,W,H)
   for k,item in enumerate(group):
    col=(1-k%2) if back else k%2;row=k//2;x=30+col*(W/2-15);y=H-105-row*335;w=W/2-27;h=317
    c.setStrokeColor(HexColor('#aab9c6'));c.setDash(3,3);c.rect(x,y-h,w,h,fill=0,stroke=1);c.setDash()
    txt(c,f'KARTE {batch*4+k+1:02} · LZ {item[0]}',x+12,y-22,9,'EB',C)
    if back:
     yy=para(c,item[3],x+12,y-48,w-24,12.4,gap=8);assert yy>y-h+17,(item,yy)
     txt(c,'Erklärt?  □ nochmal  □ fast  □ sitzt',x+12,y-h+14,8)
    else:
     yy=para(c,item[1],x+12,y-48,w-24,13.5)
     if item[2] in PHOTO:
      c.drawImage(str(PHOTO[item[2]]),x+12,y-h+64,w-24,(w-24)*2/3)
     else:ART[item[2]].draw(c,x+10,y-h+80,w-20,160)
     para(c,'Schau genau hin. Erkläre laut in deinen eigenen Worten.',x+12,y-h+49,w-24,10)
   c.showPage()
 c.save()
AMCARDS=[
 ('1','Was passiert in diesen Luftschichten?','luft','Von unten: Troposphäre: Wetter. Stratosphäre: Ozonschicht. Mesosphäre: Meteore. Thermosphäre: Polarlichter. Darüber: Exosphäre.'),
 ('2','Wer leuchtet selbst?','stern-planet','Die Sonne ist ein Stern und erzeugt Licht und Wärme. Erde und Mond reflektieren Sonnenlicht. Auch Fixsterne bewegen sich; ihr Muster wirkt fast unverändert.'),
 ('3','Wo wohnen wir im Weltall?','galaxie','Erde → Sonnensystem → Milchstrasse → Universum. Die Milchstrasse ist unsere Galaxie mit vielen Sternen, Gas, Staub und Spiralarmen.'),
 ('4','Was gehört zur Familie der Sonne?','planeten','Die Sonne, acht Planeten, deren Monde, Zwergplaneten, Asteroiden und Kometen. Die Schwerkraft der Sonne hält die Planeten auf ihren Bahnen.'),
 ('5','Nenne die Planeten der Reihe nach.','planeten','Merkur grau; Venus gelblich-weiss; Erde blau; Mars rostrot; Jupiter gestreift und am grössten; Saturn blassgelb mit Ringen; Uranus blaugrün; Neptun blau. Erste vier: Gesteinsplaneten. Danach zwei Gas- und zwei Eisriesen.'),
 ('6','Zeige Pole, Achse und Halbkugeln.','globus','1 Nordpol; 2 Äquator; 3 Südpol. Die Linie durch die Pole ist die Erdachse. A: Nordhalbkugel. B: Südhalbkugel.'),
 ('6','Erkläre diese Weltraum-Wörter.','begriffe','Ellipse: ovale Kurve. Trabant: Begleiter eines Planeten, zum Beispiel unser Mond. Lichtjahr: Entfernung, die Licht in einem Jahr zurücklegt. Astronomie: Wissenschaft vom Weltall.'),
 ('7','Erzähle fünf Fakten über die Sonne.','sonne','Sonne: 150 Millionen km von der Erde entfernt; Durchmesser 1.4 Millionen km; Oberfläche etwa 5500 °C; Kern etwa 15 Millionen °C; vor allem Wasserstoff und Helium.'),
 ('8','Wo ist bei uns Sommer? Warum?','jahreszeiten','Bei A ist die Nordhalbkugel zur Sonne geneigt: längere Tage und steilere Strahlen. Bei B ist bei uns Winter. Auf der Südhalbkugel ist es umgekehrt. Ursache ist die geneigte Erdachse.'),
 ('9','Warum gibt es den 29. Februar?','schaltjahr','Ein Jahr dauert ungefähr 365 Tage und 6 Stunden. Viermal 6 Stunden ergeben einen zusätzlichen Tag. Deshalb hat ein Schaltjahr 366 Tage. Meist ist alle vier Jahre Schaltjahr.'),
 ('10','Erzähle acht Dinge über den Mond.','mond-boden','Einziger natürlicher Erdbegleiter. Felsig. Staub und Trümmer. Krater. Gebirge. Keine Atemluft. Kein bekanntes Leben. Grosse Temperaturunterschiede zwischen Tag und Nacht.'),
 ('10','Erkläre die Zahlen und Eigenschaften.','mond-zahlen','Durchmesser: 3475 km. Abstand: 384 400 km. Schwerkraft: 1/6 der Erdschwerkraft. Er reflektiert Sonnenlicht. Umlauf und Drehung je 27.3 Tage: fast dieselbe Seite sichtbar. Seine Anziehung verursacht wesentlich Ebbe und Flut.'),
 ('11','Beschreibe die acht Mondphasen.','phasen','Neumond → zunehmende Sichel → zunehmender Halbmond → zunehmender Dreiviertelmond → Vollmond → abnehmender Dreiviertelmond → abnehmender Halbmond → abnehmende Sichel. Dauer rund 29.5 Tage. Wir sehen unterschiedlich viel der beleuchteten Hälfte, keinen Erdschatten. Sicht von der Nordhalbkugel.'),
 ('12','Was steht jeweils im Mittelpunkt?','weltbilder','A: geozentrisches Weltbild mit der Erde im Mittelpunkt. B: heliozentrisch: Die Planeten umkreisen die Sonne. Die Sonne ist nicht der Mittelpunkt des ganzen Universums.'),
 ('13','Welche Finsternis entsteht hier?','sonnenfinsternis','Sonnenfinsternis: Sonne - Mond - Erde. Der Mond steht dazwischen; sein Schatten trifft einen Teil der Erde. Möglich bei Neumond und passender Ausrichtung.'),
 ('13','Welche Finsternis entsteht hier?','mondfinsternis','Mondfinsternis: Sonne - Erde - Mond. Der Mond wandert durch den Erdschatten. Möglich bei Vollmond und passender Ausrichtung. Die Mondbahn ist geneigt: nicht jeden Monat eine Finsternis.'),
 ('14','Worin unterscheiden sich die beiden?','raumfahrt','NASA ist eine staatliche US-Behörde. SpaceX ist ein privates Raumfahrtunternehmen. Elon Musk gründete SpaceX 2002. NASA kann SpaceX für Missionen beauftragen.'),
 ('15','Wer tat bei Apollo 11 was?','apollo','Landung: 20. Juli 1969. Armstrong und Aldrin betraten den Mond; Collins blieb in der Umlaufbahn. Armstrongs erster Schritt war am 21. Juli nach Schweizer Zeit: «Ein kleiner Schritt für einen Menschen, ein riesiger Sprung für die Menschheit.»'),
 ('16','Sind die Sterne wirklich verbunden?','sternbilder','Nein. Menschen erkannten Figuren in Sternmustern und erfanden Namen. Verschiedene Kulturen sahen andere Figuren. Die Sterne können sehr weit voneinander entfernt sein.'),
 ('17','Erzähle das Leben eines Sternes.','sternleben','Gas und Staub ziehen sich zusammen → ein Stern leuchtet. Wie die Sonne: Roter Riese → Weisser Zwerg. Sehr massereich: Supernova → Neutronenstern oder Schwarzes Loch. Nicht jeder Stern wird ein Schwarzes Loch.')]
def amelie():
 p=AM/'Mission_Weltraum_Bildlernkaertchen.pdf';card_pdf(AMCARDS,p,'Weltraum: Schau und erzähle','20 Bildkarten · 5. Klasse · doppelseitig, lange Kante')
 file=ROOT/'content/themen/nmg-mission-weltraum.json';d=json.loads(file.read_text());d['karten']=[k for k in d['karten'] if not k.get('id','').startswith('bild-')]+[{'id':f'bild-{i:02}','lernziel':g,'vorne':q,'bild':str(PHOTO[im].relative_to(ROOT)) if im in PHOTO else PATH[im],'bildAlt':'Bild zum Beschreiben: '+q,'hinten':ans} for i,(g,q,im,ans) in enumerate(AMCARDS,1)]
 d['bildkartenStart']=True;d['lernkartenHinweis']='20 Bildkarten zu allen17 Lernzielen, mit separater Antwortseite.';d['lernkartenDatei']=str(p.relative_to(ROOT));d['quellen']=[{'titel':'Weltraum: 20 Bild-Lernkärtchen','art':'Bilder beschreiben statt lange Texte lesen; Vorder- und Rückseiten','seiten':10,'datei':str(p.relative_to(ROOT))}]+[q for q in d['quellen'] if q.get('datei')!=str(p.relative_to(ROOT))];file.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
 print(p)

GOALS=[
 ('Sonnensystem','Sonnensystem: Planeten/Reihenfolge, innere/äussere Planeten, Asteroidengürtel, Sonne/Stern, Mond, Asteroid, Sternschnuppe/Meteor, Meteorit, Komet'),
 ('Mond und Finsternisse','Mondphasen (Stellung Erde-Sonne-Mond), Sonnen- und Mondfinsternis erklären/zeichnen'),
 ('Gezeiten','Gezeiten: Ursachen, Ablauf/Zeitdauer; Ebbe, Flut, Tide, Tidenhub, Hoch-/ Niedrigwasserstand, Springflut, Nipptide'),
 ('Erdrotation und Zeit','Erdrotation: Tag u. Nacht, Zeitverschiebung, Sommerzeit, Datumsgrenze, Mitternachtslinie, Mittagslinie, wahre Ortszeit berechnen → Längengrad/Bogenminute'),
 ('Erdrevolution und Jahreszeiten','Erdrevolution: Zenitstand der Sonne und Daten, nördlicher/südlicher Wendekreis, Äquator, Tagundnachtgleiche, Entstehung der Jahreszeiten, Polartag und Polarnacht (mit Eingrenzung)')]
ZCARDS=[
 ('1','Welche Planeten folgen von innen nach aussen?','planeten','Merkur, Venus, Erde, Mars | Asteroidengürtel | Jupiter, Saturn, Uranus, Neptun. Innere: vier Gesteinsplaneten. Äussere: vier Riesenplaneten. Pluto ist ein Zwergplanet.'),
 ('1','Was trennt innere und äussere Planeten?','planeten','Der Haupt-Asteroidengürtel zwischen Mars und Jupiter. Die inneren Planeten sind felsig; Jupiter/Saturn Gasriesen und Uranus/Neptun Eisriesen.'),
 ('1','Sonne, Stern, Planet und Mond: Unterschied?','stern-planet','Die Sonne ist ein Stern: Sie erzeugt durch Kernfusion selbst Licht und Wärme. Ein Planet umkreist einen Stern. Ein natürlicher Mond umkreist einen Planeten; beide reflektieren Sternlicht.'),
 ('1','Was ist ein Asteroid?','planeten','Ein kleiner, meist felsiger oder metallreicher Körper, der die Sonne umkreist. Viele befinden sich im Hauptgürtel zwischen Mars und Jupiter.'),
 ('1','Meteor oder Meteorit?','luft','Meteor / Sternschnuppe: Leuchterscheinung, wenn ein kleiner Körper in die Atmosphäre eintritt. Meteoroid: der Körper im All. Meteorit: ein Rest, der den Boden erreicht.'),
 ('1','Woran erkennst du einen Kometen?','begriffe','Ein Körper aus Eis, Staub und Gestein. Nahe der Sonne entstehen eine Gashülle und oft Schweife. Die Schweife zeigen im Allgemeinen von der Sonne weg.'),
 ('2','Wie entstehen Mondphasen?','phasen','Die Sonne beleuchtet ungefähr eine Mondhälfte. Beim Umlauf sehen wir unterschiedlich viel davon. Es ist nicht der Erdschatten! Von Neumond zu Neumond: rund 29.5 Tage.'),
 ('2','Wo stehen Sonne, Erde und Mond bei Neu- und Vollmond?','sonnenfinsternis','Neumond: Sonne - Mond - Erde, ohne zwingend genau auf einer Linie zu stehen. Vollmond: Sonne - Erde - Mond. Beim Halbmond bilden die Richtungen Erde-Sonne und Erde-Mond ungefähr einen rechten Winkel.'),
 ('2','Zeichne eine Sonnenfinsternis.','sonnenfinsternis','Sonne - Mond - Erde. Bei Neumond steht der Mond nahe einem Bahnknoten. Sein Kernschatten verursacht eine totale, sein Halbschatten eine partielle Finsternis. Sichtbar nur in einem Teil der Erde.'),
 ('2','Zeichne eine Mondfinsternis.','mondfinsternis','Sonne - Erde - Mond. Bei Vollmond steht der Mond nahe einem Bahnknoten. Im Kernschatten: total oder teilweise partiell. Eine reine Halbschattenfinsternis ist schwächer.'),
 ('2','Warum nicht jeden Monat eine Finsternis?','weltbilder','Die Mondbahn ist gegen die Erdbahnebene um etwa 5° geneigt. Meist liegen die Schatten ober- oder unterhalb. Nur nahe den Schnittpunkten (Bahnknoten) passt die Ausrichtung.'),
 ('3','Weshalb entstehen zwei Flutberge?','gezeiten','Der Mond zieht die nahe Erdseite stärker als den Erdmittelpunkt an, die ferne Seite schwächer. Diese Unterschiede erzeugen im Modell zwei Flutberge. Erde und Mond bewegen sich um ihren gemeinsamen Schwerpunkt. Auch die Sonne wirkt mit.'),
 ('3','Ebbe und Flut: Bewegung oder Wasserstand?','tidenkurve','Flut: steigender Wasserstand. Ebbe: fallender Wasserstand. Hochwasser: höchster Stand; Niedrigwasser: tiefster Stand. Nicht verwechseln!'),
 ('3','Was sind Tide und Tidenhub?','tidenkurve','Tide: vollständiger Gezeitenzyklus, zum Beispiel Hochwasser bis zum nächsten Hochwasser. Tidenhub: Höhenunterschied zwischen Hoch- und Niedrigwasser. Zeit und Höhe auseinanderhalten.'),
 ('3','Welche Zeitabstände gelten im einfachen Modell?','tidenkurve','Zwei Hochwasser in ungefähr 24 h 50 min; Abstand rund 12 h 25 min. Hochwasser bis Niedrigwasser etwa 6 h 12 min. Am Folgetag rund 50 min später. Örtliche Gezeiten können abweichen.'),
 ('3','Warum kommt das Hochwasser täglich später?','gezeiten','Der Mond wandert während einer Erddrehung auf seiner Bahn weiter. Die Erde muss sich noch etwas weiterdrehen, bis derselbe Ort wieder zum Mond ausgerichtet ist: etwa 24 h 50 min statt 24 h.'),
 ('3','Springtide und Nipptide: Wann?','spring-nipp','Springtide: Neu- oder Vollmond; Sonne, Erde und Mond annähernd in einer Linie; grösserer Tidenhub. Nipptide: Halbmond; Richtungen bilden einen rechten Winkel; kleinerer Tidenhub.'),
 ('3','Warum ist der Tidenhub nicht überall gleich?','gezeiten','Küstenform, Meerestiefe und Beckenform beeinflussen die Gezeiten. Das Mittelmeer ist fast abgeschlossen und hat meist kleinen Tidenhub. Lokale Resonanzen können ihn andernorts stark vergrössern.'),
 ('4','Warum wechseln Tag und Nacht?','rotation','Die Erde dreht sich in rund 24 h von West nach Ost um ihre Achse. Die sonnenzugewandte Seite hat Tag, die abgewandte Nacht. Die Tag-Nacht-Grenze ist nicht die Datumsgrenze.'),
 ('4','Was sind Mittags- und Mitternachtslinie?','rotation','Mittagslinie: Meridian auf der sonnenzugewandten Seite mit 12 Uhr wahrer Ortszeit. Gegenüber: Mitternachtslinie mit 0 / 24 Uhr. Beide wandern über die Erde; sie sind keine festen Zeitzonengrenzen.'),
 ('4','Länge in Zeit umrechnen: Welche Faktoren?','zeit','360° = 24 h; 15° = 1 h; 1° = 4 min; 1′ (Bogenminute) = 4 s. Ein Winkelgrad hat 60′; eine Bogenminute 60″. Bogenminuten sind Winkel, keine Zeitminuten.'),
 ('4','Ortszeit: Osten oder Westen?','zeit','Östlicher gelegene Orte sind in der wahren Ortszeit voraus: Zeitdifferenz addieren. Westlich: subtrahieren. Unterschiedliche Vorzeichen E/W: Winkelabstände addieren.'),
 ('4','Beispiel: 8°30′ E zu 10° E.','zeit','Differenz 1°30′ = 1.5°. Zeitdifferenz 1.5 × 4 min = 6 min. Am östlicheren Ort ist es 6 min später. Referenz muss dieselbe Art von Ortszeit sein.'),
 ('4','MEZ oder MESZ?','zeit','Schweizer Normalzeit: MEZ = UTC+1. Sommerzeit: MESZ = UTC+2. Letzter Sonntag im März: Uhr vor; letzter Sonntag im Oktober: zurück. Zeitzonen sind politisch festgelegt, nicht überall genau 15° breit.'),
 ('4','Wie rechnest du Flugzeiten mit Zeitzonen?','zeit','Alle Angaben auf UTC oder eine gemeinsame Zeitzone umrechnen. Ankunft minus Abflug; Datumswechsel beachten. Im September in Zürich MESZ nutzen. Die Aufgabe muss Offsets oder eine gültige Karte nennen.'),
 ('4','Was geschieht an der Datumsgrenze?','datum','Sie verläuft ungefähr bei 180° durch den Pazifik, mit politischen Ausbuchtungen. Nach Osten: Datum minus 1 Tag. Nach Westen: plus 1 Tag. Sie ist nicht die bewegliche Mitternachtslinie.'),
 ('5','Rotation oder Revolution?','jahreszeiten','Rotation: Drehung um die eigene Achse, rund 24 h. Revolution: Umlauf um die Sonne, rund 365.25 Tage, auf einer annähernd elliptischen Bahn. Die Achse bleibt nahezu gleich ausgerichtet.'),
 ('5','Warum entstehen Jahreszeiten?','jahreszeiten','Die Achse ist um etwa 23.5° gegen die Senkrechte zur Bahnebene geneigt. Zur Sonne geneigt: steilere Strahlen und längere Tage → Sommer. Nord und Süd haben entgegengesetzte Jahreszeiten. Nicht der Sonnenabstand ist die Ursache.'),
 ('5','Was bedeutet Zenitstand?','breiten','Die Sonne steht senkrecht über dem Ort: Sonnenhöhe 90°. Möglich nur zwischen den Wendekreisen. Die Schweiz liegt ausserhalb dieses Bereichs.'),
 ('5','Wo und wann steht die Sonne im Zenit?','breiten','Dossier-Merkdaten: 21.3. Äquator; 21.6. 23.5° N (nördlicher Wendekreis); 23.9. Äquator; 22.12. 23.5° S (südlicher Wendekreis). Tatsächliche Termine können um einen Tag abweichen.'),
 ('5','Was bedeutet Tagundnachtgleiche?','breiten','Im März und September steht die Sonne mittags am Äquator im Zenit. Tag und Nacht sind annähernd je 12 h. Nordhalbkugel: Frühlings- bzw. Herbstbeginn; Südhalbkugel umgekehrt.'),
 ('5','Wo gibt es Polartag und Polarnacht?','breiten','Zwischen Polarkreis (etwa 66.5° N/S) und Pol (90° N/S). Polartag: Sonne mindestens 24 h nicht unter dem Horizont. Polarnacht: mindestens 24 h nicht darüber. Im Schulmodell am Pol ungefähr ein halbes Jahr, am Polarkreis rund ein Tag.')]

ZCARDS=[(g,spaced(q),im,spaced(ans)) for g,q,im,ans in ZCARDS]

def ot(n,title,q,g,ans,crit,im=None):
 d={'id':f'erde9-{n}','nr':str(n),'typ':'offen','titel':title,'frage':spaced(q),'lernziel':str(g),'musterloesung':spaced(ans),'kriterien':[{'text':s,'punkte':p} for s,p in crit],'punkte':sum(p for _,p in crit),'zeilen':6}
 if im:d.update(bild=PATH[im],bildAlt=title)
 return d
TASKS=[
 ot(1,'Planeten und Gürtel','Ordne die acht Planeten von innen nach aussen. Markiere innere und äussere Planeten sowie den Haupt-Asteroidengürtel.',1,'Merkur, Venus, Erde, Mars | Asteroidengürtel | Jupiter, Saturn, Uranus, Neptun. Die ersten vier sind die inneren, die letzten vier die äusseren Planeten.',[('Reihenfolge',2),('Innere/äussere Zuordnung',1),('Gürtel zwischen Mars und Jupiter',1)],'planeten'),
 ot(2,'Welcher Körper ist gemeint?','Definiere Sonne/Stern, Mond, Asteroid, Meteor, Meteorit und Komet. Erkläre dabei Meteor und Meteorit ausdrücklich unterschiedlich.',1,'Stern: eigene Energie durch Kernfusion; Sonne ist ein Stern. Mond: natürlicher Planetenbegleiter. Asteroid: kleiner felsiger/metallreicher Sonnenbegleiter. Meteor: Leuchterscheinung in der Atmosphäre. Meteorit: Rest am Boden. Komet: eis- und staubreicher Körper, nahe der Sonne oft mit Koma und Schweif.',[(s,1) for s in ['Stern/Sonne','Mond','Asteroid','Meteor','Meteorit','Komet']]),
 ot(3,'Mondphase und Stellung','Zeichne Sonne, Erde und Mond für Neumond, Vollmond und Halbmond. Beschreibe die Entstehung der Phasen. Ergänze die Zyklusdauer.',2,'Neumond: Sonne-Mond-Erde; Vollmond: Sonne-Erde-Mond; Halbmond: Sonne und Mond aus Erdsicht etwa 90° auseinander. Wir sehen verschieden viel der beleuchteten Mondhälfte. Kein Erdschatten. Zyklus rund 29.5 Tage.',[('Drei richtige Stellungen',3),('Beleuchtete Hälfte und Sichtwinkel',1),('29.5 Tage; kein Erdschatten',1)]),
 ot(4,'Finsternisse zeichnen','Ergänze in beiden Skizzen Schatten, Namen und Mondphase. Erkläre, warum es nicht jeden Monat eine Finsternis gibt.',2,'Sonnenfinsternis: Sonne-Mond-Erde, Neumond, Mondschatten auf Erde. Mondfinsternis: Sonne-Erde-Mond, Vollmond, Erdschatten auf Mond. Mondbahn ist rund 5° geneigt; passende Ausrichtung nur nahe den Bahnknoten.',[('Sonnenfinsternis: Reihenfolge und Schatten',2),('Mondfinsternis: Reihenfolge und Schatten',2),('Mondphasen und geneigte Bahn/Bahnknoten',1)]),
 ot(5,'Warum zwei Flutberge?','Zeichne die Flutberge zur Erde und zum Mond. Erkläre beide Berge mit der unterschiedlichen Mondanziehung und ergänze die Rolle von Sonne und Erddrehung.',3,'Mondnahe Seite wird stärker angezogen als Erdmittelpunkt; ferne schwächer. Diese Unterschiede bewirken im einfachen Modell zwei Flutberge. Erde/Mond bewegen sich um gemeinsamen Schwerpunkt. Auch Sonne wirkt mit. Ein Ort dreht sich unter den Flutbergen hindurch.',[('Zwei Berge auf Mondachse',1),('Stärkere nahe Anziehung',1),('Schwächere ferne Anziehung relativ zum Mittelpunkt',1),('Sonne und Erdrotation',1)],'gezeiten-leer'),
 ot(6,'Gezeitenbegriffe und Uhrzeit','Definiere Flut, Ebbe, Hochwasser, Niedrigwasser, Tide und Tidenhub. Heute ist Hochwasser um 06:10. Wann sind im vereinfachten halbtägigen Modell das nächste Niedrigwasser, das nächste Hochwasser und das entsprechende Hochwasser am Folgetag?',3,'Flut steigt, Ebbe fällt; Hoch-/Niedrigwasser höchste/tiefste Stände. Tide: kompletter Zyklus; Tidenhub: Höhenunterschied. Mit rund 6 h 12 min: Niedrigwasser ca. 12:22. Hochwasser 18:35. Entsprechendes Hochwasser am Folgetag 07:00. Lokale Werte können abweichen.',[('Sechs Begriffe',3),('Drei Zeitangaben mit richtigem Tag',2)],'tidenkurve'),
 ot(7,'Spring oder Nipp?','Zeichne die Ausrichtung bei Springtide und Nipptide. Ordne die Mondphasen zu und vergleiche den Tidenhub.',3,'Springtide: Neu-/Vollmond; annähernd eine Linie, grösserer Hub. Nipptide: Halbmond; Richtungen im rechten Winkel, kleinerer Hub.',[('Spring: Ausrichtung und Phasen',2),('Nipp: Ausrichtung und Phasen',1),('Hub richtig verglichen',1)],'spring-nipp'),
 ot(8,'Rotation und drei Grenzen','Erkläre Tag/Nacht und Drehrichtung. Unterscheide Mittagslinie, Mitternachtslinie und Datumsgrenze. Welche davon liegen nicht fest?',4,'Rotation West nach Ost; beleuchtete Seite Tag. Mittagslinie 12 Uhr wahre Ortszeit auf sonnenzugewandtem Meridian; gegenüber Mitternachtslinie 0/24 Uhr. Beide bewegen sich. Datumsgrenze etwa 180° im Pazifik mit Ausbuchtungen, festgelegt.',[('Rotation/Richtung und Tag/Nacht',1),('Mittags- und Mitternachtslinie',2),('Datumsgrenze und beweglich/fest',1)],'rotation'),
 ot(9,'Wahre Ortszeit rechnen','Am Ort A (8°30′ E) ist es 11:20:00 wahre Ortszeit. Wie spät ist es gleichzeitig an B (12°45′ E) und C (2°15′ W)? Rechenwege mit Grad und Bogenminuten zeigen.',4,'B: 12°45′−8°30′=4°15′. 4°=16 min; 15′=60 s=1 min. B liegt östlicher: 11:37:00. C: 8°30′+2°15′=10°45′. 10°=40 min,45′=3 min. C liegt westlicher: 10:37:00.',[('B: Winkel, Umrechnung, Addition',3),('C: Winkel, Umrechnung, Subtraktion',3)],'zeit'),
 ot(10,'Zeitzonen, Flug und Datum','a) Zürich hat im September UTC+2, Zielort UTC−4. Abflug Montag 14:20 in Zürich; Flugzeit 8 h 30 min. Nenne örtliche Ankunftszeit und Wochentag. b) Erkläre die Datumsänderung beim Überqueren der Datumsgrenze nach Osten bzw. Westen. c) Nenne MEZ/MESZ als UTC-Offsets.',4,'a) 14:20−2=12:20 UTC; +8:30=20:50 UTC; −4=16:50 am Montag. b) Nach Osten −1 Tag; nach Westen +1 Tag. c) MEZ UTC+1; MESZ UTC+2.',[('Ankunft 16:50 Montag mit Rechnung',3),('Datumsgrenze in beiden Richtungen',2),('MEZ/MESZ',1)]),
 ot(11,'Zenitstand und Jahreszeiten','Ergänze die beiden Erden mit parallel ausgerichteter, geneigter Achse. Erkläre Sommer/Winter. Ergänze für die vier Dossier-Merkdaten den Zenit-Breitenkreis und die Jahreszeit auf beiden Halbkugeln.',5,'Achse rund 23.5° geneigt, bleibt gleich ausgerichtet. Zugewandte Halbkugel: steilere Strahlen und längere Tage. 21.3.: Äquator, N Frühling/S Herbst. 21.6.:23.5°N, N Sommer/S Winter. 23.9.:Äquator, N Herbst/S Frühling. 22.12.:23.5°S, N Winter/S Sommer. Daten ungefähr; nicht Sonnenabstand als Ursache.',[('Skizze und Ursache',2),('Vier Daten mit Zenit und Jahreszeiten',4)],'jahreszeiten-leer'),
 ot(12,'Polartag, Polarnacht, Sonnenhöhe','Definiere Polartag und Polarnacht und grenze ihren Bereich mit Breitenangaben ein. Ordne A-E die wichtigen Breitenkreise zu. Wo sind Polartag und Polarnacht am längsten? Wo kann die Sonne im Zenit stehen? Weshalb nicht in der Schweiz?',5,'Polartag: Sonne mindestens24h nicht unter Horizont; Polarnacht mindestens24h nicht darüber. A:nördlicher Polarkreis66.5°N; B:nördlicher Wendekreis23.5°N; C:Äquator0°; D:südlicher Wendekreis23.5°S; E:südlicher Polarkreis66.5°S. Polargebiete von66.5° bis90°N/S. Am Pol etwa ein halbes Jahr, am Polarkreis rund ein Tag. Zenit zwischen23.5°N und23.5°S; Schweiz liegt nördlich davon.',[('Beide Definitionen',2),('Breitenkreise A-E und Polargebiete',1),('Dauer am Pol/Polarkreis',1),('Zenitbereich und Schweiz',1)],'breiten-leer')]
assert sum(a['punkte'] for a in TASKS)==60
ANSWERS=[
 'Merkur, Venus, Erde, Mars; Asteroidengürtel; Jupiter, Saturn, Uranus, Neptun. Innere: Gesteinsplaneten. Äussere: Riesenplaneten. Stern/Sonne erzeugt Licht; Mond reflektiert. Asteroid: kleiner felsiger Sonnenbegleiter; Meteor: Leuchten in Luft; Meteorit: Bodenrest; Komet: Eis/Staub, oft Schweif.',
 'Die Sonne beleuchtet ungefähr eine Mondhälfte. Je nach Stellung sehen wir mehr oder weniger davon. Neumond Sonne-Mond-Erde; Vollmond Sonne-Erde-Mond; Halbmond rechter Winkel an Erde. Phasenzyklus29.5 Tage. Sonnenfinsternis bei Neumond, Mondfinsternis bei Vollmond und passender Ausrichtung nahe Bahnknoten; Mondbahn etwa5° geneigt.',
 'Unterschiede der Mondanziehung erzeugen zwei Flutberge; Sonne wirkt mit. Erde/Mond bewegen sich um gemeinsamen Schwerpunkt. Flut steigt, Ebbe fällt; Hoch-/Niedrigwasser sind Stände. Tide etwa12h25, Tidenhub Höhenunterschied. Zwei Hochwasser etwa24h50; täglich rund50min später. Spring Neu/Vollmond grosser Hub; Nipp Halbmond kleiner Hub. Lokale Gezeiten weichen ab.',
 'Rotation von West nach Ost, rund24h. 360°=24h;15°=1h;1°=4min;1′=4s. Ost addieren, West subtrahieren. Mittagslinie12Uhr WOZ; gegenüber Mitternacht0Uhr; beide bewegen sich. Festgelegte Datumsgrenze etwa180°: ostwärts−1Tag, westwärts+1Tag. MEZ UTC+1, MESZ UTC+2. Flugzeiten in derselben Zeitbasis berechnen.',
 'Revolution rund365.25Tage. Erdachse23.5° gegen Bahnnormale geneigt, Ausrichtung nahezu gleich. Ursache der Jahreszeiten: Sonnenhöhe und Tageslänge. Dossierdaten:21.3./23.9. Zenit Äquator;21.6.23.5°N;22.12.23.5°S. Polartag/-nacht zwischen66.5° und90°N/S; Dauer nimmt polwärts zu. Zenit nur zwischen Wendekreisen.']
def zoe_topic():
 goals=[{'id':str(i),'nr':str(i),'gruppe':'Lernziele aus dem Dossier','kurz':name,'text':s,'frage':s,'antwort':spaced(ANSWERS[i-1])} for i,(name,s) in enumerate(GOALS,1)]
 chapters=[]
 for i,(name,s) in enumerate(GOALS,1):
  blocks=[]
  for g,q,im,ans in ZCARDS:
   if g==str(i):blocks.extend([{'t':'h','text':q},{'t':'p','text':ans}])
  blocks.append({'t':'bild','src':PATH[['planeten','phasen','gezeiten','zeit','breiten'][i-1]],'alt':name,'caption':'Eigene schematische Lernzeichnung. Grössen und Abstände vereinfacht.'})
  chapters.append({'id':f'ziel-{i}','titel':name,'lernziele':[str(i)],'intro':s,'bloecke':blocks})
 training=[dict(a,id=a['id'].replace('erde9-','training-')) for a in TASKS]
 training[8].update(kriterien=[{'text':'Aarau: Winkel, Zeitdifferenz, Subtraktion','punkte':3},{'text':'Bern: Winkel, Zeitdifferenz, Subtraktion','punkte':3}],frage='Aarau liegt bei8°03′ E, Zürich bei8°33′ E und Bern bei7°27′ E. In Zürich ist es12:00:00 wahre Ortszeit. Berechne die gleichzeitige wahre Ortszeit in Aarau und Bern. Zeige die Umrechnung von Bogenminuten in Zeit.',musterloesung='Aarau30′ westlicher:30×4s=120s=2min →11:58:00. Bern1°06′ westlicher:4min+24s=4min24s →11:55:36. Das sind wahre Ortszeiten am gleichen Zeitpunkt, keine Schweizer Zonenzeiten.')
 training[9].update(kriterien=[{'text':'Ankunft00:15 Dienstag mit UTC-Rechnung','punkte':3},{'text':'Datumsgrenze in beiden Richtungen','punkte':2},{'text':'MEZ/MESZ','punkte':1}],frage='Ein Flug startet im Dezember am Montag um12:35 in Zürich (UTC+1). Zielort UTC+5:30; Flugzeit7h10min. Bestimme Ankunftszeit und Wochentag. Erkläre zusätzlich die Datumsgrenze in beiden Richtungen sowie MEZ/MESZ.',musterloesung='12:35−1h=11:35 UTC; +7:10=18:45 UTC; +5:30=00:15 am Dienstag. Datumsgrenze ostwärts−1Tag, westwärts+1Tag. MEZ UTC+1; MESZ UTC+2.')
 mc=[('1','Wo liegt der Haupt-Asteroidengürtel?',['Zwischen Mars und Jupiter','Zwischen Erde und Mars','Hinter Neptun'],0),('2','Was verursacht die gewöhnlichen Mondphasen?',['Unser Blick auf die beleuchtete Hälfte','Der Erdschatten','Eine wechselnde Leuchtkraft des Mondes'],0),('3','Bei welcher Phase ist Nipptide?',['Halbmond','Neumond','Vollmond'],0),('4','Beim Überschreiten der Datumsgrenze nach Osten …',['Datum einen Tag zurück','Datum einen Tag vor','Datum bleibt immer gleich'],0),('5','Wo steht die Sonne beim Juni-Solstitium im Zenit?',['23.5° N','23.5° S','66.5° N'],0)]
 for i,(g,q,opts,correct) in enumerate(mc):training.append({'id':f'check-{i+1}','lernziel':g,'typ':'mc','frage':q,'optionen':opts,'richtig':correct,'erklaerung':ANSWERS[int(g)-1]})
 for n,q,ans,unit,g in [('bogen','Wie vielen Zeitsekunden entsprechen30′ Längenunterschied?',120,'s','4'),('grad','Wie vielen Zeitminuten entsprechen7.5°?',30,'min','4'),('tide','Tidenhub bei Hochwasser3.8m und Niedrigwasser0.6m?',3.2,'m','3')]:training.append({'id':n,'typ':'zahl','frage':q,'antwort':ans,'einheit':unit,'lernziel':g})
 files=[('Sonnensystem_Erde_Lernkaertchen.pdf','32 Lernkarten','16 Seiten; Frage/Bild vorne, Antwort hinten'),('Sonnensystem_Erde_2_Lernplakate.pdf','Zwei verdichtete Lernplakate','Alle fünf Schulziele; A3 oder auf A4 skalieren'),('Sonnensystem_Erde_Training_Probepruefung.pdf','Üben und Probeprüfung','Lernziele, Zeichnen, Rechnen und neuer60-Punkte-Test'),('Sonnensystem_Erde_Loesungen.pdf','Lösungen und Bewertungsraster','Separater Lösungsteil zum Üben und zur Probeprüfung')]
 d={'quellen':[{'titel':title,'art':kind,'datei':str((OUT/name).relative_to(ROOT))} for name,title,kind in files],
 'referenzen':[{'titel':'Schulisches Dossier','hinweis':'11 Seiten; Lernziele auf Seite1 unverändert übernommen. Persönlicher, korrigierter Scan wird nicht veröffentlicht.'},{'titel':'NOAA: Gezeiten','url':'https://oceanservice.noaa.gov/education/tutorial_tides/tides03_gravity.html'},{'titel':'NASA: Mondphasen','url':'https://science.nasa.gov/moon/moon-phases/'},{'titel':'METAS: Schweizer Zeit','url':'https://www.metas.admin.ch/de/schweizer-zeit'},{'titel':'US Naval Observatory: Jahreszeiten','url':'https://aa.usno.navy.mil/faq/seasons_orbit'}],
 'hinweis':'Fünf originale Schulziele; 8. Klasse Bez. Die Daten21.3.,21.6.,23.9.,22.12. sind Dossier-Merkdaten, nicht für jedes Jahr exakte Termine. Rechenaufgaben nennen die nötigen UTC-Offsets. Handschriftliche Fehler und ungesicherte Länder-Zeitumstellungen werden nicht übernommen.',
 'lernziele':goals,'lernen':chapters,'karten':[{'id':f'detail-{i:02}','lernziel':g,'vorne':q,'bild':PATH[im],'bildAlt':q,'hinten':ans} for i,(g,q,im,ans) in enumerate(ZCARDS,1)],'lernkartenHinweis':'32 Karten mit Frage und Bild vorne; Antwort hinten.','lernkartenDatei':str((OUT/files[0][0]).relative_to(ROOT)),'uebungen':training,'pruefungen':[{'id':'probepruefung-60','titel':'Sonnensystem und Bewegungen der Erde - Probeprüfung','richtzeit':60,'hinweis':'60 Punkte. Zeichne und rechne auf Papier. Die zwölf Aufgaben decken alle fünf Schulziele ab. Dossier-Merkdaten benutzen; Zeitangaben genau lesen.','aufgaben':TASKS}]}
 p=ROOT/'content/themen/rzg-sonnensystem-erde-9.json';p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
 index=ROOT/'content/index.json';j=json.loads(index.read_text());item={'id':'rzg-sonnensystem-erde-9','fach':'rzg','klasse':8,'stufen':['bez'],'titel':'Sonnensystem und Bewegungen der Erde','untertitel':'Fünf Schulziele: Mond, Gezeiten, Ortszeit und Jahreszeiten','startseite':True,'datei':'themen/rzg-sonnensystem-erde-9.json','lernzielBasis':'schulisch'}
 j['themen']=[t for t in j['themen'] if t['id']!=item['id']]+[item];index.write_text(json.dumps(j,ensure_ascii=False,indent=2)+'\n');return d

GROUPS=[[0,1],[2,3],[4,5,6],[7,8,9],[10,11]]
def task_page(c,items,title,sub,page,total,solution=False):
 W,H=A4;head(c,title,sub,page,total,W,H);y=H-105;slot=(H-155)/len(items)
 for a in items:
  top=y;txt(c,f'{a["nr"]}. {a["titel"]}',35,y,12,'EB');txt(c,f'{a["punkte"]} P.',W-64,y,10,'EB',C);y-=14
  if solution:
   y=para(c,a['musterloesung'],35,y,W-70,10.4)
   y=para(c,'Bewertung: '+'; '.join(f'{k["text"]} ({k["punkte"]} P.)' for k in a['kriterien']),35,y-1,W-70,8.5)
  else:
   y=para(c,a['frage'],35,y,W-70,10.5)
   if a.get('bild'):
    key=Path(a['bild']).stem;ART[key].draw(c,50,y-78,W-100,75);y-=85
   c.setStrokeColor(HexColor('#dbe4eb'));c.setLineWidth(.4)
   yy=y-9
   while yy>top-slot+14:c.line(35,yy,W-35,yy);yy-=15
  assert y>top-slot+6,(title,a['nr'],y,top-slot)
  y=top-slot
 c.showPage()
def workbooks(d):
 W,H=A4;p=OUT/'Sonnensystem_Erde_Training_Probepruefung.pdf';c=canvas.Canvas(str(p),pagesize=A4,invariant=1);c.setTitle('Sonnensystem und Erde - Training und Probeprüfung')
 head(c,'Deine fünf Schulziele','8. Klasse Bez · Prüfungsvorbereitung nach dem Dossier',1,11,W,H);y=H-110
 for i,(title,s) in enumerate(GOALS,1):
  txt(c,f'{i}. {title}',35,y,13,'EB');y=para(c,s,35,y-13,W-70,10.5)-9
 y=para(c,'<b>So trainierst du:</b> Erst die Lernkarten laut erklären. Dann die fünf Trainingsseiten bearbeiten. Lösungen separat prüfen. Zum Schluss die Probeprüfung ohne Lösungen lösen:60 Punkte,60 Minuten. Skizzen beschriften, Rechenwege und Einheiten zeigen.',35,y-8,W-70,11)
 y=para(c,'<b>Was gleich bleibt:</b> Die fünf Ziele sind wörtlich aus dem Dossier übernommen (Zeilenumbrüche zusammengezogen). Die vier Jahreszeiten-Daten sind Merkwerte des Dossiers; reale Termine können um einen Tag abweichen. Bei Zeitaufgaben gelten immer die angegebenen UTC-Offsets.',35,y-8,W-70,10)
 para(c,'<b>Druck:</b> Lernkarten: beidseitig, lange Kante. Plakate: A3 oder passend auf A4 verkleinern. Übungen und Prüfung: A4, einseitig.',35,y-8,W-70,10);c.showPage()
 train=d['uebungen'][:12]
 for g,ids in enumerate(GROUPS):task_page(c,[train[i] for i in ids],'Training '+str(g+1)+': '+GOALS[g][0],'Mit Lernkarten üben · Rechnen, erklären, zeichnen',g+2,11)
 for g,ids in enumerate(GROUPS):task_page(c,[TASKS[i] for i in ids],'Probeprüfung · Teil '+str(g+1),'Name: __________________ Datum: __________ · 60 Punkte · 60 Minuten',g+7,11)
 c.save()
 c=canvas.Canvas(str(OUT/'Sonnensystem_Erde_Loesungen.pdf'),pagesize=A4,invariant=1);c.setTitle('Lösungen - Sonnensystem und Erde')
 for g,ids in enumerate(GROUPS):task_page(c,[TASKS[i] for i in ids],'Lösungen · Ziel '+str(g+1),'Für Probeprüfung; Training gleich ausser Aufgaben9 und10 (siehe letzte Seite)',g+1,6,True)
 task_page(c,[train[8],train[9]],'Andere Zahlen im Training','Lösungen der Trainingsaufgaben9 und10; nicht mit Probeprüfung verwechseln',6,6,True);c.save()
def sec(c,title,goal,x,y,w):
 rule(c,x,y,w);txt(c,title,x,y-22,16,'EB');return para(c,'<b>Lernziel '+str(goal)+':</b> '+GOALS[int(goal)-1][1],x,y-34,w,9.8)-4
def post_art(c,key,x,y,w,h):ART[key].draw(c,x,y-h,w,h);return y-h-8
def posters():
 from io import BytesIO
 from PIL import Image
 from reportlab.lib.utils import ImageReader
 W,H=A3;m=34;gap=26;cw=(W-2*m-gap)/2;rx=m+cw+gap
 c=canvas.Canvas(str(OUT/'Sonnensystem_Erde_2_Lernplakate.pdf'),pagesize=A3,invariant=1);c.setTitle('Zwei Lernplakate - alle fünf Schulziele, Sonnensystem und Erde')
 def start(n,title):
  txt(c,'SONNENSYSTEM UND BEWEGUNGEN DER ERDE',m,H-30,10,'EB',C);txt(c,'8. KLASSE BEZ',W-143,H-30,9,'EB')
  txt(c,title,m,H-72,29,'ES')
  # Format conversion for embedding; original illustrations stay unchanged.
  file=IMG/('header-planeten.jpg' if n==1 else 'header-erde.jpg')
  im=Image.open(file).convert('RGB');bio=BytesIO();im.save(bio,format='JPEG',quality=88);bio.seek(0)
  c.saveState();clip=c.beginPath();clip.rect(m,H-300,W-2*m,190);c.clipPath(clip,stroke=0,fill=0)
  c.drawImage(ImageReader(bio),m,H-300,W-2*m,(W-2*m)/3);c.restoreState()
  txt(c,'Bildmontage; Grössen und Abstände nicht massstabsgetreu.',m,H-309,7,'E',GREY)
  return H-330
 def end(n,source):
  rule(c,m,44,W-2*m);txt(c,'Schulziele aus dem11-seitigen Dossier · eigene Erklärungen und Skizzen · Datum-Merkwerte wie im Dossier',m,31,7)
  txt(c,'Fachabgleich: '+source,m,18,6.8);txt(c,f'{n}/2',W-60,18,8,'EB');c.showPage()
 top=start(1,'Sonnensystem, Mond und Gezeiten')
 y=sec(c,'1 · Unsere Nachbarschaft im All',1,m,top,cw)
 y=post_art(c,'planeten',m,y,cw,70)
 y=para(c,'<b>1 Merkur ·2 Venus ·3 Erde ·4 Mars</b><br/>Asteroidengürtel<br/><b>5 Jupiter ·6 Saturn ·7 Uranus ·8 Neptun</b>',m,y,cw,11.4)
 y=para(c,'Innere: vier Gesteinsplaneten. Äussere: Jupiter/Saturn Gasriesen, Uranus/Neptun Eisriesen.',m,y,cw,11.3)
 y=para(c,'<b>Stern / Sonne:</b> eigenes Licht durch Kernfusion.<br/><b>Mond:</b> natürlicher Begleiter eines Planeten.<br/><b>Asteroid:</b> kleiner felsiger/metallreicher Sonnenbegleiter.<br/><b>Meteor:</b> Sternschnuppe, Leuchten in der Atmosphäre.<br/><b>Meteorit:</b> Rest, der den Boden erreicht.<br/><b>Komet:</b> Eis/Staub; nahe Sonne oft Hülle und Schweif.',m,y,cw,11.1)
 y=sec(c,'2 · Mondlicht oder Schatten?',2,m,y-6,cw)
 y=post_art(c,'phasen',m,y,cw,90)
 y=para(c,'<b>Phasen1-8:</b> Neu → zunehmende Sichel → zunehmender Halbmond → zunehmender Dreiviertelmond → Voll → abnehmender Dreiviertelmond → abnehmender Halbmond → abnehmende Sichel. <b>29.5 Tage</b>; Ansicht Nordhalbkugel.',m,y,cw,10.6)
 y=para(c,'Wir sehen unterschiedlich viel der sonnenbeleuchteten Hälfte. <b>Phasen sind kein Erdschatten.</b> Halbmond: Winkel Sonne-Erde-Mond etwa90°.',m,y,cw,11.1)
 ART['sonnenfinsternis'].draw(c,m,y-72,cw/2-4,70);ART['mondfinsternis'].draw(c,m+cw/2+4,y-72,cw/2-4,70);y-=82
 y=para(c,'<b>Sonnenfinsternis:</b> Sonne-Mond-Erde; Neumond; Mondschatten trifft Erde.<br/><b>Mondfinsternis:</b> Sonne-Erde-Mond; Vollmond; Erdschatten trifft Mond.',m,y,cw,11.1)
 y=para(c,'<b>Warum nicht jeden Monat?</b> Mondbahn etwa5° geneigt; Finsternis nur nahe Bahnknoten. Sonne: Kernschatten total, Halbschatten partiell. Mond: ganz/teilweise im Kernschatten → total/partiell.',m,y,cw,10.5)
 assert y>50,('poster1left',y)
 y=sec(c,'3 · Warum bewegt sich das Meer?',3,rx,top,cw)
 y=post_art(c,'gezeiten',rx,y,cw,125)
 y=para(c,'<b>Zwei Flutberge:</b> Der Mond zieht die nahe Seite stärker als den Erdmittelpunkt an, die ferne schwächer. Die Unterschiede erzeugen zwei Berge. Erde und Mond bewegen sich um einen gemeinsamen Schwerpunkt. Auch die Sonne wirkt mit.',rx,y,cw,11.8)
 y=para(c,'Die Erde dreht sich unter den Flutbergen hindurch. Weil der Mond weiterwandert, dauert der Mondtag ungefähr<b>24 h50 min</b>. Im einfachen halbtägigen Modell gibt es dabei zwei Hochwasser.',rx,y,cw,11.8)
 y=post_art(c,'tidenkurve',rx,y,cw,110)
 y=para(c,'<b>Flut:</b> Wasser steigt. <b>Ebbe:</b> Wasser fällt.<br/><b>Hochwasser:</b> höchster Stand. <b>Niedrigwasser:</b> tiefster Stand.<br/><b>Tide:</b> kompletter Zyklus, z.B. Hochwasser zu Hochwasser.<br/><b>Tidenhub:</b> Höhenunterschied zwischen Hoch- und Niedrigwasser.',rx,y,cw,11.6)
 y=para(c,'<b>Merke:</b> Hochwasserabstand ≈12 h25 min.<br/>Hoch- zu Niedrigwasser ≈6 h12 min.<br/>Entsprechendes Hochwasser am Folgetag ≈50 min später. Örtliche Werte können abweichen.',rx,y,cw,11.6)
 y=post_art(c,'spring-nipp',rx,y,cw,95)
 y=para(c,'<b>A Springtide:</b> Neu-/Vollmond, annähernd eine Linie; grösserer Tidenhub.<br/><b>B Nipptide:</b> Halbmond, rechter Winkel; kleinerer Tidenhub.<br/>Küstenform, Tiefe und Beckenform bestimmen den örtlichen Verlauf mit. Mittelmeer: meist kleiner Hub.',rx,y,cw,11.2)
 assert y>55,('poster1right',y)
 end(1,'NASA: Mondphasen · NOAA: oceanservice.noaa.gov/education/tutorial_tides/')
 top=start(2,'Erdbewegungen: Zeit und Jahreszeiten')
 y=sec(c,'4 · Drehung, Uhrzeit und Datum',4,m,top,cw)
 y=para(c,'<b>Rotation:</b> West → Ost, rund24 h. Sonnenseite Tag, Gegenseite Nacht. Die Sonnenbewegung am Himmel erscheint deshalb Ost → West.',m,y,cw,11.4)
 y=post_art(c,'rotation',m,y,cw,110)
 y=para(c,'<b>Mittagslinie:</b> sonnenzugewandter Meridian,12 Uhr wahre Ortszeit. Gegenüber liegt die <b>Mitternachtslinie</b> mit0/24 Uhr. Beide wandern; sie sind nicht die feste Datumsgrenze.',m,y,cw,11.2)
 y=para(c,'<b>360° =24 h ·15° =1 h ·1° =4 min ·1′ =4 s</b><br/>1° hat60′;1′ hat60″. Bogenminuten sind Winkel!<br/><b>Nach Osten:</b> Zeit dazu. <b>Nach Westen:</b> Zeit weg.',m,y,cw,11.7)
 y=para(c,'<b>Rezept für Ortszeit:</b><br/>1. Längendifferenz berechnen (E/W beachten).<br/>2. Grad ×4 min; Bogenminuten ×4 s.<br/>3. Östlicher addieren, westlicher subtrahieren.',m,y,cw,11.4)
 y=para(c,'<b>Beispiel:</b> A8°30′ E, B12°45′ E.<br/>Δλ=4°15′ →16 min+60 s=17 min.<br/>A11:20 → B<b>11:37</b> gleichzeitig.<br/>Wahre Ortszeit ist nicht einfach die Zonenzeit; Bezug nicht wechseln.',m,y,cw,11.2)
 y=para(c,'<b>MEZ =UTC+1 · MESZ =UTC+2.</b><br/>Letzter Sonntag im März: vor; im Oktober: zurück. Zeitzonen sind politisch festgelegt.<br/><b>Flugzeit:</b> Start und Ankunft zuerst in dieselbe Zeitzone umrechnen; Tagwechsel beachten.',m,y,cw,11.2)
 y=post_art(c,'datum',m,y,cw,97)
 y=para(c,'<b>Datumsgrenze:</b> ungefähr180° im Pazifik, mit Ausbuchtungen. <b>Ostwärts−1 Tag, westwärts+1 Tag.</b> Nicht mit der beweglichen Mitternachtslinie verwechseln.',m,y,cw,11.2)
 assert y>55,('poster2left',y)
 y=sec(c,'5 · Umlauf, Sonnenhöhe und Klima',5,rx,top,cw)
 y=para(c,'<b>Revolution:</b> Umlauf um die Sonne, rund365.25 Tage, annähernd elliptische Bahn. Achse<b>23.5° gegen die Senkrechte zur Bahnebene</b> geneigt; sie bleibt fast gleich ausgerichtet.',rx,y,cw,11.4)
 y=post_art(c,'jahreszeiten',rx,y,cw,110)
 y=para(c,'A: Nordhalbkugel zur Sonne geneigt → steilere Strahlen und längere Tage → Sommer. B: Winter bei uns. Südhalbkugel jeweils umgekehrt. <b>Die Entfernung zur Sonne erklärt die Jahreszeiten nicht.</b>',rx,y,cw,11.4)
 y=para(c,'<b>Zenit:</b> Sonne senkrecht über dem Ort, Sonnenhöhe90°. Nur zwischen den Wendekreisen möglich; niemals in der Schweiz.',rx,y,cw,11.5)
 for date,where,ns,ss in [('21.3.','Äquator','Frühling','Herbst'),('21.6.','23.5° N','Sommer','Winter'),('23.9.','Äquator','Herbst','Frühling'),('22.12.','23.5° S','Winter','Sommer')]:y=para(c,f'<b>{date}</b> Zenit {where} · N:{ns} / S:{ss}',rx,y,cw,11.4)
 y=para(c,'Dossier-Merkdaten, ungefähr. Im März und September: <b>Tagundnachtgleiche</b>, annähernd je12 h.',rx,y,cw,10.6)
 y=post_art(c,'breiten',rx,y,cw,115)
 y=para(c,'<b>Wendekreise:</b>23.5° N und23.5° S.<br/><b>Polarkreise:</b>66.5° N und66.5° S.<br/><b>Äquator:</b>0°; Nord-/Südpol:90° N/S.',rx,y,cw,11.5)
 y=para(c,'<b>Polartag:</b> Sonne mindestens24 h nicht unter dem Horizont. <b>Polarnacht:</b> mindestens24 h nicht darüber. Gebiet: zwischen Polarkreis und Pol, auf beiden Halbkugeln. Im Schulmodell am Polarkreis rund ein Tag, am Pol etwa ein halbes Jahr. Dauer nimmt polwärts zu.',rx,y,cw,11.2)
 assert y>55,('poster2right',y)
 end(2,'METAS: metas.admin.ch/de/schweizer-zeit · USNO: aa.usno.navy.mil/faq/seasons_orbit');c.save()

if __name__=='__main__':
 amelie();card_pdf(ZCARDS,OUT/'Sonnensystem_Erde_Lernkaertchen.pdf','Erde und Sonnensystem','32 Karten · 8. Klasse Bez · doppelseitig, lange Kante');d=zoe_topic();workbooks(d);posters()
