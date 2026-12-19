/* Physics Explorer: ideal planar optical rays and a normalized sound-pressure waveform. */
export const TOPIC="prisma-nervensystem-akustik-optik";
export const LABS=[["reflection","Reflexion"],["refraction","Brechung"],["sound","Akustik"]];
export const MEDIA={Luft:1,Wasser:1.33,Glas:1.5};
export function optics(mode,angle,from="Luft",to="Wasser"){
 if(!Number.isFinite(angle)||angle<0||angle>80||!Object.hasOwn(MEDIA,from)||!Object.hasOwn(MEDIA,to))return null;
 if(mode==="reflection")return {incident:angle,reflected:angle,refracted:null,total:false};
 if(mode!=="refraction")return null;
 const ratio=MEDIA[from]/MEDIA[to]*Math.sin(angle*Math.PI/180);
 return {incident:angle,reflected:angle,refracted:ratio>1+1e-12?null:Math.asin(Math.min(1,ratio))*180/Math.PI,total:ratio>1+1e-12};
}
export function soundState(frequency,amplitude,medium){
 if(!Number.isInteger(frequency)||frequency<100||frequency>1000||!Number.isInteger(amplitude)||amplitude<0||amplitude>100||!["Luft","Vakuum"].includes(medium))return null;
 return {frequency,amplitude,medium,cycles:frequency*.01,propagates:medium==="Luft"&&amplitude>0};
}
const q=(goal,prompt,state,options,answer,explain)=>({goal,prompt,state,options,answer,explain});
const R={angle:40,from:"Luft",to:"Wasser"},S={frequency:400,amplitude:50,medium:"Luft"};
export const BANK={
 reflection:[
 q("6","Wie gross ist der Reflexionswinkel?",{...R,angle:30},["15°","30°","60°"],1,"Einfallswinkel und Reflexionswinkel sind gleich gross."),
 q("6","Von welcher Linie aus wird der Einfallswinkel gemessen?",R,["Vom Spiegel","Vom Lot","Von der Lichtquelle"],1,"Das Lot steht senkrecht auf der Oberfläche."),
 q("6","Was geschieht bei senkrechtem Einfall?",{...R,angle:0},["Der Strahl läuft zurück.","Der Strahl läuft entlang des Spiegels.","Der Strahl verschwindet."],0,"Der Strahl wird auf demselben Weg zurückgeworfen."),
 q("6","Wie gross wird der Reflexionswinkel bei 70° Einfallswinkel?",{...R,angle:70},["20°","35°","70°"],2,"Die Winkel werden beide zum Lot gemessen."),
 q("6","Wie breitet sich Licht in einem gleichförmigen durchsichtigen Medium aus?",R,["Geradlinig","Immer kreisförmig","Zickzackförmig"],0,"Im Strahlenmodell breitet sich Licht dort geradlinig aus.")
 ],
 refraction:[
 q("7","Wohin wird der Strahl beim Übergang von Luft zu Wasser gebrochen?",R,["Zum Lot hin","Vom Lot weg","Immer zurück"],0,"Wasser hat einen höheren Brechungsindex als Luft."),
 q("7","Was passiert bei senkrechtem Einfall von Luft in Glas?",{angle:0,from:"Luft",to:"Glas"},["Die Richtung ändert sich nicht.","Der Strahl wird um 90° gebrochen.","Der Strahl verschwindet."],0,"Bei senkrechtem Einfall ändert sich die Richtung nicht."),
 q("7","Wohin wird der Strahl beim Übergang von Wasser zu Luft bei 30° gebrochen?",{angle:30,from:"Wasser",to:"Luft"},["Zum Lot hin","Vom Lot weg","Immer parallel zum Lot"],1,"Beim Übergang zum optisch dünneren Medium wächst der Winkel."),
 q("7","Was geschieht bei 60° Einfallswinkel von Glas zu Luft?",{angle:60,from:"Glas",to:"Luft"},["Totalreflexion","Keine Richtungsänderung","Licht wird zu Schall"],0,"Oberhalb des Grenzwinkels gibt es keinen gebrochenen Strahl."),
 q("7","Welches Medium hat im Modell den höheren Brechungsindex?",R,["Luft","Wasser","Beide gleich"],1,"Luft: etwa 1; Wasser: etwa 1.33.")
 ],
 sound:[
 q("4","Was geschieht mit der Tonhöhe, wenn die Frequenz steigt?",S,["Sie steigt.","Sie sinkt.","Sie bleibt immer gleich."],0,"Eine höhere Frequenz bedeutet bei einem reinen Ton eine höhere Tonhöhe."),
 q("4","Was beschreibt die Amplitude?",S,["Schwingungen pro Sekunde","Stärke der Schwingung","Ausbreitungsrichtung"],1,"Die Amplitude beschreibt die maximale Auslenkung bzw. Druckabweichung."),
 q("4","Kann sich Schall im Vakuum ausbreiten?",{...S,medium:"Vakuum"},["Ja","Nein","Nur bei hohen Frequenzen"],1,"Schall braucht ein materielles Medium."),
 q("4","Wie viele Schwingungen pro Sekunde entsprechen 400 Hz?",S,["40","400","4000"],1,"Hertz bedeutet Schwingungen pro Sekunde."),
 q("4","Was ändert sich bei grösserer Amplitude und gleicher Frequenz?",S,["Die Frequenz steigt.","Die Tonhöhe sinkt.","Die Druckschwankung wird grösser."],2,"Bei gleicher Frequenz bleibt die Tonhöhe gleich; die Druckamplitude wächst.")
 ]
};
export function makePhysicsMissions(mode,rng=Math.random){
 const out=(BANK[mode]??[]).map(m=>({...m,state:{...m.state},options:[...m.options]}));
 for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;
}
export function recordPhysics(history,attempts,t=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:TOPIC,mode:"physics",total:5,attempts,correct:5}].slice(-100);
}
const angleText=value=>Number.isInteger(value)?String(value):value.toFixed(1).replace(".",",");
const lightColors={incident:"#ad5b14",reflected:"#a23a27",refracted:"#00637e"};
export function opticalSVG(mode,state){
 const model=optics(mode,state.angle,state.from,state.to);
 const x=280,y=151,rad=Math.PI/180;
 const point=(angle,side,vertical,length)=>[x+side*length*Math.sin(angle*rad),y+vertical*length*Math.cos(angle*rad)];
 const source=point(model.incident,-1,-1,114),reflection=point(model.reflected,1,-1,130);
 const incoming=point(model.incident,-1,-1,64),returning=point(model.reflected,1,-1,80);
 const transmission=model.refracted===null?null:point(model.refracted,1,1,114);
 const tilt=Math.atan2(y-source[1],x-source[0])/rad;
 const line=(a,b,kind)=>`<path d="M${a.join(" ")}L${b.join(" ")}" stroke="${lightColors[kind]}" stroke-width="3" fill="none" marker-end="url(#px-${kind}-tip)" data-px-ray="${kind}"/>`;
 function sector(angle,side,vertical,r,kind){
  if(angle===0)return "";
  const end=point(angle,side,vertical,r),showLabel=point(angle,side,vertical,r+14);
  const sweep=side*vertical===-1?1:0;
  return `<path d="M${x} ${y+vertical*r}A${r} ${r} 0 0 ${sweep} ${end.join(" ")}" stroke="${lightColors[kind]}" stroke-width="1.8" fill="none" data-px-arc="${kind}"/>
  <text x="${showLabel[0]+side*14}" y="${showLabel[1]+5}" fill="${lightColors[kind]}" text-anchor="${side<0?"end":"start"}">${angleText(angle)}°</text>`;
 }
 const plate=mode==="reflection"?"Spiegel":state.to;
 return `<svg viewBox="0 0 560 300" role="img" aria-label="Optikversuch mit Lichtquelle, Grenzfläche, Lot und Strahlen">
  <defs>
   <linearGradient id="px-optics-ground" x2="0" y2="1"><stop stop-color="#fcfbf6"/><stop offset="1" stop-color="#eaf2ef"/></linearGradient>
   <linearGradient id="px-optics-metal" x2="0" y2="1"><stop stop-color="#f2f8f8"/><stop offset=".47" stop-color="#adbec3"/><stop offset="1" stop-color="#637d85"/></linearGradient>
   <linearGradient id="px-optics-glass" x2="0" y2="1"><stop stop-color="#a5d9e4" stop-opacity=".6"/><stop offset="1" stop-color="#d4eaf0" stop-opacity=".5"/></linearGradient>
   ${Object.entries(lightColors).map(([id,color])=>`<marker id="px-${id}-tip" viewBox="0 0 9 9" refX="8" refY="4.5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 9 4.5 0 9 2.3 4.5Z" fill="${color}"/></marker>`).join("")}
  </defs>
  <rect width="560" height="300" fill="url(#px-optics-ground)"/>
  ${mode==="reflection"?'<path d="M30 151H530V166H30Z" fill="url(#px-optics-metal)" stroke="#6a8188"/>':
   '<path d="M30 151H530V271H30Z" fill="url(#px-optics-glass)" stroke="#749da6"/><path d="M530 151l14 -9v120l-14 9z" fill="#a8c7d2" stroke="#749da6"/><path d="M39 159H521" stroke="#f6ffff" stroke-width="2" opacity=".85"/>'}
  <path d="M30 151H530" stroke="#496b76" stroke-width="2"/>
  <path d="M280 18V274" stroke="#446373" stroke-opacity=".66" stroke-dasharray="5 5" stroke-width="1.4"/>
  <g font-family="system-ui,sans-serif" font-size="18" font-weight="650">
   <text x="292" y="27" fill="#35545d">Lot</text>
   <text x="44" y="130" fill="#35545d">${mode==="reflection"?"Luft":state.from}</text>
   <text x="44" y="196" fill="#35545d">${plate}</text>
   ${sector(model.incident,-1,-1,35,"incident")}
   ${sector(model.reflected,1,-1,35,"reflected")}
   ${transmission?sector(model.refracted,1,1,35,"refracted"):""}
  </g>
  <g transform="translate(${source.join(" ")}) rotate(${tilt})">
   <rect x="-31" y="-11" width="34" height="22" rx="5" fill="url(#px-optics-metal)" stroke="#647f88"/>
   <rect x="-5" y="-8" width="8" height="16" rx="2" fill="#ece0a7" stroke="#9a7549"/><path d="M-23 -7v14m5 -14v14" stroke="#6b838a" opacity=".68"/>
  </g>
  ${line(source,incoming,"incident")}<path d="M${incoming.join(" ")}L${x} ${y}" stroke="${lightColors.incident}" stroke-width="3" fill="none"/>
  <path d="M${x} ${y}L${returning.join(" ")}" stroke="${lightColors.reflected}" stroke-width="2.5" fill="none"/>${line(returning,reflection,"reflected")}
  ${transmission?line([x,y],transmission,"refracted"):""}
  <circle cx="${x}" cy="${y}" r="3.5" fill="#35545d" stroke="#fff"/>
 </svg>`;
}
export function soundSVG(state){
 const model=soundState(state.frequency,state.amplitude,state.medium);
 const points=Array.from({length:321},(_,index)=>{
  const fraction=index/320,value=model.propagates?Math.sin(fraction*model.cycles*2*Math.PI)*model.amplitude*.56:0;
  return (46+470*fraction).toFixed(2)+","+(227-value).toFixed(2);
 }).join(" ");
 return `<svg viewBox="0 0 560 320" role="img" aria-label="Lautsprecher und Mikrofon mit Druckkurve am Messort">
  <defs><linearGradient id="px-sound-ground" x2="0" y2="1"><stop stop-color="#fcfbf6"/><stop offset="1" stop-color="#eaf2ef"/></linearGradient>
   <linearGradient id="px-sound-metal" x2="0" y2="1"><stop stop-color="#dde7e7"/><stop offset="1" stop-color="#6b8991"/></linearGradient></defs>
  <rect width="560" height="320" fill="url(#px-sound-ground)"/>
  <path d="M53 106H508" stroke="#7fa39f" stroke-width="1.8"/>
  <path d="M73 41l30 -13 31 7-30 13Z M104 48l30 -13v51l-30 13Z" fill="#81989b" stroke="#415961"/>
  <rect x="65" y="41" width="39" height="57" rx="5" fill="url(#px-sound-metal)" stroke="#415961"/>
  <circle cx="84.5" cy="69" r="12.4" fill="#264753" stroke="#a9c6c8" stroke-width="2"/><circle cx="84.5" cy="69" r="5" fill="#7297a0"/>
  <path d="M443 101h36m-18-2V81" stroke="#5d797e" stroke-width="5" stroke-linecap="round"/>
  <rect x="445" y="53" width="30" height="30" rx="9" fill="url(#px-sound-metal)" stroke="#3d626a"/>
  <path d="M451 64h18m-18 5h18m-17 5h16" stroke="#536e76"/>
  ${model.propagates?`<g stroke="#237b75" stroke-width="2.3" fill="none" opacity="${.45+state.amplitude*.0045}" data-px-propagation>${[178,219,275,332,391].map((x,i)=>`<path d="M${x-9} ${58-i*2} Q${x+11} 70 ${x-9} ${82+i*2}"/>`).join("")}</g>`:""}
  <g font-family="system-ui,sans-serif" font-size="17" font-weight="650" fill="#294750">
   <text x="148" y="29">${state.medium}</text><text x="50" y="131">Lautsprecher</text><text x="430" y="131">Mikrofon</text>
   <text x="44" y="158">Druck am Mikrofon (rel.)</text>
   <text x="46" y="307">0 ms</text><text x="281" y="307" text-anchor="middle">5 ms</text><text x="516" y="307" text-anchor="end">10 ms</text>
  </g>
  <path d="M46 169V285H516 M281 169V285 M46 227H516" fill="none" stroke="#79979d" stroke-dasharray="4 4"/>
  <polyline points="${points}" stroke="#106c66" stroke-width="2.6" fill="none" data-px-waveform/>
 </svg>`;
}
const defaults={reflection:{...R},refraction:{...R},sound:{...S}};
export function renderPhysics(root,{esc,store,initial}){
 document.title="Physiklabor · Learn";
 let mode=LABS.some(lab=>lab[0]===initial)?initial:"reflection";
 let state={...defaults[mode]},free=true,round=[],index=0,attempts=0,feedback="",done=false;
 root.innerHTML=`<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body">
  <h1>Physiklabor</h1><p class="hero-banner__lead">Reflexion, Brechung und Akustik erkunden</p></div></header><div id="px-main"></div>`;
 const body=root.querySelector("#px-main");
 const select=(key,label,choices)=>`<label class="px-control">${label}<select data-px-select="${key}">${choices.map(value=>`<option${state[key]===value?" selected":""}>${esc(value)}</option>`).join("")}</select></label>`;
 const range=(key,label,min,max,step,unit)=>`<label class="lab-slider">${label} <strong id="px-${key}">${state[key]} ${unit}</strong><input data-px-range="${key}" data-unit="${unit}" type="range" min="${min}" max="${max}" step="${step}" value="${state[key]}" aria-valuetext="${state[key]} ${unit}"></label>`;
 const restore=()=>{state={...(free?defaults[mode]:round[index].state)};};
 const canLeave=()=>free||done||confirm("Laufende Runde verlassen?");
 const isOriginal=()=>free||Object.entries(round[index].state).every(([key,value])=>state[key]===value);
 function renderModel(){
  if(mode==="sound"){
   const result=soundState(state.frequency,state.amplitude,state.medium);
   const description=result.propagates?`${result.cycles.toFixed(1)} Schwingungen in 10 ms.`:result.medium==="Vakuum"?"Keine Schallausbreitung im Vakuum.":"Keine Druckschwankung bei Amplitude null.";
   return soundSVG(state)+`<p class="px-readout"><strong>${result.frequency} Hz</strong> · ${description}</p><p class="muted small">Die Kurve zeigt, wie sich der Druck am Mikrofon über die Zeit verändert.</p>`;
  }
  const result=optics(mode,state.angle,state.from,state.to);
  return opticalSVG(mode,state)+`<ul class="lab-scene-legend px-rays" aria-label="Strahlenlegende">
   <li class="lab-legend-line" style="--lab-color:${lightColors.incident}">Einfallend</li>
   <li class="lab-legend-line" style="--lab-color:${lightColors.reflected}">Reflektiert</li>
   ${result.refracted===null?"":`<li class="lab-legend-line" style="--lab-color:${lightColors.refracted}">Gebrochen</li>`}
   </ul><p class="px-readout">Einfallswinkel: <strong>${result.incident}°</strong> · Reflexionswinkel: <strong>${result.reflected}°</strong></p>
   ${mode==="refraction"?`<p class="px-readout">${result.total?"Totalreflexion":`Brechungswinkel: <strong>${angleText(result.refracted)}°</strong>`} · Brechungsindizes: ${MEDIA[state.from]} → ${MEDIA[state.to]}</p>`:""}
   <p class="muted small">Alle Winkel werden vom gestrichelten Lot aus gemessen. Strahlhelligkeit ist symbolisch.</p>`;
 }
 function refresh(){
  body.querySelector("#px-visual").innerHTML=renderModel();
  const changed=!isOriginal();
  body.querySelectorAll("[data-px-answer]").forEach(button=>button.disabled=changed||feedback==="correct");
  const reminder=body.querySelector("#px-setup-note");
  if(reminder)reminder.hidden=!changed||feedback==="correct";
 }
 function draw(){
  const mission=round[index];
  const name=LABS.find(lab=>lab[0]===mode)[1];
  const controls=mode==="sound"?
   range("frequency","Frequenz",100,1000,100,"Hz")+range("amplitude","Amplitude",0,100,10,"rel.")+select("medium","Medium",["Luft","Vakuum"]):
   range("angle","Einfallswinkel",0,80,5,"°")+(mode==="refraction"?select("from","Ausgangsmedium",Object.keys(MEDIA))+select("to","Zielmedium",Object.keys(MEDIA)):"");
  body.innerHTML=`<nav class="card lab-toolbar" aria-label="Physikversuche"><div class="row sx-tabs">
   ${LABS.map(([id,label])=>`<button type="button" class="btn btn--ghost" data-px-mode="${id}" aria-pressed="${id===mode}">${label}</button>`).join("")}
   ${!free?'<button type="button" class="btn btn--ghost" id="px-free">Frei erkunden</button>':""}
   <button type="button" class="btn" id="px-start">5 Missionen starten</button>
   </div></nav>`+(done?
   `<section class="card"><h2>Alle fünf Physik-Missionen geschafft</h2><p>${attempts} Prüfversuche.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>`:
   `<div class="lab-layout">
     <section class="card lab-stage"><h2>${name}</h2><div id="px-visual" class="lab-scene">${renderModel()}</div></section>
     <section class="card lab-panel"><h2>Versuchsaufbau</h2>${controls}<button type="button" id="px-reset" class="btn btn--ghost">Ausgangslage</button></section>
   </div>
   ${free?"":`<section class="card px-mission"><p class="eyebrow">Mission ${index+1} von 5</p><h2>${esc(mission.prompt)}</h2>
    <p role="status" id="px-setup-note" class="muted" hidden>Setze den Versuch auf die Ausgangslage zurück, um zu antworten.</p>
    <div class="lg-quiz">${mission.options.map((option,i)=>`<button type="button" class="btn btn--ghost lg-choice" data-px-answer="${i}"${feedback==="correct"?" disabled":""}>${esc(option)}</button>`).join("")}</div>
    ${feedback?`<p role="status" class="sx-feedback">${feedback==="correct"?"Richtig! "+esc(mission.explain):"Noch nicht richtig. Schau dir den Versuch nochmals an."}</p>`:""}
    ${feedback==="correct"?`<button type="button" class="btn" id="px-next">${index===4?"Runde abschliessen":"Nächste Mission"}</button>`:""}
   </section>`}`)+
   `<p class="px-links"><a class="link" href="#/t/${TOPIC}/lernpfad">Lernpaket Akustik und Optik</a><a class="link" href="#/physiklabor/circle">Mechaniklabor</a></p>`;
  body.querySelectorAll("[data-px-mode]").forEach(button=>button.onclick=()=>{
   if(canLeave()){mode=button.dataset.pxMode;free=true;done=false;feedback="";restore();draw();}
  });
  body.querySelector("#px-free")?.addEventListener("click",()=>{
   if(canLeave()){free=true;done=false;feedback="";restore();draw();}
  });
  body.querySelector("#px-start").onclick=()=>{
   if(canLeave()){free=false;round=makePhysicsMissions(mode);index=0;attempts=0;feedback="";done=false;restore();draw();}
  };
  body.querySelectorAll("[data-px-range]").forEach(input=>input.oninput=()=>{
   const key=input.dataset.pxRange;
   state[key]=Number(input.value);
   const displayed=input.value+" "+input.dataset.unit;
   input.setAttribute("aria-valuetext",displayed);
   body.querySelector("#px-"+key).textContent=displayed;
   refresh();
  });
  body.querySelectorAll("[data-px-select]").forEach(input=>input.onchange=()=>{state[input.dataset.pxSelect]=input.value;refresh();});
  body.querySelector("#px-reset")?.addEventListener("click",()=>{restore();draw();body.querySelector("#px-reset").focus();});
  body.querySelectorAll("[data-px-answer]").forEach(button=>button.onclick=()=>{
   if(free||done||feedback==="correct"||!isOriginal())return;
   const picked=Number(button.dataset.pxAnswer);
   attempts++;feedback=picked===mission.answer?"correct":"wrong";
   draw();
   body.querySelector(feedback==="correct"?"#px-next":'[data-px-answer="'+picked+'"]').focus();
  });
  body.querySelector("#px-next")?.addEventListener("click",()=>{
   if(feedback!=="correct")return;
   if(index===4){done=true;store.set("games:v1",recordPhysics(store.get("games:v1",[]),attempts));}
   else{index++;feedback="";restore();}
   draw();
  });
 }
 draw();
}
