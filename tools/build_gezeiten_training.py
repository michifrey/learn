#!/usr/bin/env python3
"""Own two-page A4 guide for the tide curve and spring/neap configurations.
Requires reportlab, svglib, Pillow and Node.js. Does not republish textbook images.
"""
from pathlib import Path
from html import escape
from io import BytesIO
import subprocess,json,base64
from PIL import Image
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from svglib.svglib import svg2rlg
ROOT=Path(__file__).resolve().parents[1];I=ROOT/'content/img/erde-gezeitenkurve';I.mkdir(parents=True,exist_ok=True);D=ROOT/'material/klasse-8-bez/rzg/sonnensystem-erde';D.mkdir(parents=True,exist_ok=True)
node="""const fs=require('fs'),vm=require('vm'),c={Math};vm.createContext(c);vm.runInContext(fs.readFileSync('assets/gezeiten-training.js','utf8').replace(/export /g,''),c);console.log(JSON.stringify({kurve:c.tidalCurveSvg(0,180,60,true),springtide:c.tideConstellationSvg(180),nipptide:c.tideConstellationSvg(90)}));"""
fig=json.loads(subprocess.check_output(['node','-e',node],cwd=ROOT,text=True));im=Image.open(ROOT/'content/img/erde-aktiv/erde.webp').resize((160,160));b=BytesIO();im.save(b,format='PNG');data='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
for n,s in fig.items():(I/(n+'.svg')).write_text(s.replace('content/img/erde-aktiv/erde.webp',data))
for name,file in [('TideSans','DejaVuSans.ttf'),('TideBold','DejaVuSans-Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/'+file))
S={n:ParagraphStyle(n,fontName='TideBold' if n in ['title','h'] else 'TideSans',fontSize=f,leading=l,spaceAfter=s,textColor=HexColor('#17344c')) for n,f,l,s in [('title',20,25,7),('h',12,16,6),('p',9,13,6),('small',7.7,11,4)]}
def P(t,n='p'):return Paragraph(escape(t),S[n])
def svg(name,w=499):
 d=svg2rlg(str(I/name));z=w/d.width;d.scale(z,z);d.width=w;d.height*=z;return d
def footer(c,d):
 c.setFont('TideSans',7);c.setFillColor(HexColor('#52647a'));c.drawString(46,25,'Learn · RZG · 8. Klasse Bez · Lernziel 3 · eigene Zeichnungen und Modellwerte');c.drawRightString(549,25,str(d.page))
def table(rows,widths):
 t=Table([[P(c,'small') for c in row] for row in rows],colWidths=widths,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#e4edf7')),('GRID',(0,0),(-1,-1),.4,HexColor('#bccdd9')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]));return t
story=[P('Gezeitenkurve richtig lesen','title'),P('Lernziel: Wasserstände, steigendes/fallendes Wasser, Höhenunterschied und Zeitspannen aus einer Kurve ablesen.','small'),svg('kurve.svg'),Spacer(1,8),table([['Begriff','Bedeutung'],['Hochwasser / Niedrigwasser','Höchster / tiefster Wasserstand einer Tide.'],['Flut / Ebbe','Zeitraum mit steigendem / fallendem Wasserstand. Nicht mit Hoch- und Niedrigwasser gleichsetzen.'],['Tidenhub','Hochwasserhöhe minus Niedrigwasserhöhe, in m oder cm. Beispiel: 4 m − 0 m = 4 m.'],['Tidefall','Höhenabnahme vom Hochwasser zum folgenden Niedrigwasser; hier ebenfalls 4 m.'],['Flutstromdauer','Zeit zwischen Ebbstrom- und Flutstromkenterpunkt. Nicht mit der Flutdauer des Wasserstands verwechseln.'],['Flutdauer / Ebbedauer','Niedrigwasser → Hochwasser / Hochwasser → Niedrigwasser. Hier jeweils 6 h 12 min 30 s.'],['Tidedauer','Ein Niedrigwasser → nächstes Niedrigwasser (oder Hochwasser → nächstes Hochwasser). Hier 12 h 25 min.']],[150,349]),Spacer(1,8),P('Die orange markierten Kenterpunkte betreffen die Strömung','h'),P('Am Ebbstromkenterpunkt endet der Ebbstrom und beginnt der Flutstrom. Am Flutstromkenterpunkt ist es umgekehrt. Hier sind 60 Minuten Versatz zu den Wasserstands-Extremen frei gewählt. Wirkliche Kenterzeiten sind örtlich verschieden und müssen getrennt ermittelt werden.'),P('Die Kurve ist ein ideales halbtägiges Modell: Höhe 4 m und Zeitspannen sind Anschauungswerte, keine Vorhersage für einen echten Hafen. Zwei Tiden ergeben hier 24 h 50 min.','small'),PageBreak(),P('Springtide und Nipptide verstehen','title'),P('Lernziel: Die Stellung von Sonne, Erde und Mond mit dem Tidenhub verbinden. Die Mondphase ändert den Hub über Wochen; die Erde dreht den Küstenort täglich unter den Gezeiten hindurch.','small'),svg('springtide.svg',455),Spacer(1,4),svg('nipptide.svg',455),Spacer(1,5),P('Merksätze','h'),P('Neu- und Vollmond: Sonne, Erde und Mond liegen ungefähr auf einer Linie → Springtide, grösserer Tidenhub. Erstes und letztes Viertel: Richtungen von der Erde zur Sonne und zum Mond etwa rechtwinklig → Nipptide, kleinerer Hub. Nipptide hat trotzdem Hoch- und Niedrigwasser.'),P('Die 4 m / 1,8 m gelten nur für diesen Vergleich. Küstenform, Wassertiefe, Wind und Verzögerung der örtlichen Tide verändern den wirklichen Verlauf. Sonnen- und Mondbahn, Grössen und Flutberge sind nicht massstabsgetreu.','small'),P('Fachliche Grundlage: NOAA Tides & Currents FAQ (tidesandcurrents.noaa.gov/faq.html) und NOAA Tidal Variations (oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html). Eigene Diagramme; Erdtextur aus dem bestehenden Learn-Bildmaterial.','small')]
pdf=D/'Gezeiten_Kurve_Springtide_Nipptide_A4.pdf';SimpleDocTemplate(str(pdf),pagesize=(595,842),leftMargin=46,rightMargin=50,topMargin=32,bottomMargin=44,title='Gezeitenkurve, Springtide und Nipptide',author='Learn').build(story,onFirstPage=footer,onLaterPages=footer);print(pdf)
