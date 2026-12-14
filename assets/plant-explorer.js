/* Plant Explorer: deliberately qualitative classroom models, not biological predictions. */
export const TOPIC="bio-wachstum-pflanzen";
export const LABS=[["photo","Fotosynthese"],["osmosis","Osmose"],["water","Wassertransport"],["growth","Pflanzenwachstum"]];
const levels=["kein","niedrig","mittel","hoch"];
const valid=x=>Number.isInteger(x)&&x>=0&&x<=3;
const inputs=(x,keys)=>!!x&&keys.every(k=>valid(x[k]));
export function photoState(x){
 if(!inputs(x,["light","water","co2"]))return null;
 const rate=Math.min(x.light,x.water,x.co2);
 return {rate,limiting:["light","water","co2"].filter(k=>x[k]===rate),respiration:true};
}
export function osmosisState(left,right){
 if(!valid(left)||!valid(right))return null;
 return {direction:left===right?"none":left<right?"right":"left",difference:Math.abs(left-right)};
}
export function waterState(x){
 if(!inputs(x,["soil","stomata","dryness"]))return null;
 const demand=Math.min(x.stomata,x.dryness);
 return {demand,transport:Math.min(x.soil,demand),shortage:demand>x.soil};
}
export function growthState(x,days){
 if(!inputs(x,["light","water","co2","nutrients"])||!Number.isInteger(days)||days<0||days>14)return null;
 const potential=Math.min(x.light,x.water,x.co2,x.nutrients);
 return {potential,points:potential*days,series:Array.from({length:days+1},(_,i)=>potential*i)};
}
const DEFAULTS={photo:{light:3,water:3,co2:3},osmosis:{left:1,right:3},water:{soil:3,stomata:3,dryness:2},growth:{light:3,water:1,co2:3,nutrients:3,days:7}};
const A={light:3,water:3,co2:3,nutrients:3};
const q=(goal,prompt,state,options,answer,explain)=>({goal,prompt,state,options,answer,explain});
export const BANK={
 photo:[
 q("7","Welche Ressource begrenzt in der Ausgangslage die Fotosynthese?",{light:1,water:3,co2:3},["Licht","Wasser","CO₂"],0,"Im Modell begrenzt der knappste Faktor die Fotosynthese."),
 q("7","Was geschieht ohne Licht mit der Fotosynthese?",{light:0,water:3,co2:3},["Sie läuft unverändert.","Sie kommt zum Stillstand.","Sie erzeugt mehr Licht."],1,"Ohne Lichtenergie läuft die lichtabhängige Fotosynthese nicht."),
 q("7","Welche Stoffe werden bei der Fotosynthese gebildet?",DEFAULTS.photo,["Glukose und Sauerstoff","Wasser und CO₂","Mineralstoffe und Stickstoff"],0,"Mit Licht entsteht aus CO₂ und Wasser Glukose und Sauerstoff."),
 q("8","Welche Energieumwandlung beschreibt die Fotosynthese?",DEFAULTS.photo,["Chemische Energie wird zu Licht.","Lichtenergie wird in chemische Energie überführt.","Energie entsteht aus dem Nichts."],1,"Lichtenergie wird in organischen Stoffen gespeichert."),
 q("10","Was läuft in lebenden Pflanzenzellen auch nachts weiter?",{light:0,water:3,co2:3},["Zellatmung","Fotosynthese ohne Licht","Keine Stoffwechselreaktion"],0,"Die Zellatmung läuft Tag und Nacht weiter.")
 ],
 osmosis:[
 q("3","Auf welche Seite bewegt sich Wasser netto zu Beginn?",{left:0,right:3},["Links","Rechts","Keine bevorzugte Richtung"],1,"Bei gleichem Druck bewegt sich Wasser netto zur Seite mit mehr nicht passierbarem gelöstem Stoff."),
 q("3","Auf welche Seite bewegt sich Wasser netto zu Beginn?",{left:3,right:1},["Links","Rechts","Keine bevorzugte Richtung"],0,"Links ist die Konzentration des gelösten Stoffs höher."),
 q("3","Was passiert bei gleicher Konzentration und gleichem Druck?",{left:2,right:2},["Alles Wasser wandert nach links.","Alles Wasser wandert nach rechts.","Kein Netto-Wassertransport"],2,"Wasser bewegt sich in beide Richtungen; die Nettobewegung ist null."),
 q("3","Welche Teilchen können die Modellmembran passieren?",DEFAULTS.osmosis,["Nur die gelösten Stoffe","Wasser","Weder Wasser noch gelöste Stoffe"],1,"Die Membran ist für Wasser, nicht für den gezeigten gelösten Stoff durchlässig."),
 q("3","Warum wird gesalzener Salat schlaff?",{left:1,right:3},["Wasser verlässt die Zellen.","Die Zellen erzeugen Salz.","Die Zellen nehmen netto Wasser auf."],0,"Die höhere Konzentration ausserhalb der Zellen begünstigt Wasserabgabe; der Turgor sinkt.")
 ],
 water:[
 q("14","Welche Struktur leitet Wasser und Mineralstoffe nach oben?",DEFAULTS.water,["Xylem","Phloem","Chlorophyll"],0,"Das Xylem leitet Wasser und Mineralstoffe."),
 q("14","Wo wird Wasser vorwiegend aufgenommen?",DEFAULTS.water,["In der Blüte","An den Wurzelhaaren","An der Kutikula"],1,"Wurzelhaare vergrössern die Aufnahmefläche."),
 q("14","Was treibt den Transpirationszug an?",DEFAULTS.water,["Zuckerbildung im Boden","Verdunstung an den Blättern","Die Erdrotation"],1,"Verdunstung an den Blättern erzeugt Zug in der zusammenhängenden Wassersäule."),
 q("14","Was zeigt die Ausgangslage bei trockenem Boden und hoher Verdunstungsnachfrage?",{soil:1,stomata:3,dryness:3},["Wasserangebot reicht im Modell nicht aus.","Wasserangebot ist unbegrenzt.","Es gibt keine Verdunstung."],0,"Das modellierte Wasserangebot liegt unter der Nachfrage."),
 q("4","Was bewirkt das Schliessen der Spaltöffnungen?",{soil:1,stomata:0,dryness:3},["Mehr CO₂-Aufnahme und mehr Verdunstung","Weniger Verdunstung und weniger CO₂-Aufnahme","Keinen Einfluss auf Gasaustausch"],1,"Geschlossene Spaltöffnungen vermindern den Gas- und Wasserdampfaustausch.")
 ],
 growth:[
 q("7","Welche Pflanze erreicht nach sieben Modelltagen mehr Zuwachspunkte?",{...A,light:1,days:7},["A","B","Beide gleich"],0,"Bei B begrenzt das geringe Lichtangebot den modellierten Zuwachs."),
 q("7","Was passiert im Modell, wenn B bei sonst gleichen Bedingungen mehr Wasser erhält?",{...A,water:1,days:7},["Der modellierte Zuwachs steigt bis ein anderer Faktor begrenzt.","Der Zuwachs muss sinken.","Wasser spielt keine Rolle."],0,"Wasser ist in dieser Ausgangslage der knappste Faktor."),
 q("7","Was ergibt der Vergleich bei identischen Bedingungen?",{...A,days:7},["A wächst im Modell schneller.","B wächst im Modell schneller.","Beide erreichen gleich viele Punkte."],2,"Das Modell ist deterministisch und verwendet für beide Pflanzen dieselbe Regel."),
 q("9","Welchen Rohstoff nimmt die Pflanze für den Aufbau organischer Stoffe aus der Luft auf?",{...A,co2:1,days:7},["CO₂","Glukose","Cellulose"],0,"Pflanzen bauen mit Licht organische Stoffe aus CO₂ und Wasser auf."),
 q("11","Wofür kann eine Pflanze die gebildete Glukose verwenden?",{...A,days:7},["Nur zum Verdunsten","Zum Aufbau von Cellulose und als Energielieferant","Nur zur Bildung von Sauerstoff"],1,"Glukose kann u. a. zur Bildung von Cellulose, als Energiespeicher oder zur Zellatmung dienen.")
 ]
};
export function makePlantMissions(mode,rng=Math.random){
 const out=(BANK[mode]??[]).map(m=>({...m,state:{...m.state},options:[...m.options]}));
 for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}
 return out;
}
export function recordPlant(history,attempts,t=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:TOPIC,mode:"plant",total:5,attempts,correct:5}].slice(-100);
}
const labels={light:"Licht",water:"Wasser",co2:"CO₂",nutrients:"Mineralstoffe",soil:"Wasser im Boden",stomata:"Öffnung der Spaltöffnungen",dryness:"Trockenheit der Luft",left:"Gelöster Stoff links",right:"Gelöster Stoff rechts"};
function photoSVG(s){
 return '<svg viewBox="0 0 340 190" role="img" aria-label="Licht, Wasser und CO₂ gelangen zur Pflanze; Glukose und Sauerstoff sind Produkte."><rect width="340" height="190" rx="12" class="pl-bg"/><circle cx="45" cy="42" r="22" fill="#e5aa35"/><path d="M64 59 L128 92" stroke="#e5aa35" stroke-width="3" stroke-dasharray="5 4"/><path d="M165 168V83 M165 111Q83 58 99 115Q127 143 165 111 M165 89Q242 28 238 90Q203 120 165 89" stroke="#347b46" stroke-width="6" fill="#82b876"/><g font-size="12" fill="currentColor"><text x="8" y="80">Licht</text><text x="9" y="145">H₂O →</text><text x="8" y="113">CO₂ →</text><text x="240" y="114">→ O₂</text><text x="223" y="147">Glukose</text></g><rect x="92" y="174" width="150" height="8" rx="4" fill="#789486" opacity=".25"/><rect x="92" y="174" width="'+s.rate*50+'" height="8" rx="4" fill="#16834d"/></svg>';
}
function osmosisSVG(s,left,right){
 const dots=(n,x)=>Array.from({length:n*4},(_,i)=>'<circle cx="'+(x+15+(i%4)*21)+'" cy="'+(42+Math.floor(i/4)*24)+'" r="5" fill="#b27737"/>').join("");
 return '<svg viewBox="0 0 340 180" role="img" aria-label="Zwei wässrige Lösungen, getrennt durch eine wasserdurchlässige Membran."><rect width="340" height="180" rx="12" class="pl-bg"/><rect x="22" y="25" width="296" height="117" rx="8" fill="#80b8df" opacity=".35" stroke="#5595bc"/><line x1="170" y1="22" x2="170" y2="145" stroke="currentColor" stroke-width="4" stroke-dasharray="5 5"/>'+dots(left,40)+dots(right,192)+'<g stroke="#236cb0" fill="none" stroke-width="3">'+(s.direction==="right"?'<path d="M135 125H205l-10 -7m10 7l-10 7"/>':s.direction==="left"?'<path d="M205 125H135l10 -7m-10 7l10 7"/>':'<path d="M135 119H205m-8 -5l8 5 -8 5 M205 132H135m8 -5l-8 5 8 5"/>')+'</g><g fill="currentColor" text-anchor="middle" font-size="12"><text x="96" y="161">Links</text><text x="244" y="161">Rechts</text><text x="170" y="15">Membran</text></g></svg>';
}
function waterSVG(s){
 return '<svg viewBox="0 0 340 210" role="img" aria-label="Wasserweg vom Boden über Wurzelhaare und Xylem bis zum Blatt und in die Luft."><rect width="340" height="210" rx="12" class="pl-bg"/><rect x="0" y="165" width="340" height="45" fill="#97764f" opacity=".45"/><path d="M170 180L133 198M170 180L203 197M170 180V60" stroke="#477c47" stroke-width="12" fill="none"/><path d="M170 85Q90 25 75 85Q115 118 170 85 M170 61Q238 0 263 55Q225 93 170 61" fill="#79b575" stroke="#477c47"/><path d="M170 180V70l-7 12m7 -12l7 12" fill="none" stroke="#3c9bdd" stroke-width="'+(1+s.transport*1.4)+'" opacity="'+(s.transport?1:.3)+'"/><path d="M242 40V10l-6 10m6 -10l6 10" stroke="#3c9bdd" fill="none" stroke-width="2" opacity="'+(s.demand?1:.2)+'"/><g font-size="12" fill="currentColor"><text x="10" y="192">Boden → Wurzelhaare</text><text x="188" y="135">Xylem</text><text x="10" y="46">Blatt</text><text x="258" y="23">Luft</text></g></svg>';
}
function growthSVG(a,b,days){
 const line=(s)=>s.series.map((v,i)=>(35+i/14*280)+','+(135-v/42*108)).join(" ");
 return '<svg viewBox="0 0 340 170" role="img" aria-label="Vergleich der modellierten Zuwachspunkte von Pflanze A und B über die gewählten Tage."><rect width="340" height="170" rx="12" class="pl-bg"/><path d="M35 20V135H320" stroke="currentColor" opacity=".5" fill="none"/><polyline points="'+line(a)+'" stroke="#267e46" stroke-width="3" fill="none"/><polyline points="'+line(b)+'" stroke="#367bcc" stroke-width="3" stroke-dasharray="6 3" fill="none"/><g font-size="11" fill="currentColor"><text x="8" y="24">42</text><text x="15" y="140">0</text><text x="35" y="151">0</text><text x="170" y="151">7</text><text x="305" y="151">14</text><text x="256" y="165">Tage</text></g><circle cx="'+(35+days/14*280)+'" cy="'+(135-a.points/42*108)+'" r="4" fill="#267e46"/><circle cx="'+(35+days/14*280)+'" cy="'+(135-b.points/42*108)+'" r="4" fill="#367bcc"/></svg>';
}
export function renderPlant(root,{esc,store,initial}){
 document.title="Pflanzenlabor · Learn";
 let mode=LABS.some(x=>x[0]===initial)?initial:"photo",state={...DEFAULTS[mode]},free=true,round=[],index=0,attempts=0,feedback="",chosen=null,done=false;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Science Explorer</p><h1>Pflanzenlabor</h1><p class="hero-banner__lead">Licht, Wasser und Stofftransport selbst untersuchen.</p></div></header><div id="pl-main"></div>';
 const body=root.querySelector("#pl-main");
 const reset=()=>{state={...(free?DEFAULTS[mode]:round[index].state)};feedback="";chosen=null;done=false;};
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 const controls=()=>Object.keys(state).filter(k=>k!=="days").map(k=>'<label class="pl-control"><span>'+esc(labels[k])+'</span><select data-pl-input="'+k+'">'+levels.map((label,i)=>'<option value="'+i+'" '+(state[k]===i?"selected":"")+'>'+label+'</option>').join("")+'</select></label>').join("");
 function model(){
  if(mode==="photo"){const s=photoState(state);return photoSVG(s)+'<p><strong>Fotosynthese im Modell: '+["keine","gering","mittel","hoch"][s.rate]+'</strong></p><p>Knappster Faktor: '+s.limiting.map(k=>labels[k]).join(", ")+'. Zellatmung läuft bei lebenden Zellen auch ohne Licht.</p><p>6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ (mit Lichtenergie)</p>';}
  if(mode==="osmosis"){const s=osmosisState(state.left,state.right);return osmosisSVG(s,state.left,state.right)+'<p><strong>'+ (s.direction==="none"?"Kein Netto-Wassertransport":"Netto-Wassertransport nach "+(s.direction==="left"?"links":"rechts"))+'</strong></p><p>Ausgangslage bei gleichem Druck. Wasser kann die Membran passieren, der gezeigte gelöste Stoff nicht. Kein zeitlicher Verlauf oder Gleichgewicht berechnet.</p>';}
  if(mode==="water"){const s=waterState(state);return waterSVG(s)+'<p><strong>Modellierter Transport: '+["kein","gering","mittel","hoch"][s.transport]+'</strong> · '+(s.shortage?"Wasserangebot kleiner als Verdunstungsnachfrage.":"Angebot deckt die modellierte Nachfrage.")+'</p><p>Boden → Wurzelhaare → Xylem → Blatt → Luft. Spaltöffnungen regulieren den Gasaustausch.</p>';}
  const a=growthState(A,state.days),b=growthState(state,state.days);
  return growthSVG(a,b,state.days)+'<p><strong>Pflanze A: '+a.points+' · Pflanze B: '+b.points+' Zuwachspunkte</strong> nach '+state.days+' Modelltagen.</p><p>A hat alle Faktoren auf hoch; B ist veränderbar. Zuwachspunkte sind frei gewählte Modelleinh­eiten, keine Zentimeter oder Biomasse. Änderungen berechnen den ganzen Zeitraum neu.</p>';
 }
 function draw(){
  const m=round[index];
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs">'+LABS.map(([id,title])=>'<button class="btn btn--ghost" data-pl-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+title+'</button>').join("")+'<button class="btn btn--ghost" id="pl-free">Frei erkunden</button><button class="btn" id="pl-start">5 Missionen starten</button></div><p><a class="link" href="#/t/'+TOPIC+'/lernpfad">Zum Lernpaket Wachstum von Pflanzen</a></p></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Pflanzen-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Die Runde ist im lokalen Profil gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
   '<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5 · Lernziel "+m.goal)+'</p><h2>'+esc(LABS.find(x=>x[0]===mode)[1])+'</h2>'+
   (!free?'<p><strong>'+esc(m.prompt)+'</strong></p><p>Die Ausgangslage ist voreingestellt. Du kannst sie verändern und mit «Ausgangslage» zurücksetzen. Beantworte die Frage für die ursprüngliche Situation.</p><button class="btn btn--ghost" id="pl-reset">Ausgangslage</button>':'')+
   '<div class="pl-controls">'+controls()+'</div>'+
   (mode==="growth"?'<label class="pl-control">Modelltage<select data-pl-input="days">'+Array.from({length:15},(_,i)=>'<option value="'+i+'" '+(state.days===i?"selected":"")+'>'+i+'</option>').join("")+'</select></label>':'')+
   '<div class="pl-visual">'+model()+'</div>'+
   (!free?'<div class="lg-quiz">'+m.options.map((x,i)=>'<button class="btn btn--ghost" data-pl-answer="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(x)+'</button>').join("")+'</div>':'')+
   (feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig! "+esc(m.explain):"Noch nicht richtig. Vergleiche mit der Ausgangslage.")+'</p>':'')+
   (feedback==="correct"?'<button class="btn" id="pl-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':'')+
   '<p class="muted small">Vereinfachtes qualitatives Lehrmodell: konstante Temperatur, keine realen Messwerte, kein Wachstumsversuch. Kein Kompetenznachweis.</p></section>');
  body.querySelectorAll("[data-pl-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.plMode;free=true;reset();draw();}});
  body.querySelector("#pl-free").onclick=()=>{if(leave()){free=true;reset();draw();}};
  body.querySelector("#pl-start").onclick=()=>{if(leave()){free=false;round=makePlantMissions(mode);index=0;attempts=0;reset();draw();}};
  body.querySelectorAll("[data-pl-input]").forEach(b=>b.onchange=()=>{state[b.dataset.plInput]=Number(b.value);draw();});
  body.querySelector("#pl-reset")?.addEventListener("click",()=>{state={...m.state};draw();});
  body.querySelectorAll("[data-pl-answer]").forEach(b=>b.onclick=()=>{if(free||done||feedback==="correct")return;chosen=Number(b.dataset.plAnswer);attempts++;feedback=chosen===m.answer?"correct":"wrong";draw();});
  body.querySelector("#pl-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordPlant(store.get("games:v1",[]),attempts));}else{index++;reset();}draw();});
 }
 draw();
}
