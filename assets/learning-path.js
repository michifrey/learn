/* LearnBlocks v1: derived, stable references into existing topic content.
   No runtime AI, external service or personal data in content files. */
const arr = x => Array.isArray(x) ? x : [];
const goalIds = x => Array.isArray(x?.lernziel) ? x.lernziel.map(String) : x?.lernziel == null ? [] : [String(x.lernziel)];
const route = (topic, tab, sub) => "#/t/" + encodeURIComponent(topic.id) + "/" + tab + (sub == null ? "" : "/" + encodeURIComponent(sub));
export function buildBlocks(topic, cards = []) {
  if (!topic || topic.status === "geplant") return [];
  const blocks = [], add = (id, type, title, goals, href, minutes, taskIds = []) => blocks.push({id,type,title,goals,href,minutes,taskIds});
  const goals = arr(topic.lernziele).map(g => String(g.id));
  const chapters = arr(topic.lernen), tasks = arr(topic.uebungen);
  if (goals.length) add("goals", "orient", "Lernziele ansehen", goals, route(topic,"ziele"), 3);
  for (const c of chapters) add("read:"+c.id,"read",c.titel,arr(c.lernziele).map(String),route(topic,"lernen",c.id),4);
  if (topic.aktiv) add("active","explore","Interaktiv entdecken",goals,route(topic,"aktiv"),5);
  if (cards.length) add("cards","cards","Lernkarten wiederholen",goals,route(topic,"karten"),5,cards.map(c=>c.id));
  for (const g of arr(topic.lernziele)) {
    const ids = tasks.filter(t => goalIds(t).includes(String(g.id))).map(t=>t.id);
    if (ids.length) add("practice:"+g.id,"practice",g.kurz ?? g.text,[String(g.id)],route(topic,"ueben",g.id),Math.max(3,ids.length*2),ids);
  }
  const unassigned = tasks.filter(t=>!goalIds(t).some(id=>goals.includes(id)));
  if (unassigned.length) add("practice:all","practice","Weitere Übungen",[],route(topic,"ueben"),Math.max(3,unassigned.length*2),unassigned.map(t=>t.id));
  if (topic.lernspiel) add("game","explore","Lernspiel",goals,route(topic,"spiel"),5);
  for (const e of arr(topic.pruefungen)) add("exam:"+e.id,"exam",e.titel,goals,route(topic,"pruefung",e.id),e.richtzeit || 20,[e.id]);
  return blocks;
}
export function blockState(block, progress = {}, self = {}) {
  if (block.type === "practice") {
    const records = block.taskIds.map(id=>progress.aufgaben?.[id]);
    const done = records.filter(r=>r?.ok===true).length;
    return { done, total:records.length, complete:records.length>0 && done===records.length, review:records.some(r=>r?.ok===false), started:records.some(Boolean), label:done+"/"+records.length+" richtig" };
  }
  if (block.type === "cards") {
    const done = block.taskIds.filter(id=>(progress.karten?.[id]??0)>=3).length;
    return {done,total:block.taskIds.length,complete:block.taskIds.length>0 && done===block.taskIds.length,review:block.taskIds.some(id=>progress.karten?.[id]===1),started:block.taskIds.some(id=>progress.karten?.[id]>0),label:done+"/"+block.taskIds.length+" in Box «Sitzt»"};
  }
  if (block.type === "exam") {
    const runs=arr(progress.pruefungen?.[block.taskIds[0]]);
    const last=runs.at(-1);
    return {complete:!!last,started:!!last,review:false,label:last?"Abgegeben · "+last.punkte+"/"+last.max+" P":"Noch nicht abgegeben"};
  }
  const complete=self[block.id]===true;
  return {complete,started:complete,review:false,label:complete?"Selbst als bearbeitet markiert":"Noch offen"};
}
export function recommend(blocks, progress, self) {
  const states=blocks.map(b=>({block:b,state:blockState(b,progress,self)}));
  // A recorded mistake takes priority; otherwise follow the learning path.
  return states.find(x=>x.state.review && !x.state.complete) ?? states.find(x=>!x.state.complete) ?? null;
}
export function summarizeTopic(topic, progress = {}) {
  const tasks=arr(topic.uebungen), tried=tasks.filter(t=>progress.aufgaben?.[t.id]), correct=tried.filter(t=>progress.aufgaben[t.id].ok===true);
  const goals=arr(topic.lernziele).map(g=>{
    const pool=tasks.filter(t=>goalIds(t).includes(String(g.id)));
    return {id:g.id,title:g.kurz??g.text,total:pool.length,correct:pool.filter(t=>progress.aufgaben?.[t.id]?.ok===true).length,wrong:pool.filter(t=>progress.aufgaben?.[t.id]?.ok===false).length};
  });
  return {total:tasks.length,tried:tried.length,correct:correct.length,goals,wrong:tried.length-correct.length};
}
/* Authored learning paths use existing block IDs, not arbitrary routes. */
export const PATH_LEVELS=[["all","Alle Niveaus"],["start","Grundlagen"],["aufbau","Anwendung"],["transfer","Transfer"]];
export const customPathKey=id=>"lp:custom:"+id;
export const pathModeKey=id=>"lp:mode:"+id;
export function defaultPath(topic,blocks){
  return {version:1,topic:topic.id,title:"Mein Lernpfad",stations:blocks.map(b=>({blockId:b.id,level:"all",minutes:b.minutes,requires:[]}))};
}
export function validatePath(config,topic,blocks){
  const errors=[];
  if(!config||typeof config!=="object"||config.version!==1||config.topic!==topic.id)return ["Version oder Themen-ID stimmt nicht."];
  if(typeof config.title!=="string"||!config.title.trim()||config.title.length>100)errors.push("Lernpfadtitel: 1–100 Zeichen erforderlich.");
  if(!Array.isArray(config.stations)||!config.stations.length)return [...errors,"Mindestens eine Station erforderlich."];
  if(config.stations.length>blocks.length)errors.push("Zu viele Stationen.");
  const known=new Map(blocks.map(b=>[b.id,b])),seen=new Set();
  for(const [i,s] of config.stations.entries()){
    const prefix="Station "+(i+1)+": ";
    if(!s||typeof s!=="object"){errors.push(prefix+"Ungültige Station.");continue;}
    const b=known.get(s.blockId);
    if(!b)errors.push(prefix+"Unbekannter Lernbaustein "+String(s.blockId));
    if(seen.has(s.blockId))errors.push(prefix+"Doppelte Station.");
    if(!PATH_LEVELS.some(([id])=>id===s.level))errors.push(prefix+"Unbekanntes Niveau.");
    if(!Number.isInteger(s.minutes)||s.minutes<1||s.minutes>480)errors.push(prefix+"Zeit muss zwischen 1 und 480 Minuten liegen.");
    if(s.title!==undefined&&(typeof s.title!=="string"||s.title.length>160))errors.push(prefix+"Stationsname zu lang oder ungültig.");
    if(!Array.isArray(s.requires)||new Set(s.requires).size!==s.requires.length||s.requires.some(id=>!seen.has(id)))errors.push(prefix+"Voraussetzungen müssen eindeutige, frühere Stationen sein.");
    if(s.taskIds!==undefined&&(!b||b.type!=="practice"||!Array.isArray(s.taskIds)||!s.taskIds.length||new Set(s.taskIds).size!==s.taskIds.length||s.taskIds.some(id=>!b.taskIds.includes(id))))errors.push(prefix+"Aufgabenauswahl ungültig.");
    seen.add(s.blockId);
  }
  return errors;
}
export function resolvePath(config,topic,blocks){
  if(validatePath(config,topic,blocks).length)return null;
  const byId=new Map(blocks.map(b=>[b.id,b]));
  return config.stations.map(s=>{
    const b=byId.get(s.blockId),taskIds=s.taskIds??b.taskIds;
    return {...b,title:s.title?.trim()||b.title,minutes:s.minutes,level:s.level,requires:[...s.requires],taskIds,
      href:b.type==="practice"?route(topic,"ueben","path:"+JSON.stringify(taskIds)):b.href};
  });
}
export function guidedStates(blocks,progress,marks){
  const states=new Map();
  return blocks.map(block=>{
    const state=blockState(block,progress,marks);
    const missing=arr(block.requires).filter(id=>!states.get(id)?.ready);
    const row={block,state,missing,ready:!missing.length&&state.complete};
    states.set(block.id,row);return row;
  });
}
export function guidedRecommendation(rows){
  return rows.find(r=>!r.missing.length&&!r.state.complete)??null;
}

const labels={orient:"Orientieren",read:"Verstehen",explore:"Entdecken",cards:"Erinnern",practice:"Üben",exam:"Überprüfen"};
const markKey=id=>"lp:marks:"+id;
export function renderLearningPath(root,topic,{esc,store,getProgress,deck}) {
  const standard=buildBlocks(topic,deck(topic)),marks=store.get(markKey(topic.id),{});
  const local=store.get(customPathKey(topic.id),null),published=topic.lernPfad??null;
  const alternatives={local:resolvePath(local,topic,standard),published:resolvePath(published,topic,standard)};
  let mode=store.get(pathModeKey(topic.id),"auto");
  if(!["auto","local","published"].includes(mode)||(mode!=="auto"&&!alternatives[mode]))mode="auto";
  const draw=()=>{
    const blocks=mode==="auto"?standard:alternatives[mode],progress=getProgress(topic.id);
    const rows=guidedStates(blocks,progress,marks),next=mode==="auto"?recommend(blocks,progress,marks):guidedRecommendation(rows);
    const completed=rows.filter(r=>r.ready).length;
    const name=mode==="auto"?"Automatischer Lernpfad":mode==="local"?local.title:published.title;
    const byId=new Map(blocks.map(b=>[b.id,b]));
    root.innerHTML=(topic.id==="mathe-pythagoras"?'<section class="card lp-entry"><div><p class="eyebrow">Pilot · differenziertes Lernen</p><h2>Pythagoras-Training</h2><p>Einstiegscheck, Grundlagen, Anwendung, Transfer und neue Aufgaben.</p></div><a class="btn" href="#/training/pythagoras">Training öffnen</a></section>':'')+
    '<section class="card lp-intro"><p class="eyebrow">Dein Lernpfad</p><h2>'+esc(name)+'</h2><div class="row"><label>Lernweg <select id="lp-mode">'+[["auto","Automatisch"],["published","Redaktioneller Lernpfad"],["local","Mein eigener Lernpfad"]].filter(([id])=>id==="auto"||alternatives[id]).map(([id,title])=>'<option value="'+id+'" '+(mode===id?"selected":"")+'>'+title+'</option>').join("")+'</select></label><a class="btn btn--ghost" href="#/designer/'+encodeURIComponent(topic.id)+'">Lernpfad gestalten</a></div>'+
    ((local&&!alternatives.local)||(published&&!alternatives.published)?'<p class="muted small">Mindestens ein konfigurierter Lernpfad enthält veraltete Referenzen. Der automatische Lernpfad bleibt verfügbar.</p>':'')+
    '<p>Lesen und Entdecken markierst du selbst. Übungen, Karten und abgegebene Prüfungen werden aus deinen Lernaktivitäten übernommen. Bearbeitet bedeutet nicht automatisch beherrscht. Voraussetzungen steuern nur diesen Lernweg; andere Themenzugänge bleiben offen.</p><p><strong>'+completed+' von '+blocks.length+' Stationen bearbeitet</strong> · ca. '+blocks.reduce((n,b)=>n+b.minutes,0)+' Min. insgesamt</p><progress max="'+Math.max(1,blocks.length)+'" value="'+completed+'" aria-label="Bearbeitete Lernstationen"></progress>'+(next?'<p><strong>Empfohlen:</strong> '+esc(next.block.title)+'</p><a class="btn" href="'+esc(next.block.href)+'">'+(next.state.review?'Gezielt wiederholen':'Weiterlernen')+'</a>':'<p>Alle Stationen bearbeitet. Du kannst jederzeit wiederholen.</p>')+'<p><a class="link" href="#/lernplan/'+encodeURIComponent(topic.id)+'">Prüfung zu diesem Thema planen</a></p></section><ol class="lp-stations">'+rows.map(({block:b,state:s,missing,ready},i)=>{
      const manual=["orient","read","explore"].includes(b.type),locked=missing.length>0;
      const level=PATH_LEVELS.find(([id])=>id===b.level)?.[1];
      return '<li class="card lp-station"><span class="lp-number">'+(i+1)+'</span><div><p class="eyebrow">'+labels[b.type]+' · ca. '+b.minutes+' Min.'+(level&&b.level!=="all"?' · '+esc(level):'')+'</p><h3>'+esc(b.title)+'</h3><p class="small '+(ready?'lp-done':'muted')+'">'+esc(s.label)+(s.review?' · Wiederholen empfohlen':'')+'</p>'+
      (locked?'<p class="small">Voraussetzung: '+esc(missing.map(id=>byId.get(id)?.title??id).join(", "))+'</p><button class="btn btn--ghost" disabled>Voraussetzungen zuerst bearbeiten</button>':'<div class="row"><a class="btn btn--ghost" href="'+esc(b.href)+'">Öffnen</a>'+(manual?'<button class="btn btn--ghost" type="button" data-mark="'+i+'" aria-pressed="'+s.complete+'">'+(s.complete?'Markierung zurücknehmen':'Als bearbeitet markieren')+'</button>':'')+'</div>')+'</div></li>';
    }).join("")+'</ol>';
    root.querySelector("#lp-mode").addEventListener("change",e=>{mode=e.target.value;store.set(pathModeKey(topic.id),mode);draw();});
    root.querySelectorAll("[data-mark]").forEach(button=>button.addEventListener("click",()=>{const b=blocks[Number(button.dataset.mark)]; marks[b.id]=marks[b.id]!==true;store.set(markKey(topic.id),marks);draw();}));
  };
  draw();
}
export async function renderDashboard(root,{esc,store,profile,profileLabel,chooseEducation,topics,loadTopic,getProgress,stillHere}) {
  document.title="Mein Lernen · Lernen";
  const learners=store.learners(), active=learners.find(p=>p.id===store.active());
  root.innerHTML='<a class="back" href="#/">‹ Zur Themenübersicht</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Personal Learning System</p><h1>Mein Lernen</h1><p class="hero-banner__lead">'+esc(active.name)+' · '+esc(profileLabel)+'</p></div></header><section class="card lp-profiles"><h2>Lernprofile</h2><p class="muted small">Profile, Bildungsweg und Fortschritt bleiben nur in diesem Browser. Das ursprüngliche Profil behält alle bisherigen Daten. Neue Profile beginnen leer. Keine Anmeldung oder Synchronisation.</p><div class="row"><label>Aktives Profil <select id="lp-person">'+learners.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===active.id?'selected':'')+'>'+esc(p.name)+'</option>').join("")+'</select></label><button class="btn btn--ghost" id="lp-education">Bildungsweg wählen</button></div><form id="lp-profile-form" class="row"><label>Profilname <input maxlength="40" id="lp-name" required placeholder="z. B. Lernprofil 2"></label><button class="btn" type="submit">Neues Profil anlegen</button><button class="btn btn--ghost" type="button" id="lp-rename">Aktives Profil umbenennen</button></form><p id="lp-profile-status" role="status"></p></section><section class="card lp-entry"><div><p class="eyebrow">Dein nächster Lernschritt</p><h2>Persönlicher Lerncoach</h2><p>Tagesempfehlungen, Prüfungsvorbereitung und gezielte Fehlerwiederholung.</p></div><a class="btn" href="#/coach">Lerncoach öffnen</a></section><section class="card lp-entry"><div><h2>Prüfungskalender und Lernplan</h2><p>Prüfungen erfassen und Lernstationen auf deine verfügbare Zeit verteilen.</p></div><a class="btn" href="#/lernplan">Mein Lernplan</a></section><section class="card lp-entry"><div><h2>Wiederholungszentrum</h2><p>Fällige Aufgaben aus allen passenden Fächern und Lernziel-Nachweise.</p></div><a class="btn" href="#/wiederholen">Jetzt wiederholen</a></section><section class="card lp-entry"><div><h2>Curriculum Center</h2><p>Lehrplanreferenzen, Lernpakete und redaktionelle Lücken.</p></div><a class="btn" href="#/curriculum">Kompetenzmatrix ansehen</a></section><section class="card lp-entry"><div><h2>Content Studio</h2><p>Lerninhalte redaktionell bearbeiten und lokal als JSON-Entwurf exportieren.</p></div><a class="btn btn--ghost" href="#/studio">Studio öffnen</a></section><section class="card lp-entry"><div><h2>Learning Path Designer</h2><p>Eigene Lernwege mit Reihenfolge, Niveau und Voraussetzungen erstellen.</p></div><a class="btn btn--ghost" href="#/designer">Designer öffnen</a></section><section class="card lp-entry"><div><h2>Familie und Datensicherung</h2><p>Lernprofile einzeln ansehen und passwortgeschützt sichern.</p></div><div class="row"><a class="btn btn--ghost" href="#/eltern">Elternübersicht</a><a class="btn btn--ghost" href="#/sicherung">Profile sichern</a></div></section><section id="lp-dashboard-data" aria-live="polite"><p>Lernstand wird geladen …</p></section>';
  const $=s=>root.querySelector(s);
  const switchTo=id=>{if(store.switchLearner(id)) location.reload();};
  $("#lp-person").addEventListener("change",e=>switchTo(e.target.value));
  $("#lp-education").addEventListener("click",chooseEducation);
  $("#lp-profile-form").addEventListener("submit",e=>{e.preventDefault();const id=store.addLearner($("#lp-name").value);if(id)switchTo(id);else $("#lp-profile-status").textContent="Bitte einen Namen eingeben (maximal 20 Profile).";});
  $("#lp-rename").addEventListener("click",()=>{if(store.rename($("#lp-name").value))location.reload();else $("#lp-profile-status").textContent="Bitte einen Profilnamen eingeben.";});
  const target=$("#lp-dashboard-data");
  if (!profile) {target.innerHTML='<section class="card"><h2>Wähle deinen Bildungsweg</h2><p>Danach erscheinen hier deine passenden Themen und Lernpfade.</p></section>';return;}
  const loaded=await Promise.allSettled(topics.map(t=>loadTopic(t.id)));
  if (!stillHere() || !target.isConnected) return;
  const rows=loaded.filter(r=>r.status==="fulfilled" && r.value).map(r=>({topic:r.value,stats:summarizeTopic(r.value,getProgress(r.value.id))}));
  const sum=k=>rows.reduce((n,r)=>n+r.stats[k],0);
  const goals=rows.flatMap(r=>r.stats.goals.filter(g=>g.wrong>0).map(g=>({...g,topic:r.topic}))).sort((a,b)=>b.wrong-a.wrong);
  const ongoing=rows.filter(r=>r.stats.tried>0 && r.stats.correct<r.stats.total);
  const suggestion=ongoing[0]??rows.find(r=>r.stats.tried===0)??rows[0];
  target.innerHTML='<div class="lp-stats"><div class="card"><strong>'+rows.length+'</strong><span>Lernpakete</span></div><div class="card"><strong>'+sum("correct")+' / '+sum("total")+'</strong><span>Übungen zuletzt richtig</span></div><div class="card"><strong>'+sum("wrong")+'</strong><span>Zuletzt falsch</span></div></div>'+
    (loaded.some(r=>r.status==="rejected")?'<p class="muted">Einige Lernpakete konnten nicht geladen werden.</p>':'')+
    '<section class="card lp-section"><h2>Für dich empfohlen</h2>'+(goals.length?goals.slice(0,5).map(g=>'<p><a class="link" href="'+esc(route(g.topic,"ueben",g.id))+'">'+esc(g.topic.titel)+' · '+esc(g.title)+'</a> <span class="muted small">'+g.wrong+' zuletzt falsch</span></p>').join(""):suggestion?'<p>Beginne oder vertiefe deinen Lernpfad: '+esc(suggestion.topic.titel)+'</p><a class="btn" href="'+esc(route(suggestion.topic,"lernpfad"))+'">Lernpfad öffnen</a>':'<p>Für dieses Profil sind noch keine Lernpakete vorhanden.</p>')+'<p><a class="link" href="#/training/mathe-tricks">Math-Challenge · 5-Minuten-Training</a></p></section><section class="lp-section"><h2>Deine Lernpfade</h2><div class="lp-topic-grid">'+rows.map(({topic,stats})=>'<a class="card lp-topic" href="'+esc(route(topic,"lernpfad"))+'"><strong>'+esc(topic.titel)+'</strong><span class="muted small">'+stats.correct+' / '+stats.total+' Übungen richtig · '+stats.tried+' versucht</span><progress max="'+Math.max(1,stats.total)+'" value="'+stats.correct+'" aria-label="Richtig gelöste Übungen"></progress></a>').join("")+'</div></section>';
}
