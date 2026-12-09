#!/usr/bin/env python3
"""Own school-time drawings and printables. Uses exercise givens, no returned-test images.
Build: python3 tools/build_ortszeit_training.py (reportlab, svglib).
"""
from pathlib import Path
from html import escape
import json
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,Flowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from svglib.svglib import svg2rlg
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'material/klasse-8-bez/rzg/sonnensystem-erde'
I=ROOT/'content/img/erde-zeittraining'
D.mkdir(parents=True,exist_ok=True);I.mkdir(parents=True,exist_ok=True)
B='#17344c';BLUE='#2467aa';GREEN='#087e70';ORANGE='#b66528'
def diagram(name,title,body,height=460):
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="900" height="{height}" viewBox="0 0 900 {height}"><title>{escape(title)}</title><rect width="900" height="{height}" rx="20" fill="#f4f8fc"/><g font-family="DejaVu Sans,sans-serif" fill="{B}" font-size="23"><text x="30" y="42" font-size="28" font-weight="bold">{escape(title)}</text>{body}</g></svg>'
 (I/name).write_text(svg)
def T(x,y,s,extra=''):return f'<text x="{x}" y="{y}" {extra}>{escape(s)}</text>'
diagram('laenge-zeit.svg','Länge → Winkelabstand → Zeitunterschied',
 '<rect x="38" y="70" width="824" height="150" rx="10" fill="#e3edf6"/>'+
 ''.join(f'<path d="M{x} 88V205" stroke="{color}" stroke-width="4"/>'+T(x,255,label,'text-anchor="middle"') for x,color,label in [(135,BLUE,'Madrid 3°43′ W'),(320,ORANGE,'0°'),(625,GREEN,'Berlin 13°22′ E')])+
 T(135,125,'Westen ←')+T(650,125,'→ Osten')+
 '<path d="M145 175H615m-15-10 15 10-15 10" fill="none" stroke="#087e70" stroke-width="4"/>'+
 T(35,305,'W + E: addieren → 3°43′ + 13°22′ = 17°05′')+
 T(35,350,'17 × 60 + 5 = 1025′ → 1025 × 4 s = 4100 s')+
 T(35,395,'4100 s = 1 h 08 min 20 s. Berlin ist voraus.')+
 T(35,435,'Winkelminute (′) ≠ Zeitminute (min). 1° = 60′; 1′ entspricht 4 s.','font-size="20"'))
diagram('gradnetz.svg','Breite und Länge auseinanderhalten',
 '<path d="M120 90H770V365H120Z" fill="#e5f0f7" stroke="#a1b8c9"/>'+
 ''.join(f'<path d="M{x} 90V365" stroke="#b5c9d8"/>' for x in [250,380,510,640])+
 ''.join(f'<path d="M120 {y}H770" stroke="#b5c9d8"/>' for y in [145,200,255,310])+
 '<path d="M120 310H770" stroke="#2467aa" stroke-width="4"/><path d="M380 90V365" stroke="#087e70" stroke-width="4"/>'+
 '<circle cx="640" cy="145" r="10" fill="#b66528"/><path d="M380 145H640V310" fill="none" stroke="#b66528" stroke-width="3" stroke-dasharray="8 6"/>'+
 T(655,136,'Ort')+T(130,300,'Äquator 0°',f'fill="{BLUE}"')+T(388,115,'Nullmeridian 0°',f'fill="{GREEN}"')+
 T(135,393,'Breite: nördlich (N) / südlich (S) des Äquators.')+
 T(135,432,'Länge: östlich (E) / westlich (W) von 0°. Für Zeit: E/W.'))
diagram('zonenzeit.svg','Ein Zeitpunkt – verschiedene gesetzliche Uhrzeiten',
 T(35,86,'15. August 2026 · Bezug ausdrücklich: 12:00 MEZ')+
 ''.join(f'<rect x="{x}" y="120" width="{w}" height="118" rx="12" fill="{fill}"/>'+T(x+w/2,157,a,'text-anchor="middle" font-size="20"')+T(x+w/2,202,b,'text-anchor="middle" font-size="29" font-weight="bold"') for x,w,fill,a,b in [(35,235,'#dce9f7','12:00 MEZ − 1 h','11:00 UTC'),(305,245,'#dff0e9','Tokio UTC+9','20:00'),(585,280,'#f5e8d9','Wellington UTC+12','23:00')])+
 T(35,285,'Schweizer Sommeruhr am selben Zeitpunkt: 13:00 MESZ.')+
 T(35,330,'Tokio: keine Umstellung. Wellington: August = Winter.')+
 T(35,375,'Bezug stattdessen 12:00 MESZ? Dann erst 10:00 UTC:')+
 T(35,425,'Tokio 19:00 · Wellington 22:00. Immer die Bezugsuhr lesen!'))
font='/usr/share/fonts/truetype/dejavu/'
for name,file in [('TimeSans','DejaVuSans.ttf'),('TimeBold','DejaVuSans-Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,font+file))
styles={n:ParagraphStyle(n,fontName='TimeBold' if n in ['title','h'] else 'TimeSans',fontSize=size,leading=leading,spaceAfter=space,textColor=HexColor(B)) for n,size,leading,space in [('title',21,26,9),('h',12,16,6),('p',9.5,14,6),('small',8,11,4)]}
def P(s,n='p'):return Paragraph(escape(str(s)).replace('**',''),styles[n])
def H(s):return P(s,'h')
def drawing(name,w=495):
 d=svg2rlg(str(I/name));ratio=w/d.width;d.scale(ratio,ratio);d.width=w;d.height*=ratio;return d
def table(rows,widths):
 t=Table([[P(c,'small') for c in row] for row in rows],colWidths=widths,repeatRows=1,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#deebf6')),('GRID',(0,0),(-1,-1),.4,HexColor('#bbcad6')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]));return t
class Lines(Flowable):
 def __init__(self,n=2):Flowable.__init__(self);self.width=495;self.height=19*n;self.n=n
 def draw(self):
  self.canv.setStrokeColor(HexColor('#b7c9d7'))
  for i in range(self.n):self.canv.line(0,8+i*19,495,8+i*19)
def footer(c,d):
 c.setFont('TimeSans',7.5);c.setFillColor(HexColor(B));c.drawString(48,26,'Learn · Zoë · 8. Klasse Bez · Lernziel 4 · eigene Übungsaufgaben');c.drawRightString(547,26,str(d.page))
def make(name,story):SimpleDocTemplate(str(D/name),pagesize=(595,842),leftMargin=48,rightMargin=52,topMargin=40,bottomMargin=46,title=name.removesuffix('.pdf'),author='Learn').build(story,onFirstPage=footer,onLaterPages=footer)
make('Ortszeit_Merkblatt_A4.pdf',[
 P('Gradnetz & Zeit – der Rechenweg','title'),P('Lernziel 4: Lage ablesen, wahre Ortszeit berechnen, Zonenzeit und Sommerzeit unterscheiden.','small'),
 P('Grundwissen: rund 40 000 km Erdumfang; Rotation West → Ost in rund 24 h → Tag und Nacht.','small'),
 H('1 · Gradnetz lesen'),P('Breite N/S: Abstand vom Äquator. Länge E/W: Abstand vom Nullmeridian. Beispiel Berlin: 52°31′ N = Breite; 13°22′ E = Länge. Nur die Länge zählt für die Zeitdifferenz.'),
 H('2 · Winkel in Bogenminuten umrechnen'),P('1° = 60′. Schreibe E positiv, W negativ. Gleiche Seite: Differenz; E und W: addieren. Sicherer Weg: zuerst jede Länge in Bogenminuten umrechnen.'),
 drawing('laenge-zeit.svg',475),
 H('3 · Die Richtung prüfen'),P('Östlicher = Ortszeit voraus; westlicher = zurück. Von A nach B: Bei östlicherem B Zeit dazu, bei westlicherem B Zeit abziehen. Nicht mit der Himmelsrichtung der Breite verwechseln.'),
 H('4 · Sekunden ordentlich zerlegen'),P('Zeitdifferenz = Abstand in Bogenminuten × 4 s. 60 s = 1 min; 3600 s = 1 h. Beispiel Berlin → Warschau: 462′ × 4 = 1848 s = 30 min 48 s voraus.'),
 H('Zonenzeit: über UTC rechnen'),P('MEZ = UTC+1; MESZ = UTC+2. Bezugszeit − Start-Offset = UTC. UTC + Ziel-Offset = Zielzeit. Über Mitternacht: Datum mitführen. Die gesetzliche Zeit folgt der Zeitzonenregel, nicht direkt dem Längengrad.'),
 P('Achtung: 12:00 MEZ fest = 11:00 UTC. Im August zeigt die Schweizer Uhr dann 13:00 MESZ! Wellington hat im August Normalzeit, im Januar Sommerzeit. Tokio stellt nicht um. Alle Tabellen in diesem Paket nennen ihre Bezugszeit ausdrücklich.','small')])
coords=[['Ort','Breite','Länge'],['Berlin','52°31′ N','13°22′ E'],['Warschau','52°19′ N','21°04′ E'],['Madrid','40°25′ N','3°43′ W'],['Schanghai','31°15′ N','121°25′ E'],['Ürümqi','43°49′ N','87°35′ E'],['Kolkata','22°27′ N','88°21′ E'],['Mumbai','18°57′ N','72°55′ E']]
cityrows=[['Ort','Gegebener Offset','Uhrzeit','Tag'],['San Francisco','UTC−7','', ''],['New York','UTC−4','',''],['London','UTC+1','',''],['Berlin','UTC+2','',''],['Kairo','UTC+3','',''],['Tokio','UTC+9','',''],['Wellington','UTC+12','','']]
tasks=[
 ('Gradnetz: Was gehört wohin? · 3 P','Lies die Tabelle: Erkläre N/S und E/W. Welcher Wert von Berlin zählt für die Ortszeit? Wandle diesen in Bogenminuten um.'),
 ('Berlin → Warschau · 4 P','Bestimme den Winkelabstand (Grad/Minuten und Bogenminuten), den Zeitunterschied und den Ort mit der späteren wahren Ortszeit.'),
 ('Berlin → Madrid · 4 P','Rechne wie in Aufgabe 2. Zeichne Berlin, Madrid und den Nullmeridian auf einen Längenstreifen.'),
 ('Warschau → Madrid · 4 P','Rechne wie in Aufgabe 2. Notiere die Umrechnung in Stunden, Minuten und Sekunden.'),
 ('Schanghai → Ürümqi · 5 P','Rechne wie in Aufgabe 2. Erkläre zusätzlich: Wie können beide offiziellen Uhren UTC+8 anzeigen, obwohl die Sonnenzeiten verschieden sind?'),
 ('Kolkata → Mumbai · 5 P','Rechne wie in Aufgabe 2. Beide Städte haben gesetzlich UTC+5:30. Welcher Unterschied besteht zwischen Sonnenzeit und Zonenzeit?')]
worksheet=[P('Zeittraining – Schulaufgaben','title'),P('Richtzeit 35 Minuten · 34 Punkte · Name: ____________________'),P('Bei Aufgaben 1–6 geht es um wahre Ortszeit. Keine Sommerzeit addieren. Die Koordinaten sind die Angaben des Schulblatts.'),table(coords,[160,165,170]),Spacer(1,8)]
for i in range(4):worksheet.extend([H(str(i+1)+'. '+tasks[i][0]),P(tasks[i][1]),Lines(2)])
worksheet.extend([PageBreak(),P('Zeittraining – Zonen und Sommerzeit','title')])
for i in [4,5]:worksheet.extend([H(str(i+1)+'. '+tasks[i][0]),P(tasks[i][1]),Lines(3)])
worksheet.extend([H('7. Ein Zeitpunkt – sieben Städte · 7 P'),P('15. August 2026: Bezug ist 12:00 MEZ fest (UTC+1). Trage die gleichzeitigen Uhrzeiten ein. Schreibe «gleicher Tag» oder «Folgetag». Verwende die gegebenen Offsets.'),table(cityrows,[140,135,110,110]),H('8. Die Bezugsuhr wechselt · 2 P'),P('Jetzt lautet die Vorgabe: 12:00 Schweizer Sommerzeit (MESZ). Wie spät ist es dann in Tokio und Wellington am 15. August? Begründe den Unterschied zu Aufgabe 7.'),Lines(2)])
make('Ortszeit_Gradnetz_Zeitzonen_Training.pdf',worksheet)
solutions=[P('Lösungen & Hilfe beim Verbessern','title'),P('Teilpunkte pro richtigem Rechenschritt vergeben. Ein Folgefehler muss nicht den ganzen Rechenweg entwerten.','small'),H('1. Gradnetz · 3 P'),P('N/S beschreibt die Breite nördlich/südlich des Äquators (1 P); E/W die Länge östlich/westlich des Nullmeridians (1 P). Berlin: 13°22′ E → 13 × 60 + 22 = 802′ (1 P).'),drawing('gradnetz.svg',370)]
answers=[('2. Berlin → Warschau','21°04′ = 1264′; 13°22′ = 802′. Differenz: 462′ = 7°42′. 462 × 4 = 1848 s = 30 min 48 s. Warschau ist östlicher und voraus.'),('3. Berlin → Madrid','13°22′ E + 3°43′ W = 17°05′ = 1025′. 1025 × 4 = 4100 s = 1 h 08 min 20 s. Berlin ist voraus; von Berlin nach Madrid zieht man diese Zeit ab.'),('4. Warschau → Madrid','21°04′ E + 3°43′ W = 24°47′ = 1487′. 1487 × 4 = 5948 s = 1 h 39 min 08 s. Warschau ist voraus; Madrid zurück.'),('5. Schanghai → Ürümqi','121°25′ = 7285′; 87°35′ = 5255′. Differenz: 2030′ = 33°50′. 2030 × 4 = 8120 s = 2 h 15 min 20 s. Schanghai ist östlicher und voraus. Beide haben offiziell dieselbe nationale Zonenzeit UTC+8, die politisch festgelegt ist.'),('6. Kolkata → Mumbai','88°21′ = 5301′; 72°55′ = 4375′. Differenz: 926′ = 15°26′. 926 × 4 = 3704 s = 1 h 01 min 44 s. Kolkata ist voraus. Die offizielle gemeinsame indische Uhrzeit UTC+5:30 ist davon unabhängig.')]
for head,answer in answers[:3]:solutions.extend([H(head+' · je 4 P'),P(answer)])
solutions.extend([P('Je Aufgabe: Winkel in Grad/Minuten (1), Bogenminuten (1), Zeitdifferenz (1), Richtung (1).','small'),PageBreak(),P('Lösungen – zwei Arten von Zeit','title')])
for head,answer in answers[3:]:solutions.extend([H(head+' · je 5 P'),P(answer)])
solutions.extend([P('Bewertung wie Aufgaben 2–4; dazu 1 P für die Erklärung Sonnenzeit/Zonenzeit. Tipp zum Ausleihen: 121°25′ = 120°85′; 88°21′ = 87°81′. Mit der Umrechnung in Bogenminuten vermeidest du dieses Ausleihen.','small'),H('7. Bezug 12:00 MEZ fest · 7 P'),P('12:00 − 1 h = 11:00 UTC. Je Stadt: UTC + Offset.'),table([['Stadt','15. August 2026','Tag'],['San Francisco','04:00','gleich'],['New York','07:00','gleich'],['London','12:00','gleich'],['Berlin','13:00','gleich'],['Kairo','14:00','gleich'],['Tokio','20:00','gleich'],['Wellington','23:00','gleich']],[180,170,145]),H('8. Bezug 12:00 MESZ · 2 P'),P('12:00 − 2 h = 10:00 UTC. Tokio 19:00, Wellington 22:00 (je 1 P). Das ist eine Stunde früher als der Zeitpunkt aus Aufgabe 7.'),H('Wichtige Stolperstellen'),P('1° = 60′, nicht 100′. 1′ entspricht 4 Sekunden, nicht 4 Minuten. N/S wird für den Zeitunterschied nicht gebraucht. August bedeutet nicht weltweit Sommerzeit: Wellington hat dann UTC+12. Im Januar hat es UTC+13; bei 11:00 UTC ist dort bereits 00:00 am Folgetag.'),P('Quellen zu den datierten Zonenregeln: IANA tzdb (iana.org/time-zones), neuseeländische Regierung (govt.nz/browse/recreation-and-the-environment/daylight-saving/), Egypt State Information Service. Die Arbeitsblatt-Koordinaten gelten als Rechenvorgaben.','small')])
make('Ortszeit_Gradnetz_Zeitzonen_Loesungen.pdf',solutions)
print('Built 3 SVG diagrams and 3 PDFs:',D)
