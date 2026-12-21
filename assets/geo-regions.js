/* Regional geography: illustrative climate diagrams and Swiss canton facts. */
import {worldSVG} from "./geo-explorer.js?v=3";

export const CANTONS=[
 ["ZH","Zürich","Zürich"],["BE","Bern","Bern"],["LU","Luzern","Luzern"],["UR","Uri","Altdorf"],["SZ","Schwyz","Schwyz"],["OW","Obwalden","Sarnen"],["NW","Nidwalden","Stans"],["GL","Glarus","Glarus"],["ZG","Zug","Zug"],["FR","Freiburg","Freiburg / Fribourg"],["SO","Solothurn","Solothurn"],["BS","Basel-Stadt","Basel"],["BL","Basel-Landschaft","Liestal"],["SH","Schaffhausen","Schaffhausen"],["AR","Appenzell Ausserrhoden","Herisau"],["AI","Appenzell Innerrhoden","Appenzell"],["SG","St. Gallen","St. Gallen"],["GR","Graubünden","Chur"],["AG","Aargau","Aarau"],["TG","Thurgau","Frauenfeld"],["TI","Tessin","Bellinzona"],["VD","Waadt","Lausanne"],["VS","Wallis","Sitten / Sion"],["NE","Neuenburg","Neuenburg / Neuchâtel"],["GE","Genf","Genf"],["JU","Jura","Delsberg / Delémont"]
].map(([code,name,capital])=>({code,name,capital}));
export const ZONES=["Tropen","Subtropen","Gemässigte Zone","Subpolarzone","Polarzone"];
export const CLIMATES=[
 {id:"rainforest",place:"Amazonas-Tiefland",lat:-3,lon:-60,zone:0,vegetation:"Tropischer Regenwald",description:"Ganzjährig warm und niederschlagsreich.",t:[26,26,27,27,27,26,26,26,27,27,26,26],p:[220,210,260,280,250,190,180,190,230,270,280,240]},
 {id:"savanna",place:"Serengeti",lat:-2,lon:34,zone:0,vegetation:"Savanne",description:"Ganzjährig warm, mit zwei Regenzeiten und trockenen Monaten dazwischen.",t:[23,23,23,22,21,20,19,20,21,22,23,23],p:[60,60,105,145,90,25,15,20,30,55,100,105]},
 {id:"mediterranean",place:"Sizilien",lat:37.5,lon:14,zone:1,vegetation:"Hartlaubvegetation",description:"Warmer, trockener Sommer und milder, feuchter Winter.",t:[10,11,13,16,20,24,27,27,23,19,14,11],p:[90,80,65,50,35,15,5,10,35,85,100,95]},
 {id:"desert",place:"Zentrale Sahara",lat:25,lon:15,zone:1,vegetation:"Wüste mit sehr spärlichem Bewuchs",description:"Dieses subtropische Beispiel ist sehr trocken. Wüsten gibt es auch in anderen Klimazonen.",t:[15,17,21,25,29,33,35,34,31,26,21,16],p:[4,3,2,1,1,0,0,0,1,2,3,4]},
 {id:"temperate",place:"Mitteleuropäisches Tiefland",lat:49,lon:9,zone:2,vegetation:"Laub- und Mischwald",description:"Ausgeprägte Jahreszeiten und in diesem Beispiel ganzjähriger Niederschlag.",t:[1,2,6,10,15,18,20,19,15,10,5,2],p:[55,45,55,60,75,90,85,80,65,60,65,60]},
 {id:"subpolar",place:"Nordalaska",lat:70,lon:-153,zone:3,vegetation:"Tundra",description:"Lange kalte Winter, kurzer kühler Sommer und baumlose Vegetation.",t:[-18,-17,-12,-5,1,6,9,8,3,-4,-10,-15],p:[18,15,15,17,24,35,48,45,32,25,20,19]},
 {id:"polar",place:"Inneres der Antarktis",lat:-82,lon:60,zone:4,vegetation:"Eiswüste",description:"Dieses polare Beispiel bleibt auch im Südsommer unter dem Gefrierpunkt.",t:[-16,-21,-29,-36,-39,-40,-40,-39,-36,-29,-23,-17],p:[12,9,8,7,7,7,7,7,8,8,9,11]},
 {id:"steppe",place:"Nordkasachstan",lat:51,lon:69,zone:2,vegetation:"Steppe",description:"Trockene Graslandschaft mit kalten Wintern und warmen Sommern.",t:[-16,-14,-7,5,13,19,21,19,12,4,-6,-13],p:[19,16,17,23,34,43,53,41,29,26,22,19]},
 {id:"taiga",place:"Mittelsibirien",lat:60,lon:100,zone:2,vegetation:"Taiga",description:"Kälteverträgliche Nadelwälder mit langen, kalten Wintern und kurzen Sommern.",t:[-29,-25,-16,-5,5,13,16,13,5,-6,-19,-27],p:[21,17,18,21,35,65,80,71,44,32,27,23]}
];
const SWISS_QUIZZES=[["mixed","Gemischt"],["capital","Hauptorte"],["code","Kantonskürzel"],["name","Vom Hauptort zum Kanton"]];
const swissFields=["capital","name","code"];
const normalized=value=>value.toLocaleLowerCase("de-CH").normalize("NFD").replace(/\p{Diacritic}/gu,"");
export function filterCantons(query){
 const words=normalized(query.trim()).split(/\s+/).filter(Boolean);
 return CANTONS.filter(canton=>{
  const entry=normalized([canton.code,canton.name,canton.capital].join(" "));
  return words.every(word=>entry.includes(word));
 });
}
export function climateStats(c){
 if(!c||!Array.isArray(c.t)||!Array.isArray(c.p)||c.t.length!==12||c.p.length!==12||c.t.some(v=>!Number.isFinite(v))||c.p.some(v=>!Number.isFinite(v)||v<0))return null;
 return {mean:c.t.reduce((a,b)=>a+b,0)/12,precip:c.p.reduce((a,b)=>a+b,0),amplitude:Math.max(...c.t)-Math.min(...c.t)};
}
export function shuffled(xs,rng=Math.random){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function makeRegionalMissions(mode,rng=Math.random,quiz="mixed"){
 if(mode==="climate"){
  return shuffled(CLIMATES,rng).slice(0,5).map((c,i)=>{
   const zone=i%2===0,answer=zone?ZONES[c.zone]:c.vegetation;
   const options=zone?ZONES:CLIMATES.map(x=>x.vegetation);
   return {profile:c.id,prompt:zone?"Zu welcher Klimazone passt dieses Beispiel am besten?":"Welche typische Vegetation passt zu diesem Beispiel?",answer,options:shuffled([answer,...shuffled(options.filter(x=>x!==answer),rng).slice(0,3)],rng),explain:c.description+" Typisches Beispiel: "+ZONES[c.zone]+" – "+c.vegetation+"."};
  });
 }
 if(mode==="swiss")return shuffled(CANTONS,rng).slice(0,5).map((c,i)=>{
  const field=swissFields.includes(quiz)?quiz:swissFields[i%swissFields.length];
  const query=field==="capital"?"Wie heisst der Hauptort des Kantons "+c.name+"?":field==="name"?"Zu welchem Kanton gehört der Hauptort "+c.capital+"?":"Welches Kürzel gehört zum Kanton "+c.name+"?";
   const answer=c[field],options=shuffled([answer,...shuffled(CANTONS.filter(x=>x[field]!==answer),rng).slice(0,3).map(x=>x[field])],rng);
   return {prompt:query,answer,options,explain:c.name+" ("+c.code+") – "+c.capital+(c.code==="AR"?". Herisau ist Regierungssitz; Trogen ist Gerichtssitz.":".")};
 });
 return [];
}
export function recordRegion(history,attempts,t=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:"geo-grundlagen",mode:"geo",total:5,attempts,correct:5}].slice(-100);
}
function diagram(c){
 const x=i=>36+i*24,yT=t=>106-t*2.1,yP=p=>190-p*.5;
 return '<svg viewBox="0 0 340 220" role="img" aria-label="Synthetisches Klimadiagramm: Temperaturkurve und Niederschlagsbalken, separate Skalen"><rect width="340" height="220" rx="8" fill="#142138"/><g fill="#e2e8f0" font-size="10"><text x="8" y="12">°C</text><text x="312" y="12">mm</text>'+[-30,0,30].map(v=>'<text x="4" y="'+(yT(v)+3)+'">'+v+'</text>').join("")+[0,150,300].map(v=>'<text x="313" y="'+(yP(v)+3)+'">'+v+'</text>').join("")+'</g><path d="M24 20V190H309V20" fill="none" stroke="#94a3b8"/><path d="M24 106H309" stroke="#e2e8f0" stroke-opacity=".4" stroke-dasharray="4 4"/>'+c.p.map((v,i)=>'<rect x="'+(x(i)-8)+'" y="'+yP(v)+'" width="16" height="'+(190-yP(v))+'" fill="#4299d6" opacity=".85"/>').join("")+'<polyline points="'+c.t.map((t,i)=>x(i)+","+yT(t)).join(" ")+'" stroke="#f2b453" stroke-width="2.5" fill="none"/>'+c.t.map((t,i)=>'<circle cx="'+x(i)+'" cy="'+yT(t)+'" r="2" fill="#f2b453"/>').join("")+'<g fill="#e2e8f0" text-anchor="middle" font-size="10">'+"JFMAMJJASOND".split("").map((m,i)=>'<text x="'+x(i)+'" y="205">'+m+'</text>').join("")+'</g></svg>';
}
export function renderRegionalGeo(root,{esc,store,initial}){
 let mode=initial==="swiss"?"swiss":"climate",selected=0,round=[],index=0,attempts=0,free=true,done=false,feedback="";
 let query="",quiz="mixed",lexiconOpen=false;
 document.title="Geo Explorer · Learn";
 root.innerHTML='<a class="back" href="#/geoexplorer">‹ Geo Explorer</a><header class="experiment-heading"><h1>Klima und Schweiz</h1></header><div id="gr-main"></div>';
 const body=root.querySelector("#gr-main"),leave=()=>free||done||confirm("Laufende Runde verlassen?");
 function reset(){selected=0;index=0;feedback="";done=false;}
 function start(){if(!leave())return;free=false;round=makeRegionalMissions(mode,Math.random,quiz);attempts=0;reset();draw();}
 function answer(v){if(free||done||feedback==="correct")return;attempts++;feedback=v===round[index].answer?"correct":"wrong";draw();}
 function climate(c,reveal){
  const s=climateStats(c);
  const picker=free?'<label class="pl-control">Landschaft wählen<select id="gr-climate">'+CLIMATES.map((item,i)=>'<option value="'+i+'" '+(i===selected?"selected":"")+'>'+esc(item.place)+'</option>').join("")+'</select></label>':"";
  return `<div class="gr-climate-layout">
   <div><figure class="gx-map-wrap gr-climate-map">${worldSVG(c.lat,c.lon)}<figcaption>${esc(c.place)}</figcaption></figure>${picker}</div>
   <figure class="gr-climate-diagram">${diagram(c)}<figcaption class="muted small">Orange zeigt das Monatsmittel in °C, Blau den Monatsniederschlag in mm. Die Werte sind synthetische Übungsdaten.</figcaption></figure>
  </div><p>Jahresmittel ${s.mean.toFixed(1)} °C · Jahresniederschlag ${s.precip} mm · Temperaturspanne ${s.amplitude} °C</p>`+
  (reveal?'<h3>'+esc(ZONES[c.zone])+' · '+esc(c.vegetation)+'</h3><p>'+esc(c.description)+'</p>':'');
 }
 function cantonRows(cantons){
  return cantons.length?cantons.map(c=>'<tr><th scope="row">'+c.code+'</th><td>'+esc(c.name)+'</td><td>'+esc(c.capital)+'</td></tr>').join(""):
   '<tr><td colspan="3">Keine passenden Kantone gefunden.</td></tr>';
 }
 function swiss(){
  const canton=CANTONS[selected],matches=filterCantons(query);
  return `<label class="pl-control">Kanton<select id="gr-canton">${CANTONS.map((c,i)=>'<option value="'+i+'" '+(i===selected?"selected":"")+'>'+esc(c.name)+'</option>').join("")}</select></label>
   <h3>${esc(canton.name)} (${canton.code})</h3><p>Hauptort <strong>${esc(canton.capital)}</strong></p>
   ${canton.code==="AR"?'<p>Herisau ist Regierungssitz. Trogen ist Gerichtssitz.</p>':""}
   <label class="pl-control">Kanton, Kürzel oder Hauptort suchen<input type="search" id="gr-search" value="${esc(query)}" placeholder="Zum Beispiel AG oder Aarau"></label>
   <details id="gr-lexicon"${lexiconOpen?' open':''}><summary>Kantonslexikon <span id="gr-match-count" role="status">· ${matches.length} von 26</span></summary>
    <table><thead><tr><th>Kürzel</th><th>Kanton</th><th>Hauptort</th></tr></thead><tbody id="gr-rows">${cantonRows(matches)}</tbody></table>
   </details>`;
 }
 function draw(){
  const q=round[index];
  const swissQuiz=mode==="swiss"&&free?'<label class="pl-control">Fragen üben<select id="gr-quiz">'+SWISS_QUIZZES.map(([id,label])=>'<option value="'+id+'" '+(id===quiz?"selected":"")+'>'+label+'</option>').join("")+'</select></label>':"";
  body.innerHTML='<nav class="gx-modes" aria-label="Geo Explorer"><a class="btn btn--ghost" href="#/geoexplorer">Weltorientierung</a><button class="btn btn--ghost" data-gr-mode="climate" aria-pressed="'+(mode==="climate")+'">Klima</button><button class="btn btn--ghost" data-gr-mode="swiss" aria-pressed="'+(mode==="swiss")+'">Schweiz</button><a class="btn btn--ghost" href="#/geoexplorer/cantons">Schweiz-Kartentrainer</a><a class="btn btn--ghost" href="#/geoexplorer/aarau">Aarau</a></nav>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Geo-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde lokal gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
  '<section class="card gx-stage">'+(free?"":'<p class="eyebrow">Mission '+(index+1)+' von 5</p>')+'<h2>'+esc(free?(mode==="climate"?"Klima und Vegetation":"26 Kantone und Hauptorte"):q.prompt)+'</h2>'+
  (mode==="climate"?climate(free?CLIMATES[selected]:CLIMATES.find(c=>c.id===q.profile),free||feedback==="correct"):
  free?swiss():"")+
  (!free?'<div class="lg-quiz">'+q.options.map((v,i)=>'<button class="btn btn--ghost" data-gr-answer="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>':'')+
  (feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig! "+esc(q.explain):"Noch nicht richtig. Versuche es erneut.")+'</p>':'')+(feedback==="correct"?'<button class="btn" id="gr-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':'')+
  '</section>')+
  '<div class="gr-practice">'+swissQuiz+'<div class="gx-actions">'+(free||done?'<button class="btn" id="gr-start">5 Missionen starten</button>':'')+
   (!free?'<button class="btn btn--ghost" id="gr-free">Frei erkunden</button>':"")+'</div></div>'+
  '<p class="muted small">'+(mode==="climate"?'<a class="link" href="https://www.srf.ch/sendungen/school/geschichte-geografie/von-feuchtheiss-bis-eiskalt-die-klimazonen-der-erde" target="_blank" rel="noopener">SRF school · Klimazonen</a> · <a class="link" href="https://openstax.org/books/biology-2e/pages/44-3-terrestrial-biomes" target="_blank" rel="noopener">OpenStax · Vegetationszonen</a>':'<a class="link" href="https://statistik.admin.ch/de/asset/36390092" target="_blank" rel="noopener">BFS · Kantone und Hauptorte 2026</a>')+'</p>';
  body.querySelectorAll("[data-gr-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.grMode;free=true;reset();draw();}});
  body.querySelector("#gr-free")?.addEventListener("click",()=>{if(leave()){free=true;reset();draw();}});
  body.querySelector("#gr-start")?.addEventListener("click",start);
  body.querySelector("#gr-quiz")?.addEventListener("change",e=>{quiz=e.target.value;});
  for(const id of ["#gr-climate","#gr-canton"]){
   body.querySelector(id)?.addEventListener("change",e=>{
    selected=Number(e.target.value);draw();body.querySelector(id).focus({preventScroll:true});
   });
  }
  const lexicon=body.querySelector("#gr-lexicon");
  lexicon?.addEventListener("toggle",()=>{if(lexicon.isConnected)lexiconOpen=lexicon.open;});
  body.querySelector("#gr-search")?.addEventListener("input",e=>{
   query=e.target.value;
   const matches=filterCantons(query);
   body.querySelector("#gr-rows").innerHTML=cantonRows(matches);
   body.querySelector("#gr-match-count").textContent="· "+matches.length+" von 26";
   if(query.trim()){lexiconOpen=true;lexicon.open=true;}
  });
  body.querySelectorAll("[data-gr-answer]").forEach(b=>b.onclick=()=>answer(q.options[Number(b.dataset.grAnswer)]));
  body.querySelector("#gr-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordRegion(store.get("games:v1",[]),attempts));}else{index++;feedback="";}draw();});
 }
 draw();
}
