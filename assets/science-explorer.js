/* Science Explorer: schematic shell model for the first 18 elements. */
export const TOPIC="prisma-atombau-periodensystem";
export const ELEMENTS=[
 ["H","Wasserstoff",1,1,1],["He","Helium",18,1,4],
 ["Li","Lithium",1,2,7],["Be","Beryllium",2,2,9],["B","Bor",13,2,11],["C","Kohlenstoff",14,2,12],["N","Stickstoff",15,2,14],["O","Sauerstoff",16,2,16],["F","Fluor",17,2,19],["Ne","Neon",18,2,20],
 ["Na","Natrium",1,3,23],["Mg","Magnesium",2,3,24],["Al","Aluminium",13,3,27],["Si","Silicium",14,3,28],["P","Phosphor",15,3,31],["S","Schwefel",16,3,32],["Cl","Chlor",17,3,35],["Ar","Argon",18,3,40]
].map(([symbol,name,group,period,mass],i)=>({z:i+1,symbol,name,group,period,mass}));
export const GROUPS=[1,2,13,14,15,16,17,18];
export function atomState(p,n,e){
 if(![p,n,e].every(Number.isInteger)||p<1||p>18||n<0||n>24||e<0||e>18)return null;
 const shells=[Math.min(e,2),Math.min(Math.max(e-2,0),8),Math.max(e-10,0)];
 return {element:ELEMENTS[p-1],p,n,e,mass:p+n,charge:p-e,shells};
}
export function family(el){
 return el.group===18?"Edelgas":el.group===17?"Halogen":el.group===1&&el.z!==1?"Alkalimetall":"Andere Gruppe";
}
const pick=(xs,rng)=>xs[Math.floor(rng()*xs.length)];
export function makeMissions(mode,rng=Math.random){
 const sample=()=>pick(ELEMENTS.slice(2),rng);
 if(mode==="atom"){
  const a=sample(),b=sample(),c=pick([ELEMENTS[5],ELEMENTS[7],ELEMENTS[16]],rng),d=pick([ELEMENTS[2],ELEMENTS[10]],rng),f=sample();
  return [
   {type:"build",goal:"schule-2",title:"Baue ein neutrales "+a.name+"-"+a.mass,q:"Z = "+a.z+", A = "+a.mass+". Stelle Protonen, Neutronen und Elektronen ein.",answer:{p:a.z,n:a.mass-a.z,e:a.z},hint:"Z = Protonen; N = A − Z; bei neutralem Atom gilt E = Z."},
   {type:"build",goal:"schule-2",title:"Teilchenzahlen bestimmen",q:"Baue "+b.symbol+" mit Ordnungszahl "+b.z+" und Massenzahl "+b.mass+" als neutrales Atom.",answer:{p:b.z,n:b.mass-b.z,e:b.z},hint:"Die Massenzahl zählt nur Kernteilchen."},
   {type:"build",goal:"schule-5",title:"Ein Isotop bauen",q:"Baue "+c.name+"-"+(c.mass+2)+" neutral. Vergleiche mit "+c.name+"-"+c.mass+".",answer:{p:c.z,n:c.mass+2-c.z,e:c.z},hint:"Isotope unterscheiden sich in der Neutronenzahl, nicht in der Protonenzahl."},
   {type:"build",goal:"schule-2",title:"Ladung untersuchen",q:"Modell eines einfach positiv geladenen "+d.name+"-Ions mit A = "+d.mass+".",answer:{p:d.z,n:d.mass-d.z,e:d.z-1},hint:"Ein Elektron weniger als Protonen ergibt die Ladung +1. Das ist eine Modellaufgabe, keine Aussage über typische chemische Ionen."},
   {type:"build",goal:"schule-10",title:"Vom Kern zur Hülle",q:"Baue "+f.name+"-"+f.mass+" neutral und beobachte die besetzten Schalen.",answer:{p:f.z,n:f.mass-f.z,e:f.z},hint:"Die ersten drei Schalen werden hier vereinfacht mit 2, 8 und 8 Elektronen gefüllt."}
  ];
 }
 if(mode==="pse"){
  const a=sample(),b=sample(),c=pick([ELEMENTS[2],ELEMENTS[10],ELEMENTS[8],ELEMENTS[16],ELEMENTS[1],ELEMENTS[9],ELEMENTS[17]],rng);
  const d=sample(),f=pick([ELEMENTS[2],ELEMENTS[10]],rng);
  return [
   {type:"element",goal:"schule-10",title:"Ordnungszahl",q:"Wähle das Element mit "+a.z+" Protonen.",answer:a.z,hint:"Die Ordnungszahl steht oben im Elementkästchen."},
   {type:"element",goal:"schule-10",title:"Gruppe und Periode",q:"Wähle das Element in Gruppe "+b.group+", Periode "+b.period+".",answer:b.z,hint:"Gruppen sind Spalten, Perioden sind Zeilen."},
   {type:"choice",goal:"schule-11",title:"Elementfamilien",q:"Zu welcher Familie gehört "+c.name+" ("+c.symbol+")?",options:["Alkalimetall","Halogen","Edelgas"],answer:family(c),hint:"Gruppe 1 (ausser H), 17 und 18 sind die drei Familien."},
   {type:"choice",goal:"schule-10",title:"Aussenelektronen",q:"Wie viele Aussenelektronen hat ein neutrales "+d.name+"-Atom im einfachen Schalenmodell?",options:["1","2","3","4","5","6","7","8"],answer:String(atomState(d.z,d.mass-d.z,d.z).shells.filter(Boolean).at(-1)),hint:"Hauptgruppen 1/2 und 13–18 entsprechen 1/2 und 3–8 Aussenelektronen; Helium hat 2."},
   {type:"choice",goal:"schule-11",title:"Flammenfärbung",q:"Welche typische Flammenfarbe hat "+f.name+"?",options:["karminrot","gelb","violett"],answer:f.z===3?"karminrot":"gelb",hint:"Lithium: karminrot; Natrium: gelb; Kalium: violett. Nur theoretische Zuordnung."}
  ];
 }
 return [];
}
export function checkMission(m,value){
 return m.type==="build"?!!value&&["p","n","e"].every(k=>value[k]===m.answer[k]):value===m.answer;
}
export function recordScience(history,attempts,now=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t:now,topic:TOPIC,mode:"science",total:5,attempts,correct:5}].slice(-100);
}
function shellSVG(a){
 const dots=(count,r,cls)=>Array.from({length:count},(_,i)=>{const angle=2*Math.PI*i/count-Math.PI/2;return '<circle cx="'+(120+r*Math.cos(angle)).toFixed(2)+'" cy="'+(120+r*Math.sin(angle)).toFixed(2)+'" r="4" class="'+cls+'"/>';}).join("");
 return '<svg viewBox="0 0 240 240" role="img" aria-label="Schematisches Atom mit '+a.p+' Protonen, '+a.n+' Neutronen und '+a.e+' Elektronen"><g fill="none" stroke="currentColor" stroke-opacity=".25">'+[44,73,102].map(r=>'<circle cx="120" cy="120" r="'+r+'"/>').join("")+'</g><circle cx="120" cy="120" r="29" class="sx-nucleus"/><g fill="currentColor" text-anchor="middle"><text x="120" y="116" font-size="13" font-weight="bold">'+a.p+' p+</text><text x="120" y="132" font-size="13">'+a.n+' n</text></g>'+a.shells.map((n,i)=>dots(n,[44,73,102][i],"sx-electron")).join("")+'</svg>';
}
export function renderScience(root,{esc,store,initial,fullTable}){
 document.title="Science Explorer · Learn";
 let mode=["atom","pse"].includes(initial)?initial:"atom",missions=[],index=0,attempts=0,feedback=null,finished=false,chosen=null,explore=true,atom={p:6,n:6,e:6};
 root.innerHTML='<a class="back" href="#/lernspiele/'+TOPIC+'">‹ Lernspiele</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Science Explorer</p><h1>Atom- und Periodensystem-Labor</h1><p class="hero-banner__lead">Ausprobieren, beobachten, erklären.</p></div></header><p><a class="btn btn--ghost" href="#/chemielabor">Weiter zum Chemielabor</a></p><div id="sx-main"></div>';
 const body=root.querySelector("#sx-main");
 function start(m){mode=m;explore=false;missions=makeMissions(mode);index=0;attempts=0;feedback=null;finished=false;chosen=null;atom={p:1,n:0,e:1};draw();}
 function model(m){const a=atomState(atom.p,atom.n,atom.e);return '<div class="sx-model"><div id="sx-drawing">'+shellSVG(a)+'</div><div><h3 id="sx-element-name">'+esc(a.element.name)+' · '+a.element.symbol+'-'+a.mass+'</h3><p id="sx-mass">Ordnungszahl Z = '+a.p+' · Massenzahl A = '+a.mass+'</p><p id="sx-charge">Ladung: '+(a.charge>0?"+":"")+a.charge+' · Schalen: '+a.shells.join(" / ")+'</p>'+[["p","Protonen",1,18],["n","Neutronen",0,24],["e","Elektronen",0,18]].map(([k,label,min,max])=>'<div class="sx-control" role="group" aria-label="'+label+'"><span>'+label+'</span><button class="btn btn--ghost" data-delta="-1" data-particle="'+k+'" aria-label="'+label+' verringern" '+(atom[k]<=min||feedback==="correct"?"disabled":"")+'>−</button><input type="number" min="'+min+'" max="'+max+'" step="1" data-value="'+k+'" aria-label="'+label+'" value="'+atom[k]+'" '+(feedback==="correct"?"disabled":"")+'><button class="btn btn--ghost" data-delta="1" data-particle="'+k+'" aria-label="'+label+' erhöhen" '+(atom[k]>=max||feedback==="correct"?"disabled":"")+'>+</button></div>').join("")+'</div></div><p class="muted small">Vereinfachtes Schalenmodell, nicht massstabsgetreu; Elektronen sind keine Teilchen auf festen Kreisbahnen. Eingestellte Kombinationen müssen nicht als stabile Isotope oder typische Ionen existieren.</p>';}
 function table(){return '<div class="sx-pse" aria-label="Periodensystem: erste 18 Elemente"><span></span>'+GROUPS.map(g=>'<small>'+g+'</small>').join("")+[1,2,3].map(period=>'<small>'+period+'</small>'+GROUPS.map(group=>{const e=ELEMENTS.find(x=>x.group===group&&x.period===period);return e?'<button class="sx-element" data-element="'+e.z+'" aria-label="'+esc(e.name)+', Ordnungszahl '+e.z+'" aria-pressed="'+(chosen===e.z)+'" '+(feedback==="correct"?"disabled":"")+'><small>'+e.z+'</small><strong>'+e.symbol+'</strong></button>':'<span></span>';}).join("")).join("")+'</div>';}
 function check(value){if(explore||finished||feedback==="correct")return;attempts++;feedback=checkMission(missions[index],value)?"correct":"wrong";draw();}
 function draw(){
  const m=missions[index],isModel=explore?mode==="atom":m?.type==="build",isTable=explore?mode==="pse":m?.type==="element";
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs"><button class="btn btn--ghost" data-lab="atom" aria-pressed="'+(mode==="atom")+'">Atomlabor</button><button class="btn btn--ghost" data-lab="pse" aria-pressed="'+(mode==="pse")+'">Periodensystem</button><button class="btn btn--ghost" id="sx-free">Frei erkunden</button><button class="btn" id="sx-start">'+(explore?"5 Missionen starten":"Neue Runde")+'</button></div><p class="muted small">Lernziele 2, 5, 10 und 11 · <a href="#/t/'+TOPIC+'/lernpfad">Zum Lernpaket</a></p></section>'+
  (finished?'<section class="card sx-card"><h2>Alle fünf Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Auch mehrere Versuche sind Teil des Lernens.</p><p>Eine abgeschlossene Lernspielrunde wurde lokal gespeichert. Kein Kompetenznachweis und keine Note.</p><a class="btn" href="#/missionen">Zu deinen Lernmissionen</a></section>':
  '<section class="card sx-card">'+(explore?'<h2>'+ (mode==="atom"?"Experimentiere mit Teilchen":"Entdecke alle 118 Elemente")+'</h2><p>'+(mode==="atom"?"Verändere Protonen, Neutronen und Elektronen. Beobachte, was sich ändert.":"Wähle ein Element und sieh seine Eigenschaften.")+'</p>':'<p class="eyebrow">Mission '+(index+1)+' von 5 · Lernziel '+esc(m.goal.replace("schule-",""))+'</p><h2>'+esc(m.title)+'</h2><p>'+esc(m.q)+'</p>')+
  (isModel?model(m):isTable?(explore&&fullTable?'<div id="pse-full"></div>':table()):m.options.map((x,i)=>'<button class="btn btn--ghost sx-option" data-option="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(x)+'</button>').join(""))+
  (explore&&mode==="pse"&&chosen&& !fullTable?(()=>{const e=ELEMENTS[chosen-1];return '<p><strong>'+esc(e.name)+'</strong> · Gruppe '+e.group+' · Periode '+e.period+' · '+family(e)+'</p><p>Beispielisotop: '+e.symbol+'-'+e.mass+'; neutrales Atom: '+e.z+' Protonen, '+(e.mass-e.z)+' Neutronen, '+e.z+' Elektronen.</p>';})():"")+
  (!explore&&isModel&&feedback!=="correct"?'<button class="btn" id="sx-check">Atom prüfen</button>':"")+
  (!explore?'<details><summary>Hinweis</summary><p>'+esc(m.hint)+'</p></details>':"")+
  (feedback?'<p role="status" class="sx-feedback">'+(feedback==="correct"?"Richtig!":"Noch nicht richtig. Verändere deine Auswahl und prüfe erneut.")+'</p>':"")+
  (feedback==="correct"?'<button class="btn" id="sx-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+'</section>');
  if(explore&&isTable&&fullTable){fullTable(body.querySelector("#pse-full"),{esc,initial:chosen??9,onSelect:z=>{chosen=z;}});}
  body.querySelectorAll("[data-lab]").forEach(b=>b.onclick=()=>{if(!explore&&!finished&&!confirm("Laufende Runde verlassen?"))return;mode=b.dataset.lab;explore=true;finished=false;feedback=null;chosen=null;draw();});
  body.querySelector("#sx-free").onclick=()=>{if(!explore&&!finished&&!confirm("Laufende Runde verlassen?"))return;explore=true;finished=false;feedback=null;draw();};
  body.querySelector("#sx-start").onclick=()=>{if(explore||finished||confirm("Neue Runde beginnen?"))start(mode);};
  const update=(k,value)=>{const max=k==="n"?24:18,min=k==="p"?1:0;if(!Number.isInteger(value)||value<min||value>max){draw();return;}atom[k]=value;feedback=null;draw();};
  body.querySelectorAll("[data-delta]").forEach(b=>b.onclick=()=>update(b.dataset.particle,atom[b.dataset.particle]+Number(b.dataset.delta)));
  body.querySelectorAll("[data-value]").forEach(b=>b.oninput=()=>{
   const k=b.dataset.value,value=b.value===""?NaN:Number(b.value),min=k==="p"?1:0,max=k==="n"?24:18;
   if(Number.isInteger(value)&&value>=min&&value<=max)atom[k]=value;
   const valid=[...body.querySelectorAll("[data-value]")].every(i=>i.value!==""&&i.checkValidity());
   const checkButton=body.querySelector("#sx-check");if(checkButton)checkButton.disabled=!valid;
   if(!valid)return;
   const a=atomState(atom.p,atom.n,atom.e);
   body.querySelector("#sx-drawing").innerHTML=shellSVG(a);
   body.querySelector("#sx-element-name").textContent=a.element.name+" · "+a.element.symbol+"-"+a.mass;
   body.querySelector("#sx-mass").textContent="Ordnungszahl Z = "+a.p+" · Massenzahl A = "+a.mass;
   body.querySelector("#sx-charge").textContent="Ladung: "+(a.charge>0?"+":"")+a.charge+" · Schalen: "+a.shells.join(" / ");
   body.querySelectorAll("[data-delta]").forEach(btn=>{const k=btn.dataset.particle,v=atom[k]+Number(btn.dataset.delta);btn.disabled=v<(k==="p"?1:0)||v>(k==="n"?24:18);});
   feedback=null;body.querySelector(".sx-feedback")?.remove();
  });
  if(!(explore&&fullTable))body.querySelectorAll("[data-element]").forEach(b=>b.onclick=()=>{chosen=Number(b.dataset.element);if(explore)draw();else check(chosen);});
  body.querySelectorAll("[data-option]").forEach(b=>b.onclick=()=>check(m.options[Number(b.dataset.option)]));
  body.querySelector("#sx-check")?.addEventListener("click",()=>check(atom));
  body.querySelector("#sx-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){finished=true;store.set("games:v1",recordScience(store.get("games:v1",[]),attempts));}else{index++;feedback=null;chosen=null;}draw();});
 }
 draw();
}
