/* Geo Explorer: Natural Earth base map, geographic coordinates, ideal and civil time kept separate. */
export const GEO_TOPIC="geo-grundlagen",TIME_TOPIC="rzg-sonnensystem-erde-9";
export const MODES=[["coordinates","Koordinaten"],["world","Kontinente und Ozeane"],["time","Zeitzonen"]];
export const PLACES=[
 ["Nordamerika",45,-110,"Kontinent"],["Südamerika",-15,-60,"Kontinent"],["Europa",50,20,"Kontinent"],["Afrika",5,20,"Kontinent"],["Asien",48,100,"Kontinent"],["Australien",-25,135,"Kontinent"],["Antarktis",-80,0,"Kontinent"],
 ["Pazifischer Ozean",0,-145,"Ozean"],["Atlantischer Ozean",5,-35,"Ozean"],["Indischer Ozean",-25,80,"Ozean"],["Arktischer Ozean",82,25,"Ozean"],["Südlicher Ozean",-65,-100,"Ozean"]
].map(([name,lat,lon,kind])=>({name,lat,lon,kind}));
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
const examples=[["0° / 0°",0,0],["Aarau",47,8],["Quito",0,-78],["Sydney",-34,151]];
export function snapCoordinate(point,step){
 return {lat:Math.round(point.lat/step)*step||0,lon:Math.round(point.lon/step)*step||0};
}
export function makeGeoMissions(mode,rng=Math.random){
 const rand=(lo,hi)=>lo+Math.floor(rng()*(hi-lo+1));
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
export function worldSVG(lat,lon,labels=false){
 const {x,y}=project(lat,lon);
 const parallels=[-60,-30,30,60].map(v=>`<path d="M0 ${90-v}H360"/>`).join("");
 const meridians=[-150,-120,-90,-60,-30,30,60,90,120,150].map(v=>`<path d="M${180+v} 0V180"/>`).join("");
 return `<svg id="geo-map" viewBox="0 0 360 180" role="img" aria-label="Weltkarte mit Gradnetz und markiertem Punkt">
 <rect width="360" height="180" fill="#cbdfe7"/>
 <image href="content/img/erde-aktiv/weltkarte-natural-earth.svg" width="360" height="180"/>
 <g fill="none" stroke="#55788b" stroke-width=".5" opacity=".68">${parallels}${meridians}</g>
 <path d="M0 90H360" stroke="#006568" stroke-width="1.15"/>
 <path d="M180 0V180" stroke="#744166" stroke-width="1.15"/>
 ${labels?PLACES.map(place=>{const p=project(place.lat,place.lon);return `<circle cx="${p.x}" cy="${p.y}" r="1.5" fill="#344b5c"/>`;}).join(""):""}
 <g font-size="10" font-weight="700" stroke="#edf5f6" stroke-width="3" paint-order="stroke fill">
  <text x="6" y="86" fill="#005758">Äquator</text>
  <text x="185" y="14" fill="#703741">Nullmeridian</text>
  <text x="6" y="34" fill="#314a52">60° N</text><text x="6" y="154" fill="#314a52">60° S</text>
  <text x="57" y="173" fill="#314a52">120° W</text><text x="292" y="173" fill="#314a52">120° O</text>
 </g>
 <path d="M${x} ${y}H180M${x} ${y}V90" fill="none" stroke="#a23015" stroke-width="1.2" stroke-dasharray="3 3"/>
 <circle cx="${x}" cy="${y}" r="4.5" fill="#b63d1f" stroke="white" stroke-width="1.6"/>
 </svg>`;
}
export function renderGeo(root,{esc,store,initial,timeEngine}){
 document.title="Geo Explorer · Learn";
 let mode=MODES.some(m=>m[0]===initial)?initial:"coordinates",lat=0,lon=0,selected=0,minutes=720,offset=60,season="january",free=true,round=[],index=0,attempts=0,feedback="",done=false;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="experiment-heading"><h1>Geografielabor</h1></header><div id="gx-main"></div>';
 const body=root.querySelector("#gx-main");
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 const reset=()=>{lat=0;lon=0;selected=0;feedback="";done=false;};
 function start(){if(!leave())return;free=false;round=makeGeoMissions(mode);index=0;attempts=0;reset();draw();}
 function answer(value){if(free||done||feedback==="correct")return;attempts++;feedback=(mode==="coordinates"?coordinateCorrect(round[index],lat,lon):value===round[index].answer)?"correct":"wrong";draw();}
 function mapModel(){const m=round[index],p=mode==="world"?(free?PLACES[selected]:m):{lat,lon};return worldSVG(p.lat,p.lon,free&&mode==="world");}
 function position(){return mode==="world"?(free?PLACES[selected].name+" · "+PLACES[selected].kind:feedback==="correct"?coordinateLabel(round[index].lat,round[index].lon):"Markierter Punkt"):coordinateLabel(lat,lon);}
 const mapPanel=()=>'<div class="gx-map-wrap" id="gx-visual"><div id="gx-map-scene">'+mapModel()+'</div><div class="gx-map-footer"><strong id="gx-position" aria-live="polite">'+esc(position())+'</strong>'+(mode==="coordinates"&&feedback!=="correct"?'<span class="muted small">Tippe auf die Karte</span>':'')+'</div></div>';
 function timeModel(){const t=localClock(minutes,offset),civil=timeEngine.civilTimeState(minutes,season);return '<p><strong>UTC '+localClock(minutes,0).time+' · '+offsetLabel(offset)+' → '+clockText(t)+'</strong></p><p>Hier gilt ein frei gewählter, fester Offset. Gesetzliche Ortszeiten können abweichen.</p><h3>Gesetzliche Ortszeit am '+esc(civil.utcDate)+'</h3><div class="gx-times">'+civil.places.map(p=>'<div><strong>'+esc(p.name)+'</strong><span>'+esc(p.time)+' · '+esc(dayText(p.day))+'</span><small>'+esc(timeEngine.timeOffsetLabel(p.offset))+'</small></div>').join("")+'</div><p class="muted small">Feste Beispieldaten aus dem bestehenden Zeitzonenmodell (2026), keine aktuelle Uhrzeit.</p>';}
 const rangeValue=(key,n)=>key==="lat"?coordinateLabel(n,0).split(" / ")[0]:key==="lon"?coordinateLabel(0,n).split(" / ")[1]:key==="minutes"?localClock(n,0).time:offsetLabel(n);
 const range=(key,label,min,max,step,value)=>'<label class="lab-slider">'+label+' <strong id="gx-'+key+'">'+rangeValue(key,value)+'</strong><input type="range" data-gx-range="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'" aria-valuetext="'+rangeValue(key,value)+'"></label>';
 function updateSelection(){
  for(const [key,value] of [["lat",lat],["lon",lon]]){
   const control=body.querySelector('[data-gx-range="'+key+'"]');
   control.value=value;control.setAttribute("aria-valuetext",rangeValue(key,value));
   body.querySelector("#gx-"+key).textContent=rangeValue(key,value);
  }
  body.querySelector("#gx-map-scene").innerHTML=mapModel();
  body.querySelector("#gx-position").textContent=position();
  body.querySelector("#gx-feedback")?.setAttribute("hidden","");
 }
 function draw(){
  const m=round[index];
  body.innerHTML='<nav class="gx-modes" aria-label="Geografielabor">'+MODES.map(([id,title])=>'<button type="button" class="btn btn--ghost" data-gx-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+(id==="world"?"Weltkarte":title)+'</button>').join("")+'<a class="btn btn--ghost" href="#/geoexplorer/climate">Klima</a><a class="btn btn--ghost" href="#/geoexplorer/swiss">Schweiz</a></nav>'+
  (done?'<section class="card gx-stage"><h2>Alle fünf Geo-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde im lokalen Profil gespeichert.</p><div class="row gx-actions"><a class="btn" href="#/missionen">Zu den Lernmissionen</a><button class="btn btn--ghost" id="gx-free">Zur freien Erkundung</button><button class="btn btn--ghost" id="gx-start">Nochmal spielen</button></div></section>':
   '<section class="card gx-stage'+(mode==="coordinates"&&feedback!=="correct"?" gx-pickable":"")+'">'+(free?"":'<p class="eyebrow">Mission '+(index+1)+' von 5</p>')+'<h2>'+esc(free?MODES.find(x=>x[0]===mode)[1]:m.prompt)+'</h2>'+
   (mode==="coordinates"?mapPanel()+range("lat","Breitengrad",-90,90,free?1:15,lat)+range("lon","Längengrad",-180,180,free?1:15,lon)+(free?'<div class="row gx-actions" aria-label="Beispielorte">'+examples.map(([name],i)=>'<button type="button" class="btn btn--ghost" data-gx-example="'+i+'">'+name+'</button>').join("")+'</div><p class="muted small">Beispielorte auf ganze Grade gerundet.</p>':feedback!=="correct"?'<button class="btn" id="gx-check">Koordinaten prüfen</button>':""):
    mode==="world"?mapPanel()+'<div class="sp-choices">'+PLACES.filter(p=>free||p.kind===m.kind).map(p=>'<button class="btn btn--ghost" data-gx-world="'+PLACES.indexOf(p)+'" '+(free?'aria-pressed="'+(p===PLACES[selected])+'"':feedback==="correct"?"disabled":"")+'>'+esc(p.name)+'</button>').join("")+'</div>':
    free?range("minutes","UTC-Minuten seit Mitternacht",0,1439,1,minutes)+range("offset","Fester UTC-Offset in Minuten",-720,840,15,offset)+'<label class="pl-control">Beispieldatum<select id="gx-season"><option value="january" '+(season==="january"?"selected":"")+'>15. Januar</option><option value="july" '+(season==="july"?"selected":"")+'>15. Juli</option></select></label><div id="gx-visual">'+timeModel()+'</div>':'<div class="lg-quiz">'+m.options.map((v,i)=>'<button class="btn btn--ghost" data-gx-time="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>')+
   (!free?'<details><summary>Hinweis</summary><p>'+esc(m.hint)+'</p></details>':"")+(feedback?'<p class="sx-feedback" id="gx-feedback" role="status">'+(feedback==="correct"?"Richtig!":"Noch nicht richtig. Versuche es erneut.")+'</p>':"")+(feedback==="correct"?'<button class="btn" id="gx-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+'<div class="row gx-actions gx-round">'+(free?'<button class="btn" id="gx-start">5 Missionen starten</button>':'<button class="btn btn--ghost" id="gx-free">Zur freien Erkundung</button>')+'</div></section>')+
   '<details class="gx-related"><summary>Weitere Lernangebote</summary><div><a class="link" href="#/t/'+TIME_TOPIC+'/aktiv/zeitmodell">Detaillierter Zeitzonen-Simulator</a><a class="link" href="#/t/'+TIME_TOPIC+'/lernpfad">Sonnensystem und Bewegungen der Erde</a></div></details>';
  body.querySelectorAll("[data-gx-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.gxMode;free=true;reset();draw();}});
  body.querySelector("#gx-free")?.addEventListener("click",()=>{if(leave()){free=true;reset();draw();}});
  body.querySelector("#gx-start")?.addEventListener("click",start);
  body.querySelectorAll("[data-gx-range]").forEach(b=>{b.disabled=feedback==="correct";b.oninput=()=>{const k=b.dataset.gxRange,v=Number(b.value);
   if(k==="lat"||k==="lon"){if(k==="lat")lat=v;else lon=v;feedback="";updateSelection();return;}
   if(k==="minutes")minutes=v;else offset=v;
   body.querySelector("#gx-"+k).textContent=rangeValue(k,v);b.setAttribute("aria-valuetext",rangeValue(k,v));
   body.querySelector("#gx-visual").innerHTML=timeModel();
  };});
  body.querySelectorAll("[data-gx-example]").forEach(b=>b.onclick=()=>{[,lat,lon]=examples[Number(b.dataset.gxExample)];updateSelection();});
  body.querySelectorAll("[data-gx-world]").forEach(b=>b.onclick=()=>{const i=Number(b.dataset.gxWorld);if(free){
   selected=i;body.querySelector("#gx-map-scene").innerHTML=mapModel();body.querySelector("#gx-position").textContent=position();
   body.querySelectorAll("[data-gx-world]").forEach(button=>button.setAttribute("aria-pressed",String(button===b)));
  }else answer(PLACES[i].name);});
  body.querySelectorAll("[data-gx-time]").forEach(b=>b.onclick=()=>answer(m.options[Number(b.dataset.gxTime)]));
  body.querySelector("#gx-season")?.addEventListener("change",e=>{season=e.target.value;draw();});
  body.querySelector("#gx-check")?.addEventListener("click",()=>answer());
  body.querySelector("#gx-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordGeo(store.get("games:v1",[]),mode,attempts));}else{index++;reset();}draw();});
 }
 body.addEventListener("click",event=>{
  const map=event.target.closest("#geo-map");
  if(mode!=="coordinates"||feedback==="correct"||!map)return;
  const r=map.getBoundingClientRect(),point=unproject((event.clientX-r.left)/r.width*360,(event.clientY-r.top)/r.height*180);
  if(!point)return;
  ({lat,lon}=snapCoordinate(point,free?1:15));feedback="";updateSelection();
 });
 draw();
}
