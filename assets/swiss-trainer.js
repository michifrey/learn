/* Map trainer. Approximate learning markers, not navigation. Canton polygons from BFS 2025. */
export const CAPITALS=[["ZH",47.376,8.542],["BE",46.948,7.447],["LU",47.05,8.31],["UR",46.88,8.64],["SZ",47.02,8.65],["OW",46.90,8.25],["NW",46.96,8.37],["GL",47.04,9.07],["ZG",47.17,8.52],["FR",46.80,7.15],["SO",47.21,7.54],["BS",47.56,7.59],["BL",47.48,7.74],["SH",47.70,8.63],["AR",47.39,9.28],["AI",47.33,9.41],["SG",47.42,9.38],["GR",46.85,9.53],["AG",47.39,8.04],["TG",47.56,8.90],["TI",46.19,9.02],["VD",46.52,6.63],["VS",46.23,7.36],["NE",46.99,6.93],["GE",46.20,6.15],["JU",47.36,7.35]];
export const FEATURES={
 rivers:[["Rhein",47.56,7.59,"Bei Basel; fliesst zur Nordsee."],["Aare",47.395,8.042,"Bei Aarau; mündet bei Koblenz in den Rhein."],["Rhone",46.10,7.08,"Bei Martigny; fliesst über den Genfersee zum Mittelmeer."],["Reuss",47.052,8.307,"Bei Luzern; fliesst in die Aare."],["Limmat",47.371,8.543,"Bei Zürich; fliesst aus dem Zürichsee zur Aare."],["Ticino",46.19,8.99,"Bei Bellinzona; fliesst zum Lago Maggiore."],["Inn",46.80,10.30,"Im Unterengadin; fliesst zur Donau."],["Thur",47.59,8.69,"Bei Andelfingen; mündet in den Rhein."],["Saane",46.81,7.17,"Bei Freiburg; mündet in die Aare."]],
 lakes:[["Genfersee",46.43,6.54,"Im Südwesten, an der Grenze zu Frankreich."],["Bodensee",47.60,9.40,"Im Nordosten, mit Deutschland und Österreich."],["Zürichsee",47.25,8.67,"Südöstlich von Zürich."],["Vierwaldstättersee",47.00,8.48,"In der Zentralschweiz."],["Neuenburgersee",46.86,6.83,"Am Jurasüdfuss."],["Bielersee",47.08,7.16,"Am Jurasüdfuss bei Biel."],["Murtensee",46.94,7.09,"Zwischen Freiburg und Waadt."],["Thunersee",46.70,7.70,"Im Berner Oberland."],["Brienzersee",46.73,7.96,"Östlich von Interlaken."],["Zugersee",47.12,8.49,"Zwischen Zug und Schwyz."],["Walensee",47.12,9.22,"Zwischen Glarus und St. Gallen."],["Lago Maggiore",46.13,8.84,"Im Tessin und in Italien."],["Luganersee",45.98,8.96,"Im Süden des Tessins und in Italien."],["Hallwilersee",47.28,8.22,"Im Aargauer und Luzerner Seetal."]],
 mountains:[["Dufourspitze",45.94,7.87,"Höchster Gipfel der Schweiz, 4'634 m."],["Matterhorn",45.98,7.66,"Bei Zermatt."],["Jungfrau",46.54,7.96,"Berner Alpen."],["Eiger",46.58,8.01,"Berner Alpen bei Grindelwald."],["Mönch",46.56,7.997,"Zwischen Eiger und Jungfrau."],["Finsteraarhorn",46.54,8.13,"Höchster Gipfel der Berner Alpen."],["Pilatus",46.98,8.25,"Bei Luzern."],["Rigi",47.06,8.49,"Zwischen Zuger- und Vierwaldstättersee."],["Säntis",47.25,9.34,"Alpstein."],["Titlis",46.77,8.44,"Bei Engelberg."],["Piz Bernina",46.38,9.91,"Berninagruppe in Graubünden."],["Piz Palü",46.38,9.96,"Berninagruppe."],["Chasseral",47.13,7.06,"Jura im Kanton Bern."],["Wasserflue",47.43,8.00,"Jura oberhalb von Aarau."]],
 aarau:[["Obertorturm",47.39194,8.04444,"Historischer Stadtturm und Wahrzeichen."],["Stadtmuseum / Schlössli",47.39442,8.04523,"Stadtgeschichte im historischen Schlössli."],["Naturama",47.39249,8.05159,"Museum für Natur und Umwelt."],["Aargauer Kunsthaus",47.39010,8.04455,"Museum für Kunst."],["Bahnhof",47.39135,8.05110,"Verkehrsknotenpunkt."],["Kettenbrücke",47.39543,8.04203,"Übergang über die Aare."],["Alte Kantonsschule",47.39334,8.05321,"Schule an der Bahnhofstrasse."]]
};
export const MODES=[["cantons","Kantone"],["capitals","Hauptorte"],["rivers","Flüsse"],["lakes","Seen"],["mountains","Berge"],["aarau","Aarau"]];
export const project=(lat,lon)=>[(lon-5.8)*170,(47.9-lat)*250];
export const localProject=(lat,lon)=>[20+(lon-8.0395)*27000,20+(47.397-lat)*40000];
export function bank(mode,cantons){
 if(mode==="cantons"||mode==="capitals")return cantons.map(c=>{const row=CAPITALS.find(x=>x[0]===c.code);return {id:c.code,name:mode==="cantons"?c.name:c.capital,info:c.name+" ("+c.code+") · Hauptort "+c.capital,lat:row[1],lon:row[2]};});
 return (FEATURES[mode]??[]).map(([name,lat,lon,info],i)=>({id:mode+"-"+i,name,lat,lon,info}));
}
const shuffle=(xs,rng)=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function questions(mode,cantons,rng=Math.random,count=5){
 const items=bank(mode,cantons);
 return shuffle(items,rng).slice(0,count).map(t=>({id:t.id,options:shuffle([t,...shuffle(items.filter(x=>x.id!==t.id),rng).slice(0,3)],rng).map(x=>x.id)}));
}
export function renderSwissTrainer(root,{esc,store,initial,cantons,geometry}){
 const valid=MODES.map(m=>m[0]);let mode=valid.includes(initial)?initial:"cantons",items=bank(mode,cantons),selected=items[0].id,round=[],index=0,free=true,done=false,feedback="",attempts=0;
 const leave=()=>free||done||confirm("Laufende Runde verlassen?");
 function switchMode(m){if(!leave())return;mode=m;items=bank(m,cantons);selected=items[0].id;free=true;done=false;feedback="";draw();}
 const map=(id)=>{
  const t=items.find(x=>x.id===id),local=mode==="aarau",[x,y]=(local?localProject:project)(t.lat,t.lon);
  const paths=local?"":Object.entries(geometry.shapes).map(([code,d])=>'<path d="'+esc(d)+'" fill="'+(mode==="cantons"&&code===id?"#e9ad54":"#d4dfc6")+'" stroke="#647b72" stroke-width=".8" fill-rule="evenodd"/>').join("");
  const grid=local?'<path d="M20 0V320M100 0V320M180 0V320M260 0V320M340 0V320M420 0V320M0 20H450M0 100H450M0 180H450M0 260H450" stroke="#b6c6d0" stroke-width="1"/>':"";
  const marker=mode==="cantons"?"":'<circle cx="'+x+'" cy="'+y+'" r="'+(local?7:9)+'" fill="#d54c31" stroke="white" stroke-width="2"/><path d="M'+(x-15)+' '+y+'h30M'+x+' '+(y-15)+'v30" stroke="#993c2d" stroke-width="1.2"/>';
  return '<svg viewBox="'+(local?"0 0 450 320":"0 0 910 550")+'" role="img" aria-label="'+(local?"Schematische Orientierungskarte Aarau":"Schweizer Kantonskarte mit markiertem Ort")+'"><rect width="100%" height="100%" fill="#eaf0f5"/>'+grid+paths+marker+'<path d="M28 50V14l-7 13m7-13l7 13" fill="none" stroke="#25394d" stroke-width="2"/><text x="28" y="65" font-size="12" fill="#25394d" text-anchor="middle">N</text></svg>';
 };
 function draw(){
  const q=round[index],target=items.find(x=>x.id===(free?selected:q?.id)),reveal=free||feedback==="correct";
  root.innerHTML='<a class="back" href="#/geoexplorer/swiss">‹ Geo Explorer Schweiz</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Geo Trainer</p><h1>'+(mode==="aarau"?"Aarau entdecken":"Schweiz-Kartentrainer")+'</h1><p class="hero-banner__lead">Orte und Landschaften auf der Karte erkennen.</p></div></header><section class="card sx-card"><div class="row sx-tabs">'+MODES.map(([id,name])=>'<button class="btn btn--ghost" data-st-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+name+'</button>').join("")+'<button class="btn btn--ghost" id="st-free">Frei erkunden</button><button class="btn" id="st-start">5 Missionen starten</button></div></section>'+
  (done?'<section class="card"><h2>Alle fünf Kartenmissionen geschafft</h2><p>'+attempts+' Prüfversuche · lokal gespeichert.</p><a class="btn" href="#/missionen">Zu den Lernmissionen</a></section>':'<section class="card sx-card"><p class="eyebrow">'+(free?"Freie Erkundung":"Mission "+(index+1)+" von 5")+'</p><h2>'+esc(free?MODES.find(m=>m[0]===mode)[1]:mode==="cantons"?"Welcher Kanton ist markiert?":mode==="capitals"?"Welcher Hauptort ist markiert?":mode==="rivers"?"Welcher Fluss verläuft hier?":mode==="lakes"?"Welcher See liegt hier?":mode==="mountains"?"Welcher Berg liegt hier?":"Welcher Ort in Aarau ist markiert?")+'</h2>'+
  (free?'<label class="pl-control">Auswählen <select id="st-item">'+items.map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?"selected":"")+'>'+esc(t.name)+'</option>').join("")+'</select></label>':'')+
  '<div class="sp-visual st-map">'+map(target.id)+'</div>'+
  (reveal?'<h3>'+esc(target.name)+'</h3><p>'+esc(target.info)+'</p>':'')+
  (!free?'<div class="lg-quiz">'+q.options.map(id=>'<button class="btn btn--ghost" data-st-answer="'+esc(id)+'" '+(feedback==="correct"?"disabled":"")+'>'+esc(items.find(t=>t.id===id).name)+'</button>').join("")+'</div>':'')+
  (feedback?'<p role="status" class="sx-feedback">'+(feedback==="correct"?"Richtig!":"Noch nicht richtig. Schau nochmals auf die Karte.")+'</p>':'')+
  (feedback==="correct"?'<button class="btn" id="st-next">'+(index===4?"Runde abschliessen":"Nächste Mission")+'</button>':'')+
  '<p class="muted small">'+(mode==="aarau"?"Punktkarte mit ungefähren Positionen, kein Strassenplan.":esc(geometry.notice)+" Flüsse und Seen werden durch repräsentative Punkte gezeigt, nicht durch ihren vollständigen Verlauf oder ihre Ufer.")+' <a class="link" target="_blank" rel="noopener" href="https://map.geo.admin.ch/">Offizielle Landeskarte öffnen</a></p>'+(mode==="aarau"?'<p><a class="link" href="#/t/nmg-aarau/lernpfad">NMG-Spezial Meine Stadt Aarau</a></p>':'')+'</section>');
  root.querySelectorAll("[data-st-mode]").forEach(b=>b.onclick=()=>switchMode(b.dataset.stMode));root.querySelector("#st-free").onclick=()=>{if(leave()){free=true;done=false;feedback="";draw();}};
  root.querySelector("#st-start").onclick=()=>{if(leave()){round=questions(mode,cantons);index=0;attempts=0;free=false;done=false;feedback="";draw();}};
  root.querySelector("#st-item")?.addEventListener("change",e=>{selected=e.target.value;draw();});
  root.querySelectorAll("[data-st-answer]").forEach(b=>b.onclick=()=>{if(!free&&!done&&feedback!=="correct"){attempts++;feedback=b.dataset.stAnswer===q.id?"correct":"wrong";draw();}});
  root.querySelector("#st-next")?.addEventListener("click",()=>{if(feedback!=="correct")return;if(index===4){done=true;const h=store.get("games:v1",[]);store.set("games:v1",[...(Array.isArray(h)?h:[]),{t:Date.now(),topic:mode==="aarau"?"nmg-aarau":"geo-grundlagen",mode:"geo",total:5,attempts,correct:5}].slice(-100));}else{index++;feedback="";}draw();});
 }
 draw();
}
