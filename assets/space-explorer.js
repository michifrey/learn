/* Space Explorer – schematic classroom models, not an ephemeris. */
export const TOPIC="nmg-mission-weltraum";
export const PLANETS=["Merkur","Venus","Erde","Mars","Jupiter","Saturn","Uranus","Neptun"];
export const PHASES=["Neumond","Zunehmende Sichel","Erstes Viertel","Zunehmender Mond","Vollmond","Abnehmender Mond","Letztes Viertel","Abnehmende Sichel"];
export const SEASONS=["März-Tagundnachtgleiche","Juni-Sonnenwende","September-Tagundnachtgleiche","Dezember-Sonnenwende"];
export function moonState(index){
 if(!Number.isInteger(index)||index<0||index>7)return null;
 const angle=index*Math.PI/4;
 return {name:PHASES[index],angle,fraction:(1-Math.cos(angle))/2,x:160-91*Math.cos(angle),y:120+91*Math.sin(angle)};
}
export function seasonState(index,latitude){
 if(!Number.isInteger(index)||index<0||index>3||!Number.isFinite(latitude)||Math.abs(latitude)>90)return null;
 const declination=[0,23.5,0,-23.5][index],rad=Math.PI/180;
 const noon=90-Math.abs(latitude-declination);
 let hours;
 if(Math.abs(latitude)===90)hours=declination===0?12:Math.sign(latitude)===Math.sign(declination)?24:0;
 else{const c=-Math.tan(latitude*rad)*Math.tan(declination*rad);hours=c<=-1?24:c>=1?0:24*Math.acos(c)/Math.PI;}
 return {declination,noon,hours,latitude,season:SEASONS[index]};
}
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
export function missions(mode,rng=Math.random){
 if(mode==="planets"){
  const a=pick([0,1,2,3,4,5,6,7],rng),b=pick([1,2,3,4,5,6,7],rng);
  return [{q:"Wähle den "+(a+1)+". Planeten von der Sonne aus.",answer:a,goal:"5"},{q:"Welcher Planet liegt direkt innerhalb der Bahn von "+PLANETS[b]+"?",answer:b-1,goal:"5"},{q:"Welcher ist der grösste Planet?",answer:4,goal:"5"},{q:"Welcher Planet liegt direkt ausserhalb des Haupt-Asteroidengürtels?",answer:4,goal:"4"},{q:"Welcher Planet ist am weitesten von der Sonne entfernt?",answer:7,goal:"5"}];
 }
 if(mode==="moon")return [0,2,4,6,pick([1,3,5,7],rng)].map(i=>({q:"Stelle die Mondphase «"+PHASES[i]+"» ein.",answer:i,goal:"11"}));
 if(mode==="seasons")return [{q:"Stelle die Stellung ein, bei der die Nordhalbkugel am stärksten zur Sonne geneigt ist.",answer:1,goal:"8"},{q:"Wann beginnt astronomisch der Sommer auf der Südhalbkugel?",answer:3,goal:"8"},{q:"Wann beginnt astronomisch der Frühling auf der Nordhalbkugel?",answer:0,goal:"8"},{q:"Wann beginnt astronomisch der Herbst auf der Nordhalbkugel?",answer:2,goal:"8"},{q:"Wann ist der Zenitstand der Sonne am nördlichen Wendekreis?",answer:1,goal:"8"}];
 return [];
}
export function recordSpace(history,attempts,t=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:TOPIC,mode:"space",total:5,attempts,correct:5}].slice(-100);
}
const planetColors=["#a29a90","#d3ae7c","#3279bb","#b95d3b","#c4a37c","#d6be8b","#8fc9cf","#496cb7"];
function planetSVG(i){
 return '<svg viewBox="0 0 360 120" role="img" aria-label="Planetensystem: Sonne und acht Planeten in Reihenfolge, nicht massstabsgetreu"><rect width="360" height="120" rx="10" fill="#101e33"/><circle cx="15" cy="60" r="15" fill="#f4bd51"/>'+PLANETS.map((name,k)=>{const x=42+k*40,r=[4,7,8,5,14,12,10,10][k];return '<circle cx="'+x+'" cy="60" r="'+r+'" fill="'+planetColors[k]+'"/>'+(k===5?'<ellipse cx="'+x+'" cy="60" rx="18" ry="4" stroke="#e2cf9d" fill="none"/>':'')+(i===k?'<circle cx="'+x+'" cy="60" r="'+(r+5)+'" stroke="#fff" stroke-width="2" fill="none"/>':'')+'<text x="'+x+'" y="100" text-anchor="middle" font-size="10" fill="#e6edf6">'+(k+1)+'</text>';}).join("")+'</svg>';
}
function moonSVG(i){
 const s=moonState(i);
 const waxing=i<4,term=17*Math.abs(Math.cos(s.angle));
 let light;
 if(i===0)light="";
 else if(i===4)light='<circle cx="270" cy="120" r="17" fill="#f8e7b5"/>';
 else{const side=waxing?1:0,inner=i===2||i===6?'L270 103':('A'+term.toFixed(3)+' 17 0 0 '+(i<2||i>6?side:1-side)+' 270 103');light='<path d="M270 103 A17 17 0 0 '+side+' 270 137 '+inner+' Z" fill="#f8e7b5"/>';}
 return '<svg viewBox="0 0 320 240" role="img" aria-label="Sonne links, Erde in der Mitte, Mond auf gewählter Bahnposition. Rechts Ansicht von der Erde."><rect width="320" height="240" rx="10" fill="#101e33"/><circle cx="160" cy="120" r="91" stroke="#55708e" fill="none"/><circle cx="20" cy="120" r="17" fill="#f3ba43"/><text x="20" y="150" fill="#fff" text-anchor="middle" font-size="10">Sonne</text><path d="M42 105h23 M42 120h23 M42 135h23" stroke="#e9b949" stroke-width="2"/><circle cx="160" cy="120" r="22" fill="#265d98"/><path d="M160 98 A22 22 0 0 0 160 142 Z" fill="#75a4db"/><circle cx="'+s.x+'" cy="'+s.y+'" r="11" fill="#3a475d"/><path d="M'+s.x+' '+(s.y-11)+' A11 11 0 0 0 '+s.x+' '+(s.y+11)+' Z" fill="#f8e7b5"/><text x="270" y="91" fill="#fff" text-anchor="middle" font-size="10">Von Erde</text><circle cx="270" cy="120" r="17" fill="#334155"/>'+light+'</svg>';
}
function seasonSVG(i){
 const d=[0,23.5,0,-23.5][i],rad=d*Math.PI/180,dx=Math.sin(rad)*43,dy=Math.cos(rad)*43;
 return '<svg viewBox="0 0 320 180" role="img" aria-label="Sonne links, Erde mit zur Sonne gerichteter oder abgewandter Achse im vereinfachten Seitenmodell"><rect width="320" height="180" rx="10" fill="#101e33"/><circle cx="35" cy="90" r="24" fill="#f3ba43"/>'+[52,71,90,109,128].map(y=>'<path d="M70 '+y+' h90" stroke="#e9b949" stroke-width="2"/>').join("")+'<circle cx="223" cy="90" r="38" fill="#264c79"/><path d="M223 52 A38 38 0 0 0 223 128Z" fill="#72a6d3"/><line x1="'+(223-dx)+'" y1="'+(90-dy)+'" x2="'+(223+dx)+'" y2="'+(90+dy)+'" stroke="#fff" stroke-width="3"/><line x1="'+(223-38*Math.cos(rad))+'" y1="'+(90+38*Math.sin(rad))+'" x2="'+(223+38*Math.cos(rad))+'" y2="'+(90-38*Math.sin(rad))+'" stroke="#b9e3ef" stroke-width="1.5" stroke-dasharray="4 3"/><text x="'+(223-dx)+'" y="'+(80-dy)+'" fill="#fff" text-anchor="middle" font-size="12">N</text><text x="223" y="164" fill="#fff" text-anchor="middle" font-size="12">Deklination '+d+'°</text></svg>';
}
export function renderSpace(root,{esc,store,initial}){
 document.title="Weltraumlabor · Learn";
 let mode=["planets","moon","seasons"].includes(initial)?initial:"planets",selected=0,latitude=47,free=true,round=[],index=0,attempts=0,feedback="",done=false;
 const tabs=[["planets","Planeten"],["moon","Mondphasen"],["seasons","Jahreszeiten"]];
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Science Explorer</p><h1>Weltraumlabor</h1><p class="hero-banner__lead">Entdecke Sonne, Erde und Mond.</p></div></header><div id="sp-main"></div>';
 const body=root.querySelector("#sp-main");
 function reset(m){mode=m;selected=0;feedback="";done=false;}
 function abandon(){return free||done||confirm("Laufende Runde verlassen?");}
 function start(){if(!abandon())return;free=false;round=missions(mode);index=0;attempts=0;reset(mode);draw();}
 function check(){if(free||done||feedback==="correct")return;attempts++;feedback=selected===round[index].answer?"correct":"wrong";draw();}
 function draw(){
  const q=round[index],s=seasonState(selected,latitude),m=moonState(selected);
  const choices=mode==="planets"?PLANETS:mode==="moon"?Array.from({length:8},(_,i)=>"Position "+(i+1)):SEASONS;
  const visual=mode==="planets"?planetSVG(selected):mode==="moon"?moonSVG(selected):seasonSVG(selected);
  const info=mode==="planets"?'<p><strong>'+PLANETS[selected]+'</strong> · '+(selected+1)+'. Planet · '+(selected<4?"Gesteinsplanet":selected<6?"Gasriese":"Eisriese")+'</p>':mode==="moon"?'<p><strong>'+m.name+'</strong> · '+Math.round(m.fraction*100)+' % der sichtbaren Mondscheibe beleuchtet.</p>':'<p><strong>'+SEASONS[selected]+'</strong> · Sonnenhöhe mittags '+s.noon.toFixed(1)+'° · theoretische Tageslänge '+s.hours.toFixed(1)+' Stunden bei '+latitude+'° Breite.</p>';
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs">'+tabs.map(([id,name])=>'<button class="btn btn--ghost" data-sp-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+name+'</button>').join("")+'<button class="btn btn--ghost" id="sp-free">Frei erkunden</button><button class="btn" id="sp-start">5 Missionen starten</button></div><p><a class="link" href="#/t/'+TOPIC+'/lernpfad">Mission Weltraum</a> · <a class="link" href="#/t/rzg-sonnensystem-erde-9/aktiv/sonnensystem">Detaillierter Sonnensystem-Simulator</a> · <a class="link" href="#/t/rzg-sonnensystem-erde-9/aktiv/polar">Polarkreise und Sonnenstand</a></p></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Weltraum-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde im lokalen Lernprofil gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
   '<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5 · Lernziel "+q.goal)+'</p><h2>'+esc(free?tabs.find(t=>t[0]===mode)[1]:q.q)+'</h2><div class="sp-visual">'+visual+'</div><div class="sp-choices">'+choices.map((label,i)=>'<button class="btn btn--ghost" data-sp-choice="'+i+'" aria-pressed="'+(i===selected)+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(label)+'</button>').join("")+'</div>'+
   (mode==="seasons"?'<label class="sp-lat">Breitengrad (Süd − / Nord +): <strong id="sp-lat-value">'+latitude+'°</strong><input id="sp-lat" type="range" min="-90" max="90" step="1" value="'+latitude+'"></label>':"")+
   '<div id="sp-info">'+(free||feedback==="correct"?info:"<p>Wähle eine Einstellung und prüfe deine Antwort.</p>")+'</div>'+
   (!free&&feedback!=="correct"?'<button class="btn" id="sp-check">Prüfen</button>':"")+
   (feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig!":"Noch nicht richtig. Probiere eine andere Einstellung.")+'</p>':"")+
   (feedback==="correct"?'<button class="btn" id="sp-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+
   '<p class="muted small">'+(mode==="planets"?"Grössen und Abstände nicht massstabsgetreu.":mode==="moon"?"Idealisierte acht Positionen, Blick von Norden; gewöhnliche Mondphasen entstehen nicht durch den Erdschatten.":"Vier idealisierte Jahrespositionen, 23.5° Achsenneigung; Projektion in Sonnenrichtung. Tageslänge ohne Atmosphäre, Dämmerung oder Horizonthindernisse; Polwerte zur Tagundnachtgleiche idealisiert.")+'</p></section>');
  body.querySelectorAll("[data-sp-mode]").forEach(b=>b.onclick=()=>{if(abandon()){free=true;reset(b.dataset.spMode);draw();}});
  body.querySelector("#sp-free").onclick=()=>{if(abandon()){free=true;reset(mode);draw();}};
  body.querySelector("#sp-start").onclick=start;
  body.querySelectorAll("[data-sp-choice]").forEach(b=>b.onclick=()=>{selected=Number(b.dataset.spChoice);feedback="";draw();});
  body.querySelector("#sp-lat")?.addEventListener("input",e=>{latitude=Number(e.target.value);body.querySelector("#sp-lat-value").textContent=latitude+"°";if(free||feedback==="correct"){const s=seasonState(selected,latitude);body.querySelector("#sp-info").textContent=SEASONS[selected]+" · Sonnenhöhe mittags "+s.noon.toFixed(1)+"° · theoretische Tageslänge "+s.hours.toFixed(1)+" Stunden."; }});
  body.querySelector("#sp-check")?.addEventListener("click",check);
  body.querySelector("#sp-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordSpace(store.get("games:v1",[]),attempts));}else{index++;selected=0;feedback="";}draw();});
 }
 draw();
}
