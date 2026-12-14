/* Regional geography: illustrative climate diagrams and Swiss canton facts. */
export const CANTONS=[
 ["ZH","Zürich","Zürich"],["BE","Bern","Bern"],["LU","Luzern","Luzern"],["UR","Uri","Altdorf"],["SZ","Schwyz","Schwyz"],["OW","Obwalden","Sarnen"],["NW","Nidwalden","Stans"],["GL","Glarus","Glarus"],["ZG","Zug","Zug"],["FR","Freiburg","Freiburg / Fribourg"],["SO","Solothurn","Solothurn"],["BS","Basel-Stadt","Basel"],["BL","Basel-Landschaft","Liestal"],["SH","Schaffhausen","Schaffhausen"],["AR","Appenzell Ausserrhoden","Herisau"],["AI","Appenzell Innerrhoden","Appenzell"],["SG","St. Gallen","St. Gallen"],["GR","Graubünden","Chur"],["AG","Aargau","Aarau"],["TG","Thurgau","Frauenfeld"],["TI","Tessin","Bellinzona"],["VD","Waadt","Lausanne"],["VS","Wallis","Sitten / Sion"],["NE","Neuenburg","Neuenburg / Neuchâtel"],["GE","Genf","Genf"],["JU","Jura","Delsberg / Delémont"]
].map(([code,name,capital])=>({code,name,capital}));
export const ZONES=["Tropen","Subtropen","Gemässigte Zone","Subpolarzone","Polarzone"];
export const CLIMATES=[
 {id:"rainforest",zone:0,vegetation:"Tropischer Regenwald",description:"Ganzjährig warm und niederschlagsreich.",t:[26,26,27,27,27,26,26,26,27,27,26,26],p:[220,210,260,280,250,190,180,190,230,270,280,240]},
 {id:"savanna",zone:0,vegetation:"Savanne",description:"Ganzjährig warm; Regenzeit und Trockenzeit.",t:[25,26,28,29,29,27,26,25,26,27,26,25],p:[5,10,20,50,120,170,210,190,140,60,20,5]},
 {id:"mediterranean",zone:1,vegetation:"Hartlaubvegetation",description:"Warmer, trockener Sommer; milder, feuchter Winter.",t:[10,11,13,16,20,24,27,27,23,19,14,11],p:[90,80,65,50,35,15,5,10,35,85,100,95]},
 {id:"desert",zone:1,vegetation:"Wüste mit sehr spärlichem Bewuchs",description:"Dieses subtropische Beispiel ist sehr trocken; Wüsten gibt es auch in anderen Klimazonen.",t:[15,17,21,25,29,33,35,34,31,26,21,16],p:[4,3,2,1,1,0,0,0,1,2,3,4]},
 {id:"temperate",zone:2,vegetation:"Laub- und Mischwald",description:"Ausgeprägte Jahreszeiten; in diesem Beispiel ganzjähriger Niederschlag.",t:[1,2,6,10,15,18,20,19,15,10,5,2],p:[55,45,55,60,75,90,85,80,65,60,65,60]},
 {id:"subpolar",zone:3,vegetation:"Tundra",description:"Lange kalte Winter, kurzer kühler Sommer, baumlose Vegetation.",t:[-18,-17,-12,-5,1,6,9,8,3,-4,-10,-15],p:[18,15,15,17,24,35,48,45,32,25,20,19]},
 {id:"polar",zone:4,vegetation:"Eiswüste",description:"Dieses polare Beispiel bleibt das ganze Jahr unter dem Gefrierpunkt.",t:[-32,-33,-30,-25,-20,-15,-10,-12,-18,-24,-29,-31],p:[8,7,8,7,9,12,15,15,12,9,8,8]}
];
export function climateStats(c){
 if(!c||!Array.isArray(c.t)||!Array.isArray(c.p)||c.t.length!==12||c.p.length!==12||c.t.some(v=>!Number.isFinite(v))||c.p.some(v=>!Number.isFinite(v)||v<0))return null;
 return {mean:c.t.reduce((a,b)=>a+b,0)/12,precip:c.p.reduce((a,b)=>a+b,0),amplitude:Math.max(...c.t)-Math.min(...c.t)};
}
export function shuffled(xs,rng=Math.random){const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function makeRegionalMissions(mode,rng=Math.random){
 if(mode==="climate"){
  return shuffled(CLIMATES,rng).slice(0,5).map((c,i)=>{
   const zone=i%2===0,answer=zone?ZONES[c.zone]:c.vegetation;
   const options=zone?ZONES:CLIMATES.map(x=>x.vegetation);
   return {profile:c.id,prompt:zone?"Zu welcher Klimazone passt dieses Beispiel am besten?":"Welche typische Vegetation passt zu diesem Beispiel?",answer,options:shuffled([answer,...shuffled(options.filter(x=>x!==answer),rng).slice(0,3)],rng),explain:c.description+" Typisches Beispiel: "+ZONES[c.zone]+" – "+c.vegetation+"."};
  });
 }
 if(mode==="swiss")return shuffled(CANTONS,rng).slice(0,5).map((c,i)=>{
   const [field,query]=i%3===0?["capital","Wie heisst der Hauptort des Kantons "+c.name+"?"]:i%3===1?["name","Zu welchem Kanton gehört der Hauptort "+c.capital+"?"]:["code","Welches Kürzel gehört zum Kanton "+c.name+"?"];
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
 let mode=initial==="swiss"?"swiss":"climate",selected=0,round=[],index=0,attempts=0,free=true,done=false,feedback="",picked="";
 document.title="Geo Explorer · Learn";
 root.innerHTML='<a class="back" href="#/geoexplorer">‹ Geo Explorer</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Geo Explorer</p><h1>Klima und Schweiz</h1><p class="hero-banner__lead">Landschaften verstehen und die Schweiz entdecken.</p></div></header><div id="gr-main"></div>';
 const body=root.querySelector("#gr-main"),leave=()=>free||done||confirm("Laufende Runde verlassen?");
 function reset(){selected=0;index=0;feedback="";picked="";done=false;}
 function start(){if(!leave())return;free=false;round=makeRegionalMissions(mode);attempts=0;reset();draw();}
 function answer(v){if(free||done||feedback==="correct")return;picked=v;attempts++;feedback=v===round[index].answer?"correct":"wrong";draw();}
 function climate(c,reveal){
  const s=climateStats(c);
  return '<div class="sp-visual">'+diagram(c)+'</div><p class="muted small">Orange: Monatsmitteltemperatur (°C, linke Skala). Blau: Monatsniederschlag (mm, rechte Skala). Synthetische Werte zur Übung, keine Wetterstation. Kein Walter-Lieth-Diagramm.</p><p>Jahresmittel: '+s.mean.toFixed(1)+' °C · Jahresniederschlag: '+s.precip+' mm · Temperaturspanne: '+s.amplitude+' °C.</p>'+(reveal?'<h3>'+esc(ZONES[c.zone])+' · '+esc(c.vegetation)+'</h3><p>'+esc(c.description)+'</p>':'');
 }
 function draw(){
  const q=round[index];
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs"><a class="btn btn--ghost" href="#/geoexplorer">Weltorientierung</a><button class="btn btn--ghost" data-gr-mode="climate" aria-pressed="'+(mode==="climate")+'">Klima</button><button class="btn btn--ghost" data-gr-mode="swiss" aria-pressed="'+(mode==="swiss")+'">Schweiz</button><a class="btn btn--ghost" href="#/geoexplorer/cantons">Schweiz-Kartentrainer</a><a class="btn btn--ghost" href="#/geoexplorer/aarau">Aarau</a><button class="btn btn--ghost" id="gr-free">Frei erkunden</button><button class="btn" id="gr-start">5 Missionen starten</button></div></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Geo-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde lokal gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
  '<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5")+'</p><h2>'+esc(free?(mode==="climate"?"Klima und Vegetation":"26 Kantone und Hauptorte"):q.prompt)+'</h2>'+
  (mode==="climate"?(free?'<label class="pl-control">Klimabeispiel<select id="gr-climate">'+CLIMATES.map((c,i)=>'<option value="'+i+'" '+(i===selected?"selected":"")+'>'+esc(c.vegetation)+'</option>').join("")+'</select></label>':'')+climate(free?CLIMATES[selected]:CLIMATES.find(c=>c.id===q.profile),free||feedback==="correct")+
  '<p class="muted small">Fünf vereinfachte Klimazonen. Vegetation hängt auch von Niederschlag, Höhenlage, Boden und weiteren Faktoren ab; die Grenzen sind fliessend. Die Jahreskurven zeigen idealisierte Beispiele der Nordhalbkugel.</p>':
  free?'<label class="pl-control">Kanton<select id="gr-canton">'+CANTONS.map((c,i)=>'<option value="'+i+'" '+(i===selected?"selected":"")+'>'+esc(c.name)+'</option>').join("")+'</select></label><h3>'+esc(CANTONS[selected].name)+' ('+CANTONS[selected].code+')</h3><p>Hauptort: <strong>'+esc(CANTONS[selected].capital)+'</strong></p>'+(CANTONS[selected].code==="AR"?'<p>Herisau ist Regierungssitz; Trogen ist Gerichtssitz.</p>':"")+'<details><summary>Alle 26 Kantone anzeigen</summary><table><thead><tr><th>Kürzel</th><th>Kanton</th><th>Hauptort</th></tr></thead><tbody>'+CANTONS.map(c=>'<tr><td>'+c.code+'</td><td>'+esc(c.name)+'</td><td>'+esc(c.capital)+'</td></tr>').join("")+'</tbody></table></details>':"")+
  (!free?'<div class="lg-quiz">'+q.options.map((v,i)=>'<button class="btn btn--ghost" data-gr-answer="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>':'')+
  (feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig! "+esc(q.explain):"Noch nicht richtig. Versuche es erneut.")+'</p>':'')+(feedback==="correct"?'<button class="btn" id="gr-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':'')+
  '<p class="muted small">'+(mode==="climate"?'<a class="link" href="https://www.srf.ch/sendungen/school/geschichte-geografie/von-feuchtheiss-bis-eiskalt-die-klimazonen-der-erde" target="_blank" rel="noopener">SRF school: Klimazonen</a>':'<a class="link" href="https://statistik.admin.ch/de/asset/36390092" target="_blank" rel="noopener">BFS: Karte der 26 Kantone und Hauptorte, Stand 1.1.2026</a>')+' · Ergänzende Grundlagen, kein Kompetenznachweis.</p></section>');
  body.querySelectorAll("[data-gr-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.grMode;free=true;reset();draw();}});
  body.querySelector("#gr-free").onclick=()=>{if(leave()){free=true;reset();draw();}};
  body.querySelector("#gr-start").onclick=start;
  body.querySelector("#gr-climate")?.addEventListener("change",e=>{selected=Number(e.target.value);draw();});
  body.querySelector("#gr-canton")?.addEventListener("change",e=>{selected=Number(e.target.value);draw();});
  body.querySelectorAll("[data-gr-answer]").forEach(b=>b.onclick=()=>answer(q.options[Number(b.dataset.grAnswer)]));
  body.querySelector("#gr-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordRegion(store.get("games:v1",[]),attempts));}else{index++;feedback="";picked="";}draw();});
 }
 draw();
}
