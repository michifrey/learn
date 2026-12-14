/* Swiss canton trainer. Canton names and administrative seats: BFS, 1 Jan 2026.
   https://statistik.admin.ch/de/asset/36390092 */
export const SOURCE="https://statistik.admin.ch/de/asset/36390092";
export const CANTONS=[
 ["ZH","Zürich","Zürich"],["BE","Bern","Bern"],["LU","Luzern","Luzern"],["UR","Uri","Altdorf"],["SZ","Schwyz","Schwyz"],["OW","Obwalden","Sarnen"],["NW","Nidwalden","Stans"],["GL","Glarus","Glarus"],["ZG","Zug","Zug"],["FR","Freiburg","Freiburg / Fribourg"],["SO","Solothurn","Solothurn"],["BS","Basel-Stadt","Basel"],["BL","Basel-Landschaft","Liestal"],["SH","Schaffhausen","Schaffhausen"],["AR","Appenzell Ausserrhoden","Herisau"],["AI","Appenzell Innerrhoden","Appenzell"],["SG","St. Gallen","St. Gallen"],["GR","Graubünden","Chur"],["AG","Aargau","Aarau"],["TG","Thurgau","Frauenfeld"],["TI","Tessin","Bellinzona"],["VD","Waadt","Lausanne"],["VS","Wallis","Sitten / Sion"],["NE","Neuenburg","Neuenburg / Neuchâtel"],["GE","Genf","Genf / Genève"],["JU","Jura","Delémont / Delsberg"]
].map(([code,name,capital])=>({code,name,capital}));
export const MODES=[["capital","Hauptorte"],["code","Kantonskürzel"],["reverse","Vom Hauptort zum Kanton"]];
export const shuffle=(xs,rng=Math.random)=>{const out=[...xs];for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
export function questions(mode,rng=Math.random){
 if(!MODES.some(x=>x[0]===mode))return [];
 return shuffle(CANTONS,rng).slice(0,5).map(c=>{
  const field=mode==="capital"?"capital":mode==="code"?"code":"name";
  const prompt=mode==="capital"?"Wie heisst der Hauptort von "+c.name+"?":mode==="code"?"Welches Kürzel gehört zu "+c.name+"?":"Zu welchem Kanton gehört der Hauptort "+c.capital+"?";
  const options=shuffle([c[field],...shuffle(CANTONS.filter(x=>x.code!==c.code),rng).slice(0,3).map(x=>x[field])],rng);
  return {code:c.code,prompt,options,answer:options.indexOf(c[field]),explain:c.name+" ("+c.code+") – "+c.capital+(c.code==="AR"?"; Herisau ist Sitz von Regierung und Parlament, Trogen Sitz des Obergerichts.":"")};
 });
}
export function recordSwiss(history,attempts,t=Date.now()){
 if(!Number.isSafeInteger(attempts)||attempts<5)return history;
 return [...(Array.isArray(history)?history:[]),{t,topic:"geo-grundlagen",mode:"geo",total:5,attempts,correct:5}].slice(-100);
}
export function renderSwiss(root,{esc,store}){
 document.title="Schweiz entdecken · Learn";
 let mode="capital",round=[],index=0,attempts=0,feedback="",done=false,query="";
 root.innerHTML='<a class="back" href="#/geoexplorer">‹ Geo Explorer</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Geo Explorer</p><h1>Schweiz entdecken</h1><p class="hero-banner__lead">26 Kantone, ihre Kürzel und Hauptorte.</p></div></header><div id="sw-main"></div>';
 const body=root.querySelector("#sw-main");
 const active=()=>round.length>0&&!done;
 function canLeave(){return !active()||confirm("Laufende Runde verlassen?");}
 function table(){const needle=query.trim().toLocaleLowerCase("de-CH");return CANTONS.filter(c=>[c.name,c.code,c.capital].some(x=>x.toLocaleLowerCase("de-CH").includes(needle))).map(c=>'<tr><th scope="row">'+esc(c.code)+'</th><td>'+esc(c.name)+'</td><td>'+esc(c.capital)+'</td></tr>').join("");}
 function draw(){
  const q=round[index];
  body.innerHTML='<section class="card sx-card"><div class="row sx-tabs">'+MODES.map(([id,name])=>'<button class="btn btn--ghost" data-sw-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+name+'</button>').join("")+'<button id="sw-study" class="btn btn--ghost">Nachschlagen</button><button id="sw-start" class="btn">5 Missionen starten</button></div><p><a class="link" href="'+SOURCE+'" target="_blank" rel="noopener noreferrer">Offizielle Karte des BFS (Stand 1.1.2026)</a></p></section>'+
  (done?'<section class="card sx-card"><h2>Alle fünf Schweiz-Missionen geschafft</h2><p>'+attempts+' Prüfversuche. Runde lokal gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':
   active()?'<section class="card sx-card"><p class="eyebrow">Mission '+(index+1)+' von 5</p><h2>'+esc(q.prompt)+'</h2><div class="lg-quiz">'+q.options.map((o,i)=>'<button class="btn btn--ghost" data-sw-answer="'+i+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(o)+'</button>').join("")+'</div>'+(feedback?'<p class="sx-feedback" role="status">'+(feedback==="correct"?"Richtig! "+esc(q.explain):"Noch nicht richtig. Versuche es erneut.")+'</p>':"")+(feedback==="correct"?'<button id="sw-next" class="btn">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':"")+'</section>':
   '<section class="card sx-card"><h2>Kantonslexikon</h2><label class="pl-control">Kanton, Kürzel oder Hauptort suchen<input id="sw-search" type="search" value="'+esc(query)+'" placeholder="z. B. AG oder Aarau"></label><table class="sw-table"><thead><tr><th scope="col">Kürzel</th><th scope="col">Kanton</th><th scope="col">Hauptort</th></tr></thead><tbody id="sw-rows">'+table()+'</tbody></table><p class="muted small">AR: Herisau ist Sitz von Regierung und Parlament, Trogen Sitz des Obergerichts. In den Übungen gilt die BFS-Kartenbezeichnung. Die Liste ist ein Nachschlagewerk, keine Grenzkarte.</p></section>')+
  '<p class="muted small">Ergänzende Geografie-Grundlagen; keine Schulnote und kein Kompetenznachweis.</p>';
  body.querySelectorAll("[data-sw-mode]").forEach(b=>b.onclick=()=>{if(canLeave()){mode=b.dataset.swMode;round=[];done=false;feedback="";draw();}});
  body.querySelector("#sw-study").onclick=()=>{if(canLeave()){round=[];done=false;feedback="";draw();}};
  body.querySelector("#sw-start").onclick=()=>{if(canLeave()){round=questions(mode);index=0;attempts=0;done=false;feedback="";draw();}};
  body.querySelector("#sw-search")?.addEventListener("input",e=>{query=e.target.value;body.querySelector("#sw-rows").innerHTML=table();});
  body.querySelectorAll("[data-sw-answer]").forEach(b=>b.onclick=()=>{if(!active()||feedback==="correct")return;attempts++;feedback=Number(b.dataset.swAnswer)===q.answer?"correct":"wrong";draw();});
  body.querySelector("#sw-next")?.addEventListener("click",()=>{if(!active()||feedback!=="correct")return;if(index===4){done=true;store.set("games:v1",recordSwiss(store.get("games:v1",[]),attempts));}else{index++;feedback="";}draw();});
 }
 draw();
}
