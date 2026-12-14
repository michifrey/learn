/* Chemistry lab: symbolic classroom models, no experimental instructions. */
export const CHEM_TOPIC="prisma-chemische-reaktionen";
export const ATOMS=["H","C","N","O","Mg","Fe","Na","Cl"];
export const MOLECULES=[
 {formula:"H2",name:"Wasserstoff",atoms:{H:2}}, {formula:"O2",name:"Sauerstoff",atoms:{O:2}},
 {formula:"N2",name:"Stickstoff",atoms:{N:2}}, {formula:"H2O",name:"Wasser",atoms:{H:2,O:1}},
 {formula:"CO2",name:"Kohlenstoffdioxid",atoms:{C:1,O:2}}, {formula:"CH4",name:"Methan",atoms:{C:1,H:4}},
 {formula:"NH3",name:"Ammoniak",atoms:{N:1,H:3}}
];
const species=Object.fromEntries([...MOLECULES,{formula:"C",name:"Kohlenstoff",atoms:{C:1}},{formula:"Mg",name:"Magnesium",atoms:{Mg:1}},{formula:"MgO",name:"Magnesiumoxid",atoms:{Mg:1,O:1}},{formula:"Fe",name:"Eisen",atoms:{Fe:1}},{formula:"Fe2O3",name:"Eisen(III)-oxid",atoms:{Fe:2,O:3}},{formula:"Na",name:"Natrium",atoms:{Na:1}},{formula:"Cl2",name:"Chlor",atoms:{Cl:2}},{formula:"NaCl",name:"Natriumchlorid",atoms:{Na:1,Cl:1}}].map(s=>[s.formula,s]));
export const REACTIONS=[
 {id:"water",left:["H2","O2"],right:["H2O"],solution:[2,1,2],goal:"2"},
 {id:"carbon",left:["C","O2"],right:["CO2"],solution:[1,1,1],goal:"2"},
 {id:"magnesium",left:["Mg","O2"],right:["MgO"],solution:[2,1,2],goal:"3"},
 {id:"iron",left:["Fe","O2"],right:["Fe2O3"],solution:[4,3,2],goal:"3"},
 {id:"salt",left:["Na","Cl2"],right:["NaCl"],solution:[2,1,2],goal:"2"},
 {id:"methane",left:["CH4","O2"],right:["CO2","H2O"],solution:[1,2,1,2],goal:"3"}
];
export const formulaText=s=>s.replace(/[0-9]/g,x=>"₀₁₂₃₄₅₆₇₈₉"[Number(x)]);
const gcd=(a,b)=>b?gcd(b,a%b):a;
export function countAtoms(formulas,coefficients){
 if(formulas.length!==coefficients.length||formulas.some(f=>!species[f])||coefficients.some(n=>!Number.isInteger(n)||n<1||n>8))return null;
 const total={};
 formulas.forEach((f,i)=>{for(const [el,n] of Object.entries(species[f].atoms))total[el]=(total[el]||0)+n*coefficients[i];});
 return total;
}
export function balanceState(r,values){
 if(!Array.isArray(values)||values.length!==r.left.length+r.right.length)return null;
 const left=countAtoms(r.left,values.slice(0,r.left.length)),right=countAtoms(r.right,values.slice(r.left.length));
 if(!left||!right)return null;
 const elements=[...new Set([...Object.keys(left),...Object.keys(right)])];
 const rows=elements.map(el=>({el,left:left[el]||0,right:right[el]||0}));
 const balanced=rows.every(x=>x.left===x.right);
 return {rows,balanced,minimal:balanced&&values.reduce(gcd)===1};
}
export function compositionCorrect(m,counts){
 return ATOMS.every(el=>(counts[el]??0)===(m.atoms[el]??0));
}
export function sampleLab(mode,rng=Math.random){
 const source=mode==="molecule"?MOLECULES:REACTIONS,copy=[...source];
 for(let i=copy.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
 return copy.slice(0,5);
}
export function recordChem(history,attempts,t=Date.now()){
 return !Number.isSafeInteger(attempts)||attempts<5?history:[...(Array.isArray(history)?history:[]),{t,topic:CHEM_TOPIC,mode:"chemistry",total:5,attempts,correct:5}].slice(-100);
}
function atomGraphic(counts){
 const list=ATOMS.flatMap(el=>Array.from({length:counts[el]||0},()=>el));
 const palette={H:"#94a3b8",C:"#475569",N:"#2563eb",O:"#dc2626",Mg:"#0d9488",Fe:"#b45309",Na:"#7c3aed",Cl:"#15803d"};
 return '<svg viewBox="0 0 320 '+Math.max(126,Math.ceil(list.length/7)*44+18)+'" role="img" aria-label="Teilchenanzahl: '+list.join(", ")+'">'+list.map((el,i)=>{const x=28+(i%7)*44,y=28+Math.floor(i/7)*44;return '<circle cx="'+x+'" cy="'+y+'" r="17" fill="'+palette[el]+'"/><text x="'+x+'" y="'+(y+4)+'" fill="white" font-size="13" font-weight="700" text-anchor="middle">'+el+'</text>';}).join("")+'</svg>';
}
export function renderChemistry(root,{esc,store,initial}){
 document.title="Chemielabor · Learn";
 let mode=initial==="molecule"?"molecule":"balance",free=true,round=[],index=0,attempts=0,done=false,feedback="",selection=0,counts={},coeff=[];
 const target=()=>free?(mode==="molecule"?MOLECULES:REACTIONS)[selection]:round[index];
 function reset(){counts={H:0,C:0,N:0,O:0};coeff=target()?.left?[...target().left,...target().right].map(()=>1):[];feedback="";}
 reset();
 root.innerHTML='<a class="back" href="#/science">‹ Science Explorer</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Science Explorer</p><h1>Chemielabor</h1><p class="hero-banner__lead">Atome zählen, Moleküle verstehen und Reaktionsgleichungen ausgleichen.</p></div></header><div id="ch-main"></div>';
 const body=root.querySelector("#ch-main");
 function check(){if(done||feedback==="correct")return;const t=target(),s=mode==="balance"?balanceState(t,coeff):null;attempts++;feedback=mode==="molecule"?(compositionCorrect(t,counts)?"correct":"wrong"):s?.minimal?"correct":s?.balanced?"multiple":"wrong";draw();}
 function start(){free=false;done=false;round=sampleLab(mode);index=0;attempts=0;reset();draw();}
 function draw(){
  const t=target(),s=mode==="balance"?balanceState(t,coeff):null;
  const lock=feedback==="correct";
  const control=(i,f)=>'<div class="ch-species"><div class="ch-coeff"><button class="btn btn--ghost" data-cidx="'+i+'" data-change="-1" '+(lock||coeff[i]===1?"disabled":"")+' aria-label="Koeffizient verringern">−</button><strong>'+coeff[i]+'</strong><button class="btn btn--ghost" data-cidx="'+i+'" data-change="1" '+(lock||coeff[i]===8?"disabled":"")+' aria-label="Koeffizient erhöhen">+</button></div><strong class="ch-formula">'+formulaText(f)+'</strong><small>'+esc(species[f].name)+'</small></div>';
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs"><button class="btn btn--ghost" data-ch-mode="molecule" aria-pressed="'+(mode==="molecule")+'">Molekülbau</button><button class="btn btn--ghost" data-ch-mode="balance" aria-pressed="'+(mode==="balance")+'">Gleichungen</button><button class="btn btn--ghost" id="ch-free">Frei erkunden</button><button class="btn" id="ch-start">'+(free?"5 Missionen starten":"Neue Runde")+'</button></div><p class="muted small">Atombau: Schulziele 6–8 · Chemische Reaktionen: Lernziele 2 und 3. <a class="link" href="#/t/'+CHEM_TOPIC+'/lernpfad">Zum Lernpaket</a></p></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Chemie-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Die Runde ist im lokalen Lernprofil gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
  '<section class="card sx-card">'+(free?'<label class="ch-select">Modell auswählen<select id="ch-selection">'+(mode==="molecule"?MOLECULES:REACTIONS).map((x,i)=>'<option value="'+i+'" '+(selection===i?"selected":"")+'>'+esc(mode==="molecule"?x.name+" ("+formulaText(x.formula)+")":x.left.map(formulaText).join(" + ")+" → "+x.right.map(formulaText).join(" + "))+'</option>').join("")+'</select></label>':'<p class="eyebrow">Mission '+(index+1)+' von 5</p>')+
  (mode==="molecule"?'<h2>Baue '+esc(t.name)+' · '+formulaText(t.formula)+'</h2><p>Wähle die richtige Anzahl Atome jeder Sorte. Die tiefgestellten Zahlen geben die Anzahl der Atome an.</p><div class="ch-molecule">'+atomGraphic(counts)+'</div><div class="ch-atom-controls">'+["H","C","N","O"].map(el=>'<div><strong>'+el+'</strong><button class="btn btn--ghost" data-atom="'+el+'" data-change="-1" '+(lock||!counts[el]?"disabled":"")+' aria-label="'+el+' verringern">−</button><span>'+counts[el]+'</span><button class="btn btn--ghost" data-atom="'+el+'" data-change="1" '+(lock||counts[el]>=6?"disabled":"")+' aria-label="'+el+' erhöhen">+</button></div>').join("")+'</div><p class="muted small">Das Modell zeigt die Zusammensetzung, nicht die Bindungen, Geometrie oder Stabilität eines Moleküls.</p>':
  '<h2>Gleiche die Reaktion aus</h2><p>Ändere nur die grossen Zahlen vor den Formeln (Koeffizienten). Auf beiden Seiten muss jede Atomsorte gleich oft vorkommen.</p><div class="ch-equation"><div><h3>Edukte</h3><div class="ch-side">'+t.left.map((f,i)=>control(i,f)).join('<span class="ch-plus">+</span>')+'</div></div><span class="ch-arrow" aria-label="reagieren zu">→</span><div><h3>Produkte</h3><div class="ch-side">'+t.right.map((f,i)=>control(i+t.left.length,f)).join('<span class="ch-plus">+</span>')+'</div></div></div><table class="ch-count"><thead><tr><th>Atomsorte</th><th>Edukte</th><th>Produkte</th><th>Vergleich</th></tr></thead><tbody>'+s.rows.map(r=>'<tr><th>'+r.el+'</th><td>'+r.left+'</td><td>'+r.right+'</td><td>'+(r.left===r.right?"gleich":"ungleich")+'</td></tr>').join("")+'</tbody></table><p class="muted small">Das ist eine symbolische Reaktionsgleichung, kein Versuch und keine Aussage zu Reaktionsbedingungen. Bei gewöhnlichen chemischen Reaktionen bleiben Atome erhalten.</p>')+
  (!lock?'<button class="btn" id="ch-check">Prüfen</button>':'')+
  (feedback?'<p role="status" class="sx-feedback">'+(feedback==="correct"?"Richtig!":feedback==="multiple"?"Die Atome stimmen überein. Kürze die Koeffizienten auf die kleinsten ganzen Zahlen.":"Noch nicht richtig. Vergleiche die Anzahl der Atome.")+'</p>':'')+
  (lock&&!free?'<button class="btn" id="ch-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':lock&&free?'<button class="btn btn--ghost" id="ch-reset">Noch einmal</button>':'')+'</section>');
  const leave=()=>free||done||confirm("Laufende Runde verlassen?");
  body.querySelectorAll("[data-ch-mode]").forEach(b=>b.onclick=()=>{if(!leave())return;mode=b.dataset.chMode;free=true;done=false;selection=0;reset();draw();});
  body.querySelector("#ch-free").onclick=()=>{if(!leave())return;free=true;done=false;selection=0;reset();draw();};
  body.querySelector("#ch-start").onclick=()=>{if(leave())start();};
  body.querySelector("#ch-selection")?.addEventListener("change",e=>{selection=Number(e.target.value);reset();draw();});
  body.querySelectorAll("[data-atom]").forEach(b=>b.onclick=()=>{const k=b.dataset.atom;counts[k]+=Number(b.dataset.change);feedback="";draw();});
  body.querySelectorAll("[data-cidx]").forEach(b=>b.onclick=()=>{coeff[Number(b.dataset.cidx)]+=Number(b.dataset.change);feedback="";draw();});
  body.querySelector("#ch-check")?.addEventListener("click",check);
  body.querySelector("#ch-reset")?.addEventListener("click",()=>{reset();draw();});
  body.querySelector("#ch-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordChem(store.get("games:v1",[]),attempts));}else{index++;reset();}draw();});
 }
 draw();
}
