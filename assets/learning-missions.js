/* Local learning missions: effort, choice and self-paced learning. No points economy. */
const arr=x=>Array.isArray(x)?x:[];
export const GOALS=[3,5,8];
export const missionKey="missions:v1";
export function localDate(d=new Date()){
 return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
export function missionTarget(v){return GOALS.includes(v)?v:3;}
export function missionSummary(data,now=new Date()){
 const current=now.getTime(),today=localDate(now),days=[];
 for(let offset=6;offset>=0;offset--){const d=new Date(now);d.setDate(d.getDate()-offset);days.push({date:localDate(d),tasks:new Set(),reviews:new Set(),skills:new Set(),games:new Set()});}
 const byDate=new Map(days.map(d=>[d.date,d]));
 const valid=t=>typeof t==="number"&&Number.isFinite(t)&&t>=0&&t<=current;
 const day=t=>valid(t)?byDate.get(localDate(new Date(t))):undefined;
 for(const [key,p] of Object.entries(data)){
  if(key.startsWith("p:")){
   for(const [id,r] of Object.entries(p?.aufgaben??{})){
    const unique=JSON.stringify([key,id]);
    const history=arr(r?.review?.history).filter(h=>valid(h?.t));
    const times=[...new Set([...history.map(h=>h.t),...(valid(r?.t)?[r.t]:[])])].sort((a,b)=>a-b);
    const first=times[0];
    for(const t of times){const d=day(t);if(!d)continue;d.tasks.add(unique);if(localDate(new Date(first))!==d.date)d.reviews.add(unique);}
   }
  }
  else if(key==="games:v1"){
   for(const r of arr(p)){const d=day(r?.t);if(d&&typeof r.topic==="string"&&r.topic)d.games.add(r.topic);}
  }
  else if(["training:v1:mathe-tricks","training:v1:pythagoras"].includes(key)){
   for(const h of arr(p?.history)){const d=day(h?.t);if(d&&typeof h.skill==="string"&&h.skill)d.skills.add(JSON.stringify([key,h.skill]));}
  }
 }
 const week=days.map(d=>({date:d.date,practice:d.tasks.size,review:d.reviews.size,training:d.skills.size,games:d.games.size,total:d.tasks.size+d.skills.size+d.games.size}));
 const result=week.at(-1),target=missionTarget(data[missionKey]?.target);
 return {today,target,...result,complete:result.total>=target,week,activeDays:week.filter(d=>d.total>0).length};
}
export function missionSuggestions(summary,coach,topics,progress,planner){
 const items=[];
 // Select exact practice tasks already proposed by the shared coach, not a second timed plan.
 const unit=coach?.daily?.find(u=>["practice","review"].includes(u.type)&&arr(u.taskIds).length);
 if(unit)items.push({title:"Eine kleine Übungsrunde",reason:unit.reason,href:unit.href});
 else{
  const t=topics.find(t=>arr(t.uebungen).some(a=>!progress[t.id]?.aufgaben?.[a.id]));
  if(t){const chosen=arr(t.uebungen).filter(a=>!progress[t.id]?.aufgaben?.[a.id]).slice(0,3);items.push({title:"Neue Aufgaben entdecken",reason:"Eine freiwillige Übungsrunde",href:planner.practiceHref(t,chosen.map(a=>a.id))});}
  else items.push({title:"Ein Lernpaket auswählen",reason:"Übe in einem Fach deiner Wahl",href:"#/"});
 }
 if(coach?.due>0)items.push({title:"Wissen auffrischen",reason:coach.due+" Aufgaben zur Wiederholung fällig",href:"#/wiederholen"});
 else items.push({title:"Wissen auffrischen",reason:"Wiederhole bei Bedarf ein bekanntes Lernziel",href:"#/mein-lernen"});
 items.push({title:"Rechentraining entdecken",reason:"Kurze Aufgaben auf deinem Niveau",href:"#/trainieren"});
 items.push({title:"Spielerisch lernen",reason:"Memory, Zuordnungen und Wissensquiz",href:"#/lernspiele"});
 return items;
}
export async function renderMissions(root,{esc,store,topics,loadTopic,topicMatchesProfile,review,planner,coachEngine,stillHere}){
 document.title="Lernmissionen · Learn";
 const data=store.snapshot(store.active()),profile=data.profile??null;
 const examTopics=new Set(arr(data["examPlanner:v1"]?.exams).map(e=>e.topic));
 const selected=topics.filter(t=>t.status!=="geplant"&&((profile&&topicMatchesProfile(t,profile))||data["p:"+t.id]||examTopics.has(t.id)));
 root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Deine Lernmissionen</p><h1>Kleine Schritte, grosses Wissen</h1><p class="hero-banner__lead">Übe in deinem Tempo. Auch Fehler gehören zum Lernen.</p></div></header><section id="mission-content" aria-live="polite"><p>Deine Lernaktivitäten werden geladen …</p></section>';
 const body=root.querySelector("#mission-content");
 const loaded=await Promise.allSettled(selected.map(t=>loadTopic(t.id)));
 if(!stillHere()||!body.isConnected)return;
 const ready=loaded.filter(r=>r.status==="fulfilled"&&r.value).map(r=>r.value);
 const draw=()=>{
  const data=store.snapshot(store.active()),now=new Date(),s=missionSummary(data,now),c=coachEngine.buildCoach({data,topics:ready,review,planner,now:now.getTime(),today:s.today});
  const progress=Object.fromEntries(ready.map(t=>[t.id,data["p:"+t.id]??{}]));
  const suggestions=missionSuggestions(s,c,ready,progress,planner);
  const fmt=date=>new Intl.DateTimeFormat("de-CH",{weekday:"short",day:"numeric",month:"numeric",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"));
  body.innerHTML='<section class="card mission-goal"><div class="mission-goal__top"><div><p class="eyebrow">Dein freiwilliges Tagesziel</p><h2>'+(s.complete?"Tagesziel erreicht":"Heute lernen")+'</h2><p><strong>'+s.total+' von '+s.target+'</strong> Lernaktivitäten</p></div><span class="mission-medal" aria-hidden="true">'+(s.complete?"✓":"◎")+'</span></div><progress value="'+Math.min(s.total,s.target)+'" max="'+s.target+'" aria-label="Tagesziel"></progress><p>'+(s.complete?"Gut gemacht. Du kannst für heute aufhören oder freiwillig weiterlernen.":"Jede bearbeitete Aufgabe ist ein Schritt – auch wenn du Hilfe brauchst.")+'</p><fieldset><legend>Persönliches Tagesziel</legend><div class="mission-targets">'+GOALS.map(n=>'<label><input type="radio" name="mission-target" value="'+n+'" '+(s.target===n?"checked":"")+'> <strong>'+n+'</strong> Aktivitäten</label>').join("")+'</div></fieldset><p class="muted small">Gezählt wird jede unterschiedliche Übungsaufgabe und jede unterschiedliche Rechenart im generierten Training höchstens einmal pro Tag. Abgeschlossene universelle Lernspiele zählen einmal pro Lernpaket und Tag. Wiederholtes Klicken oder dieselbe Aufgabe mehrfach lösen erhöht das Ziel nicht. Keine Zeitmessung und keine Schulnote.</p></section>'+
  '<section class="mission-grid" aria-label="Deine heutigen Aktivitäten">'+[
   ["Üben",s.practice,"Unterschiedliche Aufgaben bearbeitet","#/"],
   ["Wiederholen",s.review,"Aufgaben von früheren Tagen erneut bearbeitet","#/wiederholen"],
   ["Trainieren",s.training,"Unterschiedliche Rechenarten trainiert","#/trainieren"],
   ["Spielen",s.games,"Lernpakete mit abgeschlossener Spielrunde","#/lernspiele"]
  ].map(([title,count,description,href])=>'<article class="card mission-tile"><p class="eyebrow">'+title+'</p><strong class="mission-count">'+count+'</strong><p>'+description+'</p><a class="link" href="'+href+'">Öffnen</a></article>').join("")+'</section>'+
  '<section class="card mission-section"><h2>Wähle deine nächste Mission</h2><p>Der Lerncoach berücksichtigt deine Prüfungen und dein Zeitbudget. Die folgenden Vorschläge sind freiwillig und kein zusätzlicher verbindlicher Lernplan.</p><div class="mission-list">'+suggestions.map(x=>'<a class="mission-action" href="'+esc(x.href)+'"><span><strong>'+esc(x.title)+'</strong><small>'+esc(x.reason)+'</small></span><span aria-hidden="true">›</span></a>').join("")+'</div><p><a class="link" href="#/coach">Zum persönlichen Lerncoach</a></p></section>'+
  '<section class="card mission-section"><h2>Deine letzten sieben Tage</h2><p>An '+s.activeDays+' von 7 Tagen sind Lernaktivitäten gespeichert. Pausen sind in Ordnung.</p><div class="mission-week">'+s.week.map(d=>'<div class="mission-day"><span class="mission-day__value">'+d.total+'</span><div class="mission-day__track" aria-hidden="true"><span style="height:'+Math.round(d.total/Math.max(1,...s.week.map(x=>x.total))*100)+'%"></span></div><small>'+esc(fmt(d.date))+'</small></div>').join("")+'</div><p class="muted small">Die Übersicht basiert auf gespeicherten Übungsversuchen (maximal 12 pro Aufgabe und 300 pro Trainingsmodul). Ältere, nicht mehr gespeicherte Versuche fehlen. Universelle Lernspiele zählen aus den letzten 100 abgeschlossenen Runden. Lerntexte, normale Lernkarten, bestehende Fachspiele und Probeprüfungen werden noch nicht gezählt.</p></section>'+
  (!profile?'<p>Wähle deinen Bildungsweg unter <a class="link" href="#/mein-lernen">Mein Lernen</a>, damit passende Themen vorgeschlagen werden.</p>':'')+
  (loaded.some(r=>r.status==="rejected"||!r.value)?'<p class="muted">Einige Lernpakete konnten nicht geladen werden; Vorschläge können unvollständig sein.</p>':'');
  body.querySelectorAll('input[name="mission-target"]').forEach(el=>el.addEventListener("change",()=>{store.set(missionKey,{target:missionTarget(Number(el.value))});draw();}));
 };
 draw();
}
