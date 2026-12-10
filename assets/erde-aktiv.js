/* Interactive Earth learning models. Geometry and feedback are local, no accounts or AI grading. */
const ROUTES = [
  ['startcheck','Startcheck','10 kurze Aufgaben · gezielt weiterüben','Alle fünf Lernziele'],
  ['planeten','Sonnensystem ordnen','Planeten verschieben und Begriffe unterscheiden','Lernziel 1'],
  ['sonnensystem','Sonnensystem-Simulator','Reihenfolge, echte Grössen und Abstände vergleichen','Lernziel 1'],
  ['mond','Mond bewegen','Stellung und Anblick von der Erde verbinden','Lernziel 2'],
  ['tidenkurve','Gezeitenkurve lesen','Hochwasser, Ebbe, Tidenhub und Mondstellungen verbinden','Lernziel 3'],
  ['gezeiten','Gezeiten entdecken','Küstenort und Wasserstand gleichzeitig verfolgen','Lernziel 3'],
  ['zeit','Zeittrainer','Ortszeit und Zeitzonen Schritt für Schritt','Lernziel 4'],
  ['schulzeit','Gradnetz und Sommerzeit','Karte lesen und die Uhrzeiten des Schulblatts üben','Lernziel 4'],
  ['zeitmodell','Zeitzonen-Modell','Uhrzeiten und Längengrade mit Reglern verändern','Lernziel 4'],
  ['polar','Wendekreise und Polartag','Breitengrade, Sonnenhöhe und 24 Stunden Licht vergleichen','Lernziel 5'],
  ['jahreszeiten','Jahreszeiten entdecken','Achse, Sonnenhöhe und Tageslänge vergleichen','Lernziel 5'],
  ['erklaeren','Erkläre das Bild','Erst selbst beschreiben, dann vergleichen','Alle fünf Lernziele'],
  ['fehler','Fehler finden','Eine falsche Erklärung richtigstellen','Alle fünf Lernziele'],
];
// The coordinates are the exercise givens, not a claim of survey precision.
export const SCHOOL_TIME_PAIRS = [
  {a:802,b:1264,aName:'Berlin',bName:'Warschau',task:'d1',coords:'52°31′ N / 13°22′ E → 52°19′ N / 21°04′ E'},
  {a:802,b:-223,aName:'Berlin',bName:'Madrid',task:'d2',coords:'52°31′ N / 13°22′ E → 40°25′ N / 3°43′ W'},
  {a:1264,b:-223,aName:'Warschau',bName:'Madrid',task:'d3',coords:'52°19′ N / 21°04′ E → 40°25′ N / 3°43′ W'},
  {a:7285,b:5255,aName:'Schanghai',bName:'Ürümqi',task:'e',coords:'31°15′ N / 121°25′ E → 43°49′ N / 87°35′ E'},
  {a:5301,b:4375,aName:'Kolkata',bName:'Mumbai',task:'f',coords:'22°27′ N / 88°21′ E → 18°57′ N / 72°55′ E'},
];
const GOAL_ROUTE = {1:'planeten',2:'mond',3:'gezeiten',4:'zeit',5:'jahreszeiten'};
const TAU = Math.PI * 2;
const rad = d => d * Math.PI / 180;
const wrap = (x,n) => ((x%n)+n)%n;
const rounded = n => Math.round(n*10)/10;
const text = (x,y,s,extra='') => `<text x="${x}" y="${y}" ${extra}>${s}</text>`;
const line = (x1,y1,x2,y2,extra='') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
const arrow = (x1,y1,x2,y2,color='#ac672e') => line(x1,y1,x2,y2,`stroke="${color}" stroke-width="3" marker-end="url(#arrow)"`);
const svg = (title,body,h=440) => `<div class="earth-scene"><svg viewBox="0 0 800 ${h}" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><title>${title}</title><defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="context-stroke"/></marker></defs>${body}</svg></div>`;
// Photographic appearance only. Illumination, positions and measurements are constructed below.
function globe(x,y,r,name='erde',id='g',light=null) {
  const shadow = light===null ? '' : `<path d="M${x},${y} ${Array.from({length:65},(_,i)=>{const a=light+Math.PI/2+i*Math.PI/64;return `L${x+r*Math.cos(a)},${y+r*Math.sin(a)}`;}).join(' ')}Z" fill="#061020" opacity=".88"/>`;
  return `<defs><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath></defs><g clip-path="url(#${id})"><image href="content/img/erde-aktiv/${name}.webp" x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}"/>${shadow}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#34506b"/>`;
}
export function moonState(degrees) {
  const a=rad(wrap(degrees,360));
  const names=['Neumond','zunehmende Sichel','zunehmender Halbmond','zunehmender Mond','Vollmond','abnehmender Mond','abnehmender Halbmond','abnehmende Sichel'];
  return { fraction:(1-Math.cos(a))/2, name:names[Math.floor((wrap(degrees,360)+22.5)/45)%8], x:340-125*Math.cos(a), y:210+125*Math.sin(a) };
}
function phase(x,y,r,degrees) {
  const a=rad(wrap(degrees,360)), waxing=Math.sin(a)>=0;
  const pts=[];
  for(let i=0;i<=80;i++){const yy=-r+2*r*i/80,rr=Math.sqrt(Math.max(0,r*r-yy*yy));pts.push([x+(waxing?rr:-rr),y+yy]);}
  for(let i=80;i>=0;i--){const yy=-r+2*r*i/80,rr=Math.sqrt(Math.max(0,r*r-yy*yy));pts.push([x+(waxing?1:-1)*Math.cos(a)*rr,y+yy]);}
  const path=pts.map((p,i)=>`${i?'L':'M'}${p.join(',')}`).join(' ')+'Z';
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="#101b2a"/><defs><clipPath id="phase-lit"><path d="${path}"/></clipPath></defs><g clip-path="url(#phase-lit)"><image href="content/img/erde-aktiv/mond.webp" x="${x-r}" y="${y-r}" width="${r*2}" height="${r*2}"/></g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#52647a"/>`;
}
function moonDiagram(degrees,labels=true) {
  const m=moonState(degrees);
  return svg('Mondumlauf von oben und gleichzeitig sichtbare Mondphase von der Erde',
    text(245,35,'Stellung von oben','text-anchor="middle" class="scene-title"')+
    globe(55,210,34,'sonne','sun')+text(55,275,'Sonne','text-anchor="middle"')+
    [155,210,265].map(y=>arrow(100,y,175,y,'#c49b38')).join('')+
    '<circle cx="340" cy="210" r="125" fill="none" stroke="#bdc8d4" stroke-dasharray="5 5"/>'+
    globe(340,210,34,'erde','earth',Math.PI)+text(340,270,'Erde','text-anchor="middle"')+
    globe(m.x,m.y,18,'mond','moon',Math.PI)+
    text(195,195,labels?'Neumond':'A','text-anchor="end"')+text(340,65,labels?'abnehmender Halbmond':'B','text-anchor="middle"')+
    text(488,195,labels?'Vollmond':'C')+text(340,365,labels?'zunehmender Halbmond':'D','text-anchor="middle"')+
    '<path d="M243 290 Q258 314 280 322" fill="none" stroke="#ac672e" stroke-width="2" marker-end="url(#arrow)"/>'+
    line(565,50,565,390,'stroke="#d1dae3"')+text(685,75,'Blick von der Erde','text-anchor="middle" class="scene-title"')+
    phase(685,210,70,degrees)+(labels?text(685,320,m.name,'text-anchor="middle" class="small-label"'):'')+
    text(400,418,'Modell: Grössen und Abstände vereinfacht. Blick über dem Nordpol.','text-anchor="middle" class="small-label"'));
}
export function tideState(minutes,spring=true) {
  const angle=TAU*minutes/1490, amplitude=spring?1:.45;
  const c=Math.cos(2*angle), rate=-Math.sin(2*angle);
  return { angle,height:2+amplitude*c,label:Math.abs(Math.sin(2*angle))<.001?(c>0?'Hochwasser':'Niedrigwasser'):rate>0?'Flut: Wasser steigt':'Ebbe: Wasser fällt' };
}
function tideDiagram(minutes,spring,labels=true) {
  const s=tideState(minutes,spring),cx=300,cy=155,r=67,px=cx+86*Math.cos(s.angle),py=cy-86*Math.sin(s.angle);
  let body=globe(spring?55:300, spring?155:22,22,'sonne','sun')+text(spring?55:300,spring?199:63,'Sonne','text-anchor="middle"')+
    '<ellipse cx="300" cy="155" rx="117" ry="81" fill="#d6eaf5" stroke="#4c9fc0" stroke-width="2"/>'+
    `<g transform="rotate(${-s.angle*180/Math.PI},300,155)">${globe(cx,cy,r,'erde','earth')}</g>`+
    globe(685,155,26,'mond','moon')+text(685,210,'Mond','text-anchor="middle"')+
    (labels?[[cx-r,20],[cx,36],[cx+r,62]].map(([x,l])=>arrow(x,cy,x+l,cy)).join('')+text(90,65,'fern: schwächer')+text(410,65,'nah: stärker')+text(300,260,'zwei Flutberge auf der Mondachse','text-anchor="middle"'):'')+
    `<circle cx="${px}" cy="${py}" r="7" fill="#ad4a37" stroke="white" stroke-width="2"/>`+text(535,285,'Rot: ein Küstenort','text-anchor="middle"');
  body+=line(60,425,740,425,'stroke="#8798a9"')+line(60,320,60,425,'stroke="#8798a9"');
  const points=Array.from({length:201},(_,i)=>{const t=1490*i/200;return `${60+680*i/200},${373-(tideState(t,spring).height-2)*43}`}).join(' ');
  body+=`<polyline points="${points}" fill="none" stroke="#276c92" stroke-width="3"/>`+
    `<circle cx="${60+680*minutes/1490}" cy="${373-(s.height-2)*43}" r="7" fill="#ad4a37"/>`+
    text(60,453,'0 h','text-anchor="middle"')+text(400,453,'12 h 25 min','text-anchor="middle"')+text(740,453,'24 h 50 min','text-anchor="middle"')+
    text(400,490,'Gleicher Küstenort: zweimal Hochwasser in etwa 24 h 50 min.','text-anchor="middle" class="small-label"');
  return svg('Zwei Flutberge, ein mitdrehender Küstenort und seine Wasserstandskurve',body,515);
}
export function seasonState(degrees,latitude) {
  const dec=23.5*Math.cos(rad(degrees));
  const q=-Math.tan(rad(latitude))*Math.tan(rad(dec));
  const day=q<=-1?24:q>=1?0:24*Math.acos(q)/Math.PI;
  return {declination:dec,daylight:day,noon:90-Math.abs(latitude-dec)};
}
function seasonDiagram(degrees,latitude,labels=true) {
  const a=rad(degrees),x=400-260*Math.cos(a),y=170+95*Math.sin(a),s=seasonState(degrees,latitude);
  let body='<ellipse cx="400" cy="170" rx="260" ry="95" fill="none" stroke="#bdc8d4" stroke-dasharray="5 5"/>'+globe(400,170,32,'sonne','sun');
  for(const d of [0,90,180,270]) {
    const xx=400-260*Math.cos(rad(d)),yy=170+95*Math.sin(rad(d));
    if(Math.abs(wrap(degrees-d+180,360)-180)>8) body+=globe(xx,yy,20,'erde','earth-'+d,Math.atan2(170-yy,400-xx))+
      line(xx-14,yy+32,xx+14,yy-32,'stroke="#75899b" stroke-width="2"')+text(xx+20,yy-34,'N','class="small-label"');
  }
  body+=globe(x,y,28,'erde','earth',Math.atan2(170-y,400-x))+line(x-16,y+37,x+16,y-37,'stroke="#172b42" stroke-width="3"')+
    text(x+22,y-40,'N','class="small-label"')+text(400,26,'Erdumlauf: Achsen bleiben parallel ausgerichtet','text-anchor="middle" class="scene-title"');
  if(labels) body+=text(140,228,'Juni','text-anchor="middle"')+text(660,228,'Dezember','text-anchor="middle"')+text(400,319,'September','text-anchor="middle"')+text(332,67,'März','text-anchor="middle"');
  body+=text(400,355,'Räumliche Modellskizze · Achse etwa 23.5° zur Bahnsenkrechten geneigt','text-anchor="middle" class="small-label"');
  // Same beam width, different footprint: compare angle of incidence at local noon.
  const h=Math.max(0,s.noon),angle=rad(h),gx=260,gy=560;
  body+=text(400,400,`Sonnenstrahlen am gewählten Ort (${latitude}° Breite)`,'text-anchor="middle" class="scene-title"')+
    line(125,560,675,560,'stroke="#63765a" stroke-width="5"');
  if(h>0){
    const spacing=Math.min(150,28/Math.sin(angle));
    for(const offset of [0,spacing,spacing*2])body+=arrow(gx+offset-135*Math.cos(angle),gy-135*Math.sin(angle),gx+offset,gy,'#c49b38');
    body+=`<path d="M${gx-55} ${gy} A55 55 0 0 1 ${gx-55*Math.cos(angle)} ${gy-55*Math.sin(angle)}" fill="none" stroke="#ac672e" stroke-width="2"/>`+
      text(535,515,`${rounded(h)}° über Horizont`);
  } else body+=text(400,475,'Die Sonne bleibt unter dem Horizont.','text-anchor="middle"');
  body+=text(400,605,'Sonnenhöhe und Tageslänge ändern sich gemeinsam. Nicht massstabsgetreu.','text-anchor="middle" class="small-label"');
  return svg('Erdumlauf mit parallelen Achsen und Sonnenstrahlen am ausgewählten Ort',body,630);
}
export function timePracticeSketch(q,mode,step,finished=false) {
  const shown=finished?4:step;
  if(mode==='ort') {
    const r=longitudeResult(q.a,q.b,q.base),lo=Math.min(0,q.a/60,q.b/60)-3,hi=Math.max(0,q.a/60,q.b/60)+3;
    const x=n=>70+(n-lo)/(hi-lo)*660,xa=x(q.a/60),xb=x(q.b/60),zero=x(0);
    const lon=n=>`${Math.floor(Math.abs(n)/60)}°${String(Math.abs(n)%60).padStart(2,'0')}′ ${n<0?'W':'E'}`;
    const arrowY=285;
    let body='<rect x="70" y="95" width="660" height="125" rx="10" fill="#e8f0f7"/>';
    for(let i=0;i<=8;i++){const xx=70+660*i/8;body+=line(xx,95,xx,220,'stroke="#bbcbd8"');}
    body+=line(70,157,730,157,'stroke="#bbcbd8"')+line(zero,80,zero,225,'stroke="#af6c27" stroke-width="3"')+
      text(zero,251,'0°','text-anchor="middle"')+text(400,26,'Schematische Längenkarte: Westen ←   → Osten','text-anchor="middle" class="scene-title"')+
      text(400,56,'0° = Nullmeridian · gleiche Uhrzeiten werden gleichzeitig verglichen','text-anchor="middle" class="small-label"')+
      line(xa,85,xa,220,'stroke="#2467aa" stroke-width="4"')+line(xb,95,xb,233,'stroke="#008374" stroke-width="4"')+
      `<circle cx="${xa}" cy="125" r="9" fill="#2467aa"/><circle cx="${xb}" cy="190" r="9" fill="#008374"/>`+
      text(xa,77,`A${q.aName?' ('+q.aName+')':''} · ${lon(q.a)}`,`text-anchor="${xa<200?'start':xa>600?'end':'middle'}" class="small-label"`)+
      text(xb,269,`B${q.bName?' ('+q.bName+')':''} · ${lon(q.b)}`,`text-anchor="${xb<200?'start':xb>600?'end':'middle'}" class="small-label"`)+
      arrow(xa,arrowY,xb,arrowY,'#008374')+
      text(400,321,shown>=1?`Längenabstand: ${r.arcminutes}′ = ${Math.floor(r.arcminutes/60)}°${String(r.arcminutes%60).padStart(2,'0')}′`:'Wie viele Bogenminuten liegen zwischen A und B?','text-anchor="middle"')+
      text(400,360,shown>=2?`${r.arcminutes}′ × 4 s = ${r.seconds} s Zeitunterschied`:'1° = 60′ · 1′ Längenabstand entspricht 4 Sekunden Zeit','text-anchor="middle"')+
      text(400,401,shown>=3?`B liegt ${r.direction==='ost'?'östlicher: Zeit dazuzählen':'westlicher: Zeit abziehen'}.`:'Zeige in der Skizze: Liegt B östlicher oder westlicher als A?','text-anchor="middle"')+
      text(400,444,`A: ${clock(q.base)}   →   B: ${finished?clock(r.time):'??:??:??'}`,'text-anchor="middle" class="scene-title"')+
      text(400,480,'Wahre Ortszeit nach Sonnenstand · keine gesetzlichen Zeitzonen','text-anchor="middle" class="small-label"');
    return svg('Beschriftete Längenskizze mit Nullmeridian, A und B; nach jedem gelösten Schritt erscheint die passende Umrechnung',body,505);
  }
  const r=flightStages(q.base,q.origin,q.duration,q.target),day=d=>['Sonntag','Montag','Dienstag','Mittwoch'][d+1];
  const offset=n=>`UTC${n<0?'−':'+'}${Math.floor(Math.abs(n)/60)}${Math.abs(n)%60?':'+String(Math.abs(n)%60).padStart(2,'0'):''}`;
  const values=[`Montag ${clock(q.base*60).slice(0,5)}`,...r.map((v,i)=>shown>i?`${day(v.day)} ${v.time}`:'Tag und Zeit ?')];
  const names=['Abflug vor Ort','Abflug in UTC','Ankunft in UTC','Ankunft vor Ort'];
  let body=text(400,32,'Flugzeit auf einer gemeinsamen UTC-Zeitleiste addieren','text-anchor="middle" class="scene-title"');
  for(let i=0;i<4;i++){
    const xx=25+i*195;
    body+=`<rect x="${xx}" y="100" width="165" height="140" rx="12" fill="${i===Math.min(shown+1,3)?'#d8e9f8':'#f0f4f7'}" stroke="#9db3c4"/>`+
      text(xx+82.5,133,names[i],'text-anchor="middle" class="small-label"')+
      text(xx+82.5,172,values[i],'text-anchor="middle" class="small-label"')+
      text(xx+82.5,210,i===0?offset(q.origin):i===3?offset(q.target):'UTC±0','text-anchor="middle" class="small-label"');
    if(i<3)body+=arrow(xx+169,170,xx+190,170,'#336c96');
  }
  body+=text(400,290,`1 · Start-Offset abziehen    2 · Flugzeit +${Math.floor(q.duration/60)} h ${q.duration%60} min    3 · Ziel-Offset addieren`,'text-anchor="middle" class="small-label"')+
    text(400,334,'Beim Rechnen über Mitternacht den Wochentag mitführen.','text-anchor="middle"')+
    text(400,374,'Die Kästen zeigen Rechenschritte, keine massstäblichen Flugstrecken.','text-anchor="middle" class="small-label"');
  return svg('Vier beschriftete Zeitschritte vom örtlichen Abflug über UTC zur örtlichen Ankunft',body,405);
}
function explainDiagram(kind,labels) {
  if(kind==='mond')return svg('Vier unbeschriftete Mondpositionen zum Erklären',
    globe(55,210,32,'sonne','sun')+text(55,275,'Sonne','text-anchor="middle"')+arrow(100,210,175,210,'#c49b38')+
    '<circle cx="370" cy="210" r="125" fill="none" stroke="#bdc8d4"/>'+globe(370,210,35,'erde','earth',Math.PI)+text(370,270,'Erde','text-anchor="middle"')+
    [[245,210,'A', 'Neumond'],[370,85,'B','Halbmond'],[495,210,'C','Vollmond'],[370,335,'D','Halbmond']].map(([x,y,l,n],i)=>globe(x,y,18,'mond','moon'+i,Math.PI)+text(x,y+(i===3?47:-32),labels?n:l,'text-anchor="middle"')).join(''));
  if(kind==='gezeiten')return tideDiagram(175,true,labels);
  if(kind==='jahreszeiten')return svg('Erden A und B mit parallelen geneigten Achsen links und rechts der Sonne',
    globe(400,220,43,'sonne','sun')+text(400,300,'Sonne','text-anchor="middle"')+
    [[200,'A',0],[600,'B',Math.PI]].map(([x,l,light],i)=>globe(x,220,70,'erde','earth'+i,light)+line(x-36,303,x+36,137,'stroke="#172b42" stroke-width="4"')+text(x+42,125,'N')+text(x-49,329,'S')+text(x,363,labels?(i===0?'Nordsommer':'Nordwinter'):l,'text-anchor="middle"')).join(''));
  if(kind==='rotation')return svg('Beleuchtung der Erde und Rotation von West nach Ost',globe(65,210,36,'sonne','sun')+text(65,280,'Sonne','text-anchor="middle"')+[150,210,270].map(y=>arrow(115,y,245,y,'#c49b38')).join('')+globe(430,210,115,'erde','earth',Math.PI)+text(430,65,'N','text-anchor="middle"')+line(430,75,430,340,'stroke="#52647a" stroke-width="2"')+'<path d="M330 323 Q427 385 532 323" fill="none" stroke="#ac672e" stroke-width="3" marker-end="url(#arrow)"/>'+(labels?text(365,215,'Tag','fill="white" text-anchor="middle"')+text(488,215,'Nacht','fill="white" text-anchor="middle"')+text(430,409,'West nach Ost · 360° in rund 24 Stunden','text-anchor="middle"'):'') );
  return svg('Acht Planeten von innen nach aussen zum Benennen',globe(38,180,27,'sonne','sun')+text(38,250,'Sonne','text-anchor="middle"')+
    ['Merkur','Venus','Erde','Mars','Jupiter','Saturn','Uranus','Neptun'].map((n,i)=>{const x=115+i*88,r=i<4?15:27;return `<circle cx="${x}" cy="180" r="${r}" fill="${['#a4a2a0','#c4b088','#428bac','#b5633c','#c3a482','#ccbc92','#8cc3c9','#3466a5'][i]}"/>`+(i===5?`<ellipse cx="${x}" cy="180" rx="40" ry="11" fill="none" stroke="#a69877" stroke-width="5"/>`:'')+text(x,i%2?270:230,labels?n:String(i+1),'text-anchor="middle" class="small-label"');}).join('')+(labels?text(400,345,'Merkur – Mars: innen · Gürtel zwischen Mars und Jupiter · Jupiter – Neptun: aussen','text-anchor="middle" class="small-label"'):'') );
}
export function longitudeResult(a,b,baseSeconds) {
  const difference=b-a;return {arcminutes:Math.abs(difference),seconds:Math.abs(difference)*4,direction:difference>=0?'ost':'west',time:wrap(baseSeconds+difference*4,86400)};
}
export function seasonLabel(degrees) {
  return ['Juni-Sonnenwende','September-Tagundnachtgleiche','Dezember-Sonnenwende','März-Tagundnachtgleiche'][Math.round(wrap(degrees,360)/90)%4];
}
const clock = seconds => {const s=wrap(Math.round(seconds),86400);return [Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(x=>String(x).padStart(2,'0')).join(':');};
export function readClock(value,seconds=false) {
  const m=String(value).trim().match(seconds?/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/:/^(\d{1,2}):(\d{2})$/);
  if(!m||+m[1]>23||+m[2]>59||+(m[3]||0)>59)return NaN;
  return +m[1]*3600 + +m[2]*60 + +(m[3]||0);
}
const duration = m => `${Math.floor(m/60)} h ${Math.floor(m%60)} min${m%1?' 30 s':''}`;
const dayClock = absolute => ({day:Math.floor(absolute/1440),time:clock(absolute*60).slice(0,5)});
export function flightStages(base,origin,durationMinutes,target) {return [base-origin,base-origin+durationMinutes,base-origin+durationMinutes+target].map(dayClock);}
const num = s => /^-?\d+(?:[.,]\d+)?$/.test(String(s).trim()) ? Number(String(s).trim().replace(',','.')) : NaN;

export function renderEarthLab(topic,root,sub,api) {
  const {esc,shuffle,aufgabeHTML,grade,feedbackHTML,lockTask}=api;
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const route=ROUTES.find(r=>r[0]===sub)?.[0]||'';
  const link=id=>`#/t/${topic.id}/aktiv${id?'/'+id:''}`;
  const shell=(title,body)=>{
    root.innerHTML=`<section class="earth-lab"><div class="earth-lab__nav"><a class="link" href="${link('')}">Alle Bildtrainer</a><label>Übung wählen <select id="earth-nav"><option value="">Übersicht</option>${ROUTES.map(([id,name])=>`<option value="${id}" ${id===route?'selected':''}>${name}</option>`).join('')}</select></label></div><header class="card earth-lab__intro"><p class="eyebrow">Sonnensystem und Bewegungen der Erde</p><h2>${title}</h2></header>${body}</section>`;
    $('#earth-nav').addEventListener('change',e=>{location.hash=link(e.target.value)});
  };
  const scene=(title,markup)=>`<section class="card earth-model"><h3>${title}</h3><p class="earth-swipe small muted">Auf dem Handy: Schaubild bei Bedarf seitlich verschieben.</p>${markup}</section>`;
  const toggleLabels=callback=>{const el=$('#earth-labels');if(el)el.addEventListener('change',()=>callback(el.checked));};
  const labelsControl='<label class="earth-switch"><input type="checkbox" id="earth-labels" checked> Beschriftungen und Erklärung zeigen</label>';
  const modelNote='<p class="small muted">Vereinfachtes Lernmodell. Grössen und Abstände sind nicht massstabsgetreu.</p>';
  if(route==='tidenkurve') {
    api.renderTideTraining(root,{shell,topicId:topic.id});return;
  }
  if(route==='polar') {
    api.renderPolarSun(root,{shell,esc,topicId:topic.id});return;
  }
  if(route==='schulzeit') {
    api.renderSchoolTime(root,{shell,esc,topicId:topic.id});return;
  }
  if(route==='zeitmodell') {
    api.renderTimeModel(root,{shell,esc,topicId:topic.id});return;
  }
  if(route==='sonnensystem') {
    api.renderSolarSystem(root,{shell,esc,topicId:topic.id});return;
  }
  if(!route) {
    shell('Entdecken & üben',`<p class="lead">Erst beobachten, dann selbst erklären. Starte mit dem kurzen Lerncheck oder wähle einen Bildtrainer.</p><div class="earth-menu">${ROUTES.map(([id,name,desc,goal])=>`<a class="card earth-menu__card" href="${link(id)}"><span class="eyebrow">${goal}</span><h3>${name}</h3><p>${desc}</p></a>`).join('')}</div><div class="box box--merke"><strong>10 Minuten üben</strong><p>Ein Bild ohne Beschriftung erklären. Eine passende Aufgabe lösen. Den Zusammenhang am nächsten Tag nochmals aus dem Kopf erklären.</p></div>`);return;
  }
  if(route==='mond') {
    let angle=0,labels=true;
    shell('Mond bewegen',`<p>Sage zuerst voraus, welche Mondphase du sehen wirst. Bewege dann den Mond und vergleiche beide Ansichten.</p>${scene('Stellung und sichtbare Phase','<div id="moon-scene"></div>')}
      <div class="card earth-controls"><label for="moon-angle">Mondposition auf der Bahn</label><input id="moon-angle" type="range" min="0" max="360" step="15" value="0"><div class="earth-presets">${[[0,'Neumond'],[90,'zunehmender Halbmond'],[180,'Vollmond'],[270,'abnehmender Halbmond']].map(([a,n])=>`<button class="btn btn--ghost" data-angle="${a}">${n}</button>`).join('')}</div>${labelsControl}<p id="moon-output" role="status"></p><details><summary>Warum nicht jeden Monat eine Finsternis?</summary><p>Die Mondbahn ist etwa 5° gegen die Erdbahnebene geneigt. Meist verfehlen die Schatten Erde oder Mond. Sonnenfinsternis: Neumond und passende Ausrichtung. Mondfinsternis: Vollmond und passende Ausrichtung. Die flache Umlaufskizze zeigt diese Bahnneigung nicht.</p></details>${modelNote}</div>`);
    const draw=()=>{$('#moon-scene').innerHTML=moonDiagram(angle,labels);$('#moon-angle').value=angle;const m=moonState(angle);$('#moon-output').textContent=labels?`${m.name}: sichtbar beleuchtet sind etwa ${Math.round(m.fraction*100)} % der Mondscheibe. Ein Phasenzyklus dauert rund 29.5 Tage.`:'Erkläre ohne Beschriftungen: Was sieht eine Person auf der Erde, und warum?';};
    $('#moon-angle').addEventListener('input',e=>{angle=+e.target.value;draw()});$$('[data-angle]').forEach(b=>b.addEventListener('click',()=>{angle=+b.dataset.angle;draw()}));toggleLabels(v=>{labels=v;draw()});draw();return;
  }
  if(route==='gezeiten') {
    let minutes=0,spring=true,labels=true;
    shell('Gezeiten entdecken',`<p><a href="${link('tidenkurve')}">Beschriftete Gezeitenkurve, Springtide und Nipptide üben →</a></p><p>Verfolge den roten Küstenort und den roten Punkt auf der Kurve. Sage vor dem Weiterdrehen voraus: Steigt oder fällt das Wasser?</p>${scene('Ein Küstenort im Gezeitenmodell','<div id="tide-scene"></div>')}<div class="card earth-controls"><label for="tide-time">Zeit seit dem ersten Hochwasser (Start: Montag 06:30)</label><input type="range" id="tide-time" min="0" max="1490" step="2.5" value="0"><div class="earth-presets"><button class="btn btn--ghost" id="tide-quarter">Zum nächsten Hoch-/Niedrigwasser</button><button class="btn btn--ghost" id="tide-reset">Zum Start</button></div><label for="tide-kind">Stellung von Sonne und Mond</label><select id="tide-kind"><option value="spring">Springtide · Neu-/Vollmond · grösserer Tidenhub</option><option value="nipp">Nipptide · Halbmond · kleinerer Tidenhub</option></select>${labelsControl}<p id="tide-output" role="status"></p><p class="small">Modell mit zwei Hochwassern in 24 h 50 min: Das ist die Drehung des Ortes relativ zum weiterwandernden Mond. Die Erdrotation gegenüber der Sonne dauert rund 24 h. Örtliche Gezeiten können deutlich abweichen. Höhen der Kurve sind Modellwerte.</p></div>`);
    const draw=()=>{$('#tide-scene').innerHTML=tideDiagram(minutes,spring,labels);$('#tide-time').value=minutes;const s=tideState(minutes,spring),now=dayClock(390+minutes);$('#tide-output').textContent=`${now.day?'Dienstag':'Montag'} ${clock((390+minutes)*60)} · vergangen: ${duration(minutes)}${labels?' · '+s.label:''}`;};
    $('#tide-time').addEventListener('input',e=>{minutes=+e.target.value;draw()});$('#tide-quarter').addEventListener('click',()=>{minutes=minutes>=1490?0:Math.min(1490,minutes+372.5);draw()});$('#tide-reset').addEventListener('click',()=>{minutes=0;draw()});$('#tide-kind').addEventListener('change',e=>{spring=e.target.value==='spring';draw()});toggleLabels(v=>{labels=v;draw()});draw();return;
  }
  if(route==='jahreszeiten') {
    let angle=0,latitude=47,labels=true;
    shell('Jahreszeiten entdecken',`<p><a href="${link('polar')}">Wendekreise, Polarkreise und Polartag mit Gradangaben entdecken →</a></p><p>Bewege die Erde. Vergleiche anschliessend denselben Termin in der Schweiz, am Äquator, in der Arktis und auf der Südhalbkugel.</p>${scene('Umlauf und Sonnenstrahlen','<div id="season-scene"></div>')}<div class="card earth-controls"><label for="season-angle">Position auf der Umlaufbahn</label><input id="season-angle" type="range" min="0" max="360" step="15" value="0"><div class="earth-presets">${[[270,'21.3.'],[0,'21.6.'],[90,'23.9.'],[180,'22.12.']].map(([a,d])=>`<button class="btn btn--ghost" data-season="${a}">${d}</button>`).join('')}</div><label for="season-place">Ort vergleichen</label><select id="season-place"><option value="47">Schweiz · 47° N</option><option value="0">Äquator · 0°</option><option value="70">Arktis · 70° N</option><option value="-34">Südhalbkugel · 34° S</option></select>${labelsControl}<div id="season-output" role="status"></div><p class="small">Daten sind ungefähre Dossier-Merkdaten. Tageslänge und Sonnenhöhe sind geometrische Näherungen ohne atmosphärische Lichtbrechung. Bei den Sonnenwenden liegt der Zenit bei 23.5° N bzw. S, bei den Tagundnachtgleichen am Äquator.</p></div>`);
    const draw=()=>{$('#season-scene').innerHTML=seasonDiagram(angle,latitude,labels);$('#season-angle').value=angle;const s=seasonState(angle,latitude),special=wrap(angle,90)===0;$('#season-output').innerHTML=labels?`<p><strong>${special?seasonLabel(angle):'Zwischen zwei Merkterminen'}</strong></p><div class="earth-readings"><span>Tageslänge <strong>${rounded(s.daylight)} h</strong></span><span>Sonnenhöhe mittags <strong>${rounded(s.noon)}°</strong></span><span>Zenitbreite <strong>${rounded(Math.abs(s.declination))}° ${Math.abs(s.declination)<.01?'(Äquator)':s.declination>0?'N':'S'}</strong></span></div><p>${s.daylight===24?'Polartag: Die Sonne geht im Modell nicht unter.':s.daylight===0?'Polarnacht: Die Sonne steigt im Modell nicht über den Horizont.':latitude===0?'Am Äquator sind die Tage im geometrischen Modell ganzjährig etwa zwölf Stunden lang.':s.declination*latitude>0?'Die gewählte Halbkugel ist zur Sonne geneigt: längere Tage und höherer Sonnenstand.':Math.abs(s.declination)<.01?'Tagundnachtgleiche: geometrisch ungefähr zwölf Stunden Tag und Nacht.':'Die gewählte Halbkugel ist von der Sonne weg geneigt: kürzere Tage und tieferer Sonnenstand.'}</p>`:'<p>Beschreibe ohne Lösungshinweise: Welche Halbkugel ist zur Sonne geneigt? Was folgt daraus für Sonnenhöhe und Tageslänge?</p>';};
    $('#season-angle').addEventListener('input',e=>{angle=+e.target.value;draw()});$$('[data-season]').forEach(b=>b.addEventListener('click',()=>{angle=+b.dataset.season;draw()}));$('#season-place').addEventListener('change',e=>{latitude=+e.target.value;draw()});toggleLabels(v=>{labels=v;draw()});draw();return;
  }
  if(route==='planeten') {
    const correct=['Merkur','Venus','Erde','Mars','Jupiter','Saturn','Uranus','Neptun'];let order=shuffle(correct),checked=false;
    // Guarantee a genuine sorting task, including with deterministic random sources.
    if(order.every((v,i)=>v===correct[i]))order.reverse();
    const draw=()=>{
      shell('Sonnensystem ordnen',`<p>Die Sonne steht am Anfang. Verschiebe die Planeten mit den beiden Tasten. Die Liste läuft von sonnennah nach sonnenfern.</p><div class="card earth-controls"><ol class="planet-order">${order.map((name,i)=>`<li><span class="planet-dot planet-dot--${correct.indexOf(name)}" aria-hidden="true"></span><strong>${i+1}. ${name}</strong><div><button type="button" class="btn btn--ghost" data-move="${i}" data-delta="-1" aria-label="${name} näher zur Sonne" ${i===0?'disabled':''}>Näher</button><button type="button" class="btn btn--ghost" data-move="${i}" data-delta="1" aria-label="${name} weiter von der Sonne" ${i===7?'disabled':''}>Weiter</button></div></li>`).join('')}</ol><button class="btn" id="planet-check">Reihenfolge prüfen</button><p role="status" id="planet-feedback">${checked?'Die Reihenfolge wurde verändert. Prüfe nochmals.':''}</p><details><summary>Hilfe: ein Merksatz</summary><p>Mein Vater erklärt mir jeden Sonntag unseren Nachthimmel.</p></details></div><details class="card earth-model"><summary>Nach dem Versuch: beschriftetes Lernbild vergleichen</summary><img class="earth-reference" src="content/img/erde-realistisch/karte-01.webp" alt="Beschriftete Planetenanordnung mit Asteroidengürtel"></details><section class="card earth-controls"><h3>Begriffe unterscheiden</h3><p>Ordne die Beschreibungen zu. Erst alle auswählen, dann prüfen.</p><div id="planet-terms"></div><button class="btn btn--ghost" id="terms-check">Zuordnung prüfen</button><p role="status" id="terms-feedback"></p></section>`);
      $$('[data-move]').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.move,j=i+ +b.dataset.delta;if(j<0||j>=order.length)return;[order[i],order[j]]=[order[j],order[i]];checked=true;draw();$(`[data-move="${j}"][data-delta="${b.dataset.delta}"]`)?.focus()}));
      $('#planet-check').addEventListener('click',()=>{const n=order.filter((v,i)=>v===correct[i]).length;$('#planet-feedback').textContent=n===8?'Alle acht stimmen. Merkur bis Mars sind innere Gesteinsplaneten. Der Haupt-Asteroidengürtel liegt zwischen Mars und Jupiter; danach folgen die äusseren Riesenplaneten.':`${n} von 8 Positionen stimmen. Überlege die Reihenfolge nochmals oder nutze den Merksatz.`;});
      const pairs=[['Erzeugt selbst Licht und Wärme','Stern'],['Umkreist einen Planeten und reflektiert Licht','Mond'],['Meist felsiger oder metallreicher kleiner Sonnenbegleiter','Asteroid'],['Eis- und staubreicher Körper; nahe der Sonne oft Schweife','Komet'],['Leuchterscheinung beim Atmosphäreneintritt','Meteor'],['Gesteinsrest nach dem Atmosphäreneintritt am Boden','Meteorit']];
      const opts=shuffle(pairs.map(p=>p[1]));$('#planet-terms').innerHTML=pairs.map(([a],i)=>`<label class="earth-match">${a}<select data-term="${i}"><option value="">Bitte wählen</option>${opts.map(o=>`<option>${o}</option>`).join('')}</select></label>`).join('');
      $('#terms-check').addEventListener('click',()=>{const inputs=$$('[data-term]');if(inputs.some(e=>!e.value)){$('#terms-feedback').textContent='Ordne zuerst alle sechs Beschreibungen zu.';return;}const n=inputs.filter((e,i)=>e.value===pairs[i][1]).length;$('#terms-feedback').innerHTML=`${n} von 6 stimmen.${n<6?'<br>'+pairs.filter((p,i)=>inputs[i].value!==p[1]).map(p=>esc(p[0]+' → '+p[1])).join('<br>'):' Du kannst die Begriffe jetzt mit einem eigenen Beispiel erklären.'}`;});
    };draw();return;
  }
  if(route==='zeit') {
    let mode='ort',example=0,step=0,finished=false;
    const local=[
      {a:555,b:885,base:47400,label:'A: 9°15′ E · B: 14°45′ E · In A: 13:10:00 wahre Ortszeit'},
      {a:555,b:-90,base:47400,label:'A: 9°15′ E · B: 1°30′ W · In A: 13:10:00 wahre Ortszeit'},
      {a:513,b:483,base:43200,label:'A (Zürich): 8°33′ E · B (Aarau): 8°03′ E · In A: 12:00:00 wahre Ortszeit'},
      {a:-150,b:225,base:35100,label:'A: 2°30′ W · B: 3°45′ E · In A: 09:45:00 wahre Ortszeit'},
      ...SCHOOL_TIME_PAIRS.map(q=>({...q,base:43200,label:`Schulaufgabe ${q.task}: A ${q.aName} → B ${q.bName}. ${q.coords}. Für den letzten Rechenschritt nehmen wir an: In A ist es 12:00:00 wahre Ortszeit.`})),
    ];
    const flights=[
      {base:1060,origin:60,duration:615,target:540,label:'Abflug: Montag 17:40 · Zürich UTC+1 · Flugzeit: 10 h 15 min · Ziel: UTC+9'},
      {base:755,origin:60,duration:430,target:330,label:'Abflug: Montag 12:35 · Zürich UTC+1 · Flugzeit: 7 h 10 min · Ziel: UTC+5:30'},
      {base:540,origin:120,duration:300,target:-240,label:'Abflug: Montag 09:00 · Start UTC+2 · Flugzeit: 5 h · Ziel: UTC−4'},
      {base:120,origin:540,duration:420,target:60,label:'Abflug: Montag 02:00 · Start UTC+9 · Flugzeit: 7 h · Ziel: UTC+1'},
    ];
    const draw=()=>{
      const q=(mode==='ort'?local:flights)[example],r=mode==='ort'?longitudeResult(q.a,q.b,q.base):flightStages(q.base,q.origin,q.duration,q.target);
      const prompts=mode==='ort'?['1. Wie gross ist der Längenabstand in Bogenminuten?','2. Wie gross ist der Zeitunterschied in Sekunden?','3. Liegt B östlicher oder westlicher als A?','4. Welche wahre Ortszeit hat B gleichzeitig?']:['1. Abflug in UTC umrechnen: Uhrzeit und Tag?','2. Flugzeit addieren: Ankunft in UTC, Uhrzeit und Tag?','3. Ziel-Offset anwenden: örtliche Ankunftszeit und Tag?'];
      const hints=mode==='ort'?['Wandle Grad in Bogenminuten um: 1° = 60′. Bei E und W liegen die Orte auf verschiedenen Seiten des Nullmeridians.','Multipliziere den Abstand in Bogenminuten mit 4 Sekunden.','Östlich ist die wahre Ortszeit voraus, westlich zurück.','Addiere die Zeitdifferenz für Osten, subtrahiere sie für Westen. Achte auf Sekunden.']:['UTC = örtliche Uhrzeit minus UTC-Offset. Beachte einen möglichen Tageswechsel.','Rechne die Flugzeit zur UTC-Abflugzeit dazu.','Örtliche Zielzeit = UTC-Ankunftszeit plus Ziel-Offset.'];
      const entry=mode==='ort'&&step===2?'<label for="time-answer">Lage von B</label><select id="time-answer"><option value="">Bitte wählen</option><option value="ost">östlicher · Zeit addieren</option><option value="west">westlicher · Zeit subtrahieren</option></select>':`<label for="time-answer">${mode==='ort'&&step<2?(step===0?'Abstand in Bogenminuten (′)':'Zeitunterschied in Sekunden'):'Uhrzeit '+(mode==='ort'?'HH:MM:SS':'HH:MM')}</label><input id="time-answer" type="text" autocomplete="off" ${mode==='ort'&&step<2?'inputmode="decimal"':''}>${mode==='zone'?'<label for="time-day">Wochentag</label><select id="time-day"><option value="">Bitte wählen</option><option value="-1">Sonntag (Vortag)</option><option value="0">Montag</option><option value="1">Dienstag</option><option value="2">Mittwoch</option></select>':''}`;
      const result=mode==='ort'?`Abstand: ${r.arcminutes}′ → ${r.seconds} s Zeitunterschied. B liegt ${r.direction==='ost'?'östlicher: addieren':'westlicher: subtrahieren'}. Ergebnis: ${clock(r.time)} wahre Ortszeit.`:r.map((v,i)=>`${['Abflug UTC','Ankunft UTC','Ankunft am Ziel'][i]}: ${['Sonntag','Montag','Dienstag','Mittwoch'][v.day+1]} ${v.time}`).join('<br>');
      shell('Zeittrainer',`<div class="card earth-controls"><div class="earth-presets"><button class="btn ${mode==='ort'?'':'btn--ghost'}" id="time-local" aria-pressed="${mode==='ort'}">Wahre Ortszeit</button><button class="btn ${mode==='zone'?'':'btn--ghost'}" id="time-zone" aria-pressed="${mode==='zone'}">Zeitzonen und Flugzeit</button></div><p>${mode==='ort'?'Hier rechnest du mit geografischen Längen und Sonnenzeit. Die gesetzliche Schweizer Uhrzeit spielt in diesen Aufgaben keine Rolle.':'Hier rechnest du mit den ausdrücklich angegebenen UTC-Offsets. Geografische Längen brauchst du nicht.'}</p><label for="time-example">Aufgabe wählen</label><select id="time-example">${(mode==='ort'?local:flights).map((v,i)=>`<option value="${i}" ${i===example?'selected':''}>${v.task?'Schulaufgabe '+v.task+': '+v.aName+' – '+v.bName:'Beispiel '+(i+1)}</option>`).join('')}</select><p><a href="${link('schulzeit')}">Karte, Gradnetz und Sommerzeit üben →</a></p><p class="box box--merke"><strong>${q.label}</strong></p>${q.task?'<p class="small">Nur die Länge E/W zählt für die Ortszeit. Die Breite N/S brauchst du hier nicht. Das Schulblatt verlangt die Zeitdifferenz; die Uhrzeit in Schritt 4 ist eine zusätzliche Übung.</p>':''}${timePracticeSketch(q,mode,step,finished)}${finished?`<h3>Alle Schritte geschafft</h3><p>${result}</p><p>Erkläre den Rechenweg noch einmal ohne Vorlage.</p><button class="btn" id="time-new">Nächstes Beispiel</button>`:`<p class="eyebrow">Schritt ${step+1} von ${prompts.length}</p><h3>${prompts[step]}</h3><div class="earth-entry">${entry}</div><div class="earth-presets"><button class="btn" id="time-check">Schritt prüfen</button><button class="btn btn--ghost" id="time-hint">Tipp zeigen</button><button class="btn" id="time-next" hidden>${step===prompts.length-1?'Rechenweg ansehen':'Nächster Schritt'}</button></div><p id="time-feedback" role="status"></p><p id="time-help" class="box box--tipp" hidden>${hints[step]}</p>`}<details><summary>Die beiden Regeln unterscheiden</summary><p><strong>Ortszeit:</strong> 15° = 1 h · 1° = 4 min · 1′ = 4 s. Osten voraus, Westen zurück.</p><p><strong>Zonenzeit:</strong> erst auf UTC umrechnen, dann Flugzeit addieren, dann Ziel-Offset anwenden. Datum mitführen. MEZ: UTC+1, MESZ: UTC+2. An der Datumsgrenze gilt beim Überqueren nach Osten: Datum −1 Tag; nach Westen: +1 Tag.</p></details></div>`);
      for(const m of ['ort','zone'])$(m==='ort'?'#time-local':'#time-zone').addEventListener('click',()=>{mode=m;example=0;step=0;finished=false;draw()});
      $('#time-example').addEventListener('change',e=>{example=Number(e.target.value);step=0;finished=false;draw()});
      if(finished){$('#time-new').addEventListener('click',()=>{example=(example+1)%(mode==='ort'?local.length:flights.length);step=0;finished=false;draw()});return;}
      $('#time-hint').addEventListener('click',()=>{$('#time-help').hidden=false});
      $('#time-check').addEventListener('click',()=>{
        if($('#time-check').disabled)return;
        const value=$('#time-answer').value.trim();let valid=false,good=false;
        if(mode==='ort'){
          if(step<2){const v=num(value);valid=Number.isFinite(v);good=v===(step===0?r.arcminutes:r.seconds);}
          else if(step===2){valid=['ost','west'].includes(value);good=value===r.direction;}
          else{const v=readClock(value,true);valid=Number.isFinite(v);good=v===r.time;}
        } else {
          valid=Number.isFinite(readClock(value))&&$('#time-day').value!=='';
          good=value===r[step].time&&+$('#time-day').value===r[step].day;
          // Accept single-digit hour as well as 09:00.
          good=valid&&readClock(value)===readClock(r[step].time)&&+$('#time-day').value===r[step].day;
        }
        $('#time-feedback').textContent=!valid?'Gib eine gültige Antwort ein'+(mode==='zone'?' und wähle den Wochentag.':'.'):good?'Richtig. Erkläre kurz, warum dieser Schritt stimmt.':'Noch nicht. Nutze den Tipp und versuche diesen Schritt nochmals.';
        if(good){$('#time-check').disabled=true;$('#time-answer').disabled=true;if($('#time-day'))$('#time-day').disabled=true;$('#time-next').hidden=false;}
      });
      $('#time-next').addEventListener('click',()=>{if(!$('#time-check').disabled)return;if(step===prompts.length-1)finished=true;else step++;draw()});
      $('#time-answer').addEventListener('keydown',e=>{if(e.key==='Enter')$('#time-check').click()});
    };draw();return;
  }
  if(route==='erklaeren') {
    let index=0,revealed=false;
    const draw=()=>{
      const card=topic.aktiv.erklaeren[index];
      shell('Erkläre das Bild in etwa 30 Sekunden',`<div class="card earth-controls"><label for="explain-pick">Lernziel wählen</label><select id="explain-pick">${topic.aktiv.erklaeren.map((c,i)=>`<option value="${i}" ${i===index?'selected':''}>${c.lernziel}. ${esc(c.titel)}</option>`).join('')}</select><h3>${esc(card.titel)}</h3><p>${esc(card.frage)}</p><p class="small">Sprich frei oder zeichne auf Papier. Du kannst deine Erklärung auch hier notieren.</p><div id="explain-scene">${explainDiagram(card.szene,false)}</div><details><summary>Drei Hilfswörter</summary><p>${card.woerter.map(esc).join(' · ')}</p></details><label for="explain-notes">Meine Erklärung (freiwillig)</label><textarea id="explain-notes" rows="4" placeholder="Ich erkläre das so …"></textarea><button class="btn" id="explain-reveal">Mit Mustererklärung vergleichen</button><section id="explain-solution" hidden><h3>Mustererklärung</h3><p>${esc(card.muster)}</p><fieldset><legend>Prüfe deine eigene Erklärung</legend>${card.kriterien.map((c,i)=>`<label class="earth-switch"><input type="checkbox" data-self="${i}"> ${esc(c)}</label>`).join('')}</fieldset><p class="small">Das ist deine Selbsteinschätzung. Deine Erklärung wird nicht automatisch bewertet oder gespeichert. Erkläre fehlende Punkte nochmals mit eigenen Worten.</p></section><button class="btn btn--ghost" id="explain-next">Nächstes Bild</button></div>`);
      $('#explain-pick').addEventListener('change',e=>{index=+e.target.value;revealed=false;draw()});
      $('#explain-reveal').addEventListener('click',()=>{revealed=!revealed;$('#explain-solution').hidden=!revealed;$('#explain-scene').innerHTML=explainDiagram(card.szene,revealed);$('#explain-reveal').textContent=revealed?'Mustererklärung zudecken':'Mit Mustererklärung vergleichen';});
      $('#explain-next').addEventListener('click',()=>{index=(index+1)%topic.aktiv.erklaeren.length;revealed=false;draw()});
    };draw();return;
  }
  // Short diagnostic and misconception practice reuse the site's existing task grading.
  const diagnostic=route==='startcheck';
  const tasks=diagnostic?topic.aktiv.startcheck:shuffle(topic.aktiv.fehler);
  let i=0,results=[];
  const draw=()=>{
    const task=tasks[i];
    if(!task){
      shell(diagnostic?'Dein nächster Übungsschritt':'Fehler verbessert',`<section class="card earth-controls"><h3>${results.filter(r=>r.ok).length} von ${tasks.length} Aufgaben richtig</h3>${diagnostic?`<p>Zwei Aufgaben pro Lernziel sind eine kurze Standortbestimmung. Sie zeigen noch nicht, ob du das ganze Lernziel sicher beherrschst.</p><div class="earth-menu">${topic.lernziele.map(z=>{const n=results.filter(r=>r.goal===z.id&&r.ok).length;return `<div class="card"><h4>${esc(z.kurz)}</h4><p>${n}/2 richtig · ${n===2?'Heute beide geschafft. Später ohne Vorlage nochmals prüfen.':'Diesen Zusammenhang nochmals üben.'}</p><a class="btn btn--ghost" href="${link(GOAL_ROUTE[z.id])}">Passenden Bildtrainer öffnen</a></div>`;}).join('')}</div>`:'<p>Formuliere jetzt eine der korrigierten Aussagen aus dem Kopf. Bei einer Wiederholung sind die Aufgaben neu gemischt.</p>'}<div class="earth-presets"><button class="btn" id="quiz-again">Noch einmal üben</button><a class="btn btn--ghost" href="${link('erklaeren')}">Ein Bild selbst erklären</a></div></section>`);
      $('#quiz-again').addEventListener('click',()=>{i=0;results=[];if(!diagnostic)tasks.splice(0,tasks.length,...shuffle(topic.aktiv.fehler));draw()});return;
    }
    shell(diagnostic?'Kurzer Startcheck':'Finde und verbessere den Fehler',`<p>${diagnostic?'Antworte ohne Unterlagen. Lies nach jeder Antwort die Erklärung.':'Lies die falsche Aussage. Formuliere zuerst selbst eine Korrektur, dann wähle die passende Erklärung.'}</p><p class="eyebrow">Aufgabe ${i+1} von ${tasks.length} · Lernziel ${esc(task.lernziel)}</p>${aufgabeHTML(task,{nr:i+1,showPoints:false})}<p id="quiz-message" role="status"></p><div class="earth-presets"><button class="btn" id="quiz-check">Antwort prüfen</button><button class="btn" id="quiz-next" hidden>${i===tasks.length-1?'Auswertung ansehen':'Nächste Aufgabe'}</button></div>`);
    $('#quiz-check').addEventListener('click',()=>{
      if($('#quiz-check').disabled)return;const el=$('[data-task]');
      const missing=task.typ==='mc'?!el.querySelector('input:checked'):!Number.isFinite(num(el.querySelector('[data-in]').value));
      if(missing){$('#quiz-message').textContent=task.typ==='mc'?'Wähle zuerst eine Antwort.':'Gib eine gültige Zahl ein.';return;}
      const g=grade(task,el);results.push({goal:task.lernziel,ok:g.ok});lockTask(el);const fb=el.querySelector('.task__fb');fb.innerHTML=feedbackHTML(task,g);fb.hidden=false;fb.setAttribute('role','status');$('#quiz-check').disabled=true;$('#quiz-next').hidden=false;$('#quiz-message').textContent='';
    });
    $('#quiz-next').addEventListener('click',()=>{if(!$('#quiz-check').disabled)return;i++;draw()});
  };draw();
}
