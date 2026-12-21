#!/usr/bin/env python3
"""Build an original primary-school learning pack. Never publish the marked source photos."""
import json
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT=Path(__file__).resolve().parents[1]
ID='mathe-plus-minus-1000'
IMG=ROOT/'content/img'/ID
MAT=ROOT/'material/klasse-3/mathe/plus-minus-1000'
IMG.mkdir(parents=True,exist_ok=True)
MAT.mkdir(parents=True,exist_ok=True)
def dump(path,obj): path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
def block(t,**kw): return dict(t=t,**kw)
def example(title,*lines): return block('beispiel',titel=title,zeilen=list(lines))
def picture(name,alt): return block('bild',src=f'content/img/{ID}/{name}.svg',alt=alt)

# Exact, accessible diagrams with written labels as well as colour.
(IMG/'hze.svg').write_text('''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" role="img" aria-labelledby="title"><title id="title">458: 4 Hunderter, 5 Zehner, 8 Einer</title><rect width="720" height="300" rx="20" fill="#f4f8fc"/><g font-family="sans-serif" text-anchor="middle" fill="#173955"><text x="360" y="40" font-size="26" font-weight="bold">458 = 400 + 50 + 8</text><text x="140" y="83" font-size="20">Hunderter (H)</text><text x="360" y="83" font-size="20">Zehner (Z)</text><text x="580" y="83" font-size="20">Einer (E)</text></g>'''+''.join(f'<rect x="{60+i%2*80}" y="{105+i//2*75}" width="64" height="64" rx="3" fill="#2868a6" stroke="#163d68"/>' for i in range(4))+''.join(f'<rect x="{300+i*25}" y="105" width="15" height="125" fill="#137a66"/>' for i in range(5))+''.join(f'<circle cx="{535+i%4*30}" cy="{133+i//4*50}" r="10" fill="#af5b15"/>' for i in range(8))+'''<g font-family="sans-serif" text-anchor="middle" font-size="22" fill="#173955"><text x="140" y="275">4 H = 400</text><text x="360" y="275">5 Z = 50</text><text x="580" y="275">8 E = 8</text></g></svg>''')
def wall_svg(name,values,hidden=()):
 positions=[(70,210),(250,210),(430,210),(160,120),(340,120),(250,30)]
 svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 310" role="img" aria-label="Zahlenmauer: Oben ist die Summe der zwei Steine darunter"><rect width="680" height="310" fill="white"/>'
 for i,(x,y) in enumerate(positions):
  svg+=f'<rect x="{x}" y="{y}" width="170" height="65" rx="8" fill="{ "#eef5fc" if i not in hidden else "#fff9e9"}" stroke="#4c718f" stroke-width="2"/><text x="{x+85}" y="{y+43}" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#173955">{"?" if i in hidden else values[i]}</text>'
 (IMG/(name+'.svg')).write_text(svg+'</svg>')
wall_svg('mauer-aufbau',[120,180,140,300,320,620])
wall_svg('mauer-rueckwaerts',[135,165,125,300,290,590],[0,4,5])
wall_svg('mauer-mitte',[170,290,230,460,520,980],[1,3,4])

T={
 'hinweis':'Übe an vier bis fünf Tagen je 10 Minuten. Beginne mit runden Zahlen. Schreibe die Rechenwege auf Papier und prüfe jede Zeile. Die Aufgaben und Bilder sind neu erstellt.',
 'herkunft':{'titel':'Lernzielkontrolle | Mathe | Plus- und Minusrechnungen','seiten':2,'hinweis':'Die drei schulischen Lernziele wurden aus den privat bereitgestellten Fotos übernommen. Originale, Namen, Noten und Korrekturen werden nicht veröffentlicht.'},
 'aktiv':{'typ':'plus-minus-1000','titel':'Schritt für Schritt bis 1’000','zielRouten':{'1':'plus','2':'minus','3':'mauer'}},
 'quellen':[
  {'titel':'Lernspick und Übungsblätter mit Lösungen','art':'Eigenes Lerndossier','seiten':7,'datei':'material/klasse-3/mathe/plus-minus-1000/Plus_Minus_1000_Lernpaket.pdf'}],
 'lernziele':[
  {'id':'1','nr':'1','kurz':'Plus und Minus bis 1’000','text':"Ich kann Zahlen bis 1’000 halbschriftlich addieren und subtrahieren.",'frage':'Wie rechne ich Plus und Minus bis 1’000 halbschriftlich?','antwort':'Zerlege die zweite Zahl in Hunderter, Zehner und Einer. Rechne Schritt für Schritt. Prüfe mit der Umkehraufgabe.'},
  {'id':'2','nr':'2','kurz':'Rechenwege mit H, Z und E','text':'Ich kann meine Rechenwege mit korrekter Darstellung (H|Z|E) aufschreiben.','frage':'Wie schreibe ich meinen Rechenweg richtig auf?','antwort':'H = Hunderter, Z = Zehner, E = Einer. 458 = 400 + 50 + 8. Schreibe jeden vollständigen Rechenschritt auf eine neue Zeile. Ein Gleichheitszeichen verbindet gleich grosse Werte.'},
  {'id':'3','nr':'3','kurz':'Zahlenmauern ergänzen','text':'Ich kann fehlende Zahlen in Zahlenmauern durch Addieren und Subtrahieren finden.','frage':'Wie finde ich fehlende Steine in Zahlenmauern?','antwort':'Nach oben: die beiden unteren Nachbarn addieren. Nach unten: vom oberen Stein den bekannten unteren Nachbarn abziehen. Prüfe am Schluss alle Nachbarpaare.'}],
 'lernen':[
 {'id':'start','titel':'Dein Plan: jeden Tag ein kleines Stück','lernziele':['1','2','3'],'bloecke':[
 block('p',text='Du musst nicht alles auf einmal lösen. Nimm ein kariertes Blatt und einen Bleistift. Rechne langsam und sprich deine Schritte laut.'),
 block('tabelle',kopf=['Tag','Etwa 10 Minuten'],zeilen=[['1','Hunderter, Zehner, Einer + 5 runde Rechnungen'],['2','5 Plusrechnungen: erst in Schritten, dann geschickt'],['3','5 Minusrechnungen + Gegenprobe'],['4','3 Zahlenmauern: nach oben und unten'],['5','Mini-Probe, danach nur die schwierigen Aufgaben üben']]),
 block('merke',text='Wenn etwas noch nicht klappt: einen kleineren Schritt machen, Tipp nutzen, nochmals probieren.') ]},
 {'id':'hze','titel':'Hunderter, Zehner und Einer sehen','lernziele':['1','2'],'bloecke':[picture('hze','458 zerlegt in vier Hunderter, fünf Zehner und acht Einer'),
 block('merke',text='**H** = Hunderter, **Z** = Zehner, **E** = Einer. 10 Einer sind 1 Zehner. 10 Zehner sind 1 Hunderter.'),
 example('Nullen halten den Platz frei','608 = 600 + 0 + 8','608 hat 6 H, 0 Z und 8 E.'),
 block('achtung',text='5 Zehner sind 50, nicht 5. Schreibe beim Rechnen den ganzen Wert auf.') ]},
 {'id':'plus','titel':'Plus: erst Hunderter, dann Zehner, dann Einer','lernziele':['1','2'],'bloecke':[
 example('Weg 1: Schrittweise rechnen','368 + 257 = ?','257 = 200 + 50 + 7','368 + 200 = 568','568 + 50 = 618','618 + 7 = 625','368 + 257 = 625'),
 block('merke',text='Bei 568 + 50 gehst du über 600: 568 + 32 = 600, danach noch +18 = 618. Der ganze Schritt bleibt +50.'),
 example('Weg 2: Stellenwerte zusammenfassen','300 + 200 = 500','60 + 50 = 110','8 + 7 = 15','500 + 110 = 610','610 + 15 = 625'),
 block('achtung',text='Beide Wege ergeben dieselbe Zahl. Schreibe neue Rechnungen auf neue Zeilen. 368 + 200 = 568 + 50 ist keine richtige Gleichung.') ]},
 {'id':'minus','titel':'Minus: kleine Schritte und Ergänzen','lernziele':['1','2'],'bloecke':[
 example('Weg 1: Schrittweise abziehen','732 − 286 = ?','286 = 200 + 80 + 6','732 − 200 = 532','532 − 80 = 452','452 − 6 = 446'),
 example('Weg 2: Ergänzen von 286 bis 732','286 + 14 = 300','300 + 400 = 700','700 + 32 = 732','14 + 400 = 414','414 + 32 = 446','732 − 286 = 446'),
 block('merke',text='Beim Ergänzen suchst du den Abstand zwischen zwei Zahlen. Die Sprünge zusammen sind das Ergebnis.'),
 block('achtung',text='Ziehe nicht einfach jeweils die kleinere Ziffer von der grösseren ab. Bei 503 − 68 hilft: 503 − 60 = 443, dann 443 − 8 = 435.') ]},
 {'id':'kontrolle','titel':'Geschickt rechnen und Fehler entdecken','lernziele':['1','2'],'bloecke':[
 example('Fast ein Hunderter: runden und ausgleichen','486 + 197 = ?','486 + 200 = 686','686 − 3 = 683','Ich habe 3 zu viel addiert. Darum nehme ich 3 weg.'),
 example('Fast ein Hunderter bei Minus','704 − 298 = ?','704 − 300 = 404','404 + 2 = 406','Ich habe 2 zu viel weggenommen. Darum gebe ich 2 zurück.'),
 example('Die Gegenprobe','Plus prüfen: 683 − 197 = 486','Minus prüfen: 406 + 298 = 704'),
 block('schritte',titel='Dein Kontrollblick',items=['Habe ich jede Ziffer richtig abgeschrieben?','Stimmen die Hunderter und Zehner?','Ist mein Ergebnis ungefähr passend?','Stimmt die Gegenprobe?']) ]},
 {'id':'mauern','titel':'Zahlenmauern: nach oben und nach unten','lernziele':['3'],'bloecke':[
 picture('mauer-aufbau','Unten 120, 180, 140; in der Mitte 300, 320; oben 620'),
 block('merke',text='Jeder obere Stein ist die **Summe seiner beiden unteren Nachbarn**. Nicht alle drei unteren Steine einfach zusammenzählen.'),
 example('Nach oben addieren','120 + 180 = 300','180 + 140 = 320','300 + 320 = 620'),
 picture('mauer-rueckwaerts','Unten links fehlt; unten Mitte 165, rechts 125; Mitte links 300; Mitte rechts und Spitze fehlen'),
 example('Nach unten subtrahieren','Unten links: 300 − 165 = 135','Mitte rechts: 165 + 125 = 290','Spitze: 300 + 290 = 590'),
 block('schritte',items=['Suche zwei bekannte Nachbarn oder einen oberen und einen unteren Stein.','Rechne den fehlenden Stein aus.','Nutze den neuen Stein für den nächsten Schritt.','Prüfe am Schluss jedes Nachbarpaar.']) ]},
 {'id':'mauer-mitte','titel':'Knobelhilfe: Die Mitte zählt zweimal','lernziele':['3'],'bloecke':[
 picture('mauer-mitte','Zahlenmauer: oben 980, unten links 170 und rechts 230; Mitte fehlt'),
 block('p',text='Wenn nur die Spitze und die beiden äusseren unteren Steine bekannt sind, fehlt ein direkter Start. Der mittlere untere Stein kommt in beiden mittleren Steinen vor.'),
 example('Erst die äusseren Zahlen wegnehmen, dann halbieren','980 − 170 = 810','810 − 230 = 580','580 ist zweimal die gesuchte Mitte.','Die Hälfte von 580 ist 290. Kontrolle: 290 + 290 = 580.','170 + 290 = 460','290 + 230 = 520','460 + 520 = 980'),
 block('merke',text='Oben = unten links + zweimal unten Mitte + unten rechts. Lass dir diesen Knobelweg zuerst mit kleinen Zahlen zeigen.') ]},
 {'id':'lernspick','titel':'Lernspick: Das hilft dir beim Rechnen','lernziele':['1','2','3'],'bloecke':[
 block('liste',items=['H | Z | E: 458 = 400 + 50 + 8.','Plus und Minus: zerlegen, in Schritten rechnen, jede Zeile prüfen.','Zwei Wege: Schrittweise und stellenweise; bei Minus geht auch Ergänzen.','Beim Runden immer ausgleichen: zu viel dazu → weg; zu viel weg → zurück.','Mauer nach oben: plus. Fehlender unterer Stein: minus.','Die Mitte unten zählt in der Spitze zweimal.','Gegenprobe: Plus mit Minus prüfen, Minus mit Plus.','Pro Kästchen eine Ziffer oder ein Zeichen. Auf Papier ohne Lücken schreiben.']) ]}],
 'lernspiel':{'typ':'recheninsel','titel':'Recheninsel – Kopfrechnen','spiele':['bruecke','waage','schatz','mauer','sprung']},
 'karten':[], 'uebungen':[], 'pruefungen':[]}
for q,a in [
 ('Was bedeutet H | Z | E?','Hunderter | Zehner | Einer.'),('Wie zerlegst du 407?','400 + 0 + 7.'),('Wie viel sind 8 Zehner?','80.'),('Was werden aus 10 Einern?','1 Zehner.'),('Was werden aus 10 Zehnern?','1 Hunderter.'),('Wie beginnt 354 + 268 schrittweise?','354 + 200 = 554.'),('Wie beginnt 732 − 286 schrittweise?','732 − 200 = 532.'),('Wie prüfst du 354 + 268 = 622?','622 − 268 = 354.'),('Wie prüfst du 732 − 286 = 446?','446 + 286 = 732.'),('Wie rechnest du +99 geschickt?','Erst +100, dann −1.'),('Wie rechnest du −99 geschickt?','Erst −100, dann +1.'),('Wie findest du einen oberen Mauerstein?','Addiere seine beiden unteren Nachbarn.'),('Wie findest du einen fehlenden unteren Stein?','Oberer Stein minus bekannter unterer Nachbar.'),('Wie oft zählt der untere mittlere Stein in der Spitze?','Zweimal: Er steckt in beiden mittleren Steinen.')]: T['karten'].append({'vorne':q,'hinten':a})

def number(id,a,op,b,**kw):
 ans=a+b if op=='+' else a-b
 return dict(id=id,typ='zahl',lernziel='1',frage=f'{a} {op} {b} = ?',antwort=ans,toleranz=0,hilfe='Zerlege die zweite Zahl in Hunderter, Zehner und Einer. Rechne in einzelnen Schritten.',erklaerung=f'{a} {op} {b} = {ans}. Gegenprobe: '+(f'{ans} − {b} = {a}.' if op=='+' else f'{ans} + {b} = {a}.'),**kw)
for i,(a,b) in enumerate([(240,130),(510,270),(326,142),(368,257),(476,248),(297,486),(608,287),(569,328),(647,89),(769,58),(438,394),(783,196)]):T['uebungen'].append(number(f'plus-{i}',a,'+',b))
for i,(a,b) in enumerate([(680,230),(790,150),(675,243),(732,286),(741,386),(830,472),(960,587),(710,94),(902,467),(716,289),(801,396),(652,478)]):T['uebungen'].append(number(f'minus-{i}',a,'−',b))
def fill(id,question,text,answers,goal='2',**kw):return dict(id=id,typ='luecke',lernziel=goal,frage=question,text=text,luecken=[[str(a)] for a in answers],**kw)
T['uebungen'] += [
 fill('hze-1','Zerlege 508.','508 = {{0}} + {{1}} + {{2}}',[500,0,8],hilfe='Hunderter, Zehner, Einer.'),
 fill('hze-2','Wie viele Hunderter, Zehner und Einer hat 674?','H: {{0}}; Z: {{1}}; E: {{2}}',[6,7,4]),
 fill('weg-plus','Vervollständige den Plus-Rechenweg.','368 + 200 = {{0}}\n568 + 50 = {{1}}\n618 + 7 = {{2}}',[568,618,625]),
 fill('weg-minus','Vervollständige den Minus-Rechenweg.','732 − 200 = {{0}}\n532 − 80 = {{1}}\n452 − 6 = {{2}}',[532,452,446]),
 fill('runden-plus','Rechne +197 geschickt.','486 + 200 = {{0}}\n686 − {{1}} = {{2}}',[686,3,683]),
 fill('runden-minus','Rechne −298 geschickt.','704 − 300 = {{0}}\n404 + {{1}} = {{2}}',[404,2,406]),
 {'id':'gleichheitszeichen','typ':'mc','lernziel':'2','frage':'Welcher Rechenweg ist richtig aufgeschrieben?','optionen':['368 + 200 = 568 + 50 = 618','368 + 200 = 568; neue Zeile: 568 + 50 = 618','368 + 257 = 568'], 'richtig':1,'erklaerung':'Nach dem Gleichheitszeichen muss derselbe Wert stehen wie davor. Schreibe neue Rechnungen auf neue Zeilen.'},
 {'id':'fehler-zehner','typ':'mc','lernziel':'1','frage':'Jemand rechnet 584 + 279 = 763. Was hilft beim Prüfen?','optionen':['Die Hunderter- und Zehnerschritte prüfen. Richtig ist 863.','Nur die Einer prüfen. 763 stimmt.','Eine 0 anhängen.'], 'richtig':0,'erklaerung':'584 + 200 = 784; 784 + 70 = 854; 854 + 9 = 863.'},
 fill('mauer-auf','Ergänze die Mauer von unten nach oben.','Unten: 120 | 180 | 140\nMitte links: {{0}}; Mitte rechts: {{1}}; oben: {{2}}',[300,320,620],goal='3',bild=f'content/img/{ID}/mauer-aufbau.svg',hilfe='Addiere jeweils zwei Nachbarn.'),
 fill('mauer-ab','Ergänze die fehlenden Steine.','Unten: {{0}} | 165 | 125\nMitte: 300 | {{1}}\nOben: {{2}}',[135,290,590],goal='3',bild=f'content/img/{ID}/mauer-rueckwaerts.svg',hilfe='Unten links: 300 − 165.'),
 fill('mauer-mitte','Knobelaufgabe: Finde zuerst die Mitte unten.','Unten: 170 | {{0}} | 230\nMitte: {{1}} | {{2}}\nOben: 980',[290,460,520],goal='3',bild=f'content/img/{ID}/mauer-mitte.svg',hilfe='980 − 170 − 230 = 580. Die Mitte zählt zweimal. Halbiere 580.',erklaerung='290 + 290 = 580; 170 + 290 = 460; 290 + 230 = 520; 460 + 520 = 980.'),
 fill('mauer-rueck','Oben steht 850. Unten stehen links 150 und in der Mitte 240. Ergänze.','Mitte links: {{0}}; Mitte rechts: {{1}}; unten rechts: {{2}}',[390,460,220],goal='3',hilfe='Erst links hochrechnen, dann von der Spitze abziehen.'),
 {'id':'mauer-regel','typ':'mc','lernziel':'3','frage':'Unten stehen 10 | 20 | 30. Welche Zahl steht ganz oben?','optionen':['60','80','50'],'richtig':1,'erklaerung':'10 + 20 = 30; 20 + 30 = 50; 30 + 50 = 80. Die Mitte zählt zweimal.'}]
# Keep every answer hidden in question diagrams.
wall_svg('mauer-uebung',[120,180,140,300,320,620],[3,4,5])
next(a for a in T['uebungen'] if a['id']=='mauer-auf')['bild']=f'content/img/{ID}/mauer-uebung.svg'

def openway(id,a,op,b):
 ans=a+b if op=='+' else a-b
 h,z,e=b//100*100,b//10%10*10,b%10
 value=a;lines=[]
 for n in [h,z,e]:
  new=value+n if op=='+' else value-n
  if n:lines.append(f'{value} {op} {n} = {new}')
  value=new
 if op=='+':
  ah,az,ae=a//100*100,a//10%10*10,a%10
  other=[f'{ah} + {h} = {ah+h}',f'{az} + {z} = {az+z}',f'{ae} + {e} = {ae+e}',f'{ah+h} + {az+z} + {ae+e} = {ans}']
 else:
  ten=min(a,((b+9)//10)*10);hundred=min(a,((ten+99)//100)*100)
  jumps=[(b,ten),(ten,hundred),(hundred,a)]
  other=[f'{x} + {y-x} = {y}' for x,y in jumps if y>x]+[' + '.join(str(y-x) for x,y in jumps if y>x)+f' = {ans}']
 return {'id':id,'typ':'offen','lernziel':'2','frage':f'Rechne {a} {op} {b}. Zeige zwei verschiedene Rechenwege auf kariertem Papier. Pro Kästchen eine Ziffer oder ein Zeichen, ohne Lücken.','zeilen':9,'punkte':5,'musterloesung':['Weg 1:']+lines+['Weg 2 (Beispiel):']+other,'kriterien':[{'text':'Ergebnis richtig','punkte':1},{'text':'Erster Rechenweg mit richtigen Zwischenergebnissen','punkte':1},{'text':'Zweiter, anderer Rechenweg nachvollziehbar und richtig','punkte':2},{'text':'H/Z/E-Werte und Gleichheitszeichen richtig; lesbar','punkte':1}]}
mini=[number('mini-plus-1',346,'+',238,punkte=1),number('mini-plus-2',576,'+',87,punkte=1),number('mini-minus-1',704,'−',268,punkte=1),number('mini-minus-2',620,'−',74,punkte=1),openway('mini-weg',346,'+',238),fill('mini-mauer','Ergänze die Zahlenmauer.','Unten: 145 | 175 | 155\nMitte links: {{0}}; Mitte rechts: {{1}}; oben: {{2}}',[320,330,650],goal='3',punkte=3)]
T['pruefungen'].append({'id':'mini','titel':'Mini-Probe: Plus, Minus und Mauern','richtzeit':15,'hinweis':'12 Punkte. Rechne ohne Taschenrechner. Die Rechenwege beurteilst du danach mit einer erwachsenen Person. Die Zeit ist eine Orientierung.','aufgaben':mini})
exam=[]
for i,(a,b) in enumerate([(258,376),(467,285),(596,178),(687,96),(309,468),(576,348),(728,59),(654,187),(483,298),(765,168),(238,547),(816,97)]):exam.append(number(f'probe-p-{i}',a,'+',b,punkte=1,abschnitt='1. Plusrechnungen'))
exam += [dict(openway('probe-pluswege-1',467,'+',285),abschnitt='2. Zwei Plus-Rechenwege'),dict(openway('probe-pluswege-2',687,'+',96),abschnitt='2. Zwei Plus-Rechenwege')]
for i,(a,b) in enumerate([(852,476),(730,285),(901,468),(604,87),(820,376),(713,258),(960,584),(705,96),(842,367),(600,248),(932,478),(801,597)]):exam.append(number(f'probe-m-{i}',a,'−',b,punkte=1,abschnitt='3. Minusrechnungen'))
exam += [dict(openway('probe-minuswege-1',730,'−',285),abschnitt='4. Zwei Minus-Rechenwege'),dict(openway('probe-minuswege-2',801,'−',597),abschnitt='4. Zwei Minus-Rechenwege')]
for i,(base,hidden) in enumerate([([135,185,145],[3,4,5]),([165,235,125],[3,4,5]),([175,215,165],[1,0,5]),([160,280,220],[1,3,4])]):
 vals=base+[base[0]+base[1],base[1]+base[2],base[0]+2*base[1]+base[2]]
 texts=[]
 for inds in [[0,1,2],[3,4],[5]]: texts.append(' | '.join('{{'+str(hidden.index(j))+'}}' if j in hidden else str(vals[j]) for j in inds))
 q=fill(f'probe-mauer-{i}','Ergänze alle fehlenden Mauersteine.','Unten: '+texts[0]+'\nMitte: '+texts[1]+'\nOben: '+texts[2],[vals[j] for j in hidden],goal='3',punkte=3,abschnitt='5. Zahlenmauern')
 exam.append(q)
T['pruefungen'].append({'id':'schulprobe','titel':'Probeprüfung wie in der Schule','richtzeit':45,'hinweis':'56 Punkte: 12 Plus + 10 Plus-Rechenwege + 12 Minus + 10 Minus-Rechenwege + 12 Zahlenmauern. Neue Aufgaben im Stil der Vorlage. Rechenwege auf kariertem Papier schreiben. Offene Rechenwege gemeinsam beurteilen.','aufgaben':exam})
dump(ROOT/f'content/themen/{ID}.json',T)
index=json.loads((ROOT/'content/index.json').read_text())
entry={'id':ID,'fach':'mathe','klasse':3,'stufen':[],'titel':'Plus und Minus bis 1’000','untertitel':'Hunderter, Zehner, Einer · zwei Rechenwege · Zahlenmauern','datei':f'themen/{ID}.json'}
index['themen']=[t for t in index['themen'] if t['id']!=ID]
index['themen'].insert(0,entry)
dump(ROOT/'content/index.json',index)

# Seven deliberate A4 pages: one reference, four short practice days, two solutions.
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
pdfmetrics.registerFont(TTFont('Learn',font));pdfmetrics.registerFont(TTFont('LearnBold',font.replace('.ttf','-Bold.ttf')))
c=canvas.Canvas(str(MAT/'Plus_Minus_1000_Lernpaket.pdf'),pagesize=(595.28,841.89))
c.setTitle('Plus und Minus bis 1000 - Lernspick, Übungen und Lösungen')
c.setAuthor('Learn')
page=0
ink=HexColor('#173955');blue=HexColor('#246ba8')
def text(x,y,s,size=12,bold=False):c.setFillColor(ink);c.setFont('LearnBold' if bold else 'Learn',size);c.drawString(x,y,s)
def head(title,sub):
 global page
 page+=1;c.setFillColor(HexColor('#edf4fb'));c.rect(0,720,596,122,fill=1,stroke=0)
 text(40,797,'LEARN  /  MATHEMATIK  /  3. KLASSE',10,True);text(40,761,title,23,True);text(40,733,sub,10)
 text(40,28,'Plus und Minus bis 1’000 • Kleine Schritte, ohne Zeitdruck',9);text(510,28,f'{page} / 7',9)
def line(y,s,size=12,bold=False):text(40,y,s,size,bold)
def grid(x,y,w=510,h=105):
 c.setLineWidth(.3);c.setStrokeColor(HexColor('#c8d9e6'))
 for xx in range(int(x),int(x+w)+1,15):c.line(xx,y-h,xx,y)
 for yy in range(int(y-h),int(y)+1,15):c.line(x,yy,x+w,yy)
def wall(x,y,values,hidden=(),scale=1):
 w=90*scale;h=38*scale
 for inds,yy in [([0,1,2],y),([3,4],y+h),([5],y+2*h)]:
  xx=x+(3-len(inds))*w/2
  for j in inds:
   c.setStrokeColor(blue);c.setLineWidth(1);c.roundRect(xx,yy,w-3,h-3,4,fill=0,stroke=1)
   if j not in hidden:text(xx+12*scale,yy+12*scale,str(values[j]),16*scale,True)
   xx+=w
head('Dein Lernspick','Lege ihn neben dein kariertes Blatt. Lies immer nur den Schritt, den du brauchst.')
line(690,'H | Z | E: Hunderter, Zehner, Einer',15,True)
line(665,'458 = 400 + 50 + 8.   608 = 600 + 0 + 8.')
line(628,'Plus: 368 + 257 = 625',15,True)
for y,s in zip([602,579,556],['368 + 200 = 568','568 + 50 = 618','618 + 7 = 625']):line(y,s)
text(310,602,'Anderer Weg:',12,True)
for y,s in zip([579,556,533],['300 + 200 = 500','60 + 50 = 110; 8 + 7 = 15','500 + 110 + 15 = 625']):text(310,y,s,11)
line(500,'Minus: 732 − 286 = 446',15,True)
for y,s in zip([474,451,428],['732 − 200 = 532','532 − 80 = 452','452 − 6 = 446']):line(y,s)
text(310,474,'Anderer Weg: ergänzen',12,True)
for y,s in zip([451,428,405],['286 + 14 = 300; 300 + 400 = 700','700 + 32 = 732','14 + 400 + 32 = 446']):text(310,y,s,10)
line(371,'Zahlenmauern: nach oben plus, nach unten minus',14,True)
wall(42,215,[120,180,140,300,320,620],scale=.8)
text(295,311,'120 + 180 = 300',12);text(295,283,'300 − 180 = 120',12)
text(295,255,'Die untere Mitte zählt oben zweimal.',10)
line(178,'Gegenprobe: Minus prüft Plus. Plus prüft Minus.',12,True)
line(151,'625 − 257 = 368.    446 + 286 = 732.')
line(115,'Schreibe jede neue Rechnung auf eine neue Zeile.')
line(89,'Ein Kästchen pro Ziffer oder Zeichen. Zahlen sauber abschreiben.')
c.showPage()
plus=[(240,130),(326,142),(368,257),(476,248),(647,89),(608,287)]
minus=[(680,230),(675,243),(732,286),(503,68),(902,467),(710,94)]
head('Tag 1: Zahlen zerlegen','Etwa 10 Minuten. Sprich: Wie viele Hunderter, Zehner und Einer sehe ich?')
for i,n in enumerate([458,608,730,905]):line(678-i*48,f'{n} = ______ + ______ + ______')
line(463,'Rechne in Schritten. Schreibe die Zeilen ins Gitter.',13,True)
for x,y,q in [(40,425,'240 + 130'),(307,425,'680 − 230'),(40,234,'326 + 142'),(307,234,'675 − 243')]:
 text(x,y,q+' = ______',14,True);grid(x,y-18,240,135)
c.showPage()
head('Tag 2: Plus rechnen','Etwa 10 Minuten. Zeige bei Aufgabe 3 zwei verschiedene Rechenwege.')
for i,(a,b) in enumerate(plus):
 x=40 if i%2==0 else 307;y=678-(i//2)*185
 text(x,y,f'{i+1}.  {a} + {b} = ______',14,True);grid(x,y-20,240,135)
c.showPage()
head('Tag 3: Minus rechnen','Etwa 10 Minuten. Zeige bei Aufgabe 3 zwei Wege. Prüfe mit Plus.')
for i,(a,b) in enumerate(minus):
 x=40 if i%2==0 else 307;y=678-(i//2)*185
 text(x,y,f'{i+1}.  {a} − {b} = ______',14,True);grid(x,y-20,240,135)
c.showPage()
head('Tag 4: Zahlenmauern','Etwa 10 Minuten. Löse zuerst die Steine, für die du schon genug Zahlen kennst.')
wall_sets=[([120,180,140,300,320,620],[3,4,5]),([135,165,125,300,290,590],[0,4,5]),([150,240,220,390,460,850],[2,3,4]),([170,290,230,460,520,980],[1,3,4])]
for i,(vals,hid) in enumerate(wall_sets):
 x=40 if i%2==0 else 315;y=510 if i<2 else 260
 text(x,y+125,f'Mauer {i+1}'+(' · Knobelaufgabe' if i==3 else ''),13,True);wall(x,y,vals,hid,.85)
 grid(x,y-18,240,90)
line(104,'Knobelhilfe zu Mauer 4: 980 − 170 − 230 = ______')
line(79,'Die gesuchte Mitte zählt zweimal. Halbiere dein Ergebnis.')
c.showPage()
head('Lösungen: Tag 1 und Tag 2','Erst selber rechnen. Dann Zeile für Zeile vergleichen.')
line(680,'Tag 1',15,True)
for i,s in enumerate(['458 = 400 + 50 + 8','608 = 600 + 0 + 8','730 = 700 + 30 + 0','905 = 900 + 0 + 5','240 + 130 = 370; 680 − 230 = 450','326 + 142 = 468; 675 − 243 = 432']):line(653-i*24,s)
line(480,'Tag 2: Plus',15,True)
for i,(a,b) in enumerate(plus):
 y=449-i*53
 line(y,f'{i+1}. {a} + {b} = {a+b}',12,True)
 h,z,e=b//100*100,b//10%10*10,b%10
 line(y-20,f'{a} + {h} = {a+h};  {a+h} + {z} = {a+h+z};  {a+h+z} + {e} = {a+b}',10)
line(106,'Aufgabe 3, anderer Weg: 300 + 200 = 500; 60 + 50 = 110;',10)
line(85,'8 + 7 = 15; 500 + 110 + 15 = 625.',10)
c.showPage()
head('Lösungen: Tag 3 und Tag 4','Bei anderen richtigen Rechenwegen zählt, dass jeder Schritt stimmt.')
line(680,'Tag 3: Minus',15,True)
for i,(a,b) in enumerate(minus):
 y=652-i*45;line(y,f'{i+1}. {a} − {b} = {a-b}',12,True)
 h,z,e=b//100*100,b//10%10*10,b%10
 line(y-18,f'{a} − {h} = {a-h};  {a-h} − {z} = {a-h-z};  {a-h-z} − {e} = {a-b}',9)
line(369,'Aufgabe 3, anderer Weg: 286 + 14 = 300; 300 + 400 = 700;',9)
line(352,'700 + 32 = 732; 14 + 400 + 32 = 446.',9)
line(316,'Tag 4: Zahlenmauern',15,True)
for i,(vals,hid) in enumerate(wall_sets):
 x=40 if i%2==0 else 315;y=177 if i<2 else 56
 text(x,y+82,f'Mauer {i+1}',10,True);wall(x,y,vals,scale=.65)
c.showPage();c.save()
print(f'Built {len(T["uebungen"])} exercises, {len(T["pruefungen"])} exams, 7-page PDF.')
