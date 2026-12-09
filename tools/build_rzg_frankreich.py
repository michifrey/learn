#!/usr/bin/env python3
"""Rebuild own printable RZG material. Dependencies: reportlab, svglib.
Personal returned tests are intentionally not included in this repository.
"""
from pathlib import Path
from html import escape
import json,re
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,PageBreak,Table,TableStyle,KeepTogether,Flowable
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.colors import HexColor,Color
from reportlab.lib.enums import TA_LEFT
from svglib.svglib import svg2rlg
ROOT=Path(__file__).resolve().parents[1]
FONT=Path('/usr/share/fonts/truetype/dejavu')
for name,file in [('Sans','DejaVuSans.ttf'),('SansB','DejaVuSans-Bold.ttf')]:pdfmetrics.registerFont(TTFont(name,str(FONT/file)))
pdfmetrics.registerFontFamily('Sans',normal='Sans',bold='SansB',italic='Sans',boldItalic='SansB')
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyR',fontName='Sans',fontSize=9.7,leading=14,spaceAfter=8,textColor=HexColor('#233449')))
styles.add(ParagraphStyle(name='TitleR',parent=styles['BodyR'],fontName='SansB',fontSize=23,leading=28,spaceAfter=12))
styles.add(ParagraphStyle(name='HeadR',parent=styles['BodyR'],fontName='SansB',fontSize=13,leading=18,spaceBefore=7,spaceAfter=7))
styles.add(ParagraphStyle(name='SmallR',parent=styles['BodyR'],fontSize=8,leading=11,textColor=HexColor('#566779')))
W=499

def clean(t):
 t=escape(str(t)).replace('\n','<br/>')
 return re.sub(r'\*\*(.*?)\*\*',r'<b>\1</b>',t)
def P(t,style='BodyR'):return Paragraph(clean(t),styles[style])
def H(t):return P(t,'HeadR')
def title(t,sub):return [P(t,'TitleR'),P(sub,'SmallR'),Spacer(1,7)]
def box(t):
 x=Table([[P(t)]],colWidths=[W]);x.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,-1),HexColor('#eaf0f9')),('BOX',(0,0),(-1,-1),.5,HexColor('#c6d4e8')),('LEFTPADDING',(0,0),(-1,-1),10),('RIGHTPADDING',(0,0),(-1,-1),10),('TOPPADDING',(0,0),(-1,-1),9)]));return x
def svg(path,width=W):
 d=svg2rlg(str(ROOT/path));scale=width/d.width;d.scale(scale,scale);d.width=width;d.height*=scale;return d
class Lines(Flowable):
 def __init__(self,count=3,height=None):super().__init__();self.width=W;self.height=height or count*16;self.count=count
 def draw(self):
  self.canv.setStrokeColor(HexColor('#c8d0db'));self.canv.setLineWidth(.5)
  for i in range(self.count):self.canv.line(0,self.height-i*16-12,self.width,self.height-i*16-12)
def footer(canvas,doc):
 canvas.saveState();canvas.setStrokeColor(HexColor('#5676a6'));canvas.line(48,42,547,42);canvas.setFont('Sans',7.5);canvas.setFillColor(HexColor('#52647a'));canvas.drawString(48,29,'Learn · RZG · 8. Klasse Bez · eigene Lern- und Übungsmaterialien');canvas.drawRightString(547,29,str(doc.page));canvas.restoreState()
def make(path,story):
 path.parent.mkdir(parents=True,exist_ok=True);SimpleDocTemplate(str(path),pagesize=(595,842),leftMargin=48,rightMargin=48,topMargin=47,bottomMargin=56,title=path.stem,author='Learn').build(story,onFirstPage=footer,onLaterPages=footer)
def tasks_pdf(tasks,sol=False):
 out=[]
 for a in tasks:
  out += [H(f"{a['nr']}. {a.get('titel','Aufgabe')} · {a['punkte']} Punkte"),P(a['frage'])]
  if sol:
   out += [P(a['musterloesung']),P('Teilpunkte: '+'; '.join(f"{k['text']} ({k['punkte']})" for k in a['kriterien']),'SmallR')]
  else:
   if a.get('bild'):out.append(svg(a['bild'],280))
   if a.get('skizze'):out.append(Spacer(1,85))
   out.append(Lines(2 if a['punkte']<=3 else 4))
 return out

old=json.loads((ROOT/'content/themen/rzg-absolutismus-aufklaerung-revolution.json').read_text())
nap=json.loads((ROOT/'content/themen/rzg-napoleon.json').read_text())
D=ROOT/'material/klasse-8/rzg/absolutismus-aufklaerung-revolution'
N=ROOT/'material/klasse-8-bez/rzg/napoleon'
# Updated explanatory dossier: targeted and readable, with labelled diagrams.
s=title('Frankreich: sicher erklären','Absolutismus · Aufklärung · Französische Revolution | Ergänzung zu den unveränderten 16 Lernzielen')
s += [box('Ziel: Eine Antwort ist vollständig, wenn sie jeden Teilauftrag erfüllt und bei Erklärungen oder Urteilen einen Zusammenhang bzw. Beleg nennt.'),H('1 · So beantwortest du mehrteilige Fragen')]
for i,t in enumerate(['Auftragswörter markieren: nennen, erklären, skizzieren, vergleichen, begründen.','Teilaufträge abzählen. Für jeden Teil eine eigene Zeile reservieren.','Begriff → Erklärung → Beispiel oder Beleg.','Kontrollieren: geforderte Anzahl, Datum, Fachbegriffe und Begründung vorhanden?'],1):s.append(P(f'{i}. {t}'))
s += [H('2 · Beschreiben und deuten trennen'),svg('content/img/rzg-napoleon/staende-aufgabe.svg',350),P('**Beschreibung:** Eine gebeugte Person trägt zwei Figuren. Oben sind kirchliche und adlige Zeichen zu sehen. Das sind sichtbare Merkmale.'),P('**Deutung:** Die tragende Person steht für den dritten Stand. Die Last versinnbildlicht Abgaben und Arbeit zugunsten privilegierter Stände. Die Zeichnung kritisiert Ungleichheit. Sie ist eine eigene vereinfachte Lernskizze, keine historische Quelle.'),P('Mini-Auftrag: Erkläre die Bedeutung der Last in zwei Sätzen, statt nur «oben reich, unten arm» zu schreiben.'),Lines(2),PageBreak()]
s += title('Wirtschaft und Aufklärung','Lernziele 7–9 · erklären statt Stichwörter aufzählen')
s += [svg('content/img/rzg-napoleon/merkantilismus.svg'),P('**Merkantilismus in einem Satz:** Rohstoffe günstig beschaffen, Fertigwaren im Inland herstellen und exportieren; Schutzzölle schützen heimische Hersteller. Ziel sind Einnahmen und Reichtum für den Staat, unter anderem für Hof und Heer.'),H('3 · Eine Skizze braucht eindeutige Pfeile'),P('Zeichne ein Feld «Frankreich». Beschrifte einen Pfeil hinein mit «Rohstoffe / Import», einen hinaus mit «Fertigwaren / Export». Markiere bei eingeführten Fertigwaren «Schutzzoll». Ergänze: Geld kommt durch den Verkauf ins Land.'),H('4 · Kants Motto vollständig erklären'),P('**Bewegung:** Aufklärung, besonders im 17./18. Jahrhundert. **Kernaussage:** selbst vernünftig denken, Behauptungen prüfen und Autoritäten hinterfragen. **Folgen der Ideen:** Forderungen nach Menschenrechten, religiöser Toleranz, Gewaltentrennung und politischer Mitsprache.'),P('Nicht verwechseln: Die Aufklärung beeinflusste die Revolution. Sie war nicht deren einzige Ursache. Ludwig XIV. starb 1715; die Revolution von 1789 betrifft die Zeit Ludwigs XVI.'),box('Übung: Erkläre Motto, Bewegung und zwei Folgen in vier kurzen Sätzen. Decke den Text vorher ab.'),Lines(4),PageBreak()]
s += title('Politik, Revolution und Vergleich','Lernziele 11–12 und 16 · mit Fachbegriffen und Belegen')
s += [H('5 · Drei Gewalten auf Schweizer Bundesebene'),P('**Legislative:** Nationalrat und Ständerat bilden die Bundesversammlung und beschliessen Gesetze. **Exekutive:** Bundesrat und Verwaltung regieren und führen Gesetze aus. **Judikative:** eidgenössische Gerichte sprechen Recht; oberste rechtsprechende Behörde ist das Bundesgericht.'),P('Der Bundesrat gehört zur Regierung, nicht zum Parlament. Die Trennung begrenzt Machtmissbrauch und schützt unabhängige Gerichte.'),H('6 · Ursachen – Ereignis – Folgen'),P('**Ursachen:** Staatsschulden, ungleiche Steuerlast und Privilegien, hohe Brotpreise/Hunger, fehlende Mitsprache und Ideen der Aufklärung.'),P('**Schlüsselereignis:** Sturm auf die Bastille, **14. Juli 1789**.'),P('**Folgen:** Abbau der Standesprivilegien; Erklärung der Menschen- und Bürgerrechte; später Republik. Auch politische Gewalt und Terror gehören zum Verlauf. Die Hinrichtung Ludwigs XVI. war 1793 und ist ein anderes Ereignis.'),H('7 · Vergleichen: Gemeinsamkeit + Beleg + Unterschied'),P('Heutiger Beispielfall: Menschen verrichten gefährliche Arbeit, weil sie keine Alternative finden. Andere verdienen viel mehr daran.'),P('**Gemeinsamkeit:** wirtschaftlich Abhängige tragen hohe Belastungen. **Beleg:** Im Fall fehlen Erwerbsalternativen. **Zweite Gemeinsamkeit:** Erträge sind ungleich verteilt. **Unterschied:** In der Ständeordnung waren rechtliche Vorrechte an Geburt gebunden; das ist im heutigen Fall nicht belegt.'),box('Trainiere täglich 10 Minuten: 3 Minuten erklären, 4 Minuten eine offene Aufgabe lösen, 3 Minuten anhand der Teilpunkte kontrollieren. Fehlendes in einer anderen Farbe ergänzen.'),P('Fachlicher Abgleich: bestehendes Unterrichtsmaterial und zurückgegebener Test; Gewaltenteilung nach der Schweizer Bundesordnung. Die ursprünglichen 16 Lernziele sind in Learn unverändert verfügbar.','SmallR')]
make(D/'Frankreich_Lerndoku_Erklaeren_und_Begruenden.pdf',s)
# Three-page actual-style mock exam and separate solutions.
e=old['pruefungen'][0];s=[]
for page,group in enumerate([e['aufgaben'][:4],e['aufgaben'][4:8],e['aufgaben'][8:]],1):
 if page>1:s.append(PageBreak())
 s+=title('Frankreich · Probeprüfung' if page==1 else 'Frankreich · Probeprüfung, Fortsetzung',f'45 Minuten · insgesamt 41 Punkte · Seite {page} von 3')
 if page==1:s += [P('Name: __________________________   Datum: ______________'),P('Ohne Unterlagen. Eigene neue Aufgaben im Format der zurückgegebenen Prüfung. Teilantworten gliedern; bei Skizzen alle wichtigen Wege beschriften.','SmallR')]
 s+=tasks_pdf(group)
make(D/'Frankreich_Probepruefung_41_Punkte.pdf',s)
s=[]
for page,group in enumerate([e['aufgaben'][:4],e['aufgaben'][4:8],e['aufgaben'][8:]],1):
 if page>1:s.append(PageBreak())
 s+=title('Frankreich · Musterlösungen',f'41 Punkte · Lösungen und Teilpunkte · Teil {page} von 3')
 s+=tasks_pdf(group,True)
 if page==3:s += [box('Selbstbewertung: Nur inhaltlich erfüllte Kriterien zählen. Andere sachlich richtige Formulierungen sind erlaubt. Orientierungsskala: Note = 1 + 5 × erreichte Punkte / 41. Die Lehrperson kann anders runden oder gewichten.')]
make(D/'Frankreich_Probepruefung_41_Loesungen.pdf',s)
# New topic learning overview: original goals were not supplied, explicitly label derivation.
s=[]
for page,start in enumerate(range(0,12,3),1):
 if page>1:s.append(PageBreak())
 s+=title('Napoleon · verstehen und verbinden',f'8. Klasse Bez · Lernziele {start+1}–{start+3} | aus den 32 Dossieraufträgen abgeleitet')
 if page==1:s.append(P('Es liegt kein separates offizielles Lernzielblatt vor. Die folgenden Ziele sind eigene Ableitungen aus dem Dossier und müssen vor einer Prüfung mit den Vorgaben der Lehrperson abgeglichen werden.','SmallR'))
 for z in nap['lernziele'][start:start+3]:s += [H(z['nr']+' · '+z['kurz']),P(z['text']),P(z['antwort'])]
 if page==2:s.append(svg('content/img/rzg-napoleon/macht-rechte.svg',420))
 if page==3:s.append(svg('content/img/rzg-napoleon/kontinentalsperre.svg',420))
 if page==4:s.append(box('Erkläre zum Abschluss ohne Vorlage: 1799 Konsulat → 1804 Kaiserreich → 1812 Russland → 1813 Leipzig → 1814 Elba → 1815 Waterloo und St. Helena.'))
make(N/'Napoleon_Lerndossier.pdf',s)
# A brief four-page worksheet with answers (different from the digital full mock exam).
selected=[nap['uebungen'][3],nap['uebungen'][7],nap['uebungen'][13],nap['uebungen'][15],nap['uebungen'][21],nap['uebungen'][24]]
for i,a in enumerate(selected,1):a['nr']=str(i)
s=[]
for page,group in enumerate([selected[:3],selected[3:]],1):
 if page>1:s.append(PageBreak())
 s+=title('Napoleon · Übungsblatt',f'Erklären · Vergleichen · Ursache und Folge | Teil {page} von 2')
 s+=tasks_pdf(group)
for page,group in enumerate([selected[:3],selected[3:]],1):
 s.append(PageBreak());s+=title('Napoleon · Lösungen',f'Erst nach dem Lösen öffnen | Teil {page} von 2');s+=tasks_pdf(group,True)
make(N/'Napoleon_Uebungsblaetter_mit_Loesungen.pdf',s)
# PDF version of the same digital mock exam, four pages split by actual content.
s=[]
for page,group in enumerate([nap['pruefungen'][0]['aufgaben'][:4],nap['pruefungen'][0]['aufgaben'][4:8],nap['pruefungen'][0]['aufgaben'][8:]],1):
 if page>1:s.append(PageBreak())
 s+=title('Napoleon · Probeprüfung',f'45 Minuten · 40 Punkte · Seite {page} von 3')
 if page==1:s += [P('Name: __________________________   Datum: ______________'),P('Eigene Prüfung aus dem Dossier. Lernziele sind abgeleitet. Antworte vollständig und begründe mit konkreten Beispielen.','SmallR')]
 s+=tasks_pdf(group)
make(N/'Napoleon_Probepruefung_40_Punkte.pdf',s)
s=[]
for page,group in enumerate([nap['pruefungen'][0]['aufgaben'][:4],nap['pruefungen'][0]['aufgaben'][4:8],nap['pruefungen'][0]['aufgaben'][8:]],1):
 if page>1:s.append(PageBreak())
 s+=title('Napoleon · Musterlösungen',f'40 Punkte · Teil {page} von 3');s+=tasks_pdf(group,True)
make(N/'Napoleon_Probepruefung_Loesungen.pdf',s)
print('Generated own printable France and Napoleon documents.')
