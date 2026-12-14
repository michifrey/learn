/* Curriculum references are curated partial content associations, never mastery scores. */
const arr=x=>Array.isArray(x)?x:[];
export function curriculumStats(data,index,subject="",cycle=""){
 const refs=arr(data.references).filter(r=>(!subject||r.subject===subject)&&(!cycle||String(r.cycle)===cycle));
 const topics=arr(index).filter(t=>(!subject||t.fach===subject)&&(!cycle||(t.bildungsweg??"volksschule")==="volksschule"&&String(t.klasse<=2?1:t.klasse<=6?2:3)===cycle));
 const ready=topics.filter(t=>t.status!=="geplant"),mapped=new Set(refs.flatMap(r=>arr(r.mappings).map(m=>m.topic)));
 return {refs,topics,ready,mappedReady:ready.filter(t=>mapped.has(t.id)),unmapped:ready.filter(t=>!mapped.has(t.id)),planned:topics.filter(t=>t.status==="geplant"),linked:refs.filter(r=>arr(r.mappings).length),open:refs.filter(r=>!arr(r.mappings).length)};
}
export async function renderCurriculum(root,{esc,topics,subjectLabel,stillHere}){
 document.title="Curriculum · Lernen";
 root.innerHTML='<a class="back" href="#/mein-lernen">‹ Mein Lernen</a><header class="hero-banner"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn 2.0 · Curriculum Center</p><h1>Lehrplan und Lernpakete</h1><p class="hero-banner__lead">Kompetenzreferenzen, vorhandene Lerninhalte und offene Zuordnungen.</p></div></header><section id="cc-data" aria-live="polite"><p>Curriculum wird geladen …</p></section>';
 const res=await fetch("content/curriculum-ag.json",{cache:"no-cache"});
 if(!res.ok)throw Error("Curriculum konnte nicht geladen werden.");
 const data=await res.json(),body=root.querySelector("#cc-data");
 if(!stillHere()||!body)return;
 const map=new Map(topics.map(t=>[t.id,t]));let subject="",cycle="",filter="all";
 const label=id=>subjectLabel(id);
 const draw=()=>{
  const s=curriculumStats(data,topics,subject,cycle),refs=s.refs.filter(r=>filter==="all"||(filter==="linked"?r.mappings.length:!r.mappings.length));
  body.innerHTML='<section class="card cc-intro"><h2>Aargauer Lehrplan Volksschule</h2><p>'+esc(data.scope)+'</p><p class="muted small">Ausgabe '+esc(data.edition)+' · Referenzen geprüft '+esc(data.checked)+'. Ein Lernpaket kann eine Kompetenzstufe teilweise abdecken. Keine amtliche Einstufung, keine Aussage über den persönlichen Lernerfolg.</p><a class="link" href="https://ag.lehrplan.ch/" target="_blank" rel="noopener noreferrer">Offizieller Lehrplan</a><div class="row cc-filters"><label>Fach <select id="cc-subject"><option value="">Alle Fächer</option>'+[...new Set(topics.map(t=>t.fach))].sort((a,b)=>label(a).localeCompare(label(b))).map(id=>'<option value="'+esc(id)+'" '+(id===subject?"selected":"")+'>'+esc(label(id))+'</option>').join("")+'</select></label><label>Zyklus <select id="cc-cycle">'+[["","Alle"],["1","1 · Kindergarten bis 2. Klasse"],["2","2 · 3.–6. Klasse"],["3","3 · Oberstufe"]].map(([id,t])=>'<option value="'+id+'" '+(id===cycle?"selected":"")+'>'+t+'</option>').join("")+'</select></label><label>Referenzen <select id="cc-filter">'+[["all","Alle geprüften Referenzen"],["linked","Teilzuordnung vorhanden"],["open","Noch ohne Zuordnung"]].map(([id,t])=>'<option value="'+id+'" '+(id===filter?"selected":"")+'>'+t+'</option>').join("")+'</select></label></div></section>'+
  '<div class="lp-stats">'+[[s.refs.length,"Geprüfte Referenzen"],[s.linked.length,"Mit Teilzuordnung"],[s.open.length,"Offene Referenzen"],[s.mappedReady.length+" / "+s.ready.length,"Fertige Themen mit Zuordnung"]].map(([n,t])=>'<div class="card"><strong>'+n+'</strong><span>'+t+'</span></div>').join("")+'</div>'+
  '<h2>Kompetenzmatrix · ausgewählte Stufen</h2>'+(refs.length?refs.map(r=>'<article class="card cc-ref"><p class="eyebrow">'+esc(r.code)+' · '+esc(label(r.subject))+' · Zyklus '+r.cycle+'</p><h3>'+esc(r.title)+'</h3><p class="small">'+(r.mappings.length?'Teilzuordnung vorhanden':'Noch keine Zuordnung geprüft')+'</p><a class="link" href="'+esc(r.source)+'" target="_blank" rel="noopener noreferrer">Offizielle Kompetenz ansehen</a>'+(r.mappings.length?'<ul class="cc-links">'+r.mappings.map(m=>'<li><a class="link" href="#/t/'+encodeURIComponent(m.topic)+'/lernpfad">'+esc(map.get(m.topic)?.titel||m.topic)+'</a><p class="small muted">'+esc(m.note)+'</p><span class="small">Lernziel-IDs: '+esc(m.goals.join(", "))+'</span></li>').join("")+'</ul>':'')+'</article>').join(""):'<p>Für diese Auswahl wurden noch keine Kompetenzreferenzen erfasst.</p>')+
  '<section class="card cc-intro"><h2>Redaktioneller Ausbau</h2><p>Fehlende Zuordnung ist nicht gleich fehlender Unterricht. Die folgenden Themen müssen noch geprüft werden.</p><details><summary>'+s.unmapped.length+' fertige Themen ohne geprüfte Zuordnung</summary><ul>'+s.unmapped.map(t=>'<li><a class="link" href="#/t/'+encodeURIComponent(t.id)+'/lernpfad">'+esc(t.titel)+'</a> · '+esc(label(t.fach))+'</li>').join("")+'</ul></details><details><summary>'+s.planned.length+' geplante Themen ohne Lernpaket</summary><ul>'+s.planned.map(t=>'<li>'+esc(t.titel)+' · '+esc(label(t.fach))+'</li>').join("")+'</ul></details><p class="muted small">Kantonsschule und Berufsmaturität benötigen eigene Lehrplanreferenzen; sie werden nicht dem Lehrplan 21 zugeordnet.</p></section>';
  body.querySelector("#cc-subject").addEventListener("change",e=>{subject=e.target.value;draw();});
  body.querySelector("#cc-cycle").addEventListener("change",e=>{cycle=e.target.value;draw();});
  body.querySelector("#cc-filter").addEventListener("change",e=>{filter=e.target.value;draw();});
 };
 draw();
}
