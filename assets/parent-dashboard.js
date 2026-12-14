/* Read-only view across locally stored learner profiles. No authentication. */
const arr=x=>Array.isArray(x)?x:[];
const empty=()=>({aufgaben:{},karten:{},pruefungen:{}});
export function familySummary({data,topics,review,planner,now=Date.now(),today}){
 const rows=topics.map(t=>review.topicEvidence(t,data["p:"+t.id]??empty(),now));
 const sums=k=>rows.reduce((n,r)=>n+(r.counts[k]||0),0);
 const total=rows.reduce((n,r)=>n+r.total,0),due=rows.reduce((n,r)=>n+r.due.length,0);
 const wrong=rows.reduce((n,r)=>n+r.tasks.filter(x=>x.record?.ok===false).length,0);
 const goals=rows.flatMap(r=>r.goals.filter(g=>g.due>0).map(g=>({...g,topic:r.topic}))).sort((a,b)=>b.due-a.due);
 const e=data["examPlanner:v1"]??{},topicMap=Object.fromEntries(topics.map(t=>[t.id,t])),progress=Object.fromEntries(topics.map(t=>[t.id,data["p:"+t.id]??empty()])),marks=Object.fromEntries(topics.map(t=>[t.id,data["lp:marks:"+t.id]??{}]));
 const plan=planner.buildPlan({exams:arr(e.exams),topics:topicMap,progress,marks,today,budget:e.budget,spent:e.spent?.[today]});
 const exams=rows.flatMap(r=>arr(r.topic.pruefungen).flatMap(ex=>arr(progress[r.topic.id].pruefungen?.[ex.id]).map(run=>({topic:r.topic.titel,title:ex.titel,...run})))).sort((a,b)=>b.id-a.id).slice(0,8);
 const activity=rows.flatMap(r=>r.tasks.flatMap(t=>arr(t.record?.review?.history))).filter(h=>h.t>=now-7*86400000&&h.t<=now);
 const training=["mathe-tricks","pythagoras"].map(d=>({domain:d,due:Object.values(data["training:v1:"+d]?.review??{}).filter(r=>r.due<=now).length,attempts:arr(data["training:v1:"+d]?.history).length}));
 return {rows,total,due,wrong,unattempted:sums("new"),independent:sums("independent"),spaced:sums("spaced"),goals,plan,exams,activity,training};
}
export async function renderParent(root,{esc,store,topics,loadTopic,profileLabel,topicMatchesProfile,review,planner,stillHere}){
 document.title="Elternübersicht · Lernen";
 const people=store.learners();let selected=store.active();
 root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Familie</p><h1>Elternübersicht</h1><p class="hero-banner__lead">Prüfungen, Lernstand und Wiederholungen pro Lernprofil.</p></div></header><section class="card fb-section"><p>Alle Daten stammen aus diesem Browser. Die Übersicht ist kein geschützter Elternzugang: Personen mit Browserzugriff können die lokalen Profile ansehen. Es gibt keine Rangliste und keine automatische Schulnote.</p><label>Lernprofil<select id="fb-person">'+people.map(p=>'<option value="'+esc(p.id)+'" '+(p.id===selected?"selected":"")+'>'+esc(p.name)+'</option>').join("")+'</select></label><div class="row"><button class="btn btn--ghost" id="fb-switch">Dieses Lernprofil öffnen</button><a class="btn" href="#/sicherung">Profile sichern / importieren</a></div></section><section id="fb-overview" aria-live="polite"><p>Lernpakete werden geladen …</p></section>';
 const body=root.querySelector("#fb-overview"),loaded=await Promise.allSettled(topics.filter(t=>t.status!=="geplant").map(t=>loadTopic(t.id)));
 if(!stillHere()||!body.isConnected)return;
 const all=loaded.filter(r=>r.status==="fulfilled"&&r.value).map(r=>r.value);
 const formatDate=s=>new Intl.DateTimeFormat("de-CH",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(s+"T00:00:00Z"));
 const draw=()=>{
  const data=store.snapshot(selected),p=data.profile??null,person=people.find(x=>x.id===selected),examTopics=new Set(arr(data["examPlanner:v1"]?.exams).map(e=>e.topic));
  const relevant=all.filter(t=>(p&&topicMatchesProfile(t,p))||data["p:"+t.id]||examTopics.has(t.id));
  const s=familySummary({data,topics:relevant,review,planner,today:planner.localDay()});
  const stat=(n,t)=>'<div class="card"><strong>'+n+'</strong><span>'+t+'</span></div>';
  const day=s.plan.days.find(d=>d.date===planner.localDay()),missing=s.plan.unscheduled.reduce((n,u)=>n+u.minutes,0);
  const history=s.activity,historyRight=history.filter(h=>h.outcome==="correct").length;
  body.innerHTML='<h2>'+esc(person.name)+' · '+esc(profileLabel(p))+'</h2><div class="lp-stats">'+stat(s.total-s.unattempted+" / "+s.total,"Aufgaben bearbeitet")+stat(s.due,"Wiederholung fällig")+stat(s.independent+s.spaced,"Ohne Tipp richtig, noch nicht fällig")+stat(s.spaced,"Mit Abstand wiederholt")+'</div>'+
  '<section class="card fb-section"><h2>Prüfungen und Lernzeit</h2>'+(s.plan.active.length?'<ul>'+s.plan.active.map(e=>'<li><strong>'+esc(e.title)+'</strong> · '+esc(formatDate(e.date))+'</li>').join("")+'</ul><p>Heute '+(day?.minutes??0)+' Min. geplant · '+s.plan.spent+' Min. bereits gelernt · '+s.plan.budget+' Min. Tagesbudget.</p><p>'+ (missing?'<strong>'+missing+' Min. geschätzt passen noch nicht in den Plan.</strong>':'Alle derzeit berechneten Einheiten sind eingeplant.')+'</p>':'<p>Keine bevorstehenden Prüfungen erfasst.</p>')+(s.plan.missing.length?'<p>Mindestens ein Prüfungsthema fehlt; Planung unvollständig.</p>':'')+'</section>'+
  '<section class="card fb-section"><h2>Gezielte Unterstützung</h2><p>'+s.wrong+' Aufgaben zuletzt falsch. Die folgenden Lernziele haben fällige Wiederholungen; das ist kein Kompetenzdefizit-Nachweis.</p>'+(s.goals.length?'<ul>'+s.goals.slice(0,8).map(g=>'<li>'+esc(g.topic.titel)+' · '+esc(g.title)+' <strong>('+g.due+' fällig)</strong></li>').join("")+'</ul>':'<p>Keine fälligen Lernziel-Aufgaben im erfassten Bereich.</p>')+'</section>'+
  '<section class="card fb-section"><h2>Letzte sieben Tage</h2><p>'+history.length+' gespeicherte reguläre Übungsversuche, davon '+historyRight+' ohne eingeblendeten Tipp richtig.</p><p class="muted small">Historie auf 12 Versuche je Aufgabe begrenzt; alte Ergebnisse und externe Hilfe nicht rückwirkend erfasst. Keine gemessene Lernzeit.</p><h3>Zusätzliches Mathematiktraining</h3>'+s.training.map(t=>'<p>'+ (t.domain==="pythagoras"?"Pythagoras":"Math-Challenge")+' · '+t.attempts+' gespeicherte Versuche · '+t.due+' fällige Rechenarten</p>').join("")+'</section>'+
  '<section class="card fb-section"><h2>Letzte Probeprüfungen</h2>'+(s.exams.length?'<ul>'+s.exams.map(e=>'<li>'+esc(e.topic)+' · '+esc(e.title)+' · '+esc(String(e.punkte))+'/'+esc(String(e.max))+' Punkte</li>').join("")+'</ul><p class="muted small">Teilweise Selbstbewertung; keine offiziellen Schulnoten.</p>':'<p>Keine abgegebenen Probeprüfungen erfasst.</p>')+'</section>'+
  '<section class="card fb-section"><h2>Lernpakete</h2>'+s.rows.map(r=>'<details><summary>'+esc(r.topic.titel)+' · '+(r.total-r.counts.new)+'/'+r.total+' bearbeitet · '+r.due.length+' fällig</summary><ul>'+r.goals.map(g=>'<li>'+esc(g.title)+' · '+(g.total-g.counts.new)+'/'+g.total+' bearbeitet · '+g.due+' fällig</li>').join("")+'</ul></details>').join("")+'</section>'+
  (loaded.some(r=>r.status==="rejected")?'<p class="muted">Einige Lernpakete konnten nicht geladen werden. Übersicht unvollständig.</p>':'');
 };
 root.querySelector("#fb-person").addEventListener("change",e=>{selected=e.target.value;draw();});
 root.querySelector("#fb-switch").addEventListener("click",()=>{if(store.switchLearner(selected)){location.hash="#/mein-lernen";location.reload();}});
 draw();
}
