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
function opticalSVG(mode,s){
 const o=optics(mode,s.angle,s.from,s.to),rad=Math.PI/180,x=180,y=112,r=96;
 const pt=(a,dir,vertical)=>[x+dir*r*Math.sin(a*rad),y+vertical*r*Math.cos(a*rad)];
 const [ix,iy]=pt(o.incident,-1,-1),[rx,ry]=pt(o.reflected,1,-1),t=o.refracted==null?null:pt(o.refracted,1,1);
 const line=(a,b,c,d,color,opacity=1)=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+color+'" stroke-width="3" opacity="'+opacity+'" fill="none"/>';
 return '<svg viewBox="0 0 360 224" role="img" aria-label="Lichtstrahlen am Lot und an einer Grenzfläche"><rect width="360" height="224" rx="10" fill="#122039"/><rect x="0" y="112" width="360" height="112" fill="'+(mode==="reflection"?"#586579":"#225575")+'" opacity=".7"/><path d="M0 112H360 M180 8V216" stroke="#d9e4ef" stroke-dasharray="5 4"/>'+line(ix,iy,x,y,"#f5c653")+line(x,y,rx,ry,"#f5c653",mode==="reflection"||o.total?1:.42)+(t?line(x,y,t[0],t[1],"#72d8f1"):"")+'<g fill="#fff" font-size="12"><text x="190" y="15">Lot</text><text x="8" y="18">'+(mode==="reflection"?"Licht":s.from)+'</text><text x="8" y="135">'+(mode==="reflection"?"Spiegel":s.to)+'</text><text x="8" y="215">Winkel zum Lot</text></g></svg>';
}
function soundSVG(s){
 const a=soundState(s.frequency,s.amplitude,s.medium);
 const points=Array.from({length:321},(_,i)=>{const v=a.propagates?Math.sin(i/320*a.cycles*2*Math.PI)*a.amplitude*.7:0;return (20+i)+","+(94-v).toFixed(2);}).join(" ");
 return '<svg viewBox="0 0 360 190" role="img" aria-label="Schematische Druckschwankung über zehn Millisekunden"><rect width="360" height="190" rx="10" fill="#122039"/><path d="M20 18V166M20 94H340" stroke="#afc0d3" stroke-dasharray="3 3"/><polyline points="'+points+'" stroke="#6bdebb" stroke-width="2.4" fill="none"/><g fill="#fff" font-size="11"><text x="24" y="14">Relative Druckabweichung</text><text x="20" y="181">0 ms</text><text x="305" y="181">10 ms</text></g></svg>';
}
const defaults={reflection:{...R},refraction:{...R},sound:{...S}};
export function renderPhysics(root,{esc,store,initial}){
 document.title="Physiklabor · Learn";
 let mode=LABS.some(l=>l[0]===initial)?initial:"reflection",state={...defaults[mode]},free=true,round=[],index=0,attempts=0,feedback="",done=false;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Science Explorer</p><h1>Physiklabor</h1><p class="hero-banner__lead">Lichtstrahlen und Schwingungen erforschen.</p></div></header><div id="px-main"></div>';
 const body=root.querySelector("#px-main");
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 const reset=()=>{state={...(free?defaults[mode]:round[index].state)};feedback="";done=false;};
 const range=(k,label,min,max,step)=>'<label class="sp-lat">'+label+' <strong id="px-'+k+'">'+state[k]+'</strong><input data-px-range="'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+state[k]+'"></label>';
 const select=(k,label,opts)=>'<label class="pl-control">'+label+'<select data-px-select="'+k+'">'+opts.map(v=>'<option '+(state[k]===v?"selected":"")+'>'+esc(v)+'</option>').join("")+'</select></label>';
 function model(){
  if(mode==="sound"){const a=soundState(state.frequency,state.amplitude,state.medium);return soundSVG(state)+'<p><strong>'+a.frequency+' Hz · '+a.amplitude+' relative Amplitudeneinheiten</strong></p><p>'+ (a.propagates?a.cycles.toFixed(1)+' Schwingungen in 10 ms.':a.medium==="Vakuum"?"Keine Schallausbreitung im Vakuum.":"Keine Druckschwankung bei Amplitude null.")+'</p><p>Die Darstellung ist ein zeitlicher Druckverlauf an einem Ort, keine räumliche Querwelle. Kein Ton wird abgespielt.</p>';}
  const o=optics(mode,state.angle,state.from,state.to);return opticalSVG(mode,state)+'<p><strong>Einfallswinkel: '+o.incident+'° · Reflexionswinkel: '+o.reflected+'°</strong></p>'+(mode==="refraction"?'<p>'+ (o.total?"Totalreflexion – kein gebrochener Strahl.":"Brechungswinkel: "+o.refracted.toFixed(1)+"°")+'</p><p>Brechungsindizes: '+MEDIA[state.from]+' → '+MEDIA[state.to]+'</p>':"")+'<p>Alle Winkel zum Lot. Idealisiertes Strahlenmodell; Intensitäten sind nicht berechnet.</p>';
 }
 function draw(){
 const m=round[index];
 body.innerHTML='<section class="card sx-card"><div class="row sx-tabs">'+LABS.map(([id,title])=>'<button class="btn btn--ghost" data-px-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+title+'</button>').join("")+'<button class="btn btn--ghost" id="px-free">Frei erkunden</button><button class="btn" id="px-start">5 Missionen starten</button></div><p><a class="btn btn--ghost" href="#/physiklabor/circle">Mechaniklabor: Zentripetalkraft, Coriolis und Flugbahn</a></p><p><a class="link" href="#/t/'+TOPIC+'/lernpfad">Zum Lernpaket Nervensystem, Akustik und Optik</a></p></section>'+
 (done?'<section class="card sx-card"><h2>Alle fünf Physik-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde lokal gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
 '<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5 · Lernziel "+m.goal)+'</p><h2>'+esc(LABS.find(l=>l[0]===mode)[1])+'</h2>'+(!free?'<p><strong>'+esc(m.prompt)+'</strong></p><p>Beantworte die Frage zur Ausgangslage. Du darfst das Modell verändern.</p><button class="btn btn--ghost" id="px-reset">Ausgangslage</button>':"")+
 (mode==="sound"?range("frequency","Frequenz (Hz)",100,1000,100)+range("amplitude","Relative Amplitude",0,100,10)+select("medium","Medium",["Luft","Vakuum"]):range("angle","Einfallswinkel (°)",0,80,5)+(mode==="refraction"?select("from","Ausgangsmedium",Object.keys(MEDIA))+select("to","Zielmedium",Object.keys(MEDIA)):""))+
 '<div class="sp-visual" id="px-visual">'+model()+'</div>'+(!free?'<div class="lg-quiz">'+m.options.map((v,i)=>'<button class="btn btn--ghost" data-px-answer="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(v)+'</button>').join("")+'</div>':"")+(feedback?'<p role="status" class="sx-feedback">'+(feedback==="correct"?"Richtig! "+esc(m.explain):"Noch nicht richtig. Prüfe die Ausgangslage.")+'</p>':"")+(feedback==="correct"?'<button class="btn" id="px-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+'<p class="muted small">Schulmodell ohne reale Messung oder Lautstärkeangabe. Kein selbstständiger Kompetenznachweis.</p></section>');
 body.querySelectorAll("[data-px-mode]").forEach(b=>b.onclick=()=>{if(leave()){mode=b.dataset.pxMode;free=true;reset();draw();}});
 body.querySelector("#px-free").onclick=()=>{if(leave()){free=true;reset();draw();}};
 body.querySelector("#px-start").onclick=()=>{if(leave()){free=false;round=makePhysicsMissions(mode);index=0;attempts=0;reset();draw();}};
 body.querySelectorAll("[data-px-range]").forEach(b=>b.oninput=()=>{const k=b.dataset.pxRange;state[k]=Number(b.value);body.querySelector("#px-"+k).textContent=state[k];body.querySelector("#px-visual").innerHTML=model();});
 body.querySelectorAll("[data-px-select]").forEach(b=>b.onchange=()=>{state[b.dataset.pxSelect]=b.value;draw();});
 body.querySelector("#px-reset")?.addEventListener("click",()=>{state={...m.state};draw();});
 body.querySelectorAll("[data-px-answer]").forEach(b=>b.onclick=()=>{if(free||done||feedback==="correct")return;attempts++;feedback=Number(b.dataset.pxAnswer)===m.answer?"correct":"wrong";draw();});
 body.querySelector("#px-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordPhysics(store.get("games:v1",[]),attempts));}else{index++;reset();}draw();});
 }
 draw();
}
