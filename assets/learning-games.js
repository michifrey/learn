/* Shared, untimed games from existing text-only learning content. */
const arr=x=>Array.isArray(x)?x:[];
const clean=x=>typeof x==="string"?x.replace(/\*\*(.*?)\*\*/g,"$1").replace(/[\r\n]+/g," ").trim():"";
const norm=x=>clean(x).normalize("NFC").toLocaleLowerCase("de-CH").replace(/\s+/g," ");
const imageDependent=x=>!!(x.bild||x.bildVorne||x.svg||x.grafik||x.diagramm||x.abbildung)||/\b(bild|abbildung|grafik|skizze|diagramm)\s+(oben|unten|links|rechts|an|zeigt|hier)|\b(im|am|auf dem|in der)\s+(bild|abbildung|grafik|skizze|diagramm)\b/i.test(x.frage??x.vorne??"");
export const GAME_KEY="games:v1";
export const GAME_MODES=[["match","Match Master","Ordne Fragen und Antworten einander zu."],["memory","Memory","Finde passende Kartenpaare."],["quiz","Quiz Adventure","Beantworte vorhandene Wissensfragen."],["word","Word Builder","Schreibe Wörter und ergänze Lücken."],["timeline","Timeline Challenge","Bringe Ereignisse in die richtige zeitliche Reihenfolge."]];
export function shuffled(list,rng=Math.random){
 const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}

// Strict writing: retain spelling, accents and case; tolerate apostrophe typography and spacing.
export const spelling=x=>typeof x==="string"?x.normalize("NFC").replace(/[’‘ʼ]/g,"'").trim().replace(/\s+/g," "):"";
const wordAnswer=x=>typeof x==="string"&&x.length<=100&&/^[\p{L}\p{M}]+(?:[ ’'ʼ-][\p{L}\p{M}]+)*[’'ʼ]?$/u.test(x.trim());
export function wordBank(topic){
 const bank=[],byPrompt=new Map();
 for(const pack of arr(topic.lernspiel?.pakete))for(const w of arr(pack.words)){
  const prompt=clean(w.de),answers=[w.foreign,...arr(w.alternatives)].filter(wordAnswer);
  if(!prompt||prompt.length>180||!answers.length)continue;
  const key=spelling(prompt);
  if(byPrompt.has(key)){const q=byPrompt.get(key);q.answers[0]=[...new Set([...q.answers[0],...answers])];continue;}
  const q={id:"vocab:"+bank.length,q:"Übersetze ins "+(topic.fach==="franz"?"Französische":topic.fach==="englisch"?"Englische":"Fremdsprachige"),context:prompt,answers:[[...new Set(answers)]],explain:"",vocab:true};
  byPrompt.set(key,q);bank.push(q);
 }
 if(!["deutsch","englisch","franz"].includes(topic.fach))return bank;
 for(const t of arr(topic.uebungen)){
  if(t.typ!=="luecke"||imageDependent(t)||!t.id||typeof t.text!=="string"||t.text.length>360||!arr(t.luecken).length||t.luecken.length>5)continue;
  const holes=[...t.text.matchAll(/\{\{(\d+)\}\}/g)].map(m=>Number(m[1]));
  if(holes.length!==t.luecken.length||new Set(holes).size!==holes.length||holes.some(i=>i<0||i>=t.luecken.length)||t.luecken.some(xs=>!Array.isArray(xs)||!xs.length||xs.some(x=>!wordAnswer(x))))continue;
  bank.push({id:"fill:"+t.id,q:clean(t.frage),context:t.text,answers:t.luecken.map(xs=>[...new Set(xs)]),explain:clean(t.erklaerung),vocab:false});
 }
 return bank;
}
export function timelineBank(topic){
 const goals=new Set(arr(topic.lernziele).map(g=>String(g.id))),ids=new Set(),dates=new Set(),titles=new Set(),events=[];
 for(const e of arr(topic.spielChronologie)){
  if(!e||typeof e.id!=="string"||!e.id||ids.has(e.id)||typeof e.date!=="string"||!/^\d{4}(?:-\d{2}-\d{2})?$/.test(e.date)||!clean(e.title)||clean(e.title).length>180||!goals.has(String(e.goal))||titles.has(norm(e.title)))return [];
  const date=e.date.length===4?e.date+"-01-01":e.date,ms=Date.parse(date+"T00:00:00Z");
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date||dates.has(date))return [];
  ids.add(e.id);dates.add(date);titles.add(norm(e.title));events.push({...e,dateKey:date});
 }
 // Year-only precision cannot be ordered relative to other events within the same year.
 for(const e of events)if(e.date.length===4&&events.some(x=>x!==e&&x.date.slice(0,4)===e.date))return [];
 return events.sort((a,b)=>a.dateKey.localeCompare(b.dateKey));
}
export function gameAvailable(c,mode){
 return (mode==="quiz"?arr(c.quiz):mode==="word"?arr(c.words):mode==="timeline"?arr(c.timeline):["match","memory"].includes(mode)?arr(c.pairs):[]).length>=3;
}
export function chooseWord(state,values){
 if(state.mode!=="word"||state.done||state.answer!==null||!Array.isArray(values))return false;
 const q=state.questions[state.index];
 if(values.length!==q.answers.length||values.some(v=>!spelling(v)||v.length>200))return false;
 state.answer=values.map(spelling);state.attempts++;
 if(q.answers.every((xs,i)=>xs.some(x=>spelling(x)===state.answer[i])))state.correct++;
 return true;
}
export function chooseEvent(state,id){
 if(state.mode!=="timeline"||state.done||state.feedback||!state.events.some(e=>e.id===id)||state.placed.includes(id))return false;
 state.attempts++;
 const expected=state.order[state.placed.length];
 if(expected.id===id){state.placed.push(id);state.feedback="correct";}else state.feedback="wrong";
 return true;
}
export function roundTotal(g){return g.mode==="quiz"||g.mode==="word"?g.questions.length:g.mode==="timeline"?g.events.length:g.pairs.length;}

export function gameContent(topic,cards){
 const pairs=[],seenQ=new Set(),seenA=new Set(),seenId=new Set();
 // Exclude front-side illustrations and text that explicitly refers to an image.
 for(const c of arr(cards)){
  const q=clean(c.vorne),a=clean(c.hinten),id=String(c.id??"");
  if(!id||imageDependent(c)||!q||!a||q.length>180||a.length>240||norm(q)===norm(a)||seenQ.has(norm(q))||seenA.has(norm(a))||seenId.has(id))continue;
  seenQ.add(norm(q));seenA.add(norm(a));seenId.add(id);pairs.push({id,q,a});
 }
 const quiz=[],qSeen=new Set(),idSeen=new Set();
 for(const t of arr(topic.uebungen)){
  const q=clean(t.frage),opts=arr(t.optionen).map(clean),right=Array.isArray(t.richtig)&&t.richtig.length===1?t.richtig[0]:t.richtig,id=String(t.id??"");
  if(t.typ!=="mc"||imageDependent(t)||!id||!q||q.length>300||opts.length<2||opts.length>6||opts.some(x=>!x||x.length>240)||new Set(opts.map(norm)).size!==opts.length||!Number.isInteger(right)||right<0||right>=opts.length||qSeen.has(norm(q))||idSeen.has(id))continue;
  qSeen.add(norm(q));idSeen.add(id);quiz.push({id,q,options:opts,right,explain:clean(t.erklaerung)});
 }
 return {pairs,quiz,words:wordBank(topic),timeline:timelineBank(topic)};
}
export function makeGame(content,mode,rng=Math.random){
 if(!gameAvailable(content,mode))return null;
 if(mode==="word")return {mode,questions:shuffled(content.words,rng).slice(0,8),index:0,answer:null,correct:0,attempts:0,done:false};
 if(mode==="timeline"){
  const events=shuffled(content.timeline,rng).slice(0,6),order=[...events].sort((a,b)=>a.dateKey.localeCompare(b.dateKey));
  return {mode,events,order,placed:[],feedback:null,attempts:0,done:false};
 }
 if(mode==="quiz"){
  const questions=shuffled(content.quiz,rng).slice(0,8).map(q=>({...q,choices:shuffled(q.options.map((text,i)=>({text,correct:i===q.right})),rng)}));
  return {mode,questions,index:0,correct:0,attempts:0,answer:null,done:false};
 }
 if(!["match","memory"].includes(mode)||content.pairs.length<3)return null;
 const pairs=shuffled(content.pairs,rng).slice(0,mode==="memory"?4:5);
 const left=shuffled(pairs,rng).map(p=>({id:p.id,side:"q",text:p.q})),right=shuffled(pairs,rng).map(p=>({id:p.id,side:"a",text:p.a}));
 return {mode,pairs,left,right,tiles:shuffled([...left,...right],rng),matched:[],selected:null,second:null,feedback:null,attempts:0,done:false};
}
export function chooseTile(state,side,id){
 if(state.done||!["match","memory"].includes(state.mode)||state.feedback||state.matched.includes(id))return false;
 const tiles=[...state.left,...state.right];if(!tiles.some(t=>t.side===side&&t.id===id))return false;
 if(!state.selected){state.selected={side,id};return true;}
 if(state.selected.side===side&&state.selected.id===id){state.selected=null;return true;}
 if(state.mode==="match"&&state.selected.side===side){state.selected={side,id};return true;}
 state.second={side,id};state.attempts++;
 const correct=state.selected.side!==side&&state.selected.id===id;
 if(correct)state.matched.push(id);
 state.feedback=correct?"correct":"wrong";
 return true;
}
export function chooseQuiz(state,index){
 if(state.mode!=="quiz"||state.done||state.answer!==null||!Number.isInteger(index)||!state.questions[state.index].choices[index])return false;
 state.answer=index;state.attempts++;if(state.questions[state.index].choices[index].correct)state.correct++;return true;
}
export function advanceGame(state){
 if(state.done)return false;
 if(state.mode==="timeline"){
  if(!state.feedback)return false;state.feedback=null;if(state.placed.length===state.events.length)state.done=true;return true;
 }
 if(state.mode==="quiz"||state.mode==="word"){
  if(state.answer===null)return false;
  if(state.index===state.questions.length-1)state.done=true;else{state.index++;state.answer=null;}return true;
 }
 if(!state.feedback)return false;
 state.selected=null;state.second=null;state.feedback=null;
 if(state.matched.length===state.pairs.length)state.done=true;
 return true;
}
export function appendRound(history,topic,game,now=Date.now()){
 if(!game.done)return arr(history);
 const total=roundTotal(game);
 return [...arr(history),{t:now,topic,mode:game.mode,total,attempts:game.attempts,correct:["quiz","word"].includes(game.mode)?game.correct:total}].slice(-100);
}
export async function renderGames(root,{esc,store,topics,loadTopic,deck,topicMatchesProfile,preselect,stillHere}){
 document.title="Lernspiele · Learn";
 const profile=store.get("profile",null),ready=topics.filter(t=>t.status!=="geplant");
 const preferred=ready.filter(t=>profile&&topicMatchesProfile(t,profile));
 let selected=ready.find(t=>t.id===preselect)||preferred[0]||ready[0],all=false,topic=null,content=null,game=null,token=0;
 root.innerHTML='<a class="back" href="#/trainieren">‹ Training</a><header class="hero-banner ux-hero"><div class="hero-banner__body"><p class="hero-banner__eyebrow">Learn · Game Studio</p><h1>Lernspiele</h1><p class="hero-banner__lead">Spiele mit deinen eigenen Lerninhalten – ohne Zeitdruck.</p></div></header><section class="card lg-controls"><label><input id="lg-all" type="checkbox"> Alle Lernpakete anzeigen</label><label>Lernpaket<select id="lg-topic"></select></label><p id="lg-status" role="status"></p></section><section id="lg-game"></section>';
 const $=s=>root.querySelector(s),status=s=>{$("#lg-status").textContent=s;};
 const choices=()=>all||!preferred.length?ready:preferred.includes(selected)?preferred:[selected,...preferred].filter(Boolean);
 const select=()=>{$("#lg-topic").innerHTML=choices().map(t=>'<option value="'+esc(t.id)+'" '+(t.id===selected?.id?"selected":"")+'>'+esc(t.titel)+'</option>').join("");};
 const menu=()=>{
  if(!topic||!content)return;game=null;
  const history=arr(store.get(GAME_KEY,[])).filter(r=>r.topic===topic.id);
  $("#lg-game").innerHTML='<section class="card lg-menu"><h2>'+esc(topic.titel)+'</h2><p>'+content.pairs.length+' geeignete Kartenpaare · '+content.quiz.length+' geeignete Quizfragen'+(content.words.length?' · '+content.words.length+' Schreibaufgaben':'')+(content.timeline.length?' · '+content.timeline.length+' Ereignisse':'')+'</p><div class="lg-menu-grid">'+GAME_MODES.filter(([id])=>!["word","timeline"].includes(id)||gameAvailable(content,id)).map(([id,title,desc])=>{const enabled=gameAvailable(content,id);return '<article class="card"><h3>'+title+'</h3><p>'+desc+'</p><button class="btn" data-mode="'+id+'" '+(enabled?"":"disabled")+'>Spielen</button>'+(!enabled?'<p class="muted small">Mindestens drei geeignete Inhalte nötig.</p>':'')+'</article>';}).join("")+'</div><p class="muted small">Die Spiele verwenden vorhandene Karten, Quizfragen, Wortschatz, Lückentexte und redaktionell hinterlegte Chronologien. Bildabhängige oder zu lange Inhalte bleiben im ursprünglichen Lernpaket.</p><p>Abgeschlossene gespeicherte Runden für dieses Thema: '+history.length+'</p>'+
   (topic.id==="nmg-aarau"?'<p><a class="btn" href="#/geoexplorer/aarau">Aarau-Kartentrainer</a></p>':"")+
   (["nmg-mission-weltraum","rzg-sonnensystem-erde-9"].includes(topic.id)?'<p><a class="btn" href="#/geoexplorer/time">Geo Explorer · Geografielabor</a></p>':"")+
   (topic.id==="prisma-nervensystem-akustik-optik"?'<p><a class="btn" href="#/physiklabor">Science Explorer · Physiklabor</a></p>':"")+
   (topic.id==="bio-wachstum-pflanzen"?'<p><a class="btn" href="#/pflanzenlabor">Science Explorer · Pflanzenlabor</a></p>':"")+
   (["nmg-mission-weltraum","rzg-sonnensystem-erde-9"].includes(topic.id)?'<p><a class="btn" href="#/weltraumlabor">Science Explorer · Weltraumlabor</a></p>':"")+
   (["prisma-atombau-periodensystem","prisma-chemische-reaktionen"].includes(topic.id)?'<p><a class="btn" href="#/chemielabor">Science Explorer · Chemielabor</a></p>':"")+
   (topic.id==="prisma-atombau-periodensystem"?'<p><a class="btn" href="#/science">Science Explorer · Atom- und Periodensystem-Labor</a></p>':"")+
   (topic.lernspiel?'<p><a class="link" href="#/t/'+encodeURIComponent(topic.id)+'/spiel">Zum vorhandenen Fachspiel</a></p>':'')+'<p><a class="link" href="#/t/'+encodeURIComponent(topic.id)+'/lernpfad">Zum Lernpfad</a></p></section>';
  root.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{game=makeGame(content,b.dataset.mode);if(game)draw();});
 };
 const draw=()=>{
  if(!game)return menu();
  const name=GAME_MODES.find(x=>x[0]===game.mode)[1],total=roundTotal(game);
  if(game.done){
   $("#lg-game").innerHTML='<section class="card lg-menu"><p class="eyebrow">'+name+'</p><h2>Runde abgeschlossen</h2><p>'+ (["quiz","word"].includes(game.mode)?game.correct+' von '+total+' Aufgaben richtig beantwortet.':game.mode==="timeline"?total+' Ereignisse chronologisch eingeordnet.':total+' von '+total+' Paaren gefunden.')+'</p><p>Du kannst in Ruhe weiter üben. Spielergebnisse werden nicht als Schulnote oder selbstständiger Kompetenznachweis gewertet.</p><div class="row"><button class="btn" id="lg-again">Neue Runde</button><button class="btn btn--ghost" id="lg-menu">Spiel auswählen</button><a class="link" href="#/missionen">Zu den Lernmissionen</a></div></section>';
   $("#lg-again").onclick=()=>{game=makeGame(content,game.mode);draw();};$("#lg-menu").onclick=menu;return;
  }
  let body="";
  if(game.mode==="word"){
   const q=game.questions[game.index],answered=game.answer!==null;
   const context=q.vocab?q.context:q.context.replace(/\{\{(\d+)\}\}/g,(_,n)=>"["+ (Number(n)+1) +"]");
   body='<p class="eyebrow">Aufgabe '+(game.index+1)+' von '+total+'</p><h3>'+esc(q.q)+'</h3><p class="lg-word-context">'+esc(context)+'</p>'+
   (answered?'<div class="lg-feedback" role="status">'+q.answers.map((xs,i)=>{const ok=xs.some(x=>spelling(x)===game.answer[i]);return '<p><strong>'+(ok?"Richtig":"Noch nicht richtig")+'</strong> · '+esc(game.answer[i])+'<br>Gültige Antwort: '+esc(xs.join(" / "))+'</p>';}).join("")+(q.explain?'<p>'+esc(q.explain)+'</p>':'')+'</div><button class="btn" id="lg-next">Weiter</button>':
   '<form id="lg-word-form" class="lg-word-form">'+q.answers.map((xs,i)=>'<label>'+ (q.vocab?"Übersetzung":"Lücke "+(i+1))+'<input name="word" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" required></label>').join("")+'<button class="btn" type="submit">Prüfen</button></form><p class="muted small">Achte auf Gross- und Kleinschreibung, Akzente und Artikel. Gerade und typografische Apostrophe werden gleich behandelt.</p>');
  }else if(game.mode==="timeline"){
   const format=e=>e.date.length===4?e.date:new Intl.DateTimeFormat("de-CH",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(e.date+"T00:00:00Z"));
   body='<p>'+game.placed.length+' von '+total+' Ereignissen eingeordnet</p><p>Wähle jeweils das früheste noch nicht eingeordnete Ereignis. Die Jahreszahlen werden erst nach der richtigen Wahl angezeigt.</p><ol class="lg-timeline">'+game.placed.map(id=>{const e=game.events.find(x=>x.id===id);return '<li><strong>'+esc(format(e))+'</strong><span>'+esc(e.title)+'</span></li>';}).join("")+'</ol><div class="lg-quiz">'+game.events.filter(e=>!game.placed.includes(e.id)).map(e=>'<button class="btn btn--ghost lg-choice" data-event="'+esc(e.id)+'" '+(game.feedback?"disabled":"")+'>'+esc(e.title)+'</button>').join("")+'</div>'+(game.feedback?'<div class="lg-feedback" role="status">'+(game.feedback==="correct"?"Richtig eingeordnet.":"Dieses Ereignis liegt später. Wähle noch einmal.")+'</div><button class="btn" id="lg-next">Weiter</button>':'');
  }else if(game.mode==="quiz"){
   const q=game.questions[game.index],answered=game.answer!==null;
   body='<p class="eyebrow">Frage '+(game.index+1)+' von '+total+'</p><h3>'+esc(q.q)+'</h3><div class="lg-quiz">'+q.choices.map((c,i)=>'<button class="btn btn--ghost lg-choice '+(answered?(c.correct?"lg-correct":game.answer===i?"lg-wrong":""):"")+'" data-answer="'+i+'" '+(answered?"disabled":"")+'>'+esc(c.text)+'</button>').join("")+'</div>'+
    (answered?'<div class="lg-feedback" role="status"><strong>'+(q.choices[game.answer].correct?"Richtig.":"Noch nicht richtig.")+'</strong><p>Antwort: '+esc(q.choices.find(c=>c.correct).text)+'</p>'+(q.explain?'<p>'+esc(q.explain)+'</p>':'')+'</div><button id="lg-next" class="btn">Weiter</button>':'');
  }else{
   const tile=(t,i)=>{
    const matched=game.matched.includes(t.id),chosen=[game.selected,game.second].some(s=>s?.id===t.id&&s.side===t.side),visible=game.mode==="match"||matched||chosen;
    return '<button class="lg-tile '+(matched?"lg-correct":chosen?"lg-selected":"")+'" data-side="'+t.side+'" data-tile="'+esc(t.id)+'" aria-label="'+esc(visible?t.text:"Verdeckte Karte "+(i+1))+'" aria-pressed="'+chosen+'" '+(matched||game.feedback?"disabled":"")+'><small>'+(visible?(t.side==="q"?"Frage":"Antwort"):"Karte "+(i+1))+'</small><span>'+esc(visible?t.text:"?")+'</span></button>';
   };
   body='<p>'+game.matched.length+' von '+total+' Paaren · '+game.attempts+' Versuche</p><p class="muted small">'+(game.mode==="match"?"Wähle eine Frage und die passende Antwort.":"Decke zwei Karten auf und finde Frage und Antwort.")+'</p>'+
    (game.mode==="match"?'<div class="lg-match"><div><h3>Fragen</h3>'+game.left.map(tile).join("")+'</div><div><h3>Antworten</h3>'+game.right.map(tile).join("")+'</div></div>':'<div class="lg-memory">'+game.tiles.map(tile).join("")+'</div>')+
    (game.feedback?'<div role="status" class="lg-feedback">'+(game.feedback==="correct"?"Das passt zusammen.":"Diese beiden Karten gehören nicht zusammen. Versuche es noch einmal.")+'</div><button class="btn" id="lg-next">Weiter</button>':'');
  }
  $("#lg-game").innerHTML='<section class="card lg-play"><div class="lg-head"><h2>'+name+'</h2><button class="btn btn--ghost" id="lg-menu">Spiel beenden</button></div>'+body+'</section>';
  $("#lg-menu").onclick=()=>{if(confirm("Diese Runde beenden?"))menu();};
  root.querySelectorAll("[data-tile]").forEach(b=>b.onclick=()=>{if(chooseTile(game,b.dataset.side,b.dataset.tile))draw();});
  root.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{if(chooseQuiz(game,Number(b.dataset.answer)))draw();});
  root.querySelectorAll("[data-event]").forEach(b=>b.onclick=()=>{if(chooseEvent(game,b.dataset.event))draw();});
  $("#lg-word-form")?.addEventListener("submit",e=>{e.preventDefault();const values=new FormData(e.currentTarget).getAll("word");if(chooseWord(game,values))draw();});
  $("#lg-next")?.addEventListener("click",()=>{if(advanceGame(game)){if(game.done)store.set(GAME_KEY,appendRound(store.get(GAME_KEY,[]),topic.id,game));draw();}});
 };
 const load=async()=>{
  const n=++token;topic=null;content=null;game=null;$("#lg-game").textContent="Lerninhalte werden geladen …";
  if(!selected){status("Keine Lernpakete vorhanden.");return;}
  try{const t=await loadTopic(selected.id);if(!stillHere()||n!==token)return;if(!t)throw Error("Lernpaket fehlt");topic=t;content=gameContent(t,deck(t));status("");menu();}catch(e){if(stillHere()&&n===token){status("Lernpaket konnte nicht geladen werden: "+e.message);$("#lg-game").textContent="";}}
 };
 $("#lg-all").onchange=e=>{all=e.target.checked;select();};
 $("#lg-topic").onchange=e=>{if(game&&!game.done&&!confirm("Laufende Runde beenden?")){e.target.value=selected.id;return;}selected=ready.find(t=>t.id===e.target.value);load();};
 select();await load();
}
