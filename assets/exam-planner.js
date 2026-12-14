/* Profile-local exam planner. Civil dates, shared time budget, exact practice links.
   Estimates are not measured time, completion is not mastery. */
const DAY=86400000;
export function localDay(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function dayNumber(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return NaN;
  const t=Date.parse(s+"T00:00:00Z");
  return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t/DAY:NaN;
}
export const dayText=n=>new Date(n*DAY).toISOString().slice(0,10);
const array=x=>Array.isArray(x)?x:[];
const goalIds=t=>Array.isArray(t.lernziel)?t.lernziel.map(String):t.lernziel==null?[]:[String(t.lernziel)];
const href=(t,tab,sub)=>"#/t/"+encodeURIComponent(t.id)+"/"+tab+(sub==null?"":"/"+encodeURIComponent(sub));
export function practiceHref(topic,ids){return href(topic,"ueben","plan:"+JSON.stringify(ids));}
export function normalizeBudget(v){return Math.max(5,Math.min(120,Math.floor(Number(v)||25)));}
export function validExam(ex,today){
  const d=dayNumber(ex.date),n=dayNumber(today);
  return typeof ex.topic==="string"&&ex.topic.length>0&&typeof ex.title==="string"&&ex.title.trim().length>0&&ex.title.length<=100&&Number.isFinite(d)&&d>=n&&d<=n+180;
}
export function makeUnits(ex,topic,progress,marks,budget){
  if(!topic||topic.status==="geplant")return [];
  const allGoals=array(topic.lernziele),scope=array(ex.goals).map(String),selected=scope.length?allGoals.filter(g=>scope.includes(String(g.id))):allGoals;
  const selectedIds=new Set(selected.map(g=>String(g.id))), restricted=scope.length>0;
  const units=[], done=ex.done||{}, add=(id,title,type,minutes,url,taskIds=[],review=false)=>{
    if(!done[id]||type==="practice"||type==="exam")units.push({id:ex.id+"|"+id,key:id,exam:ex.id,topic:topic.id,title,type,minutes,url,taskIds,review});
  };
  const open=array(topic.uebungen).filter(t=>!progress?.aufgaben?.[t.id]?.ok&&(!restricted||goalIds(t).some(id=>selectedIds.has(id))));
  // A task with several learning goals is assigned only once.
  const groups=selected.map(g=>({id:String(g.id),title:g.kurz||g.text,goal:g,tasks:[]}));
  const rest={id:"other",title:"Weitere Übungen",tasks:[]};
  for(const t of open)(groups.find(g=>goalIds(t).includes(g.id))||rest).tasks.push(t);
  groups.push(rest);
  const priority=g=>g.tasks.filter(t=>progress?.aufgaben?.[t.id]?.ok===false).length;
  groups.sort((a,b)=>priority(b)-priority(a));
  if(selected.length&&!marks?.goals)add("goals","Lernziele und Prüfungsstoff ansehen","read",3,href(topic,"ziele"));
  const usedChapters=new Set();
  for(const group of groups){
    const g=group.goal;
    if(g){
      const chapters=array(topic.lernen).filter(c=>array(c.lernziele).map(String).includes(group.id));
      const chapter=chapters.find(c=>!marks?.["read:"+c.id]&&!done["read:"+c.id]&&!usedChapters.has(c.id));
      if(chapter){usedChapters.add(chapter.id);add("read:"+chapter.id,chapter.titel,"read",4,href(topic,"lernen",chapter.id));}
      else if(!group.tasks.length&&!chapters.length)add("goal:"+group.id,group.title+" wiederholen","read",3,href(topic,"ziele"));
    }
    const sorted=group.tasks.slice().sort((a,b)=>Number(progress?.aufgaben?.[b.id]?.ok===false)-Number(progress?.aufgaben?.[a.id]?.ok===false));
    let batch=[],cost=0;
    const flush=()=>{if(!batch.length)return;const ids=batch.map(t=>t.id),review=batch.some(t=>progress?.aufgaben?.[t.id]?.ok===false);
      add("practice:"+JSON.stringify(ids),group.title+" · "+ids.length+" Aufgabe"+(ids.length===1?"":"n"),"practice",cost,practiceHref(topic,ids),ids,review);batch=[];cost=0;};
    for(const t of sorted){const m=t.typ==="offen"?5:2;if(cost+m>Math.min(10,budget))flush();batch.push(t);cost+=m;}
    flush();
  }
  // Topics without goal-linked chapters can still be studied.
  if(!selected.length)for(const c of array(topic.lernen))if(!marks?.["read:"+c.id])add("read:"+c.id,c.titel,"read",4,href(topic,"lernen",c.id));
  // One representative mock exam; for a selected subset avoid implying that a
  // full-topic mock matches the exam scope.
  const tests=array(topic.pruefungen).filter(e=>Number.isFinite(e.richtzeit)&&e.richtzeit>0).sort((a,b)=>a.richtzeit-b.richtzeit);
  if(!restricted&&tests.length){
    const e=tests[0],submitted=array(progress?.pruefungen?.[e.id]).some(r=>Number(r.id)>=Number(ex.created||Infinity));
    if(!submitted)add("exam:"+e.id,e.titel,"exam",Math.ceil(e.richtzeit),href(topic,"pruefung",e.id));
  }
  add("recap","Lernziele nochmals erklären","recap",5,href(topic,selected.length?"ziele":"lernen"));
  return units;
}
export function buildPlan({exams,topics,progress={},marks={},today,budget=25,spent=0}){
  budget=normalizeBudget(budget);spent=Math.max(0,Math.floor(Number(spent)||0));
  const start=dayNumber(today),days=[],unscheduled=[],missing=[],active=array(exams).filter(e=>Number.isFinite(dayNumber(e.date))&&dayNumber(e.date)>=start).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
  const max=Math.min(start+180,Math.max(start,...active.map(e=>dayNumber(e.date))));
  const calendar=new Map();
  for(let n=start;n<max;n++)calendar.set(n,{date:dayText(n),capacity:n===start?Math.max(0,budget-spent):budget,minutes:0,items:[]});
  for(const ex of active){
    const t=topics[ex.topic];
    if(!t){missing.push(ex.id);continue;}
    const deadline=dayNumber(ex.date);
    let earliest=start;
    for(const unit of makeUnits(ex,t,progress[ex.topic],marks[ex.topic],budget)){
      if(unit.minutes>budget){unscheduled.push({...unit,reason:"Benötigt einen längeren zusammenhängenden Zeitblock."});continue;}
      // Recap preferably on the last day; other stations preserve sequence.
      const candidates=unit.type==="recap"?Array.from({length:Math.max(0,deadline-earliest)},(_,i)=>deadline-1-i):Array.from({length:Math.max(0,deadline-earliest)},(_,i)=>earliest+i);
      const n=candidates.find(n=>{const d=calendar.get(n);return d&&d.minutes+unit.minutes<=d.capacity;});
      if(n===undefined){unscheduled.push({...unit,reason:deadline===start?"Prüfung ist heute; kein Vortag mehr verfügbar.":"Nicht genügend freie Lernzeit vor der Prüfung."});continue;}
      const d=calendar.get(n);d.items.push(unit);d.minutes+=unit.minutes;if(unit.type!=="recap")earliest=n;
    }
  }
  for(const d of calendar.values())if(d.items.length)days.push(d);
  return {days,unscheduled,missing,active,budget,spent};
}
const STORAGE="examPlanner:v1";
export async function renderPlanner(root,{esc,store,topics,loadTopic,getProgress,preselect,stillHere}){
  document.title="Lernplan · Lernen";
  const $=s=>root.querySelector(s);
  const saved=store.get(STORAGE,{}),state={exams:array(saved.exams),budget:normalizeBudget(saved.budget),spent:saved.spent||{}};
  let edit=null, selected=topics.some(t=>t.id===preselect)?preselect:(topics[0]?.id||""),loaded={},failed=false;
  const persist=()=>store.set(STORAGE,state);
  const today=localDay(),formatDate=s=>new Intl.DateTimeFormat("de-CH",{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
  const meta=new Map(topics.map(t=>[t.id,t]));
  // Existing exam topics stay available even when the education profile changes.
  for(const e of state.exams)if(!meta.has(e.topic))meta.set(e.topic,{id:e.topic,titel:e.topicTitle||e.topic});
  root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Prüfungsvorbereitung</p><h1>Mein Lernplan</h1><p class="hero-banner__lead">Prüfungen, Lernzeit und die nächsten Schritte an einem Ort.</p></div></header><section class="card ep-budget"><h2>Deine Lernzeit</h2><form id="ep-budget-form" class="row"><label>Tagesbudget (Min.)<input id="ep-budget" type="number" min="5" max="120" step="1" value="'+state.budget+'" required></label><label>Heute bereits gelernt (Min.)<input id="ep-spent" type="number" min="0" max="1440" step="1" value="'+Math.max(0,Number(state.spent[today])||0)+'" required></label><button class="btn" type="submit">Lernzeit übernehmen</button></form><p class="muted small">Ein gemeinsames Budget für alle Prüfungen, jeden Tag bis zum Vortag. Zeiten sind Schätzungen. Trage bereits verbrauchte Lernzeit selbst ein. Alles bleibt in diesem Browser und Lernprofil.</p></section><section class="card ep-form"><h2>Prüfung erfassen</h2><form id="ep-form"><div class="ep-fields"><label>Thema<select id="ep-topic" required>'+[...meta.values()].map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?"selected":"")+'>'+esc(t.titel)+'</option>').join("")+'</select></label><label>Prüfungstitel<input id="ep-title" maxlength="100" placeholder="z. B. Geometrieprüfung" required></label><label>Prüfungsdatum<input id="ep-date" type="date" min="'+today+'" max="'+dayText(dayNumber(today)+180)+'" required></label></div><div id="ep-scope"></div><div class="row"><button class="btn" type="submit" id="ep-save" '+(meta.size?"":"disabled")+'>Prüfung hinzufügen</button><button class="btn btn--ghost" type="button" id="ep-cancel" hidden>Abbrechen</button></div><p id="ep-status" role="status"></p></form></section><section id="ep-exams" class="ep-section"></section><section id="ep-plan" class="ep-section" aria-live="polite"><p>Lernplan wird geladen …</p></section>';
  const viewPlan=$("#ep-plan");
  const load=async id=>{
    if(!id||loaded[id])return loaded[id];
    try{const t=await loadTopic(id);if(t&&t.status!=="geplant"){loaded[id]=t;return t;}}catch{failed=true;}
    return null;
  };
  const scope=async(wanted=[])=>{
    const id=$("#ep-topic").value,box=$("#ep-scope");
    box.textContent="Lernziele werden geladen …";const t=await load(id);
    if(!stillHere()||!box.isConnected||$("#ep-topic").value!==id)return;
    const goals=array(t?.lernziele);
    box.innerHTML=goals.length?'<details><summary>Prüfungsstoff eingrenzen (optional)</summary><p class="muted small">Keine Auswahl = gesamtes Thema. Bei Teilstoff wird keine vollständige Probeprüfung automatisch eingeplant.</p><div class="ep-goals">'+goals.map(g=>'<label><input type="checkbox" name="ep-goal" value="'+esc(g.id)+'" '+(wanted.includes(String(g.id))?"checked":"")+'> '+esc(g.kurz||g.text)+'</label>').join("")+'</div></details>':t?'<p class="muted small">Gesamtes Thema wird geplant.</p>':'<p class="muted small">Thema konnte nicht geladen werden.</p>';
  };
  const clearForm=()=>{
    edit=null;$("#ep-title").value="";$("#ep-date").value="";$("#ep-save").textContent="Prüfung hinzufügen";$("#ep-cancel").hidden=true;scope();
  };
  const draw=()=>{
    if(!stillHere()||!viewPlan.isConnected)return;
    const progresses={},marks={};
    for(const id of Object.keys(loaded)){progresses[id]=getProgress(loaded[id].id);marks[id]=store.get("lp:marks:"+loaded[id].id,{});}
    const p=buildPlan({exams:state.exams,topics:loaded,progress:progresses,marks,today,budget:state.budget,spent:state.spent[today]});
    const exById=Object.fromEntries(state.exams.map(e=>[e.id,e]));
    $("#ep-exams").innerHTML='<h2>Meine Prüfungen</h2>'+(state.exams.length?state.exams.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>'<article class="card ep-exam"><div><p class="eyebrow">'+esc(formatDate(e.date))+(e.date<today?" · Vergangen":e.date===today?" · Heute":"")+'</p><h3>'+esc(e.title)+'</h3><p class="muted small">'+esc(loaded[e.topic]?.titel||e.topicTitle||e.topic)+(array(e.goals).length?' · '+e.goals.length+' ausgewählte Lernziele':' · Ganzes Thema')+'</p></div><div class="row"><button class="btn btn--ghost" data-edit="'+esc(e.id)+'">Bearbeiten</button><button class="btn btn--ghost" data-remove="'+esc(e.id)+'">Entfernen</button></div></article>').join(""):'<p>Noch keine Prüfung erfasst.</p>');
    const list=(items,allowMark)=>items.map(u=>'<li class="ep-unit"><div><span class="eyebrow">'+esc(exById[u.exam]?.title||"Prüfung")+' · '+u.minutes+' Min.'+(u.review?' · Fehler wiederholen':'')+'</span><strong>'+esc(u.title)+'</strong>'+(u.reason?'<span class="muted small">'+esc(u.reason)+'</span>':'')+'</div><div class="row"><a class="btn btn--ghost" href="'+esc(u.url)+'">Öffnen</a>'+(allowMark&&["read","recap"].includes(u.type)?'<button class="btn btn--ghost" data-done="'+esc(u.id)+'">Bearbeitet</button>':'')+'</div></li>').join("");
    const todayPlan=p.days.find(d=>d.date===today),future=p.days.filter(d=>d.date!==today);
    viewPlan.innerHTML='<h2>Dein Tagesplan</h2><section class="card"><h3>Heute · '+esc(formatDate(today))+'</h3><p><strong>'+(todayPlan?.minutes||0)+' Min. geplant</strong> · '+p.spent+' Min. bereits gelernt · '+Math.max(0,p.budget-p.spent-(todayPlan?.minutes||0))+' Min. frei</p><p class="muted small">Richtig gelöste Aufgaben entfallen bei der nächsten Berechnung. Lerntexte und Rückblicke kannst du selbst als bearbeitet markieren. Bearbeitet bedeutet nicht automatisch gekonnt.</p>'+(todayPlan?'<ul class="ep-units">'+list(todayPlan.items,true)+'</ul>':'<p>Für heute sind keine weiteren Lerneinheiten eingeplant.</p>')+'</section>'+
      (p.unscheduled.length?'<section class="card ep-warning"><h3>Das passt noch nicht ins Zeitbudget</h3><p>'+p.unscheduled.length+' offene Einheiten · '+p.unscheduled.reduce((n,u)=>n+u.minutes,0)+' Min. geschätzt. Erhöhe die Lernzeit, grenze den Prüfungsstoff ein oder plane einzelne Einheiten separat.</p><details><summary>Offene Einheiten ansehen</summary><ul class="ep-units">'+list(p.unscheduled,false)+'</ul></details></section>':'')+
      (p.missing.length||failed?'<p class="muted">Mindestens ein Thema konnte nicht geladen werden. Der Lernplan ist möglicherweise unvollständig.</p>':'')+
      '<h2>Die nächsten Lerntage</h2>'+(future.length?future.map((d,i)=>'<details class="card ep-day" '+(i<2?'open':'')+'><summary><strong>'+esc(formatDate(d.date))+'</strong> · '+d.minutes+' / '+d.capacity+' Min.</summary><ul class="ep-units">'+list(d.items,false)+'</ul></details>').join(""):'<p>Keine weiteren Tage mit geplanten Einheiten.</p>');
    $("#ep-exams").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const e=exById[b.dataset.edit];edit=e.id;$("#ep-topic").value=e.topic;$("#ep-title").value=e.title;$("#ep-date").value=e.date;$("#ep-save").textContent="Änderungen speichern";$("#ep-cancel").hidden=false;scope(array(e.goals));$("#ep-title").focus();}));
    $("#ep-exams").querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{if(!confirm("Diese Prüfung aus dem Lernplan entfernen? Dein Lernfortschritt bleibt erhalten."))return;state.exams=state.exams.filter(e=>e.id!==b.dataset.remove);if(edit===b.dataset.remove)clearForm();persist();draw();}));
    const map=new Map((todayPlan?.items||[]).map(u=>[u.id,u]));
    viewPlan.querySelectorAll("[data-done]").forEach(b=>b.addEventListener("click",()=>{const u=map.get(b.dataset.done),e=exById[u.exam];e.done={...e.done,[u.key]:true};state.spent[today]=(Number(state.spent[today])||0)+u.minutes;$("#ep-spent").value=state.spent[today];persist();draw();}));
  };
  $("#ep-topic").addEventListener("change",()=>scope());
  $("#ep-cancel").addEventListener("click",clearForm);
  $("#ep-budget-form").addEventListener("submit",e=>{e.preventDefault();state.budget=normalizeBudget($("#ep-budget").value);state.spent[today]=Math.min(1440,Math.max(0,Math.floor(Number($("#ep-spent").value)||0)));persist();draw();});
  $("#ep-form").addEventListener("submit",async e=>{
    e.preventDefault();const id=$("#ep-topic").value,title=$("#ep-title").value.trim(),date=$("#ep-date").value,goals=[...root.querySelectorAll('input[name="ep-goal"]:checked')].map(x=>x.value);
    const existing=state.exams.find(x=>x.id===edit),ex={id:existing?.id||crypto.randomUUID(),topic:id,topicTitle:meta.get(id)?.titel,title,date,goals,created:existing?.topic===id?existing.created:Date.now(),done:existing?.topic===id?existing.done||{}:{}};
    if(!validExam(ex,today)||!meta.has(id)){$("#ep-status").textContent="Bitte Titel, Thema und ein Datum innerhalb der nächsten 180 Tage eingeben.";return;}
    if(!existing&&state.exams.length>=50){$("#ep-status").textContent="Maximal 50 Prüfungen pro Profil. Entferne zuerst ältere Prüfungen.";return;}
    $("#ep-save").disabled=true;const t=await load(id);
    if(!stillHere()||!viewPlan.isConnected)return;
    $("#ep-save").disabled=false;
    if(!t){$("#ep-status").textContent="Das Lernpaket konnte nicht geladen werden.";return;}
    if(existing)state.exams=state.exams.map(x=>x.id===existing.id?ex:x);else state.exams.push(ex);
    persist();clearForm();$("#ep-status").textContent="Prüfung gespeichert.";draw();
  });
  await Promise.all([...new Set([...state.exams.map(e=>e.topic),selected].filter(Boolean))].map(load));
  if(!stillHere()||!viewPlan.isConnected)return;
  scope();draw();
}
