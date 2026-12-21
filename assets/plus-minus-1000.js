/* Guided primary arithmetic. Exact integer steps, private profile storage, no timer. */
import { reviewUpdate } from './learning-training.js';

export const TRAINING_KEY = 'training:v1:plus-minus-1000';
const labels = { plus: 'Plus rechnen', minus: 'Minus rechnen', mauer: 'Zahlenmauern' };
const int = (min, max, rng) => min + Math.floor(rng() * (max - min + 1));
export const readInteger = raw => /^\d{1,4}$/.test(String(raw).trim()) ? Number(String(raw).trim()) : null;
export function splitHZE(n) {
  return [Math.floor(n / 100) * 100, Math.floor(n / 10) % 10 * 10, n % 10];
}
export function arithmeticSteps(a, b, mode, strategy = 'schritte') {
  if (!['plus', 'minus'].includes(mode) || ![a,b].every(n => Number.isInteger(n) && n >= 0 && n <= 1000) || (mode === 'minus' ? b > a : a+b > 1000)) throw new RangeError('Zahlenraum 0 bis 1000');
  let start = a, changes;
  if (strategy === 'geschickt' && mode === 'plus') {
    const rounded = Math.ceil(b / 10) * 10;
    // A rounded intermediate must also remain in the learning range.
    changes = a + rounded <= 1000 ? [rounded, -(rounded-b)].filter(Boolean) : splitHZE(b).filter(Boolean);
  } else if (strategy === 'geschickt' && mode === 'minus') {
    start = b;
    const ten = Math.min(a, Math.ceil(b/10)*10);
    const hundred = Math.min(a, Math.ceil(ten/100)*100);
    changes = [ten-b, hundred-ten, a-hundred].filter(Boolean);
  } else changes = splitHZE(b).filter(Boolean).map(n => mode === 'plus' ? n : -n);
  let value = start;
  const steps = changes.map(change => { const from = value; value += change; return { from, change, answer: value, text: `${from} ${change < 0 ? '−' : '+'} ${Math.abs(change)}` }; });
  if (strategy === 'geschickt' && mode === 'minus') steps.push({ text: changes.join(' + ') || '0', answer: a-b, sum: true });
  if (!steps.length) steps.push({ text: `${a} ${mode === 'plus' ? '+' : '−'} ${b}`, from: a, change: 0, answer: a });
  return steps;
}
export function makeProblem(mode, level = 0, rng = Math.random) {
  if (!Object.hasOwn(labels, mode) || ![0,1,2].includes(level)) throw new RangeError('Unbekannte Übung');
  if (mode === 'mauer') {
    const base = Array.from({length:3}, () => level === 0 ? int(1,9,rng)*10 : int(35,220,rng));
    const values = [...base, base[0]+base[1], base[1]+base[2], base[0]+2*base[1]+base[2]];
    return {mode, values, hidden: level === 0 ? [3,4,5] : level === 1 ? [0,4,5] : [2,3,4]};
  }
  let a,b;
  if (level === 0) { a=int(20,60,rng)*10; b=int(1,mode==='minus'?19:29,rng)*10; }
  else if (mode === 'plus') { a=int(210,610,rng); b=int(level === 1 ? 21 : 181, Math.min(389,1000-a),rng); }
  else { a=int(410,990,rng); b=int(level === 1 ? 21 : 181, Math.min(389,a-1),rng); }
  return { mode, a, b, answer: mode === 'plus' ? a+b : a-b };
}
export function wallHint(problem, index, solved) {
  const known = i => !problem.hidden.includes(i) || solved.has(i);
  if (index >= 3) {
    const pair = index === 5 ? [3,4] : index === 3 ? [0,1] : [1,2];
    if (pair.every(known)) return `${problem.values[pair[0]]} + ${problem.values[pair[1]]}`;
  }
  const relations = [[0,1,3],[1,2,4],[3,4,5]];
  for (const [left,right,top] of relations) {
    if (index === left && known(right) && known(top)) return `${problem.values[top]} − ${problem.values[right]}`;
    if (index === right && known(left) && known(top)) return `${problem.values[top]} − ${problem.values[left]}`;
  }
  return null;
}
function wallHTML(p, solved, selected) {
  return `<div class="pm-wall" aria-label="Zahlenmauer: Jeder obere Stein ist die Summe der beiden darunter">${[[5],[3,4],[0,1,2]].map(row => `<div class="pm-wall-row">${row.map(i => p.hidden.includes(i) && !solved.has(i) ? `<button type="button" data-stone="${i}" class="pm-stone ${selected === i ? 'is-selected' : ''}" aria-pressed="${selected === i}" aria-label="${i < 3 ? 'Unten' : i < 5 ? 'Mitte' : 'Oben'}, Stein ${i < 3 ? i+1 : i < 5 ? i-2 : 1}: Zahl fehlt">?</button>` : `<span class="pm-stone">${p.values[i]}</span>`).join('')}</div>`).join('')}</div>`;
}
function jumpsSVG(steps) {
  const jumps = steps.filter(s => !s.sum && Number.isInteger(s.from));
  if (!jumps.length) return '<p class="muted">Deine gelösten Schritte erscheinen hier als Sprünge.</p>';
  return `<svg viewBox="0 0 600 120" role="img" aria-label="Gelöste Rechenschritte als Sprünge; Abstände sind schematisch"><path d="M25 85H575" stroke="currentColor" fill="none"/>${jumps.map((s,i) => {const x=35+i*530/jumps.length,w=530/jumps.length;return `<path d="M${x} 85q${w/2} -95 ${w} 0" stroke="#246ba8" stroke-width="3" fill="none"/><text x="${x+w/2}" y="28" text-anchor="middle" font-size="19" fill="currentColor">${s.change<0?'−':'+'}${Math.abs(s.change)}</text><text x="${x}" y="112" text-anchor="middle" font-size="17" fill="currentColor">${s.from}</text>${i===jumps.length-1?`<text x="${x+w}" y="112" text-anchor="middle" font-size="17" fill="currentColor">${s.answer}</text>`:''}`;}).join('')}</svg><p class="muted small">Sprungbild: Die Abstände sind schematisch.</p>`;
}
export function renderPlusMinus(topic, root, route, {esc, store}) {
  let mode = Object.hasOwn(labels, route) ? route : 'plus', level=0, strategy='schritte';
  let round, position, problem, steps, step, solved, selected, assisted, mistaken, finished, saved;
  const state = store.get(TRAINING_KEY, {level:0,review:{},history:[],sessions:[]});
  const resetTask = () => { problem=makeProblem(mode,level); steps=mode==='mauer'?[]:arithmeticSteps(problem.a,problem.b,mode,strategy);step=0;solved=new Set();selected=mode==='mauer'?problem.hidden.find(i=>wallHint(problem,i,solved)):null;assisted=false;mistaken=false;finished=false; };
  const start = () => {round=[];position=0;saved=false;resetTask();draw();};
  const shell = html => { root.innerHTML=`<section class="pm-lab"><header><p class="eyebrow">3. Klasse · Rechnen bis 1’000</p><h2>Schritt für Schritt sicherer</h2><p>Fünf Aufgaben, ohne Zeitdruck. Nimm Papier für deine Rechenwege dazu.</p><a class="btn btn--ghost" href="#/t/${topic.id}/spiel">Auf zur Recheninsel: 3 Lernspiele →</a></header><div class="pm-controls"><label>Was möchtest du üben?<select id="pm-mode">${Object.entries(labels).map(([v,t])=>`<option value="${v}" ${mode===v?'selected':''}>${t}</option>`).join('')}</select></label><label>Dein Start<select id="pm-level">${['Mit runden Zahlen','Mit Übergängen','Wie in der Schule'].map((t,i)=>`<option value="${i}" ${level===i?'selected':''}>${t}</option>`).join('')}</select></label>${mode!=='mauer'?`<label>Rechenweg<select id="pm-strategy"><option value="schritte" ${strategy==='schritte'?'selected':''}>Hunderter, Zehner, Einer</option><option value="geschickt" ${strategy==='geschickt'?'selected':''}>${mode==='plus'?'Runden und ausgleichen':'Ergänzen: von klein nach gross'}</option></select></label>`:''}</div><p class="muted small">Änderst du die Auswahl, beginnt eine neue Runde.</p>${html}</section>`;
    root.querySelector('#pm-mode').onchange=e=>{mode=e.target.value;start();};root.querySelector('#pm-level').onchange=e=>{level=Number(e.target.value);start();};const s=root.querySelector('#pm-strategy');if(s)s.onchange=e=>{strategy=e.target.value;start();};
  };
  const finishRound = () => {
    if(!saved){const t=Date.now();state.level=level;state.sessions=[...state.sessions,{t,mode,answered:5,correct:round.filter(r=>r==='correct').length,assisted:round.filter(r=>r==='assisted').length}].slice(-60);store.set(TRAINING_KEY,state);saved=true;}
    shell(`<div class="card"><h3>Deine fünf Aufgaben sind geschafft!</h3><p><strong>${round.filter(r=>r==='correct').length} von 5 gleich selbst richtig.</strong></p><p>${round.filter(r=>r==='assisted').length} mit Hilfe · ${round.filter(r=>r==='wrong').length} nach einem neuen Versuch gelöst.</p><p>Eine kurze Pause tut gut. Beim nächsten Mal übst du wieder fünf Aufgaben.</p><button class="btn" id="pm-again">Neue Runde</button><a class="btn btn--ghost" href="#/t/${topic.id}/lernen">Rechenwege nachlesen</a></div>`);
    root.querySelector('#pm-again').onclick=start;
  };
  const complete = () => {
    if(finished)return;finished=true;
    const outcome=assisted?'assisted':mistaken?'wrong':'correct',t=Date.now(),skill=mode+':'+level+':'+strategy;
    round.push(outcome);state.review[skill]=reviewUpdate(state.review[skill],outcome,t);state.history=[...state.history,{t,skill,outcome}].slice(-300);store.set(TRAINING_KEY,state);
  };
  const draw = (message='') => {
    if(position===5){finishRound();return;}
    const isWall=mode==='mauer', current=steps[step];
    shell(`<div class="card pm-task"><p class="eyebrow">Aufgabe ${position+1} von 5</p><progress max="5" value="${position}" aria-label="Aufgaben geschafft"></progress><h3>${isWall?'Baue die Zahlenmauer':`${problem.a} ${mode==='plus'?'+':'−'} ${problem.b} = ?`}</h3>${isWall?wallHTML(problem,solved,selected):`<div class="pm-hze">${splitHZE(problem.b).map((n,i)=>`<span><small>${['Hunderter','Zehner','Einer'][i]}</small><strong>${n}</strong></span>`).join('')}</div>${strategy==='geschickt'&&mode==='minus'?'<p>Starte bei der kleinen Zahl. Ergänze bis zur grossen Zahl. Zähle am Schluss alle Sprünge zusammen.</p>':''}<ol class="pm-work">${steps.slice(0,step).map(s=>`<li>${s.text} = ${s.answer}</li>`).join('')}</ol>${jumpsSVG(steps.slice(0,step))}`}
    ${!finished?`<form id="pm-form" novalidate><label for="pm-answer">${isWall?'Tippe auf einen fehlenden Stein. Welche Zahl gehört hinein?':`${current.sum?'Zähle alle Sprünge zusammen: ':''}${current.text} = ?`}</label><input id="pm-answer" inputmode="numeric" autocomplete="off" maxlength="4"><div class="row"><button class="btn" type="submit">Prüfen</button><button class="btn btn--ghost" type="button" id="pm-hint">Tipp</button><button class="btn btn--ghost" type="button" id="pm-solution">Rechenweg zeigen</button></div></form>`:`<p><strong>${isWall?'Alle Steine passen.':`${problem.a} ${mode==='plus'?'+':'−'} ${problem.b} = ${problem.answer}`}</strong></p>${!isWall?`<p>Gegenprobe: ${mode==='plus'?`${problem.answer} − ${problem.b} = ${problem.a}`:`${problem.answer} + ${problem.b} = ${problem.a}`}</p>`:''}<button class="btn" id="pm-next">${position===4?'Runde abschliessen':'Nächste Aufgabe'}</button>`}<p id="pm-feedback" role="status" aria-live="polite">${esc(message)}</p></div>`);
    const feedback=text=>{root.querySelector('#pm-feedback').textContent=text;};
    root.querySelectorAll('[data-stone]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.stone);draw();root.querySelector('#pm-answer')?.focus();});
    if(finished){root.querySelector('#pm-next').onclick=()=>{position++;if(position<5)resetTask();draw();};return;}
    root.querySelector('#pm-form').onsubmit=e=>{
      e.preventDefault();if(finished)return;
      const value=readInteger(root.querySelector('#pm-answer').value);
      if(value===null){feedback('Schreibe eine ganze Zahl, zum Beispiel 430.');return;}
      const expected=isWall?problem.values[selected]:current.answer;
      if(value!==expected){mistaken=true;feedback('Noch nicht ganz. Rechne diesen Schritt nochmals. Der Tipp hilft dir.');return;}
      if(isWall){solved.add(selected);selected=problem.hidden.find(i=>!solved.has(i)&&wallHint(problem,i,solved))??problem.hidden.find(i=>!solved.has(i));if(solved.size===problem.hidden.length)complete();}
      else {step++;if(step===steps.length)complete();}
      draw(finished?'Geschafft! Prüfe dein Ergebnis mit der Gegenprobe.':'Richtig! Jetzt kommt der nächste Schritt.');
      root.querySelector(finished?'#pm-next':'#pm-answer')?.focus();
    };
    root.querySelector('#pm-hint').onclick=()=>{assisted=true;feedback(isWall?(wallHint(problem,selected,solved)?`Für diesen Stein rechnest du: ${wallHint(problem,selected,solved)}.`:'Löse zuerst einen Stein mit zwei bekannten Nachbarn.'):current.sum?'Addiere die Sprünge. Sie zeigen den Abstand zwischen den beiden Zahlen.':`Rechne nur diesen Schritt: ${current.text}. Nutze den nächsten Zehner oder Hunderter als Zwischenhalt.`);};
    root.querySelector('#pm-solution').onclick=()=>{assisted=true;if(isWall)problem.hidden.forEach(i=>solved.add(i));else step=steps.length;complete();draw('Mit Hilfe aufgedeckt. Sprich den Rechenweg laut nach und probiere die nächste Aufgabe selbst.');root.querySelector('#pm-next').focus();};
  };
  start();
}
