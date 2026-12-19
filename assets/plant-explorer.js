import {photoScene,osmosisScene,waterScene,growthScene,growthChart} from "./plant-scenes.js?v=1";
/* Plant Explorer: deliberately qualitative classroom models, not biological predictions. */
export const TOPIC="bio-wachstum-pflanzen";
export const LABS=[["photo","Fotosynthese"],["osmosis","Osmose"],["water","Wassertransport"],["growth","Pflanzenwachstum"]];
const levels=["Kein Angebot","Niedrig","Mittel","Hoch"];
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
const labels={
 light:"Licht",water:"Wasser",co2:"CO₂",nutrients:"Mineralstoffe",
 soil:"Wasser im Boden",stomata:"Spaltöffnungen",dryness:"Trockenheit der Luft",
 left:"Konzentration links",right:"Konzentration rechts",days:"Modelltage"
};
const fieldLevels={
 left:["Kein gelöster Stoff","Niedrig","Mittel","Hoch"],
 right:["Kein gelöster Stoff","Niedrig","Mittel","Hoch"],
 stomata:["Geschlossen","Wenig geöffnet","Halb geöffnet","Weit geöffnet"],
 dryness:["Gesättigte Luft","Feuchte Luft","Eher trocken","Trocken"]
};
const setup={
 photo:{
  question:"Was verändert sich am Blatt, wenn die Lampe ausgeht?",
  tryIt:"Stell das Licht auf «Kein Angebot» und schau auf die Glukose und den Sauerstoff.",
  limits:"Die knappste der drei Ressourcen bestimmt die Rate auf einer Skala von null bis drei.",
  source:["Fotosynthese","https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis"]
 },
 osmosis:{
  question:"Auf welche Seite bewegt sich Wasser, wenn du die Konzentration änderst?",
  tryIt:"Stell beide Seiten gleich ein. Erhöhe dann die Konzentration links und vergleiche die Pfeile.",
  limits:"Gezeigt ist der erste Moment bei gleichem Druck und gleichem Wasserstand. Spätere Pegeländerungen werden hier nicht berechnet.",
  source:["Osmose","https://openstax.org/books/biology-2e/pages/5-2-passive-transport"]
 },
 water:{
  question:"Wie verändert sich der Wasserweg, wenn sich die Spaltöffnungen schliessen?",
  tryIt:"Schliesse die Spaltöffnungen. Öffne sie wieder und stell anschliessend den Boden trocken.",
  limits:"Die Pfeile zeigen den modellierten Transpirationsstrom. Das Modell behandelt Wasserangebot, Öffnung und Lufttrockenheit als getrennte Regler.",
  source:["Wassertransport","https://openstax.org/books/biology-2e/pages/30-5-transport-of-water-and-solutes-in-plants"]
 },
 growth:{
  question:"Was passiert, wenn eine von zwei Pflanzen weniger Wasser bekommt?",
  tryIt:"Gib Pflanze B mehr Wasser. Vergleiche danach beide Pflanzen am selben Modelltag.",
  limits:"Die Grösse entspricht Zuwachspunkten aus einer einfachen Regel. Beide beginnen gleich gross. Jeder Regler gilt für den gesamten Zeitraum.",
  source:["Pflanzennährstoffe","https://openstax.org/books/biology-2e/pages/31-1-nutritional-requirements-of-plants"]
 }
};
const countDays=Array.from({length:15},(_,n)=>n);
const factorNames=keys=>keys.map(key=>labels[key]).join(", ");

function plantView(mode,state){
 if(mode==="photo"){
  const {rate,limiting}=photoState(state);
  const condition=rate===3?"Licht, Wasser und CO₂ sind reichlich vorhanden.":"Knappster Faktor "+factorNames(limiting)+".";
  return {drawing:photoScene(state,rate),observation:"Fotosynthese im Modell: "+["keine","gering","mittel","hoch"][rate],
   explanation:condition+" Die Fotosynthese baut aus Wasser und CO₂ Zucker auf und setzt Sauerstoff frei. Zellatmung läuft auch im Dunkeln."};
 }
 if(mode==="osmosis"){
  const {direction,difference}=osmosisState(state.left,state.right);
  const side=direction==="right"?"rechts":"links";
  return {drawing:osmosisScene(state.left,state.right,direction,difference),
   observation:direction==="none"?"Kein Netto-Wassertransport":"Netto-Wassertransport nach "+side,
   explanation:direction==="none"?"Bei gleicher Konzentration fliesst im Mittel gleich viel Wasser in beide Richtungen.":"Auf der "+(side==="rechts"?"rechten":"linken")+" Seite ist mehr gelöster Stoff. Bei gleichem Druck wandert netto Wasser dorthin. Die braunen Teilchen bleiben auf ihrer Seite der Membran."};
 }
 if(mode==="water"){
  const {transport,shortage}=waterState(state);
  const condition=shortage?"Wasserangebot kleiner als Verdunstungsnachfrage. ":state.stomata===0?"Geschlossene Spaltöffnungen drosseln den Wasserverlust. ":"";
  return {drawing:waterScene(state,transport),observation:"Wassertransport im Modell: "+["kein","gering","mittel","hoch"][transport],
   explanation:condition+" Wasser gelangt über die Wurzelhaare und das Xylem zum Blatt. Es verdunstet am Blatt und gelangt als Wasserdampf durch die Spaltöffnungen in die Luft."};
 }
 const a=growthState(A,state.days),b=growthState(state,state.days);
 const limiting=Object.keys(A).filter(key=>state[key]===b.potential);
 return {drawing:growthScene(a.points,b.points),chart:growthChart(a,b,state.days),
  observation:"Pflanze A: "+a.points+" · Pflanze B: "+b.points+" Zuwachspunkte",
  explanation:"Vergleich nach "+state.days+" Modelltagen. "+(b.potential===3?"A und B haben dasselbe Angebot.":"Bei B begrenzt das Angebot an "+factorNames(limiting)+" den Zuwachs.")};
}

export function renderPlant(root,{esc,store,initial}){
 document.title="Pflanzenlabor · Learn";
 let mode=LABS.some(([id])=>id===initial)?initial:"photo";
 let state={...DEFAULTS[mode]},free=true,round=[],index=0,attempts=0,feedback="",done=false;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="experiment-heading"><h1>Pflanzenlabor</h1></header><div id="pl-main"></div>';
 const body=root.querySelector("#pl-main"),find=selector=>body.querySelector(selector);
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 const reset=(settings)=>{state={...settings};feedback="";done=false;};
 const isOriginal=()=>free||Object.entries(round[index].state).every(([key,value])=>state[key]===value);

 const control=([key,current])=>{
  const options=key==="days"?countDays:fieldLevels[key]??levels;
  const id="plant-control-"+key;
  return `<label class="pl-control" for="${id}"><span>${esc(labels[key]+(mode==="growth"&&key!=="days"?" bei B":""))}</span>
   <select id="${id}" data-pl-input="${key}">${options.map((name,value)=>`<option value="${value}"${current===value?" selected":""}>${esc(String(name))}</option>`).join("")}</select>
  </label>`;
 };

 function update(){
  const view=plantView(mode,state);
  find("#plant-scene").innerHTML=view.drawing;
  find("#plant-observation").textContent=view.observation;
  find("#plant-explanation").textContent=view.explanation;
  if(view.chart)find("#plant-chart").innerHTML=view.chart;
  const changed=!isOriginal();
  const note=find("#plant-setup-note");
  if(note)note.hidden=!changed||feedback==="correct";
  body.querySelectorAll("[data-pl-answer]").forEach(button=>button.disabled=changed||feedback==="correct");
 }

 function draw(){
  const m=round[index],experiment=setup[mode],name=LABS.find(([id])=>id===mode)[1];
  body.innerHTML=`
   <nav class="plant-modes" aria-label="Versuche im Pflanzenlabor">
    ${LABS.map(([id,title])=>`<button type="button" class="btn btn--ghost" data-pl-mode="${id}" aria-pressed="${mode===id}">${esc(title)}</button>`).join("")}
   </nav>
   ${done?`<section class="card"><h2>Alle fünf Pflanzen-Missionen geschafft</h2>
    <p>${attempts} Prüfversuche. Die Runde ist im lokalen Profil gespeichert.</p>
    <div class="row plant-actions"><a class="btn" href="#/missionen">Zu den Lernmissionen</a><button class="btn btn--ghost" id="pl-free">Frei erkunden</button><button class="btn btn--ghost" id="pl-start">Nochmal spielen</button></div>
   </section>`:`
    <h2 class="plant-heading">${esc(name)}</h2>
    ${free?`<p class="plant-question">${esc(experiment.question)}</p>`:
      `<p class="eyebrow plant-mission-count">Mission ${index+1} von 5</p><h3 class="plant-question" tabindex="-1" id="plant-mission-title">${esc(m.prompt)}</h3>`}
    <div class="lab-layout">
     <section class="card lab-stage plant-stage" aria-label="Versuchsaufbau">
      <div class="pl-visual plant-visual">
       <div id="plant-scene" class="lab-scene"></div>
       <p id="plant-observation" class="plant-observation" role="status"></p>
       <p id="plant-explanation" class="plant-explanation"></p>
      </div>
      ${mode==="growth"?'<details class="plant-chart"><summary>Wachstum als Kurve ansehen</summary><div id="plant-chart" class="lab-scene"></div></details>':""}
     </section>
     <section class="card lab-panel plant-panel">
      <h3>Versuch einstellen</h3>
      <div class="pl-controls plant-controls">${Object.entries(state).map(control).join("")}</div>
      ${free?`<p class="plant-hint">${esc(experiment.tryIt)}</p>`:""}
      <div class="row plant-actions">
       ${free?'<button type="button" class="btn" id="pl-start">5 Missionen starten</button>':'<button type="button" class="btn btn--ghost" id="pl-free">Frei erkunden</button>'}
       <button type="button" class="btn btn--ghost" id="pl-reset">Ausgangslage</button>
      </div>
     </section>
    </div>
    ${free?"":`<section class="card plant-mission" aria-label="Deine Antwort">
     <p class="muted" id="plant-setup-note" role="status" hidden>Setze den Versuch auf die Ausgangslage zurück, um zu antworten.</p>
     <div class="lg-quiz">${m.options.map((label,i)=>`<button class="btn btn--ghost" data-pl-answer="${i}">${esc(label)}</button>`).join("")}</div>
     ${feedback?`<p class="sx-feedback" role="status">${feedback==="correct"?"Richtig! "+esc(m.explain):"Noch nicht richtig. Schau dir den Versuch nochmals an."}</p>`:""}
     ${feedback==="correct"?`<button class="btn" id="pl-next">${index===4?"Runde abschliessen":"Nächste Mission"}</button>`:""}
    </section>`}
    <div class="plant-related">
     <details><summary>So funktioniert das Modell</summary><p>${esc(experiment.limits)}</p><p><a class="link" href="${experiment.source[1]}" target="_blank" rel="noopener noreferrer">Fachgrundlage ${esc(experiment.source[0])}</a></p></details>
     <a class="link" href="#/t/${TOPIC}/lernpfad">Zum Lernpaket Wachstum von Pflanzen</a>
    </div>
   `}`;

  body.querySelectorAll("[data-pl-mode]").forEach(button=>button.onclick=()=>{
   if(!leave())return;
   mode=button.dataset.plMode;free=true;reset(DEFAULTS[mode]);draw();
   find('[data-pl-mode="'+mode+'"]').focus();
  });
  find("#pl-free")?.addEventListener("click",()=>{
   if(!leave())return;
   free=true;reset(DEFAULTS[mode]);draw();find("#pl-start").focus();
  });
  find("#pl-start")?.addEventListener("click",()=>{
   if(!leave())return;
   free=false;round=makePlantMissions(mode);index=0;attempts=0;
   reset(round[index].state);draw();find("#plant-mission-title").focus();
  });
  if(done)return;

  body.querySelectorAll("[data-pl-input]").forEach(input=>input.onchange=()=>{
   state[input.dataset.plInput]=Number(input.value);update();
  });
  find("#pl-reset").onclick=()=>{
   state={...(free?DEFAULTS[mode]:m.state)};
   body.querySelectorAll("[data-pl-input]").forEach(input=>input.value=state[input.dataset.plInput]);
   update();
  };
  body.querySelectorAll("[data-pl-answer]").forEach(button=>button.onclick=()=>{
   if(free||done||feedback==="correct"||!isOriginal())return;
   const chosen=Number(button.dataset.plAnswer);
   attempts++;feedback=chosen===m.answer?"correct":"wrong";draw();
   find(feedback==="correct"?"#pl-next":'[data-pl-answer="'+chosen+'"]').focus();
  });
  find("#pl-next")?.addEventListener("click",()=>{
   if(feedback!=="correct")return;
   if(index===4){done=true;store.set("games:v1",recordPlant(store.get("games:v1",[]),attempts));}
   else{index++;reset(round[index].state);}
   draw();find(done?"#pl-free":"#plant-mission-title").focus();
  });
  update();
 }
 draw();
}
