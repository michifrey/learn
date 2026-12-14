/* Rule-based coach. No language model, network calls or inferred school grades. */
const arr=x=>Array.isArray(x)?x:[];
const ids=t=>Array.isArray(t.lernziel)?t.lernziel.map(String):t.lernziel==null?[]:[String(t.lernziel)];
const route=(t,tab,sub)=>"#/t/"+encodeURIComponent(t.id)+"/"+tab+(sub==null?"":"/"+encodeURIComponent(sub));
const cost=t=>t.typ==="offen"?5:2;
const sum=(xs,key)=>xs.reduce((n,x)=>n+x[key],0);
export function buildCoach({data,topics,review,planner,now=Date.now(),today}){
 const byTopic=Object.fromEntries(topics.map(t=>[t.id,t]));
 const progress=Object.fromEntries(topics.map(t=>[t.id,data["p:"+t.id]??{}]));
 const marks=Object.fromEntries(topics.map(t=>[t.id,data["lp:marks:"+t.id]??{}]));
 const rows=topics.map(t=>review.topicEvidence(t,progress[t.id],now));
 const settings=data["examPlanner:v1"]??{};
 const plan=planner.buildPlan({exams:arr(settings.exams),topics:byTopic,progress,marks,today,budget:settings.budget,spent:settings.spent?.[today]});
 const exams=plan.active.map(e=>{
   const row=rows.find(r=>r.topic.id===e.topic),scope=arr(e.goals).map(String);
   const tasks=row?.tasks.filter(t=>!scope.length||ids(t.task).some(id=>scope.includes(id)))??[];
   const invalidScope=!!row&&scope.some(id=>!arr(row.topic.lernziele).some(g=>String(g.id)===id));
   const pending=plan.unscheduled.filter(u=>u.exam===e.id);
   const scheduled=plan.days.flatMap(d=>d.items.filter(u=>u.exam===e.id));
   return {id:e.id,title:e.title,date:e.date,topic:e.topic,missing:!row||invalidScope,total:tasks.length,unattempted:tasks.filter(t=>t.state==="new").length,
     due:tasks.filter(t=>t.due).length,independent:tasks.filter(t=>["independent","spaced"].includes(t.state)).length,
     planned:sum(scheduled,"minutes"),unscheduled:sum(pending,"minutes"),days:planner.dayNumber(e.date)-planner.dayNumber(today)};
 });
 const repeated=rows.flatMap(r=>r.tasks.filter(t=>t.due).map(t=>{
   const errors=arr(t.record?.review?.history).filter(h=>h.outcome==="wrong").length;
   const g=arr(r.topic.lernziele).find(g=>ids(t.task).includes(String(g.id)));
   const c=arr(r.topic.lernen).find(c=>g&&arr(c.lernziele).map(String).includes(String(g.id)));
   return {topic:r.topic.id,topicTitle:r.topic.titel,taskId:t.task.id,question:t.task.frage,errors,goal:g?.kurz||g?.text||"Aufgabe wiederholen",
     explain:c?route(r.topic,"lernen",c.id):g?route(r.topic,"ziele"):route(r.topic,"lernpfad"),href:review.reviewLink(r.topic,[t.task.id])};
 }).filter(t=>t.errors>=2)).sort((a,b)=>b.errors-a.errors);
 // Reuse the planner's allocated units, then fill only remaining capacity.
 const todayUnits=plan.days.find(d=>d.date===today)?.items??[];
 const daily=todayUnits.map(u=>({...u,reason:"Im heutigen Prüfungslernplan",href:u.url}));
 const reserved=new Set(daily.flatMap(u=>arr(u.taskIds).map(id=>u.topic+"|"+id)));
 const futureExamTopics=new Set(plan.active.map(e=>e.topic));
 let left=Math.max(0,plan.budget-plan.spent-sum(daily,"minutes"));
 const rank={uncertain:0,legacy:1,due:2,self:3};
 const due=rows.flatMap(r=>r.due.map(t=>({r,t}))).sort((a,b)=>Number(futureExamTopics.has(b.r.topic.id))-Number(futureExamTopics.has(a.r.topic.id))||(rank[a.t.state]??9)-(rank[b.t.state]??9));
 for(const {r,t} of due){
   const k=r.topic.id+"|"+t.task.id,m=cost(t.task);
   if(reserved.has(k)||m>left)continue;
   daily.push({id:"review:"+k,topic:r.topic.id,title:r.topic.titel+" · Wiederholen",minutes:m,taskIds:[t.task.id],href:review.reviewLink(r.topic,[t.task.id]),reason:t.reason||"Wiederholung fällig",type:"review"});
   reserved.add(k);left-=m;if(left<2)break;
 }
 // One short starter if there is no pending activity; no claim of a knowledge gap.
 if(!daily.length&&left>=3&&!plan.active.length){
   const candidate=rows.find(r=>r.total>0&&r.counts.new>0);
   if(candidate){
     const t=candidate.topic,chapter=arr(t.lernen).find(c=>!marks[t.id]["read:"+c.id]);
     if(chapter&&left>=4){daily.push({id:"start:"+t.id,topic:t.id,title:chapter.titel,minutes:4,href:route(t,"lernen",chapter.id),reason:"Noch nicht als bearbeitet markiertes Kapitel",type:"read"});left-=4;}
     else if(t.lernziele?.length&&!marks[t.id].goals){daily.push({id:"start:"+t.id,topic:t.id,title:t.titel+" · Lernziele",minutes:3,href:route(t,"ziele"),reason:"Einstieg in ein noch nicht vollständig bearbeitetes Lernpaket",type:"read"});left-=3;}
     else {const task=candidate.tasks.find(x=>x.state==="new"&&cost(x.task)<=left);if(task){const m=cost(task.task);daily.push({id:"start:"+t.id,topic:t.id,title:t.titel+" · Neue Aufgabe",minutes:m,href:planner.practiceHref(t,[task.task.id]),reason:"Noch nicht bearbeitet",type:"practice",taskIds:[task.task.id]});left-=m;}}
   }
 }
 const goals=rows.flatMap(r=>r.goals.filter(g=>g.due>0).map(g=>({...g,topic:r.topic}))).sort((a,b)=>b.due-a.due);
 const training=["mathe-tricks","pythagoras"].map(domain=>({domain,due:Object.values(data["training:v1:"+domain]?.review??{}).filter(r=>r.due<=now).length})).filter(r=>r.due>0);
 return {daily,remaining:left,plan,exams,repeated,goals,training,due:rows.reduce((n,r)=>n+r.due.length,0),today,minutes:sum(daily,"minutes")};
}
export async function renderCoach(root,{esc,store,topics,loadTopic,topicMatchesProfile,review,planner,stillHere}){
 document.title="Lerncoach · Lernen";
 const profile=store.get("profile",null),person=store.learners().find(p=>p.id===store.active());
 const data=store.snapshot(store.active()),examTopics=new Set(arr(data["examPlanner:v1"]?.exams).map(e=>e.topic));
 const relevant=topics.filter(t=>t.status!=="geplant"&&((profile&&topicMatchesProfile(t,profile))||data["p:"+t.id]||examTopics.has(t.id)));
 root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Personal Learning Coach</p><h1>Dein Lerncoach</h1><p class="hero-banner__lead">'+esc(person?.name||"Mein Profil")+' · Was ist dein nächster sinnvoller Lernschritt?</p></div></header><section id="lc-body" aria-live="polite"><p>Dein Lernstand wird ausgewertet …</p></section>';
 const body=root.querySelector("#lc-body"),loaded=await Promise.allSettled(relevant.map(t=>loadTopic(t.id)));
 if(!stillHere()||!body.isConnected)return;
 const valid=loaded.filter(x=>x.status==="fulfilled"&&x.value).map(x=>x.value),c=buildCoach({data,topics:valid,review,planner,today:planner.localDay()});
 const item=u=>'<li class="lc-item"><div><p class="eyebrow">'+u.minutes+' Min. · '+esc(u.reason)+'</p><strong>'+esc(u.title)+'</strong></div><a class="btn btn--ghost" href="'+esc(u.href)+'">Starten</a></li>';
 const date=s=>new Intl.DateTimeFormat("de-CH",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
 body.innerHTML='<section class="card lc-card"><p class="muted small">Dieser Coach arbeitet mit nachvollziehbaren Regeln und deinen lokalen Lernaktivitäten. Er ist kein KI-Chat, keine Lehrperson und keine Notenprognose. Zeitangaben sind Schätzungen. Externe Hilfe kann nicht erkannt werden.</p>'+
 (!profile?'<p>Wähle zuerst deinen Bildungsweg unter <a href="#/mein-lernen" class="link">Mein Lernen</a>, damit passende Lernpakete erscheinen.</p>':'')+
 (loaded.some(x=>x.status==="rejected"||!x.value)?'<p>Einige Lernpakete konnten nicht geladen werden. Empfehlungen sind unvollständig.</p>':'')+'</section>'+
 '<section class="card lc-card"><p class="eyebrow">Daily Coach</p><h2>Was soll ich heute lernen?</h2><p><strong>'+c.minutes+' Min. empfohlen</strong> · '+c.plan.spent+' Min. bereits gelernt · '+c.plan.budget+' Min. Tagesbudget</p><p>'+c.remaining+' Min. nicht verplant. Prüfungsvorbereitung hat Vorrang; danach fällige Wiederholungen.</p>'+
 (c.daily.length?'<ol class="lc-list">'+c.daily.map(item).join("")+'</ol>':'<p>Keine weitere Einheit empfohlen. Du kannst eine Pause machen oder später freiwillig üben.</p>')+
 '<p class="muted small">Trage bereits gelernte Zeit und bearbeitete Lerntexte im Lernplan ein. Übungen aktualisieren ihren Lernstand automatisch; beim nächsten Öffnen wird neu gerechnet.</p><a class="link" href="#/lernplan">Lernplan und Zeitbudget bearbeiten</a></section>'+
 '<section class="card lc-card"><p class="eyebrow">Exam Coach</p><h2>Wie steht meine Prüfungsvorbereitung?</h2>'+
 (c.exams.length?c.exams.map(e=>'<div class="lc-exam"><h3>'+esc(e.title)+'</h3><p>'+esc(date(e.date))+' · '+(e.days===0?'Heute':e.days+' Tage')+'</p>'+
 (e.missing?'<p>Prüfungsstoff nicht vollständig verfügbar. Bitte Thema und Lernziele im Lernplan prüfen.</p>':'<p>'+e.unattempted+' von '+e.total+' verknüpften Aufgaben noch nicht bearbeitet · '+e.due+' fällig · '+e.independent+' ohne Tipp richtig und noch nicht fällig.</p>')+
 '<p>'+e.planned+' Min. eingeplant · '+e.unscheduled+' Min. nicht einplanbar.</p>'+(e.unscheduled?'<p>Prüfe den Prüfungsstoff, das Zeitbudget und die offenen Einheiten.</p>':'')+'<p class="muted small">Auch ein vollständiger Lernplan belegt keine Prüfungsreife.</p></div>').join(""):'<p>Noch keine bevorstehende Prüfung eingetragen.</p>')+'<a class="link" href="#/lernplan">Prüfungen verwalten</a></section>'+
 '<section class="card lc-card"><p class="eyebrow">Error Coach</p><h2>Wo wiederholen sich Fehler?</h2>'+
 (c.repeated.length?c.repeated.slice(0,8).map(x=>'<div class="lc-exam"><h3>'+esc(x.goal)+'</h3><p>'+esc(x.topicTitle)+' · '+x.errors+' falsche Versuche in der gespeicherten Historie, Wiederholung fällig.</p><p>'+esc(x.question)+'</p><div class="row"><a class="btn btn--ghost" href="'+esc(x.explain)+'">Erklärung ansehen</a><a class="btn" href="'+esc(x.href)+'">Aufgabe erneut lösen</a></div></div>').join(""):'<p>Keine fällige Aufgabe mit mindestens zwei dokumentierten falschen Versuchen. Das bedeutet nicht, dass alle Inhalte beherrscht werden.</p>')+
 '<p class="muted small">Es werden wiederholte falsche Antworten erkannt, nicht deren fachliche Ursache. Pro Aufgabe sind höchstens die letzten zwölf Versuche gespeichert.</p></section>'+
 '<section class="card lc-card"><p class="eyebrow">Learning Coach</p><h2>Was hilft mir beim Weiterlernen?</h2>'+
 (c.goals.length?'<ul>'+c.goals.slice(0,6).map(g=>'<li><a class="link" href="'+esc(route(g.topic,"lernpfad"))+'">'+esc(g.topic.titel)+' · '+esc(g.title)+'</a> · '+g.due+' fällig</li>').join("")+'</ul>':'<p>Keine fälligen Lernziel-Aufgaben im ausgewerteten Bereich.</p>')+
 c.training.map(t=>'<p><a class="link" href="#/training/'+t.domain+'">'+(t.domain==="pythagoras"?"Pythagoras-Training":"Math-Challenge")+'</a> · '+t.due+' fällige Rechenarten (zusätzlich, nicht im Tagesbudget).</p>').join("")+'<a class="link" href="#/wiederholen">Zum Wiederholungszentrum</a></section>'+
 '<section class="card lc-card"><p class="eyebrow">Parent Coach</p><h2>Wie können Eltern unterstützen?</h2>'+
 (c.exams.some(e=>e.unscheduled||e.missing)?'<p>Gemeinsam Prüfungsstoff und realistische Lernzeit klären. Fehlende Einheiten nicht einfach überspringen.</p>':'<p>Gemeinsam den nächsten kleinen Lernschritt auswählen.</p>')+
 (c.repeated.length?'<p>Bei wiederholten Fehlern den Lösungsweg erklären lassen, statt nur die richtige Antwort vorzugeben.</p>':'<p>Das Kind ein Lernziel in eigenen Worten erklären lassen.</p>')+
 '<p>Keine Rangliste, keine automatische Einstufung. <a class="link" href="#/eltern">Elternübersicht öffnen</a></p></section>';
}
