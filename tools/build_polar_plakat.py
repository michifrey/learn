#!/usr/bin/env python3
"""Build two exact, labelled SVG diagrams and a two-page A4 learning poster.
Dependencies: Node.js, reportlab, svglib. No source textbook image is republished.
"""
from pathlib import Path
import json,subprocess
from html import escape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from svglib.svglib import svg2rlg
ROOT=Path(__file__).resolve().parents[1]
I=ROOT/'content/img/erde-polar';I.mkdir(parents=True,exist_ok=True)
D=ROOT/'material/klasse-8-bez/rzg/sonnensystem-erde';D.mkdir(parents=True,exist_ok=True)
script="""const fs=require('fs'),vm=require('vm');const c={Math};vm.createContext(c);vm.runInContext(fs.readFileSync('assets/polar-sonnenstand.js','utf8').replace(/export /g,''),c);let out={};for(const season of ['june','december']){out[season]=c.polarGlobeSvg(season,70,12);out[season+'-day']=c.polarDaySvg(season,70,12);}console.log(JSON.stringify(out));"""
figures=json.loads(subprocess.check_output(['node','-e',script],cwd=ROOT,text=True))
for name,svg in figures.items():(I/(name+'.svg')).write_text(svg)
for name,file in [('PolarSans','DejaVuSans.ttf'),('PolarBold','DejaVuSans-Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/'+file))
S={n:ParagraphStyle(n,fontName='PolarBold' if n in ['title','h'] else 'PolarSans',fontSize=f,leading=l,spaceAfter=s,textColor=HexColor('#17344c')) for n,f,l,s in [('title',20,25,6),('h',11,15,5),('p',9,13,6),('small',7.8,11,4)]}
def P(t,n='p'):return Paragraph(escape(t),S[n])
def svg(name,w=499):
 d=svg2rlg(str(I/name));scale=w/d.width;d.scale(scale,scale);d.width=w;d.height*=scale;return d
def footer(c,d):
 c.setFont('PolarSans',7);c.setFillColor(HexColor('#52647a'));c.drawString(46,24,'Learn · 8. Klasse Bez · Lernziel 5 · eigenes geometrisches Lernmodell');c.drawRightString(549,24,str(d.page))
def table(rows,widths):
 t=Table([[P(c,'small') for c in row] for row in rows],colWidths=widths,hAlign='LEFT');t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),HexColor('#e2edf6')),('GRID',(0,0),(-1,-1),.4,HexColor('#bacbd7')),('VALIGN',(0,0),(-1,-1),'TOP'),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]));return t
story=[P('Wendekreise, Polarkreise & Sonne','title'),P('Lernziel: Die Breitenkreise mit Gradangaben nennen und mit der Erdneigung erklären, wo Polartag, Polarnacht und Zenitstand auftreten.','small'),svg('june.svg'),Spacer(1,5),svg('december.svg'),PageBreak(),P('Polartag oder Polarnacht?','title'),P('Derselbe Ort: 70° N. Beobachte die Sonnenhöhe während einer vollständigen Erddrehung. Die Horizontlinie liegt bei 0°. Negative Winkel bedeuten: Sonne unter dem Horizont.','small'),P('Juni: Auch um Mitternacht bleibt die Sonne über dem Horizont.','h'),svg('june-day.svg',470),P('Dezember: Selbst mittags steigt sie nicht über den Horizont.','h'),svg('december-day.svg',470),table([['Merken','Bedeutung'],['23,5° N/S · Wendekreise','Grenzen des Bereichs, in dem die Sonne im Zenit stehen kann: 90° über dem Horizont.'],['66,5° N/S · Polarkreise','90° − 23,5° = 66,5°. Grenze zu den Polargebieten; dort ist Polartag/Polarnacht möglich.'],['Polartag / Polarnacht','Mindestens 24 h ohne Sonnenuntergang / ohne Sonnenaufgang. Dämmerung ist bei Polarnacht möglich.']],[145,354]),Spacer(1,6),P('Juni: Zenit bei 23,5° N. Dezember: bei 23,5° S. Im März und September: am Äquator (0°). In der Schweiz steht die Sonne nie im Zenit.','small'),P('Näherungsmodell: Achse 23,5° zur Senkrechten auf der Erdbahnebene. Sonnenwenden ungefähr 21. Juni und 21./22. Dezember. Die Achse kippt nicht halbjährlich um; die Ansichten folgen der Sonnenseite. Lichtbrechung, Sonnenrand und Gelände bleiben unberücksichtigt. Am Polarkreis berührt die Sonnenmitte im Grenzfall den Horizont.','small'),P('Fachliche Grundlage: NOAA/NASA, What Is a Solstice? (nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-solstice). Eigene Zeichnungen; keine Wiedergabe des Schulbilds.','small')]
pdf=D/'Wendekreise_Polarkreise_Lernplakat_A4.pdf'
SimpleDocTemplate(str(pdf),pagesize=(595,842),leftMargin=46,rightMargin=50,topMargin=32,bottomMargin=42,title='Wendekreise, Polarkreise und Sonnenstand',author='Learn').build(story,onFirstPage=footer,onLaterPages=footer)
print(pdf)
