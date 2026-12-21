/* Untimed games for primary arithmetic, using exact, bounded integer models. */
import { makeProblem, splitHZE, arithmeticSteps, readInteger, wallHint } from './plus-minus-1000.js?v=2';
import { reviewUpdate } from './learning-training.js';
import { balanceProblem, balanceScene, bridgeChoices, bridgeProblem, bridgeScene, expression } from './mental-math-games.js?v=1';
export const ISLAND_KEY='training:v1:recheninsel';
export const GAMES=[
 {id:'bruecke',title:'Zahlenbrücke',tag:'Geschickt zerlegen',text:'Rechne über die nächste runde Zahl. Mit jedem Rechenschritt baust du ein Stück der Brücke.',verb:'Brücke bauen',color:'river'},
 {id:'waage',title:'Zahlenwaage',tag:'Im Kopf vergleichen',text:'Welche Rechnung ergibt mehr? Vergleiche, was sich links und rechts verändert hat.',verb:'Waage ausprobieren',color:'orchard'},
 {id:'schatz',title:'Schatzinsel',tag:'Plus & Minus',text:'Knacke die Zahlenschlösser und öffne fünf Schatztruhen.',verb:'Schätze finden',color:'gold'},
 {id:'mauer',title:'Roboter-Baustelle',tag:'Zahlenmauern',text:'Hilf Robi: Wähle den fehlenden Stein und setze den passenden Zahlenblock ein.',verb:'Mauern bauen',color:'coral'},
 {id:'sprung',title:'Frosch-Sprung',tag:'Hunderter · Zehner · Einer',text:'Plane deine Sprünge. Rechne aus, auf welcher Zahl Fips landet.',verb:'Sprünge planen',color:'mint'}
];
export function newTurn(kind,level=0,index=0,rng=Math.random){
 if(!GAMES.some(g=>g.id===kind)||![0,1,2].includes(level))throw new RangeError('Unbekanntes Spiel');
 const p=kind==='bruecke'?bridgeProblem(level,index,rng):kind==='waage'?balanceProblem(level,index,rng):makeProblem(kind==='mauer'?'mauer':index%2?'minus':'plus',level,rng);
 const turn={kind,p,stage:0,solved:new Set(),used:new Set(),path:[],current:p.a,selected:null,assisted:false,mistakes:0,complete:false,recorded:false};
 turn.selected=kind==='mauer'?p.hidden.find(i=>wallHint(p,i,turn.solved)):kind==='sprung'?splitHZE(p.b).findIndex(Boolean):null;
 return turn;
}
export function selectPart(t,index){
 if(t.complete)return false;
 const valid=t.kind==='mauer'?t.p.hidden.includes(index)&&!t.solved.has(index):t.kind==='sprung'&&index>=0&&index<3&&splitHZE(t.p.b)[index]>0&&!t.used.has(index);
 if(!valid)return false;t.selected=index;return true;
}
export function expectedAnswer(t){
 if(t.kind==='bruecke')return t.stage===0?t.p.gap:t.p.answer;
 if(t.kind==='mauer')return t.p.values[t.selected];
 if(t.kind==='sprung')return t.current+(t.p.mode==='plus'?1:-1)*splitHZE(t.p.b)[t.selected];
 return t.p.answer;
}
export function submitAnswer(t,raw){
 if(t.complete)return 'locked';
 const n=readInteger(raw);if(n===null)return 'invalid';
 if(n!==expectedAnswer(t)){t.mistakes++;return 'wrong';}
 if(t.kind==='bruecke'){
  t.stage++;t.complete=t.stage===2;
 }else if(t.kind==='mauer'){
  t.solved.add(t.selected);t.complete=t.solved.size===t.p.hidden.length;
  t.selected=t.p.hidden.find(i=>!t.solved.has(i)&&wallHint(t.p,i,t.solved))??t.p.hidden.find(i=>!t.solved.has(i));
 }else if(t.kind==='sprung'){
  t.path.push({from:t.current,to:n});t.current=n;t.used.add(t.selected);
  t.complete=splitHZE(t.p.b).every((v,i)=>!v||t.used.has(i));
  t.selected=splitHZE(t.p.b).findIndex((v,i)=>v&&!t.used.has(i));
 }else t.complete=true;
 return t.complete?'complete':'correct';
}
export function turnHint(t){
 if(t.kind==='bruecke'){
  const {a,pivot,mode,rest}=t.p;
  return t.stage===0?`Wie weit ist es von ${a} bis ${pivot}? Berechne den Abstand der beiden Zahlen.`:
    `Jetzt bist du bei ${pivot}. ${mode==='plus'?'Zähle':'Ziehe'} die restlichen ${rest} ${mode==='plus'?'dazu':'ab'}.`;
 }
 if(t.kind==='waage')return t.p.mode==='plus'?
  'Verschiebe denselben Betrag von einer Zahl zur anderen. Die Summe bleibt gleich. Schau dann, ob rechts noch etwas dazukommt oder wegfällt.':
  'Wenn sich beide Zahlen gleich stark verändern, bleibt ihr Abstand gleich. Welche Änderung bleibt rechts übrig?';
 if(t.kind==='mauer')return wallHint(t.p,t.selected,t.solved)?`Für den ausgewählten Stein rechnest du ${wallHint(t.p,t.selected,t.solved)}.`:'Beginne mit einem Stein, dessen zwei Nachbarn du schon kennst.';
 if(t.kind==='sprung')return `Dein Sprung ist ${splitHZE(t.p.b)[t.selected]} gross. Starte bei ${t.current}. ${t.p.mode==='plus'?'Gehe nach rechts: addieren.':'Gehe nach links: subtrahieren.'}`;
 return `${t.p.b} = ${splitHZE(t.p.b).join(' + ')}. Rechne zuerst die Hunderter, dann die Zehner und Einer.`;
}
export function revealTurn(t){
 if(t.complete)return false;t.assisted=true;t.complete=true;
 if(t.kind==='bruecke')t.stage=2;
 if(t.kind==='mauer')t.p.hidden.forEach(i=>t.solved.add(i));
 if(t.kind==='sprung'){t.path=arithmeticSteps(t.p.a,t.p.b,t.p.mode).map(s=>({from:s.from,to:s.answer}));t.current=t.p.answer;splitHZE(t.p.b).forEach((v,i)=>{if(v)t.used.add(i);});}
 return true;
}
export function brickOptions(answer,rng=Math.random){
 const choices=[answer];for(const diff of [10,-10,100,-100,1,-1]){const v=answer+diff;if(v>=0&&v<=1000&&!choices.includes(v))choices.push(v);if(choices.length===4)break;}
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}return choices;
}
const svg=(body,title,view='0 0 800 300')=>`<svg class="ri-scene" viewBox="${view}" role="img" aria-label="${title}">${body}</svg>`;
const frog=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="5" rx="24" ry="14" fill="#168664"/><ellipse cx="0" cy="0" rx="20" ry="17" fill="#5ed4a2"/><circle cx="-11" cy="-13" r="9" fill="#5ed4a2"/><circle cx="11" cy="-13" r="9" fill="#5ed4a2"/><circle cx="-11" cy="-14" r="4" fill="#173e43"/><circle cx="11" cy="-14" r="4" fill="#173e43"/><path d="M-8 4Q0 12 8 4" stroke="#173e43" stroke-width="2" fill="none"/></g>`;
function treasureMap(done=0){
 const places=[[100,200],[240,105],[395,200],[550,100],[700,185]];
 return svg(`<rect width="800" height="300" rx="28" fill="#d9f4fa"/><path d="M0 260Q130 220 260 260T520 260T800 250V300H0" fill="#9adbe9"/><path d="M55 215Q130 40 300 85Q400 0 560 60Q760 30 760 205Q610 290 420 255Q180 300 55 215" fill="#f4d99a"/><path d="M100 200Q140 60 240 105T395 200T550 100T700 185" fill="none" stroke="#c38a50" stroke-width="5" stroke-dasharray="9 8"/><g fill="#1c8e70"><path d="M630 75q-35-45-60-2q38-10 60 2q-2-52 40-43q-26 10-40 43q30-30 55-6q-35-3-55 6"/><path d="M630 75l-8 53h17z" fill="#9c693c"/></g>${places.map(([x,y],i)=>`<g transform="translate(${x} ${y})"><ellipse cy="32" rx="38" ry="8" fill="#b98d5022"/><rect x="-30" y="-2" width="60" height="39" rx="7" fill="${i<done?'#dfaa30':'#9a6541'}"/><path d="M-30-2v-9q30-27 60 0v9z" fill="${i<done?'#ffdc6e':'#cb945d'}" stroke="#825333" stroke-width="2"/><path d="M-14-17v53M14-17v53" stroke="#ffe3a0" stroke-width="5"/>${i<done?'<path d="M0-35l9 13-9 13-9-13z" fill="#0b9e91"/>':`<rect x="-9" y="5" width="18" height="17" rx="4" fill="#ffe3a0"/><text x="0" y="18" text-anchor="middle" font-size="13" font-weight="700" fill="#65471d">${i+1}</text>`}</g>`).join('')}`,`${done} von 5 Schatztruhen geöffnet`);
}
function constructionScene(){return svg('<rect width="800" height="220" rx="24" fill="#fff0e9"/><path d="M0 190H800V220H0" fill="#f0c3a8"/><path d="M570 190V30H255M555 30L570 10L585 30M270 30L290 55H550L570 30M570 60L600 90H570L600 120H570L600 150H570" fill="none" stroke="#dc8752" stroke-width="9" stroke-linejoin="round"/><path d="M300 50V105q0 20 16 20" stroke="#714d54" stroke-width="5" fill="none"/><rect x="278" y="126" width="74" height="34" rx="5" fill="#f8c756"/><g transform="translate(140 122)"><rect x="-32" y="-35" width="64" height="57" rx="14" fill="#6778ce"/><rect x="-24" y="-25" width="48" height="27" rx="9" fill="#eef8ff"/><circle cx="-11" cy="-12" r="4" fill="#293a74"/><circle cx="11" cy="-12" r="4" fill="#293a74"/><path d="M-15 10H15M-22 23l-8 30M22 23l8 30M-34-5l-23 16M34-5l23-22" stroke="#6778ce" stroke-width="10" stroke-linecap="round"/><path d="M0-35V-50" stroke="#6778ce" stroke-width="5"/><circle cy="-53" r="7" fill="#f8c756"/></g>','Robi und ein Kran auf der Zahlenbaustelle','0 0 800 220');}
function pondScene(t){
 const x=n=>55+n/1000*690,position=t?t.current:200;
 return svg(`<rect width="800" height="270" rx="25" fill="#def6ed"/><path d="M0 150Q130 125 260 150T520 150T800 150V270H0" fill="#a4dcd0"/><path d="M55 202H745" stroke="#297a72" stroke-width="3"/>${[0,100,200,300,400,500,600,700,800,900,1000].map(n=>`<path d="M${x(n)} 196v12" stroke="#297a72" stroke-width="2"/><text class="${n%500===0?'ri-major-label':'ri-minor-label'}" x="${x(n)}" y="236" fill="#23524e" text-anchor="middle" font-size="17">${n===1000?'1’000':n}</text>`).join('')}${(t?.path??[]).map(s=>`<path d="M${x(s.from)} 180Q${(x(s.from)+x(s.to))/2} ${Math.max(25,150-Math.abs(s.to-s.from)/3)} ${x(s.to)} 180" fill="none" stroke="#167c62" stroke-width="3" stroke-dasharray="7 4"/>`).join('')}<ellipse cx="${x(position)}" cy="178" rx="32" ry="10" fill="#32876f"/>${frog(x(position),149)}<rect x="${Math.max(5,Math.min(695,x(position)-50))}" y="78" width="100" height="38" rx="12" fill="#fff"/><text class="ri-position-label" x="${Math.max(55,Math.min(745,x(position)))}" y="105" font-size="28" text-anchor="middle" font-weight="bold" fill="#23524e">${position}</text>`,t?`Fips steht auf ${position}. Zahlenstrahl von 0 bis 1000.`:'Frosch Fips auf einem Zahlenstrahl','0 0 800 270').replace('class="ri-scene"','class="ri-scene ri-pond"');
}
function wallView(t){return `<div class="ri-wall" aria-label="Zahlenmauer. Oben stehen jeweils zwei untere Nachbarn zusammen.">${[[5],[3,4],[0,1,2]].map(row=>`<div>${row.map(i=>t.p.hidden.includes(i)&&!t.solved.has(i)?`<button type="button" data-ri-stone="${i}" aria-label="${i<3?'Unten':i<5?'Mitte':'Oben'}, Stein ${i<3?i+1:i<5?i-2:1}: Zahl fehlt" aria-pressed="${t.selected===i}" class="${t.selected===i?'is-selected':''}">?</button>`:`<span>${t.p.values[i]}</span>`).join('')}</div>`).join('')}</div>`;}
const LEVELS=['Einstieg','Mit Übergängen','Knifflig'];
const balanceButtons=[[2,'Links grösser'],[1,'Gleich viel'],[0,'Rechts grösser']];
const thinking=kind=>kind==='bruecke'||kind==='waage';
const renderArt=(kind,turn,opened=0)=>{
 if(kind==='bruecke')return bridgeScene(turn);
 if(kind==='waage')return balanceScene(turn);
 if(kind==='schatz')return treasureMap(opened);
 if(kind==='mauer')return constructionScene();
 return pondScene(turn);
};
function mentalBoard(turn){
 const p=turn.p,sign=p.mode==='plus'?'+':'−';
 if(turn.kind==='waage'){
  const totals=turn.complete?[' = '+p.left,' = '+p.right]:['',''];
  return `<div class="ri-panels" aria-label="Rechnungen vergleichen">
   <div><small>Links</small><strong>${expression(p.a,p.b,p.mode)}${totals[0]}</strong></div>
   <div><small>Rechts</small><strong>${expression(p.rightA,p.rightB,p.mode)}${totals[1]}</strong></div>
  </div>`;
 }
 const total=turn.complete?p.answer:'?';
 return `<p class="ri-equation">${expression(p.a,p.b,p.mode)} = ${total}</p>
  <ol class="ri-bridge-path">
   <li${turn.stage===0?' aria-current="step"':''}><span>${p.a} ${sign} ${turn.stage>0?p.gap:'?'}</span><strong>${p.pivot}</strong></li>
   <li${turn.stage===1?' aria-current="step"':''}><span>${turn.stage>0?expression(p.pivot,p.rest,p.mode):'Weiter zum Ziel'}</span><strong>${total}</strong></li>
  </ol>`;
}
function mentalChoices(turn){
 const p=turn.p;
 const question=turn.kind==='waage'?'Welche Rechnung ergibt mehr?':turn.stage===0?
  `Wie ${p.mode==='plus'?'viel fehlt bis':'weit ist es zurück bis'} ${p.pivot}?`:
  `Wo landest du nach ${expression(p.pivot,p.rest,p.mode)}?`;
 const options=turn.kind==='waage'?balanceButtons:bridgeChoices(expectedAnswer(turn),turn.stage===0?'gap':'landing').map(n=>[n,n]);
 return `<fieldset class="ri-choices"><legend>${question}</legend>${options.map(([id,caption])=>`<button type="button" data-ri-choice="${id}">${caption}</button>`).join('')}</fieldset>`;
}
function mentalResult(turn){
 const p=turn.p;
 if(turn.kind==='bruecke')return `<h4>Die Brücke steht!</h4><p>${p.b} lässt sich in ${p.gap} und ${p.rest} zerlegen. So rechnest du über ${p.pivot}.</p>`;
 const comparison=balanceButtons.find(([id])=>id===p.answer)[1];
 const change=p.difference===0?'Damit sind die beiden Rechnungen gleich viel wert.':
  `In der rechten Rechnung ist die erste Zahl danach noch um ${Math.abs(p.difference)} ${p.difference>0?'grösser':'kleiner'}.`;
 return `<h4>${comparison}</h4><p>${expression(p.equalA,p.rightB,p.mode)} ergibt genauso viel wie die Rechnung links. ${change}</p>`;
}
function legacyBoard(turn){
 const {kind,p}=turn,sign=p.mode==='plus'?'+':'−',jumps=kind==='sprung'?splitHZE(p.b):[];
 const instructions=kind==='mauer'?'Wähle einen fehlenden Stein und setze den passenden Zahlenblock ein.':kind==='sprung'?
  'Wähle einen Sprung und rechne aus, auf welcher Zahl Fips landet.':'Rechne die Zahl für das Schloss aus.';
 const board=kind==='mauer'?wallView(turn):`<p class="ri-equation">${expression(p.a,p.b,p.mode)} = ${turn.complete?p.answer:'?'}</p>`;
 const jumpButtons=kind==='sprung'?`<div class="ri-jumps">${jumps.map((n,i)=>`<button type="button" data-ri-jump="${i}" ${!n||turn.used.has(i)||turn.complete?'disabled':''} aria-pressed="${turn.selected===i}"><small>${['Hunderter','Zehner','Einer'][i]}</small><strong>${turn.used.has(i)?'✓ ':''}${sign}${n}</strong></button>`).join('')}</div>`:'';
 const action=kind==='mauer'?()=>{
  const options=brickOptions(expectedAnswer(turn));
  return `<fieldset class="ri-bricks"><legend>Welcher Zahlenblock passt?</legend>${options.map(n=>`<button type="button" data-ri-brick="${n}">${n}</button>`).join('')}</fieldset>`;
 }:()=>`<form id="ri-form" novalidate><label for="ri-answer">${kind==='sprung'?expression(turn.current,jumps[turn.selected],p.mode)+' = ?':'Die Zahl für das Schloss'}</label>
  <div class="ri-answer-row"><input id="ri-answer" inputmode="numeric" autocomplete="off" maxlength="4"><button class="ri-primary" type="submit">${kind==='sprung'?'Springen':'Schloss öffnen'}</button></div></form>`;
 return `<p class="ri-instruction">${instructions}</p>${board}${jumpButtons}${turn.complete?'':action()}`;
}
function legacyResult(turn){
 const {kind,p}=turn;
 if(kind==='mauer')return '<h4>Mauer fertig!</h4><p>Prüfe, ob alle benachbarten Steine zusammenpassen.</p>';
 const counter=p.mode==='plus'?`${p.answer} − ${p.b} = ${p.a}`:`${p.answer} + ${p.b} = ${p.a}`;
 return `<h4>${kind==='sprung'?'Am Ziel gelandet!':'Schatztruhe geöffnet!'}</h4><p>Gegenprobe ${counter}</p>
  ${turn.assisted?`<ol>${arithmeticSteps(p.a,p.b,p.mode).map(s=>`<li>${s.text} = ${s.answer}</li>`).join('')}</ol>`:''}`;
}
export function renderRecheninsel(topic,root,route,{esc,store}){
 const state=store.get(ISLAND_KEY,{level:0,review:{},history:[],sessions:[]});
 let level=[0,1,2].includes(state.level)?state.level:0;
 let kind=GAMES.some(g=>g.id===route)?route:null,turn,index=0,results=[],saved=false;
 const select=selector=>root.querySelector(selector);
 const start=id=>{kind=id;index=0;results=[];saved=false;turn=newTurn(kind,level,index);draw();};
 const record=()=>{
  if(!turn.complete||turn.recorded)return;
  turn.recorded=true;
  const outcome=turn.assisted?'assisted':turn.mistakes?'wrong':'correct',t=Date.now(),skill=kind+':'+level;
  results.push(outcome);state.review[skill]=reviewUpdate(state.review[skill],outcome,t);
  state.history=[...state.history,{t,skill,outcome}].slice(-300);store.set(ISLAND_KEY,state);
 };
 const shell=html=>{root.innerHTML=`<section class="ri-app">${html}</section>`;};
 function card(g){
  return `<article class="ri-game ri-${g.color}"><div class="ri-card-art">${renderArt(g.id)}</div>
   <div class="ri-card-copy"><p class="ri-tag">${g.tag}</p><h3>${g.title}</h3><p>${g.text}</p>
   <a class="ri-primary" href="#/t/${topic.id}/spiel/${g.id}" data-ri-start="${g.id}">${g.verb} <span aria-hidden="true">→</span></a></div></article>`;
 }
 const menu=()=>{
  kind=null;
  const latest=state.sessions.at(-1);
  shell(`<header class="ri-intro"><div><h2>Recheninsel</h2><p>Fünf Aufgaben pro Runde. Du rechnest in deinem Tempo.</p></div>
   <label>Schwierigkeit<select id="ri-level">${LEVELS.map((title,i)=>`<option value="${i}" ${level===i?'selected':''}>${title}</option>`).join('')}</select></label></header>
   <div class="ri-cards ri-featured">${GAMES.filter(g=>thinking(g.id)).map(card).join('')}</div>
   <h3 class="ri-other-title">Weitere Rechenspiele</h3><div class="ri-cards">${GAMES.filter(g=>!thinking(g.id)).map(card).join('')}</div>
   ${latest?`<p class="ri-note">Zuletzt: ${esc(GAMES.find(g=>g.id===latest.mode)?.title??'Rechenspiel')} · ${latest.correct} von 5 beim ersten Versuch selbst gelöst.</p>`:''}`);
  select('#ri-level').onchange=e=>{level=Number(e.target.value);};
  root.querySelectorAll('[data-ri-start]').forEach(a=>a.onclick=e=>{e.preventDefault();start(a.dataset.riStart);});
 };
 const finish=()=>{
  const correct=results.filter(r=>r==='correct').length,help=results.filter(r=>r==='assisted').length;
  if(!saved){state.level=level;state.sessions=[...state.sessions,{t:Date.now(),mode:kind,answered:5,correct,assisted:help}].slice(-60);store.set(ISLAND_KEY,state);saved=true;}
  shell(`<section class="ri-finish"><h3>Runde abgeschlossen</h3><p><strong>${correct} von 5</strong> beim ersten Versuch selbst gelöst.</p>
   <p>${help} mit Hilfe · ${results.filter(r=>r==='wrong').length} nach einem neuen Versuch gelöst.</p>
   <div class="ri-actions"><button class="ri-primary" id="ri-again">Noch eine Runde</button><button class="ri-secondary" id="ri-menu">Alle Spiele</button></div></section>`);
  select('#ri-again').onclick=()=>start(kind);select('#ri-menu').onclick=menu;
 };
 const draw=(message='')=>{
  if(index===5){finish();return;}
  record();
  const g=GAMES.find(g=>g.id===kind),mental=thinking(kind);
  const board=mental?mentalBoard(turn)+(turn.complete?'':mentalChoices(turn)):legacyBoard(turn);
  shell(`<div class="ri-toolbar"><button class="ri-back" id="ri-menu">← Spiele wählen</button><span>${LEVELS[level]}</span></div>
   <div class="ri-play ri-${g.color}"><div class="ri-play-head"><div><p class="ri-kicker">Aufgabe ${index+1} von 5</p><h3>${g.title}</h3></div>
    <div class="ri-progress" aria-label="${index+Number(turn.complete)} von 5 Aufgaben geschafft">${Array.from({length:5},(_,i)=>`<span class="${i<index||turn.complete&&i===index?'is-done':i===index?'is-current':''}" aria-hidden="true">${i<index||turn.complete&&i===index?'✓':i+1}</span>`).join('')}</div></div>
    ${renderArt(kind,turn,index+Number(turn.complete))}<div class="ri-board">${board}
    ${turn.complete?`<div class="ri-success">${mental?mentalResult(turn):legacyResult(turn)}<button class="ri-primary" id="ri-next">${index===4?'Runde abschliessen':'Nächste Aufgabe'} <span aria-hidden="true">→</span></button></div>`:''}
    <p class="ri-feedback" id="ri-feedback" role="status" aria-live="polite">${esc(message)}</p>
    ${turn.complete?'':'<div class="ri-actions ri-help"><button class="ri-secondary" id="ri-hint">Tipp</button><button class="ri-quiet" id="ri-reveal">Rechenweg zeigen</button></div>'}
   </div></div>`);
  select('#ri-menu').onclick=menu;
  const respond=result=>{
   if(result==='locked')return;
   const msg=result==='invalid'?'Schreibe eine ganze Zahl in das Feld.':result==='wrong'?'Noch nicht ganz. Du darfst nochmals probieren.':result==='complete'?'Richtig gerechnet!':'Richtig! Jetzt kommt der zweite Schritt.';
   if(result==='invalid'||result==='wrong'){select('#ri-feedback').textContent=msg;return;}
   draw(msg);select(turn.complete?'#ri-next':mental?'[data-ri-choice]':kind==='mauer'?'[data-ri-brick]':'#ri-answer')?.focus();
  };
  for(const [attr,key] of [['data-ri-stone','riStone'],['data-ri-jump','riJump']]){
   root.querySelectorAll('['+attr+']').forEach(b=>b.onclick=()=>{if(selectPart(turn,Number(b.dataset[key])))draw();});
  }
  root.querySelectorAll('[data-ri-brick],[data-ri-choice]').forEach(b=>b.onclick=()=>respond(submitAnswer(turn,b.dataset.riBrick??b.dataset.riChoice)));
  const form=select('#ri-form');
  if(form)form.onsubmit=e=>{e.preventDefault();respond(submitAnswer(turn,select('#ri-answer').value));};
  if(turn.complete){select('#ri-next').onclick=()=>{index++;if(index<5)turn=newTurn(kind,level,index);draw();};return;}
  select('#ri-hint').onclick=()=>{turn.assisted=true;select('#ri-feedback').textContent=turnHint(turn);};
  select('#ri-reveal').onclick=()=>{revealTurn(turn);draw('Mit Hilfe geschafft.');select('#ri-next').focus();};
 };
 if(kind)start(kind);else menu();
}
