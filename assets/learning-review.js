/* Review center: evidence from the existing exercise renderer, not inferred mastery. */
export const STATES=[
 ["new","Noch nicht bearbeitet"],["uncertain","Unsicher / mit Hilfe"],["legacy","Früher richtig, Nachweis offen"],
 ["self","Selbst bewertet"],["independent","Selbstständig richtig"],["spaced","Mit Abstand wiederholt"],["due","Wiederholung fällig"]
];
const arr=x=>Array.isArray(x)?x:[];
const ids=t=>Array.isArray(t.lernziel)?t.lernziel.map(String):t.lernziel==null?[]:[String(t.lernziel)];
export function taskEvidence(record,now=Date.now()){
  if(!record)return {state:"new",due:false};
  const r=record.review;
  if(!r)return {state:record.ok?"legacy":"uncertain",due:true,reason:record.ok?"Früheres Ergebnis ohne Angaben zu Hilfen":"Zuletzt falsch"};
  if(r.outcome==="wrong"||r.outcome==="assisted")return {state:"uncertain",due:true,reason:r.outcome==="wrong"?"Zuletzt falsch":"Mit Tipp richtig"};
  if(r.outcome==="self")return {state:"self",due:r.due<=now,reason:"Selbstbewertung, kein unabhängiger Nachweis"};
  if(r.outcome==="correct"){
    if(r.due<=now)return {state:"due",due:true,reason:"Geplante Wiederholung fällig"};
    return {state:r.streak>=2?"spaced":"independent",due:false,reason:r.streak>=2?"Nach fälligem Zeitabstand richtig":"Ohne angezeigten Tipp richtig"};
  }
  return {state:"legacy",due:true,reason:"Unbekannter Nachweis"};
}
export function topicEvidence(topic,progress={},now=Date.now()){
  const tasks=arr(topic.uebungen).map(t=>({task:t,...taskEvidence(progress.aufgaben?.[t.id],now),record:progress.aufgaben?.[t.id]}));
  const counts=Object.fromEntries(STATES.map(([id])=>[id,0]));
  for(const t of tasks)counts[t.state]++;
  const summarize=(id,title,list)=>({id,title,total:list.length,due:list.filter(t=>t.due).length,counts:Object.fromEntries(STATES.map(([s])=>[s,list.filter(t=>t.state===s).length]))});
  const goals=arr(topic.lernziele).map(g=>summarize(String(g.id),g.kurz||g.text,tasks.filter(t=>ids(t.task).includes(String(g.id)))));
  const unassigned=tasks.filter(t=>!ids(t.task).some(id=>goals.some(g=>g.id===id)));
  if(unassigned.length)goals.push(summarize(null,"Weitere Aufgaben",unassigned));
  // Recorded errors first, then assisted and legacy, then scheduled review.
  const rank={uncertain:0,legacy:1,due:2,self:3};
  const due=tasks.filter(t=>t.due).sort((a,b)=>(rank[a.state]??9)-(rank[b.state]??9)||(a.record?.review?.due??a.record?.t??0)-(b.record?.review?.due??b.record?.t??0));
  return {topic,tasks,counts,goals,due,total:tasks.length};
}
export function reviewLink(topic,taskIds){
  return "#/t/"+encodeURIComponent(topic.id)+"/ueben/"+encodeURIComponent("review:"+JSON.stringify(taskIds));
}
export function reviewBatches(evidence,limit=5){
  return Array.from({length:Math.ceil(evidence.due.length/limit)},(_,i)=>evidence.due.slice(i*limit,i*limit+limit).map(t=>t.task.id));
}
const textLabel=id=>STATES.find(([s])=>s===id)?.[1]||id;
export async function renderReviewCenter(root,{esc,store,topics,loadTopic,getProgress,subjectLabel,stillHere}){
  document.title="Wiederholen · Lernen";
  root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Learning Intelligence</p><h1>Wiederholen und verstehen</h1><p class="hero-banner__lead">Deine offenen Fragen, Lernziele und fälligen Wiederholungen.</p></div></header><section id="lr-content" aria-live="polite"><p>Lernstand wird geladen …</p></section>';
  const body=root.querySelector("#lr-content"),results=await Promise.allSettled(topics.map(t=>loadTopic(t.id)));
  if(!stillHere()||!body.isConnected)return;
  const all=results.filter(r=>r.status==="fulfilled"&&r.value).map(r=>topicEvidence(r.value,getProgress(r.value.id)));
  let subject="",onlyDue=false;
  const draw=()=>{
    const rows=all.filter(r=>(!subject||subjectLabel(r.topic)===subject)&&(!onlyDue||r.due.length));
    const total=rows.reduce((n,r)=>n+r.total,0),due=rows.reduce((n,r)=>n+r.due.length,0),counts=Object.fromEntries(STATES.map(([id])=>[id,rows.reduce((n,r)=>n+r.counts[id],0)]));
    const pilot=["mathe-tricks","pythagoras"].map(domain=>({domain,due:Object.values(store.get("training:v1:"+domain,{}).review||{}).filter(r=>r.due<=Date.now()).length}));
    body.innerHTML='<section class="card lr-intro"><h2>Dein Lernstand</h2><p>Diese Übersicht zählt Aufgaben, nicht Schulnoten oder nachgewiesene Kompetenzen. Frühere Ergebnisse bleiben erhalten, werden aber nicht rückwirkend als selbstständig oder langfristig gelernt gewertet. Offene Aufgaben werden selbst bewertet.</p><div class="row"><label>Fach <select id="lr-subject"><option value="">Alle Fächer</option>'+[...new Set(all.map(r=>subjectLabel(r.topic)))].sort().map(s=>'<option value="'+esc(s)+'" '+(s===subject?"selected":"")+'>'+esc(s)+'</option>').join("")+'</select></label><label><input type="checkbox" id="lr-only" '+(onlyDue?"checked":"")+'> Nur Themen mit Wiederholungsbedarf</label></div><p><strong>'+due+' fällige Aufgaben</strong> von '+total+' Aufgaben im gewählten Bereich</p><div class="lr-counts">'+STATES.map(([id,label])=>'<div><strong>'+counts[id]+'</strong><span>'+esc(label)+'</span></div>').join("")+'</div></section>'+
    (results.some(r=>r.status==="rejected")?'<p class="muted">Einige Lernpakete konnten nicht geladen werden.</p>':'')+
    '<section class="card lr-intro"><h2>Zusätzliches Mathematiktraining</h2>'+pilot.map(x=>'<p><a class="link" href="#/training/'+x.domain+'">'+(x.domain==="pythagoras"?"Pythagoras-Training":"Math-Challenge")+'</a> · '+x.due+' fällige Rechenarten</p>').join("")+'</section>'+
    '<h2>Wiederholen nach Themen</h2>'+(rows.length?rows.map(r=>{
      const batches=reviewBatches(r),name=esc(r.topic.titel);
      return '<article class="card lr-topic"><p class="eyebrow">'+esc(subjectLabel(r.topic))+'</p><h3>'+name+'</h3><p>'+r.due.length+' fällig · '+r.total+' Aufgaben insgesamt</p><div class="row">'+(batches.length?'<a class="btn" href="'+esc(reviewLink(r.topic,batches[0]))+'">Nächste '+batches[0].length+' Aufgaben wiederholen</a>':'')+'<a class="btn btn--ghost" href="#/t/'+encodeURIComponent(r.topic.id)+'/lernpfad">Lernpfad öffnen</a></div><details><summary>Lernziele und Nachweise</summary><div class="lr-goals">'+r.goals.map(g=>'<section><strong>'+esc(g.title)+'</strong>'+(g.total?'<p class="muted small">'+g.total+' Aufgaben · '+g.due+' fällig</p><p class="small">'+STATES.filter(([id])=>g.counts[id]).map(([id,label])=>g.counts[id]+' '+esc(label)).join(' · ')+'</p>':'<p class="muted small">Keine zugeordneten Übungen – keine automatische Aussage möglich.</p>')+'</section>').join("")+'</div></details></article>';
    }).join(""):'<p>Keine Themen für diese Auswahl.</p>')+
    '<p class="muted small">Bei Aufgaben mit mehreren Lernzielen kann dieselbe Aufgabe in mehreren Lernzielen erscheinen. In der Themen- und Gesamtübersicht wird sie nur einmal gezählt. Intervalle: 1, 3, 7 und 14 Tage bei fälligen selbstständig richtigen Wiederholungen.</p>';
    body.querySelector("#lr-subject").addEventListener("change",e=>{subject=e.target.value;draw();});
    body.querySelector("#lr-only").addEventListener("change",e=>{onlyDue=e.target.checked;draw();});
  };
  draw();
}
