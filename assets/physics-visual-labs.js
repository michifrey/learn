import {LABS,calculate,PHYSICS_CHECKS} from "./physics-models.js?v=7";
import {mountInductionView} from "./induction-view.js?v=2";
import {RIPPLE_TANK,calculateRippleTank} from "./ripple-tank-model.js?v=1";
import {mountRippleTankView} from "./ripple-tank-view.js?v=2";
export const PHYSICS_MODES=LABS.map(x=>x.id);
const fmt=v=>typeof v==="number"?v.toLocaleString("de-CH",{maximumSignificantDigits:5}):v;
export function renderPhysicsLabs(root,{esc,initial,variant,stillHere}){
 const rippleTank=initial==="interference"&&variant==="wellenwanne";
 const m=rippleTank?RIPPLE_TANK:LABS.find(x=>x.id===initial)||LABS[0];
 const initialSettings=Object.fromEntries(m.params.map(({key,value})=>[key,value]));
 document.title=m.name+" · Learn";let s={...initialSettings},time=0,playing=false,frame=0,last=0;
 const stop=()=>{playing=false;cancelAnimationFrame(frame);frame=0;};
 const groups=[...new Set(LABS.map(x=>x.group))];
 const choices={closed:["Offen","Geschlossen"],parallel:["Reihenschaltung","Parallelschaltung"],medium:["Luft","Wasser","Vakuum"],sourceB:["Aus","Ein"]};
 const paramName=p=>p.label.split(": 0")[0];
 const paramValue=(p,v)=>choices[p.key]?choices[p.key][v]:fmt(v)+(p.unit?" "+p.unit:"");
 const control=p=>'<label class="lab-slider">'+esc(paramName(p))+' <strong id="pl-value-'+p.key+'">'+esc(paramValue(p,s[p.key]))+'</strong>'+(choices[p.key]?'<select data-pl-param="'+p.key+'" style="width:100%;min-height:44px">'+choices[p.key].map((label,i)=>'<option value="'+i+'" '+(s[p.key]===i?'selected':'')+'>'+esc(label)+'</option>').join("")+'</select>':'<input data-pl-param="'+p.key+'" type="range" min="'+p.min+'" max="'+p.max+'" step="'+p.step+'" value="'+s[p.key]+'" aria-valuetext="'+esc(paramValue(p,s[p.key]))+'">')+'</label>';
 const quiz=m.quiz??PHYSICS_CHECKS[m.id];
 const interferenceModes=m.id==="interference"?'<nav class="row lab-mode-links" aria-label="Interferenz-Versuchsmodus">'
  +'<a class="btn btn--ghost" href="#/physiklabor/interference"'+(rippleTank?'':' aria-current="page"')+'>Wellenkurven</a>'
  +'<a class="btn btn--ghost" href="#/physiklabor/interference/wellenwanne"'+(rippleTank?' aria-current="page"':'')+'>Wellenwanne</a></nav>':'';
 const quizHtml='<section class="card lab-toolbar" aria-labelledby="pl-check-title"><h2 id="pl-check-title">Vorhersagen, experimentieren, prüfen</h2><p>1. Wähle deine Vermutung. 2. Verändere die Parameter und beobachte. 3. Prüfe deine Antwort.</p><fieldset style="min-width:0;border:0;padding:0;margin:0"><legend><strong>'+esc(quiz.question)+'</strong></legend>'+quiz.options.map((o,i)=>'<label style="display:flex;align-items:center;gap:10px;min-height:44px;overflow-wrap:anywhere"><input type="radio" name="pl-prediction" value="'+i+'"><span>'+esc(o)+'</span></label>').join("")+'</fieldset><div class="row" style="flex-wrap:wrap"><button class="btn btn--ghost" id="pl-observe" type="button">Beobachtung merken</button><button class="btn" id="pl-check" type="button">Antwort prüfen</button></div><p id="pl-observation" class="small" role="status" style="overflow-wrap:anywhere"></p><p id="pl-feedback" role="status" aria-live="polite"></p></section>';
 const apparatus={
  newton:{mainParameter:"F",question:"Was passiert mit dem Wagen, wenn du den Schub auf null stellst?",key:"Oben siehst du das Kraftpaar. Unten fährt der Wagen auf einer Schiene mit Metermarken."},
  pressure:{mainParameter:"h",question:"Wie verändert sich der Druck, wenn der Sensor tiefer sinkt?",key:"Gelb markiert den Drucksensor. Die Skala zeigt seine Tiefe ab der Flüssigkeitsoberfläche."},
  gas:{mainParameter:"V",question:"Was passiert mit dem Druck, wenn der Kolben das Gas zusammendrückt?",key:"Links ist der Gasraum. Der Kolben bestimmt sein Volumen."},
  buoyancy:{mainParameter:"body",question:"Wann schwimmt ein Körper, wann schwebt er und wann sinkt er?",key:"Die Pfeile zeigen Auftrieb und Gewichtskraft auf derselben Skala. Der dunklere Teil des Körpers ist eingetaucht."},
  bernoulli:{mainParameter:"A2",question:"Was passiert mit Tempo und Druck, wenn das Rohr enger wird?",key:"Die Punkte zeigen das Tempo in beiden Rohrabschnitten auf derselben Skala. Gelb markiert die Messstellen."}
 }[m.id];
 const mainParameter=m.params.find(p=>p.key===apparatus?.mainParameter);
 const menuGroups=groups.map(group=>`<optgroup label="${esc(group)}">${LABS.filter(item=>item.group===group).map(item=>
  `<option value="${item.id}"${item.id===m.id?" selected":""}>${esc(item.name)}</option>`).join("")}</optgroup>`).join("");
 const playback=m.duration?`<button class="btn" id="pl-play">Abspielen</button><button class="btn btn--ghost" id="pl-step" type="button">+0,25 s</button>`:"";
 const timeControl=m.duration?`<label class="lab-slider">Modellzeit <strong id="pl-time-label">0 s</strong>
  <input id="pl-time" type="range" aria-valuetext="0 s" min="0" max="${m.duration}" step=".01" value="0"></label>`:"";
 const topic=m.group==="Wellen, Optik und Akustik"?"#/t/prisma-nervensystem-akustik-optik/lernpfad":m.group==="Mechanik"?"#/t/prisma-kraefte-bewegung/lernpfad":null;
 root.innerHTML=`
  <a class="back" href="#/trainieren">‹ Training</a>
  <header class="experiment-heading pl-heading">
   <div class="pl-heading-bar"><span>Physik Visual Labs · ${esc(m.group)}</span>
    <button class="btn btn--ghost" type="button" id="pl-switch" aria-controls="pl-menu" aria-expanded="false">Versuch wechseln</button></div>
   <h1>${esc(m.name)}</h1>${apparatus?`<p>${esc(apparatus.question)}</p>`:""}
  </header>
  <section class="card pl-menu" id="pl-menu" hidden>
   <label class="pl-control" for="pl-select">Simulator auswählen<select id="pl-select">${menuGroups}</select></label>
   <nav class="row sx-tabs" aria-label="Weitere Physiklabore">
    <a class="btn btn--ghost" href="#/physiklabor/circle">Kreisbahn, Coriolis und Wurf</a>
    <a class="btn btn--ghost" href="#/physiklabor/reflection">Reflexion und Brechung</a>
    <a class="btn btn--ghost" href="#/physiklabor/sound">Akustik-Missionen</a>
   </nav>
  </section>
  <div class="lab-layout pl-apparatus" id="pl-body">
   <section class="card lab-stage" aria-label="Versuchsaufbau">${interferenceModes}
    <div class="lab-scene" id="pl-scene"></div>
    ${apparatus?`<p class="small pl-apparatus-key">${esc(apparatus.key)}</p>`:""}
    <div class="row lab-playback">${playback}<button class="btn btn--ghost" id="pl-reset">Zurücksetzen</button></div>
    ${timeControl}${mainParameter?control(mainParameter):""}
   </section>
   <section class="card lab-panel"><h2>Versuch einstellen</h2>
    ${m.params.filter(p=>p!==mainParameter).map(control).join("")}
    <div class="lab-stats" id="pl-stats"></div>
   </section>
  </div>
  ${quizHtml}
  <section class="card lab-toolbar"><h2>Experiment und Merksatz</h2><p>${esc(m.experiment)}</p>
   <details><summary>Erklärung und Formel</summary>
    <p>${esc(m.answer)}</p><p>${esc(m.explain.replaceAll("&lt;","<"))}</p><p class="lab-formula">${esc(m.formula)}</p>
    <p class="muted small">${esc(m.limit)}</p>
    <p class="small"><a href="https://openstax.org/details/books/college-physics-2e" target="_blank" rel="noopener noreferrer">OpenStax College Physics 2e</a></p>
   </details>
   ${topic?`<p><a class="link" href="${topic}">Zum verwandten Lernangebot</a></p>`:""}
  </section>`;
 const body=root.querySelector("#pl-body"),$=q=>root.querySelector(q);
 const scene=$("#pl-scene"),statsPanel=$("#pl-stats");
 const updateInduction=m.id==="induction"?mountInductionView(scene,m.duration,fmt):null;
 const updateRippleTank=rippleTank?mountRippleTankView(scene):null;
 const customScene=Boolean(updateInduction||updateRippleTank);
 const renderOptions={withSvg:!customScene};
 const readModel=()=>rippleTank?calculateRippleTank(s,time):calculate(m.id,s,time,renderOptions);
 const statValue=(value,unit)=>String(fmt(value))+(unit?" "+unit:"");
 const statRows=stats=>stats.map(([label,value,unit])=>
  '<div><span>'+esc(label)+'</span><strong>'+esc(statValue(value,unit))+'</strong></div>').join("");
 let statCells;

 function live(){
  if(!stillHere()||!body.isConnected){stop();return;}
  const r=readModel();
  if(!r){stop();return;}
  if(customScene){
   if(updateRippleTank)updateRippleTank(r.surface);
   else updateInduction(r.induction,s,time);
   if(!statCells){
    statsPanel.innerHTML=statRows(r.stats);
    statCells=statsPanel.querySelectorAll("strong");
   }
   for(const [index,[,value,unit]] of r.stats.entries()){
    const display=statValue(value,unit);
    if(statCells[index].textContent!==display)statCells[index].textContent=display;
   }
  }else{
   scene.innerHTML=r.svg;
   statsPanel.innerHTML=statRows(r.stats);
  }
  if(m.duration){
   $("#pl-time").value=time;
   $("#pl-time").setAttribute("aria-valuetext",fmt(time)+" s");
   $("#pl-time-label").textContent=fmt(time)+" s";
   $("#pl-play").textContent=playing?"Pause":"Abspielen";
  }
 }
 function tick(stamp){if(!playing||!stillHere()||!body.isConnected){stop();return;}time=Math.min(m.duration,time+(last?Math.min(.05,(stamp-last)/1000):0));last=stamp;if(time>=m.duration)stop();live();if(playing)frame=requestAnimationFrame(tick);}
 $("#pl-switch").onclick=()=>{
  const menu=$("#pl-menu"),opening=menu.hidden;
  menu.hidden=!opening;$("#pl-switch").setAttribute("aria-expanded",String(opening));
  if(opening)$("#pl-select").focus();
 };
 $("#pl-select").onchange=e=>{stop();location.hash="#/physiklabor/"+e.target.value;};
 $("#pl-reset").onclick=()=>{stop();s={...initialSettings};time=0;for(const p of m.params){$('[data-pl-param="'+p.key+'"]').value=s[p.key];$("#pl-value-"+p.key).textContent=paramValue(p,s[p.key]);const el=$('[data-pl-param="'+p.key+'"]');if(el.type==="range")el.setAttribute("aria-valuetext",paramValue(p,s[p.key]));}$("#pl-feedback").textContent="";$("#pl-observation").textContent="";snapshot=null;root.querySelectorAll('[name="pl-prediction"]').forEach(el=>el.checked=false);live();};
 if(m.duration){$("#pl-step").onclick=()=>{stop();time=Math.min(m.duration,time+.25);live();};$("#pl-play").onclick=()=>{if(playing){stop();live();return;}if(time>=m.duration)time=0;playing=true;last=0;live();frame=requestAnimationFrame(tick);};$("#pl-time").oninput=e=>{stop();time=Number(e.target.value);live();};}
 body.querySelectorAll("[data-pl-param]").forEach(el=>el.oninput=()=>{stop();const k=el.dataset.plParam,p=m.params.find(p=>p.key===k);s[k]=Number(el.value);time=0;$("#pl-value-"+k).textContent=paramValue(p,s[k]);if(el.type==="range")el.setAttribute("aria-valuetext",paramValue(p,s[k]));live();});
 let snapshot=null;
 const describe=()=>readModel().stats.slice(0,3).map(([label,value,unit])=>label+": "+statValue(value,unit)).join(" · ");
 $("#pl-observe").onclick=()=>{stop();live();const current=describe();$("#pl-observation").textContent=snapshot===null?"Ausgangswert: "+current:"Vorher: "+snapshot+" | Jetzt: "+current;if(snapshot===null)snapshot=current;};
 $("#pl-check").onclick=()=>{const selected=root.querySelector('[name="pl-prediction"]:checked');$("#pl-feedback").textContent=!selected?"Wähle zuerst eine Vermutung.":Number(selected.value)===quiz.correct?"Richtig. "+quiz.explanation:"Noch nicht richtig. "+quiz.explanation;};
 root.querySelectorAll('[name="pl-prediction"]').forEach(el=>el.onchange=()=>{$("#pl-feedback").textContent="";});
 live();
}
