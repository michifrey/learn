/* Three untimed games for primary arithmetic, using exact, bounded integer models. */
import { makeProblem, splitHZE, arithmeticSteps, readInteger, wallHint } from './plus-minus-1000.js?v=2';
import { reviewUpdate } from './learning-training.js';
export const ISLAND_KEY='training:v1:recheninsel';
export const GAMES=[
 {id:'schatz',title:'Schatzinsel',tag:'Plus & Minus',text:'Knacke die Zahlenschlösser und öffne fünf Schatztruhen.',verb:'Schätze finden',color:'gold'},
 {id:'mauer',title:'Roboter-Baustelle',tag:'Zahlenmauern',text:'Hilf Robi: Wähle den fehlenden Stein und setze den passenden Zahlenblock ein.',verb:'Mauern bauen',color:'coral'},
 {id:'sprung',title:'Frosch-Sprung',tag:'Hunderter · Zehner · Einer',text:'Plane deine Sprünge. Rechne aus, auf welcher Zahl Fips landet.',verb:'Sprünge planen',color:'mint'}
];
export function newTurn(kind,level=0,index=0,rng=Math.random){
 if(!GAMES.some(g=>g.id===kind)||![0,1,2].includes(level))throw new RangeError('Unbekanntes Spiel');
 const p=makeProblem(kind==='mauer'?'mauer':index%2?'minus':'plus',level,rng);
 const turn={kind,p,solved:new Set(),used:new Set(),path:[],current:p.a,selected:null,assisted:false,mistakes:0,complete:false,recorded:false};
 turn.selected=kind==='mauer'?p.hidden.find(i=>wallHint(p,i,turn.solved)):kind==='sprung'?splitHZE(p.b).findIndex(Boolean):null;
 return turn;
}
export function selectPart(t,index){
 if(t.complete)return false;
 const valid=t.kind==='mauer'?t.p.hidden.includes(index)&&!t.solved.has(index):t.kind==='sprung'&&index>=0&&index<3&&splitHZE(t.p.b)[index]>0&&!t.used.has(index);
 if(!valid)return false;t.selected=index;return true;
}
export function expectedAnswer(t){
 if(t.kind==='mauer')return t.p.values[t.selected];
 if(t.kind==='sprung')return t.current+(t.p.mode==='plus'?1:-1)*splitHZE(t.p.b)[t.selected];
 return t.p.answer;
}
export function submitAnswer(t,raw){
 if(t.complete)return 'locked';
 const n=readInteger(raw);if(n===null)return 'invalid';
 if(n!==expectedAnswer(t)){t.mistakes++;return 'wrong';}
 if(t.kind==='mauer'){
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
 if(t.kind==='mauer')return wallHint(t.p,t.selected,t.solved)?`Für den ausgewählten Stein rechnest du ${wallHint(t.p,t.selected,t.solved)}.`:'Beginne mit einem Stein, dessen zwei Nachbarn du schon kennst.';
 if(t.kind==='sprung')return `Dein Sprung ist ${splitHZE(t.p.b)[t.selected]} gross. Starte bei ${t.current}. ${t.p.mode==='plus'?'Gehe nach rechts: addieren.':'Gehe nach links: subtrahieren.'}`;
 return `${t.p.b} = ${splitHZE(t.p.b).join(' + ')}. Rechne zuerst die Hunderter, dann die Zehner und Einer.`;
}
export function revealTurn(t){
 if(t.complete)return false;t.assisted=true;t.complete=true;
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
export function renderRecheninsel(topic,root,route,{esc,store}){
 let level=0,kind=GAMES.some(g=>g.id===route)?route:null,turn,index=0,results=[],saved=false;
 const state=store.get(ISLAND_KEY,{level:0,review:{},history:[],sessions:[]});
 const start=id=>{kind=id;index=0;results=[];saved=false;turn=newTurn(kind,level,index);draw();};
 const record=()=>{
  if(!turn.complete||turn.recorded)return;turn.recorded=true;
  const outcome=turn.assisted?'assisted':turn.mistakes?'wrong':'correct',t=Date.now(),skill=kind+':'+level;
  results.push(outcome);state.review[skill]=reviewUpdate(state.review[skill],outcome,t);state.history=[...state.history,{t,skill,outcome}].slice(-300);store.set(ISLAND_KEY,state);
 };
 const shell=html=>{
  root.innerHTML=`<section class="ri-app"><div class="ri-hero"><div><p class="ri-kicker">Deine Mathe-Abenteuer · 3. Klasse</p><h2>Willkommen auf der Recheninsel</h2><p>Entdecken. Ausprobieren. Weiterkommen.</p></div><span class="ri-compass" aria-hidden="true">✦</span></div>${html}</section>`;
 };
 const menu=()=>{
  kind=null;
  shell(`<div class="ri-intro"><div><h3>Welches Abenteuer wählst du?</h3><p>Eine Runde hat fünf Aufgaben. Ohne Zeitdruck, mit Tipps.</p></div><label>Dein Start<select id="ri-level">${['Runde Zahlen','Mit Übergängen','Wie in der Schule'].map((s,i)=>`<option value="${i}" ${level===i?'selected':''}>${s}</option>`).join('')}</select></label></div><div class="ri-cards">${GAMES.map(g=>`<article class="ri-game ri-${g.color}"><div class="ri-card-art">${g.id==='schatz'?treasureMap():g.id==='mauer'?constructionScene():pondScene()}</div><div class="ri-card-copy"><p class="ri-tag">${g.tag}</p><h3>${g.title}</h3><p>${g.text}</p><a class="ri-primary" href="#/t/${topic.id}/spiel/${g.id}" data-ri-start="${g.id}">${g.verb} <span aria-hidden="true">→</span></a></div></article>`).join('')}</div><p class="ri-note">Fehler sind erlaubt. Du verlierst keine Leben. Dein Fortschritt bleibt in diesem Lernprofil.</p>${state.sessions.length?`<p class="ri-note">Zuletzt: ${esc(GAMES.find(g=>g.id===state.sessions.at(-1).mode)?.title??'Abenteuer')} · ${state.sessions.at(-1).correct} von 5 beim ersten Versuch selbst gelöst.</p>`:''}`);
  root.querySelector('#ri-level').onchange=e=>{level=Number(e.target.value);};
  root.querySelectorAll('[data-ri-start]').forEach(a=>a.onclick=e=>{e.preventDefault();start(a.dataset.riStart);});
 };
 const finish=()=>{
  if(!saved){state.level=level;state.sessions=[...state.sessions,{t:Date.now(),mode:kind,answered:5,correct:results.filter(r=>r==='correct').length,assisted:results.filter(r=>r==='assisted').length}].slice(-60);store.set(ISLAND_KEY,state);saved=true;}
  shell(`<div class="ri-finish"><span aria-hidden="true" class="ri-finish-star">✦</span><p class="ri-kicker">Abenteuer geschafft</p><h3>Fünf kleine Schritte. Viel geschafft!</h3><p><strong>${results.filter(r=>r==='correct').length} von 5</strong> beim ersten Versuch selbst gelöst.</p><p>${results.filter(r=>r==='assisted').length} mit Hilfe · ${results.filter(r=>r==='wrong').length} nach einem neuen Versuch gelöst.</p><p>Jetzt passt eine Pause. Oder du wählst ein neues Abenteuer.</p><div class="ri-actions"><button class="ri-primary" id="ri-again">Noch eine Runde</button><button class="ri-secondary" id="ri-menu">Alle Abenteuer</button></div></div>`);
  root.querySelector('#ri-again').onclick=()=>start(kind);root.querySelector('#ri-menu').onclick=menu;
 };
 const draw=(message='')=>{
  if(index===5){finish();return;}record();const g=GAMES.find(g=>g.id===kind),p=turn.p,sign=p.mode==='plus'?'+':'−';
  const jumps=kind==='sprung'?splitHZE(p.b):[],options=kind==='mauer'&&!turn.complete?brickOptions(expectedAnswer(turn)):[];
  const operation=kind==='sprung'?`${turn.current} ${sign} ${jumps[turn.selected]} = ?`:`${p.a} ${sign} ${p.b} = ?`;
  shell(`<div class="ri-toolbar"><button class="ri-back" id="ri-menu">← Abenteuer wählen</button><span>${g.tag} · ${['Runde Zahlen','Mit Übergängen','Wie in der Schule'][level]}</span></div><div class="ri-play ri-${g.color}"><div class="ri-play-head"><div><p class="ri-kicker">${kind==='mauer'?'Baustelle':kind==='sprung'?'Teich':'Schatz'} ${index+1} von 5</p><h3>${g.title}</h3></div><div class="ri-progress" aria-label="${index} von 5 Aufgaben geschafft">${Array.from({length:5},(_,i)=>`<span class="${i<index?'is-done':i===index?'is-current':''}" aria-hidden="true">${i<index?'✓':i+1}</span>`).join('')}</div></div>${kind==='schatz'?treasureMap(index+(turn.complete?1:0)):kind==='mauer'?constructionScene():pondScene(turn)}<div class="ri-board"><div class="ri-coach"><span aria-hidden="true">${kind==='mauer'?'⚙':kind==='sprung'?'↗':'✧'}</span><p>${kind==='mauer'?'Tippe auf einen fehlenden Stein. Wähle dann unten den passenden Zahlenblock.':kind==='sprung'?'Wähle einen Sprung. Rechne aus, auf welcher Zahl Fips landet.':'Rechne die Zahl für das Schloss aus. Dann öffnet sich die nächste Truhe.'}</p></div>${kind==='mauer'?wallView(turn):`<p class="ri-equation">${p.a} ${sign} ${p.b} = ${turn.complete?p.answer:'?'}</p>`}
  ${kind==='sprung'?`<div class="ri-jumps">${jumps.map((n,i)=>`<button type="button" data-ri-jump="${i}" ${!n||turn.used.has(i)||turn.complete?'disabled':''} aria-pressed="${turn.selected===i}"><small>${['Hunderter','Zehner','Einer'][i]}</small><strong>${turn.used.has(i)?'✓ ':''}${sign}${n}</strong></button>`).join('')}</div>`:''}
  ${turn.complete?`<div class="ri-success"><h4>${kind==='mauer'?'Mauer fertig. Robi freut sich!':kind==='sprung'?'Am Ziel gelandet!':'Schatztruhe geöffnet!'}</h4>${kind==='mauer'?'<p>Prüfe: Passen alle benachbarten Steine zusammen?</p>':`<p>Gegenprobe: ${p.mode==='plus'?`${p.answer} − ${p.b} = ${p.a}`:`${p.answer} + ${p.b} = ${p.a}`}</p>`}${turn.assisted&&kind!=='mauer'?`<ol>${arithmeticSteps(p.a,p.b,p.mode).map(s=>`<li>${s.text} = ${s.answer}</li>`).join('')}</ol>`:''}<button class="ri-primary" id="ri-next">${index===4?'Abenteuer abschliessen':'Weiter geht’s'} <span aria-hidden="true">→</span></button></div>`:kind==='mauer'?`<fieldset class="ri-bricks"><legend>Welcher Zahlenblock passt?</legend>${options.map(n=>`<button type="button" data-ri-brick="${n}">${n}</button>`).join('')}</fieldset>`:`<form id="ri-form" novalidate><label for="ri-answer">${kind==='sprung'?`Dein Sprung: ${operation}`:'Die Zahl für das Schloss'}</label><div class="ri-answer-row"><input id="ri-answer" inputmode="numeric" autocomplete="off" maxlength="4"><button class="ri-primary" type="submit">${kind==='sprung'?'Springen':'Schloss öffnen'}</button></div></form>`}
  <p class="ri-feedback" id="ri-feedback" role="status" aria-live="polite">${esc(message)}</p>${!turn.complete?'<div class="ri-actions ri-help"><button class="ri-secondary" id="ri-hint">Kleiner Tipp</button><button class="ri-quiet" id="ri-reveal">Zeig mir den Weg</button></div>':''}</div></div>`);
  root.querySelector('#ri-menu').onclick=menu;
  const respond=result=>{if(result==='locked')return;const msg=result==='invalid'?'Schreibe eine ganze Zahl in das Feld.':result==='wrong'?'Noch nicht ganz. Du darfst nochmals probieren. Ein kleiner Tipp hilft dir.':result==='complete'?'Geschafft! Du bist einen Schritt weiter.':'Richtig! Der nächste Schritt wartet.';if(result==='invalid'||result==='wrong'){root.querySelector('#ri-feedback').textContent=msg;return;}draw(msg);root.querySelector(turn.complete?'#ri-next':kind==='mauer'?'[data-ri-brick]':'#ri-answer')?.focus();};
  root.querySelectorAll('[data-ri-stone]').forEach(b=>b.onclick=()=>{if(selectPart(turn,Number(b.dataset.riStone)))draw();});
  root.querySelectorAll('[data-ri-jump]').forEach(b=>b.onclick=()=>{if(selectPart(turn,Number(b.dataset.riJump)))draw();});
  root.querySelectorAll('[data-ri-brick]').forEach(b=>b.onclick=()=>respond(submitAnswer(turn,b.dataset.riBrick)));
  const form=root.querySelector('#ri-form');if(form)form.onsubmit=e=>{e.preventDefault();respond(submitAnswer(turn,root.querySelector('#ri-answer').value));};
  if(turn.complete){root.querySelector('#ri-next').onclick=()=>{index++;if(index<5)turn=newTurn(kind,level,index);draw();};return;}
  root.querySelector('#ri-hint').onclick=()=>{turn.assisted=true;root.querySelector('#ri-feedback').textContent=turnHint(turn);};
  root.querySelector('#ri-reveal').onclick=()=>{revealTurn(turn);draw('Mit Hilfe geschafft. Schau dir den Rechenweg an und versuche die nächste Aufgabe selbst.');root.querySelector('#ri-next').focus();};
 };
 if(kind)start(kind);else menu();
}
