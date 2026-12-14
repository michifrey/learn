/* Geo Explorer: Natural Earth base map, geographic coordinates, ideal and civil time kept separate. */
export const GEO_TOPIC="geo-grundlagen",TIME_TOPIC="rzg-sonnensystem-erde-9";
export const MODES=[["coordinates","Koordinaten"],["world","Kontinente und Ozeane"],["time","Zeitzonen"],["climate","Klima und Vegetation"]];
export const PLACES=[
 ["Nordamerika",45,-110,"Kontinent"],["Südamerika",-15,-60,"Kontinent"],["Europa",50,20,"Kontinent"],["Afrika",5,20,"Kontinent"],["Asien",48,100,"Kontinent"],["Australien",-25,135,"Kontinent"],["Antarktis",-80,0,"Kontinent"],
 ["Pazifischer Ozean",0,-145,"Ozean"],["Atlantischer Ozean",5,-35,"Ozean"],["Indischer Ozean",-25,80,"Ozean"],["Arktischer Ozean",82,25,"Ozean"],["Südlicher Ozean",-65,-100,"Ozean"]
].map(([name,lat,lon,kind])=>({name,lat,lon,kind}));

// Curated representative landscapes, not a climate classification of every coordinate.
export const CLIMATES=[
 {id:"amazon",name:"Amazonas-Tiefland",lat:-3,lon:-60,zone:"Tropen",vegetation:"Tropischer Regenwald",climate:"Ganzjährig warm und feucht",why:"Viel Wärme und Niederschlag ermöglichen dichten, immergrünen Wald."},
 {id:"savanna",name:"Serengeti",lat:-2,lon:34,zone:"Tropen",vegetation:"Savanne",climate:"Warm, ausgeprägte Regen- und Trockenzeiten",why:"Gräser und verstreute Bäume sind an den Wechsel feuchter und trockener Monate angepasst."},
 {id:"sahara",name:"Zentrale Sahara",lat:25,lon:15,zone:"Subtropen",vegetation:"Wüste",climate:"Sehr trocken, grosse Temperaturunterschiede möglich",why:"Wassermangel begrenzt das Pflanzenwachstum stark."},
 {id:"med",name:"Mittelmeerraum (Sizilien)",lat:37.5,lon:14,zone:"Subtropen",vegetation:"Hartlaubvegetation",climate:"Trockene Sommer, mildere und feuchtere Winter",why:"Viele Pflanzen besitzen harte, kleine oder ledrige Blätter, die Wasserverlust begrenzen."},
 {id:"forest",name:"Mitteleuropäisches Tiefland",lat:49,lon:9,zone:"Gemässigte Zone",vegetation:"Laub- und Mischwald",climate:"Ausgeprägte Jahreszeiten, ausreichend Niederschlag",why:"Viele Laubbäume werfen im Herbst ihre Blätter ab."},
 {id:"steppe",name:"Nordkasachstan",lat:51,lon:69,zone:"Gemässigte Zone",vegetation:"Steppe",climate:"Kontinental, relativ trocken",why:"Geringerer Niederschlag begünstigt Grasland statt dichtem Wald."},
 {id:"taiga",name:"Mittelsibirische Taiga",lat:60,lon:100,zone:"Kalte Mittelbreiten",vegetation:"Borealer Nadelwald",climate:"Lange kalte Winter, kurzer Sommer",why:"Viele Nadelbäume sind an lange Kälteperioden angepasst."},
 {id:"tundra",name:"Nordalaska",lat:70,lon:-153,zone:"Subpolare Zone",vegetation:"Tundra",climate:"Sehr kurzer kühler Sommer, langer Winter",why:"Niedrige Sträucher, Moose und Flechten; Bäume fehlen weitgehend."},
 {id:"polar",name:"Inneres der Antarktis",lat:-82,lon:60,zone:"Polare Zone",vegetation:"Eiswüste",climate:"Ganzjährig sehr kalt und niederschlagsarm",why:"Dauerhaftes Eis und extreme Kälte verhindern fast überall Pflanzenwachstum."}
];
export const CLIMATE_ZONES=["Tropen","Subtropen","Gemässigte Zone","Subpolare Zone","Polare Zone"];
export function climateMissions(rng=Math.random){
 const pool=[...CLIMATES];for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 return pool.slice(0,5).map(p=>{
  const distractors=CLIMATES.filter(x=>x.vegetation!==p.vegetation);
  const a=distractors.splice(Math.floor(rng()*distractors.length),1)[0],b=distractors[Math.floor(rng()*distractors.length)];
  const options=[p.vegetation,a.vegetation,b.vegetation];for(let i=options.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
  return {prompt:"Welche typische Vegetation passt zu diesem Beispiel?",place:p,options,answer:p.vegetation,hint:"Beachte Temperatur, Niederschlag und den jahreszeitlichen Wechsel.",explain:p.why};
 });
}

export function project(lat,lon){
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)return null;
 return {x:lon+180,y:90-lat};
}
export function unproject(x,y){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>360||y<0||y>180)return null;
 return {lat:90-y,lon:x-180};
}
export function coordinateLabel(lat,lon){
 const label=(n,pos,neg)=>n===0?"0°":Math.abs(n)+"° "+(n>0?pos:neg);
 return label(lat,"N","S")+" / "+label(lon,"O","W");
}
export function localClock(minutes,offset){
 if(!Number.isInteger(minutes)||minutes<0||minutes>1439||!Number.isInteger(offset)||offset< -720||offset>840)return null;
 const absolute=minutes+offset,day=Math.floor(absolute/1440),m=((absolute%1440)+1440)%1440;
 return {time:String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"),day};
}
const dayText=d=>d<0?"Vortag":d>0?"Folgetag":"gleicher Tag";
const clockText=x=>x.time+" · "+dayText(x.day);
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
export function makeGeoMissions(mode,rng=Math.random){
 const rand=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
 if(mode==="climate")return climateMissions(rng);
 if(mode==="coordinates"){
  return Array.from({length:5},(_,i)=>{const lat=rand(-5,5)*15,lon=rand(-11,11)*15;return {prompt:"Markiere "+coordinateLabel(lat,lon)+" auf der Karte.",lat,lon,hint:"Breite vom Äquator, Länge vom Nullmeridian. Verwende die beiden Regler oder wähle einen Punkt in der Karte."};});
 }
 if(mode==="world"){
  const pool=[...PLACES];for(let i=pool.length-1;i>0;i--){const j=rand(0,i);[pool[i],pool[j]]=[pool[j],pool[i]];}
  return pool.slice(0,5).map(p=>({prompt:"Welcher "+(p.kind==="Kontinent"?"Kontinent":"Ozean")+" ist markiert?",lat:p.lat,lon:p.lon,answer:p.name,kind:p.kind,hint:"Nutze die Karte und die Lage im Verhältnis zu anderen Erdteilen."}));
 }
 if(mode==="time"){
  const values=[-720,-300,0,60,330,345,540,840];
  return Array.from({length:5},(_,i)=>{const minutes=i===0?1380:i===1?60:rand(0,47)*30,offset=i===0?120:i===1?-300:pick(values,rng);const correct=localClock(minutes,offset),alts=[correct,localClock(minutes,offset===840?780:offset+60),localClock(minutes,offset===-720?-660:offset-60)].filter(Boolean);const distinct=[...new Set(alts.map(clockText))];if(distinct.length<3)distinct.push(clockText(localClock(minutes,offset===840?720:-600)));for(let j=distinct.length-1;j>0;j--){const k=rand(0,j);[distinct[j],distinct[k]]=[distinct[k],distinct[j]];}
  return {prompt:"UTC "+localClock(minutes,0).time+" · vorgegebener Offset "+offsetLabel(offset)+". Welche lokale Zeit und welcher Tag?",minutes,offset,options:distinct,answer:clockText(correct),hint:"Offset zur UTC-Zeit addieren. Bei Überschreiten von Mitternacht ändert sich der Kalendertag."};});
 }
 return [];
}
export function offsetLabel(n){return "UTC"+(n<0?"−":"+")+Math.floor(Math.abs(n)/60)+":"+String(Math.abs(n)%60).padStart(2,"0");}
export function coordinateCorrect(m,lat,lon){return Math.abs(m.lat-lat)<=.0001&&Math.abs(m.lon-lon)<=.0001;}
export function recordGeo(history,mode,attempts,t=Date.now()){
 if(!MODES.some(m=>m[0]===mode)||!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:mode==="time"?TIME_TOPIC:GEO_TOPIC,mode:"geo",total:5,attempts,correct:5}].slice(-100);
}
function worldSVG(lat,lon,labels){
 const p=project(lat,lon),grid=[-60,-30,0,30,60].map(v=>'<path d="M0 '+(90-v)+'H360" stroke="#395b70" stroke-width="'+(v===0?.9:.35)+'" opacity=".7"/>').join("")+[-150,-120,-90,-60,-30,0,30,60,90,120,150].map(v=>'<path d="M'+(180+v)+' 0V180" stroke="'+(v===0?"#a35427":"#395b70")+'" stroke-width="'+(v===0?.9:.35)+'" opacity=".7"/>').join("");
 return '<svg id="geo-map" viewBox="0 0 360 180" role="img" aria-label="Weltkarte mit Gradnetz und markiertem Punkt"><rect width="360" height="180" fill="#dcecf3"/><image href="content/img/erde-aktiv/weltkarte-natural-earth.svg" width="360" height="180"/>'+grid+(labels?PLACES.map(e=>{const p=project(e.lat,e.lon);return '<circle cx="'+p.x+'" cy="'+p.y+'" r="1.2" fill="#344b5c"/>';}).join(""):"")+'<circle cx="'+p.x+'" cy="'+p.y+'" r="4" fill="#dd5835" stroke="white" stroke-width="1.5"/><path d="M'+(p.x-7)+' '+p.y+'h14M'+p.x+' '+(p.y-7)+'v14" stroke="#a5311b" stroke-width=".7"/></svg>';
}
export function renderGeo(root,{esc,store,initial,timeEngine}){
 document.title="Geo Explorer · Learn";
 let mode=MODES.some(m=>m[0]===initial)?initial:"coordinates",lat=0,lon=0,selected=0,minutes=720,offset=60,season="january",free=true,round=[],index=0,attempts=0,feedback="",done=false;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Geo Explorer</p><h1>Geografielabor</h1><p class="hero-banner__lead">Orientiere dich auf der Erde und erkunde ihre Zeitzonen.</p></div></header><div id="gx-main"></div>';
 const body=root.querySelector("#gx-main");
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 const reset=()=>{lat=0;lon=0;selected=0;feedback="";done=false;};
 function start(){if(!leave())return;free=false;round=makeGeoMissions(mode);index=0;attempts=0;reset();draw();}
 function answer(value){if(free||done||feedback==="correct")return;attempts++;feedback=(mode==="coordinates"?coordinateCorrect(round[index],lat,lon):value===round[index].answer)?"correct":"wrong";draw();}
 function mapModel(){const m=round[index],p=mode==="world"?(free?PLACES[selected]:m):{lat,lon};return worldSVG(p.lat,p.lon,free&&mode==="world")+'<p><strong>'+esc(mode==="world"&&free?PLACES[selected].name+" · "+PLACES[selected].kind:mode==="coordinates"||feedback==="correct"?coordinateLabel(p.lat,p.lon):"Markierter Punkt")+'</strong></p><p class="muted small">Orange: markierter Punkt · braun: Nullmeridian · waagrechte Mittellinie: Äquator. Geografische Karte, keine politischen Grenzen. Kontinentmodell mit sieben Kontinenten; Ozeane mit fünf Namen.</p>';}
 function climateModel(){const p=free?CLIMATES[selected]:round[index].place,show=free||feedback==="correct";return '<div class="sp-visual gx-map-wrap">'+worldSVG(p.lat,p.lon,false)+'</div><h3>'+esc(p.name)+'</h3><p><strong>Klima:</strong> '+esc(p.climate)+'</p>'+(show?'<p><strong>Klimazone:</strong> '+esc(p.zone)+'</p><p><strong>Typische Vegetation:</strong> '+esc(p.vegetation)+'</p><p>'+esc(p.why)+'</p>':'')+'<p class="muted small">Repräsentativer Landschaftstyp, keine genaue Klimakarte. Die tatsächliche Vegetation hängt auch von Höhenlage, Meeresströmungen, Relief, Boden und menschlicher Nutzung ab. Klimazonen werden je nach Klassifikation unterschiedlich abgegrenzt.</p>';}
 function timeModel(){const t=localClock(minutes,offset),civil=timeEngine.civilTimeState(minutes,season);return '<p><strong>UTC '+localClock(minutes,0).time+' · '+offsetLabel(offset)+' → '+clockText(t)+'</strong></p><p>Hier gilt ein frei gewählter, fester Offset. Gesetzliche Ortszeiten können abweichen.</p><h3>Gesetzliche Ortszeit am '+esc(civil.utcDate)+'</h3><div class="gx-times">'+civil.places.map(p=>'<div><strong>'+esc(p.name)+'</strong><span>'+esc(p.time)+' · '+esc(dayText(p.day))+'</span><small>'+esc(timeEngine.timeOffsetLabel(p.offset))+'</small></div>').join("")+'</div><p class="muted small">Feste Beispieldaten aus dem bestehenden Zeitzonenmodell (2026), keine aktuelle Uhrzeit.</p>';}
 const range=(key,label,min,max,step,value)=>'<label class="sp-lat">'+label+' <strong id="gx-'+key+'">'+value+'</strong><input type="range" data-gx-range="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label>';
 function draw(){
  const m=round[index];
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs">'+MODES.map(([id,title])=>'<button class="btn btn--ghost" data-gx-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+title+'</button>').join("")+'<button class="btn btn--ghost" id="gx-free">Frei erkunden</button><button class="btn" id="gx-start">5 Missionen starten</button></div><p><a class="link" href="#/t/'+TIME_TOPIC+'/aktiv/zeitmodell">Detaillierter Zeitzonen-Simulator</a> · <a class="link" href="#/t/'+TIME_TOPIC+'/lernpfad">Sonnensystem und Bewegungen der Erde</a></p></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Geo-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde im lokalen Profil gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
   '<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5")+'</p><h2>'+esc(free?MODES.find(x=>x[0]===mode)[1]:m.prompt)+'</h2>'+
   (mode==="coordinates"?'<div class="sp-visual gx-map-wrap" id="gx-visual">'+mapModel()+'</div>'+range("lat","Breitengrad (Süd − / Nord +)",-90,90,15,lat)+range("lon","Längengrad (West − / Ost +)",-180,180,15,lon)+(!free&&feedback!=="correct"?'<button class="btn" id="gx-check">Koordinaten prüfen</button>':""):
    mode==="world"?'<div class="sp-visual gx-map-wrap" id="gx-visual">'+mapModel()+'</div><div class="sp-choices">'+PLACES.filter(p=>free||p.kind===m.kind).map(p=>'<button class="btn btn--ghost" data-gx-world="'+PLACES.indexOf(p)+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(p.name)+'</button>').join("")+'</div>':
    mode==="climate"?'<div id="gx-climate">'+climateModel()+'</div>'+(free?'<div class="sp-choices">'+CLIMATES.map((p,i)=>'<button class="btn btn--ghost" data-gx-climate="'+i+'" aria-pressed="'+(selected===i)+'">'+esc(p.name)+'</button>').join("")+'</div>':'<div class="lg-quiz">'+m.options.map((v,i)=>'<button class="btn btn--ghost" data-gx-time="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>'):
    free?range("minutes","UTC-Minuten seit Mitternacht",0,1439,1,minutes)+range("offset","Fester UTC-Offset in Minuten",-720,840,15,offset)+'<label class="pl-control">Beispieldatum<select id="gx-season"><option value="january" '+(season==="january"?"selected":"")+'>15. Januar</option><option value="july" '+(season==="july"?"selected":"")+'>15. Juli</option></select></label><div id="gx-visual">'+timeModel()+'</div>':'<div class="lg-quiz">'+m.options.map((v,i)=>'<button class="btn btn--ghost" data-gx-time="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>')+
   (!free?'<details><summary>Hinweis</summary><p>'+esc(m.hint)+'</p></details>':"")+(feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig!":"Noch nicht richtig. Versuche es erneut.")+'</p>':"")+(feedback==="correct"?'<button class="btn" id="gx-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+'<p class="muted small">Koordinaten, Weltorientierung und Klimabeispiele sind ergänzende Grundlagen; Zeitaufgaben beziehen sich auf das bestehende RZG-Lernziel 4. Kein Kompetenznachweis.</p></section>');
  body.querySelectorAll("[data-gx-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.gxMode;free=true;reset();draw();}});
  body.querySelector("#gx-free").onclick=()=>{if(leave()){free=true;reset();draw();}};
  body.querySelector("#gx-start").onclick=start;
  body.querySelectorAll("[data-gx-range]").forEach(b=>{if(feedback==="correct")b.disabled=true;b.oninput=()=>{const k=b.dataset.gxRange,v=Number(b.value);if(k==="lat")lat=v;else if(k==="lon")lon=v;else if(k==="minutes")minutes=v;else offset=v;body.querySelector("#gx-"+k).textContent=v;body.querySelector("#gx-visual").innerHTML=mode==="time"?timeModel():mapModel();if(mode==="coordinates")bindMap();};});
  function bindMap(){const map=body.querySelector("#geo-map");if(mode!=="coordinates"||feedback==="correct"||!map)return;map.onclick=e=>{const r=map.getBoundingClientRect(),p=unproject((e.clientX-r.left)/r.width*360,(e.clientY-r.top)/r.height*180);if(!p)return;lat=Math.max(-90,Math.min(90,Math.round(p.lat/15)*15));lon=Math.max(-180,Math.min(180,Math.round(p.lon/15)*15));feedback="";draw();};}
  bindMap();
  body.querySelectorAll("[data-gx-world]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.gxWorld);if(free){selected=i;draw();}else answer(PLACES[i].name);});
  body.querySelectorAll("[data-gx-climate]").forEach(b=>b.onclick=()=>{selected=Number(b.dataset.gxClimate);draw();});
  body.querySelectorAll("[data-gx-time]").forEach(b=>b.onclick=()=>answer(m.options[Number(b.dataset.gxTime)]));
  body.querySelector("#gx-season")?.addEventListener("change",e=>{season=e.target.value;draw();});
  body.querySelector("#gx-check")?.addEventListener("click",()=>answer());
  body.querySelector("#gx-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordGeo(store.get("games:v1",[]),mode,attempts));}else{index++;reset();}draw();});
 }
 draw();
}
