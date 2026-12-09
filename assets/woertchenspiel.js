/* Vocabulary practice: explicit recall, pronunciation on request, browser-local lists. */
export const normalizeWord=s=>String(s??'').normalize('NFC').toLocaleLowerCase().replace(/[’‘`]/g,"'").replace(/œ/g,'oe').replace(/[‐‑–]/g,'-').replace(/\s+/g,' ').replace(/\s*'\s*/g,"'").trim().replace(/[.!?]+$/,'').trim();
const withoutAccents=s=>normalizeWord(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const hash=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619);}return (h>>>0).toString(36);};
const shuffled=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
export function checkWord(answer,word,direction='forward'){
  const expected=direction==='reverse'?[word.de]:[word.foreign,...(word.alternatives??[])],v=normalizeWord(answer);
  if(!v)return {ok:false,empty:true,accent:false};
  return {ok:expected.some(x=>normalizeWord(x)===v),empty:false,accent:expected.some(x=>withoutAccents(x)===withoutAccents(v))&&!expected.some(x=>normalizeWord(x)===v)};
}
export function parseWordList(input){
  const rows=String(input).trim().split(/\r?\n/).filter(r=>r.trim());if(rows.length<2||rows.length>200)throw Error('Nimm 2 bis 200 Wörter pro Liste.');
  const words=[],seen=new Set();
  for(const [i,row] of rows.entries()){
    const cols=row.split(row.includes('\t')?'\t':';').map(x=>x.trim());
    if(cols.length<2||cols.length>3||!cols[0]||!cols[1])throw Error(`Zeile ${i+1}: Deutsch und Fremdsprache mit einem Semikolon trennen.`);
    const variants=cols[1].split('|').map(x=>x.trim()).filter(Boolean);if(!variants.length||variants.length>5||[cols[0],...variants].some(x=>x.length>120))throw Error(`Zeile ${i+1}: Wort oder Ausdruck zu lang.`);
    const id='w-'+hash(normalizeWord(cols[0])+'\n'+normalizeWord(variants[0]));if(seen.has(id))continue;seen.add(id);
    words.push({id,de:cols[0],foreign:variants[0],alternatives:variants.slice(1),emoji:(cols[2]??'').slice(0,12)});
  }
  if(words.length<2)throw Error('Mindestens zwei verschiedene Wortpaare nötig.');return words;
}
export function progressId(deck,word,mode,direction){return [deck,mode,direction,word.id].join(':');}
export function nextProgress(previous,success,now=Date.now()){
  const streak=success?Math.min(3,(previous?.streak??0)+1):0;
  return {streak,correct:(previous?.correct??0)+(success?1:0),wrong:(previous?.wrong??0)+(success?0:1),last:now,due:success?now+[0,1,3,7][streak]*86400000:now};
}
export function selectRound(words,progress,deck,mode,direction,limit=6,now=Date.now()){
  const rank=w=>{const p=progress[progressId(deck,w,mode,direction)];return !p?1:p.streak===0?0:p.due<=now?1:2;};
  return shuffled(words).sort((a,b)=>rank(a)-rank(b)).slice(0,limit);
}
export function matchingWords(words){const de=new Set(),foreign=new Set();return words.filter(w=>{const a=normalizeWord(w.de),b=normalizeWord(w.foreign);if(de.has(a)||foreign.has(b))return false;de.add(a);foreign.add(b);return true;});}
export function chooseVoice(voices,language){const list=voices.filter(v=>String(v.lang).toLowerCase().split(/[-_]/)[0]===language);return list.find(v=>v.lang.toLowerCase()===(language==='en'?'en-gb':'fr-fr'))??list[0]??null;}
function validStored(data){
  if(!data||data.version!==1||!Array.isArray(data.decks)||typeof data.progress!=='object'||!data.progress)return {version:1,decks:[],progress:{}};
  const decks=data.decks.slice(0,20).filter(d=>d&&typeof d.id==='string'&&typeof d.title==='string'&&Array.isArray(d.words)).flatMap(d=>{
    try{const words=parseWordList(d.words.map(w=>`${w.de};${[w.foreign,...(w.alternatives??[])].join('|')};${w.emoji??''}`).join('\n'));return [{id:d.id.slice(0,80),title:d.title.slice(0,60),unit:String(d.unit??'').slice(0,60),words,custom:true}];}catch{return [];}
  });
  const progress={};for(const [k,v] of Object.entries(data.progress).slice(-10000))if(v&&Number.isFinite(v.due)&&Number.isFinite(v.streak)&&v.streak>=0&&v.streak<=3)progress[k]=v;
  return {version:1,decks,progress};
}
export function renderWordGame(topic,root,helpers={},env={}){
  const game=topic.lernspiel,language=game.sprache,name=language==='en'?'Englisch':'Französisch',langTag=language==='en'?'en-GB':'fr-FR';
  const esc=helpers.esc??(s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'));
  const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
  let storage;try{storage=env.storage??window.localStorage;}catch{storage=null;}
  const key='learn:words:v1:'+language;let state;try{state=validStored(JSON.parse(storage?.getItem(key)??'null'));}catch{state=validStored(null);}
  let saveError=false,selected=game.pakete[0].id,mode='write',direction='forward',limit=6,slow=true,session=null;
  const speech=env.speech??(typeof window!=='undefined'?window.speechSynthesis:null),Utterance=env.Utterance??(typeof window!=='undefined'?window.SpeechSynthesisUtterance:null);
  const decks=()=>[...game.pakete,...state.decks],deck=()=>decks().find(d=>d.id===selected)??game.pakete[0];
  const voice=()=>speech?.getVoices?chooseVoice(speech.getVoices(),language):null;
  const save=()=>{try{if(!storage)throw Error();storage.setItem(key,JSON.stringify(state));saveError=false;return true;}catch{saveError=true;return false;}};
  const record=(word,success,kind=mode)=>{const id=progressId(selected,word,kind,kind==='listen'?'forward':direction);state.progress[id]=nextProgress(state.progress[id],success);save();};
  const voiceStatus=()=>{const v=voice();return v?`${name} kann auf diesem Gerät vorgelesen werden.`:'Auf diesem Gerät ist noch keine passende Stimme verfügbar. Zuordnen und Schreiben funktionieren trotzdem.';};
  const audio=()=>`<button class="btn btn--ghost" id="words-audio" ${voice()?'':'disabled'}>🔊 Anhören</button><p class="words-audio-info small" id="words-audio-info">${voiceStatus()}</p>`;
  const speak=word=>{
    const v=voice();if(!v||!Utterance){$('#words-audio-info').textContent='Keine passende Sprachstimme verfügbar. Wähle stattdessen «Schreiben».';return;}
    speech.cancel();const u=new Utterance(word.foreign);u.voice=v;u.lang=langTag;u.rate=slow ? 0.8 : 1;
    u.onerror=()=>{const p=$('#words-audio-info');if(p)p.textContent='Vorlesen hat nicht funktioniert. Prüfe die Sprachstimme deines Geräts oder übe mit «Schreiben».';};speech.speak(u);
  };
  const bindAudio=word=>$('#words-audio')?.addEventListener('click',()=>speak(word));
  const shell=html=>{root.innerHTML=`<div class="words-game"><section class="card words-head"><div><p class="eyebrow">${esc(game.lehrmittel)} · 5. Klasse</p><h2>Wörterreise · ${name}</h2></div><span class="words-mascot" aria-hidden="true">${language==='en'?'🚌':'🎒'}</span></section>${saveError?'<p class="words-warning" role="status">Speichern ist auf diesem Gerät nicht möglich. Die aktuelle Runde funktioniert; nach dem Schliessen gehen neue Listen und Fortschritte verloren.</p>':''}${html}</div>`;};
  const showHome=()=>{
    speech?.cancel();session=null;const d=deck(),written=d.words.filter(w=>state.progress[progressId(d.id,w,'write','forward')]),due=written.filter(w=>state.progress[progressId(d.id,w,'write','forward')].due<=Date.now()).length;
    shell(`<section class="card"><p class="words-start">Wähle ein Paket. Spiele eine kurze Runde.</p><label for="words-deck">Wortpaket</label><select id="words-deck">${decks().map(d=>`<option value="${esc(d.id)}" ${d.id===selected?'selected':''}>${esc(d.title)}${d.unit?' · '+esc(d.unit):''} (${d.words.length})</option>`).join('')}</select><p class="small words-origin">${d.custom?'Deine eigene Wortliste.':esc(game.hinweis)}</p><div class="words-modes" role="group" aria-label="Spielart">${[['cards','🖼️','Entdecken','Bild, Wort und Aussprache'],['match','🧩','Paare finden','Deutsch und '+name+' verbinden'],['write','✏️','Schreiben','Aus dem Kopf übersetzen'],['listen','🔊','Hören & schreiben','Anhören und aufschreiben']].map(([id,emoji,t,sub])=>`<button class="words-mode ${mode===id?'is-on':''}" data-words-mode="${id}" aria-pressed="${mode===id}" ${id==='listen'&&!voice()?'disabled':''}><span aria-hidden="true">${emoji}</span><strong>${t}</strong><small>${sub}</small></button>`).join('')}</div><div class="words-settings"><label for="words-direction">Richtung<select id="words-direction" ${['listen','match'].includes(mode)?'disabled':''}><option value="forward" ${direction==='forward'?'selected':''}>Deutsch → ${name}</option><option value="reverse" ${direction==='reverse'?'selected':''}>${name} → Deutsch</option></select></label><label for="words-limit">Rundenlänge<select id="words-limit"><option value="6" ${limit===6?'selected':''}>6 Wörter</option><option value="10" ${limit===10?'selected':''}>10 Wörter</option></select></label><label class="words-switch"><input id="words-slow" type="checkbox" ${slow?'checked':''}> Langsam vorlesen</label></div><button class="btn words-start-btn" id="words-start">Runde starten</button><p class="small" id="words-audio-info">${voiceStatus()}</p><p class="words-local-stat">✏️ ${written.length} von ${d.words.length} Wörtern schon im Schreibtraining geübt · ${due} wieder fällig</p><p class="small">Ohne Zeitdruck. Schwierige Wörter kommen wieder. Fortschritt und eigene Listen bleiben in diesem Browser; sie werden nicht zwischen Geräten abgeglichen.</p></section><details class="card words-editor"><summary>Eigene Schulwörter hinzufügen oder sichern</summary><p>Wörter von der Schulliste eingeben. Ein Wortpaar pro Zeile: <strong>Deutsch; ${name}</strong>. Mit <strong>|</strong> sind mehrere passende Übersetzungen möglich. Ein Bildsymbol ist als dritte Spalte freiwillig.</p><label for="words-title">Name der Liste</label><input id="words-title" type="text" maxlength="60" placeholder="Meine Schulwörter"><label for="words-unit">Unit / Unité (freiwillig)</label><input id="words-unit" type="text" maxlength="60" placeholder="z. B. Unit 2"><label for="words-import">Wortpaare</label><textarea id="words-import" rows="6" placeholder="${language==='en'?'der Hund; a dog; 🐕\ndie Katze; a cat; 🐈':'der Hund; le chien; 🐕\ndie Katze; le chat; 🐈'}"></textarea><button class="btn" id="words-save-list">Als neues Paket speichern</button><p id="words-editor-feedback" role="status"></p><button class="btn btn--ghost" id="words-export">Ausgewähltes Paket als Text anzeigen</button><textarea id="words-export-text" rows="6" readonly hidden aria-label="Wortliste zum Kopieren"></textarea><p class="small">Zum Übertragen auf ein anderes Gerät den angezeigten Text kopieren und dort als neues Paket einfügen.</p></details>`);
    $('#words-deck').addEventListener('change',e=>{selected=e.target.value;showHome();});
    $$('[data-words-mode]').forEach(b=>b.addEventListener('click',()=>{mode=b.dataset.wordsMode;if(['listen','match'].includes(mode))direction='forward';showHome();}));
    $('#words-direction').addEventListener('change',e=>direction=e.target.value);$('#words-limit').addEventListener('change',e=>limit=+e.target.value);$('#words-slow').addEventListener('change',e=>slow=e.target.checked);
    $('#words-start').addEventListener('click',()=>{
      if(mode==='listen'&&!voice())return;const words=mode==='match'?matchingWords(d.words):d.words;
      if(words.length<2){$('#words-audio-info').textContent='Für Paare brauchst du mindestens zwei verschiedene Wörter und Übersetzungen. Wähle ein anderes Paket oder «Schreiben».';return;}
      const round=selectRound(words,state.progress,d.id,mode,direction,mode==='match'?4:limit);session={queue:round,original:[...round],position:0,correct:0,missed:[],revealed:false,attempted:false,first:true,answered:false};if(mode==='match'){session.left=shuffled(round);session.right=shuffled(round);session.matched=new Set();session.failed=new Set();session.leftPick=null;session.rightPick=null;showMatch();}else if(mode==='cards')showCards();else showWrite();
    });
    $('#words-save-list').addEventListener('click',()=>{
      const title=$('#words-title').value.trim(),unit=$('#words-unit').value.trim();if(!title){$('#words-editor-feedback').textContent='Gib der Liste einen Namen.';return;}
      try{if(state.decks.length>=20)throw Error('Es sind bereits 20 eigene Pakete gespeichert.');const words=parseWordList($('#words-import').value),d={id:'own-'+Date.now().toString(36)+'-'+hash(title+Math.random()),title:title.slice(0,60),unit:unit.slice(0,60),words,custom:true};state.decks.push(d);selected=d.id;save();showHome();}catch(e){$('#words-editor-feedback').textContent=e.message;}
    });
    $('#words-export').addEventListener('click',()=>{const e=$('#words-export-text');e.value=d.words.map(w=>`${w.de}; ${[w.foreign,...(w.alternatives??[])].join(' | ')}${w.emoji?'; '+w.emoji:''}`).join('\n');e.hidden=false;e.focus();e.select();});
  };
  const roundHeader=()=>`<div class="words-roundbar"><button class="btn btn--ghost" id="words-home">Pakete & Spielart</button><span>${esc(deck().title)}</span><strong>${Math.min(session.position+1,session.queue.length)} / ${session.queue.length}</strong></div><progress max="${session.queue.length}" value="${session.position}" aria-label="Fortschritt dieser Runde"></progress>`;
  const accents=()=>language==='fr'&&direction==='forward'?`<div class="words-accents" aria-label="Französische Zeichen einfügen">${['é','è','ê','ë','à','â','ç','î','ï','ô','ù','û','œ',"'"].map(c=>`<button class="btn btn--ghost" data-accent="${esc(c)}" type="button">${c}</button>`).join('')}</div>`:'';
  const homeButton=()=>$('#words-home').addEventListener('click',showHome);
  const showWrite=()=>{
    if(session.position>=session.queue.length){showFinish();return;}session.first=true;session.answered=false;session.revealed=false;
    const word=session.queue[session.position],prompt=direction==='reverse'?word.foreign:word.de,answer=direction==='reverse'?word.de:word.foreign;
    shell(`<section class="card">${roundHeader()}<div class="words-challenge"><span class="words-picture" aria-hidden="true">${mode==='listen'?'👂':esc(word.emoji||'💬')}</span><p class="eyebrow">${mode==='listen'?'Höre zu und schreibe das Wort':`Übersetze ins ${direction==='forward'?name+'e':'Deutsche'}`}</p>${mode==='listen'?'<h3>Welches Wort hörst du?</h3>':`<h3 lang="${direction==='reverse'?langTag:'de'}">${esc(prompt)}</h3>`}${audio()}</div><label for="words-answer">${mode==='listen'?'Gehörtes Wort':direction==='forward'?name:'Deutsch'}</label><input id="words-answer" class="words-answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text" lang="${direction==='forward'?langTag:'de'}"><p class="small">Artikel mitlernen. Akzente zählen; Gross-/Kleinschreibung und Satzschlusszeichen werden nicht bewertet.</p>${accents()}<div class="words-actions"><button class="btn" id="words-check">Prüfen</button><button class="btn btn--ghost" id="words-hint">Ersten Buchstaben zeigen</button><button class="btn btn--ghost" id="words-reveal">Lösung ansehen</button><button class="btn" id="words-next" hidden>Weiter</button></div><p id="words-feedback" role="status" aria-live="polite"></p></section>`);homeButton();bindAudio(word);
    const finish=(success)=>{if(session.answered)return;session.answered=true;record(word,success);if(success)session.correct++;else if(!session.missed.some(w=>w.id===word.id))session.missed.push(word);$('#words-answer').disabled=true;$('#words-check').disabled=true;$('#words-next').hidden=false;$('#words-hint').disabled=true;$('#words-reveal').disabled=true;};
    $('#words-check').addEventListener('click',()=>{if(session.answered)return;const result=checkWord($('#words-answer').value,word,direction);if(result.empty){$('#words-feedback').textContent='Schreibe zuerst ein Wort.';return;}if(result.ok){const helped=!session.first;finish(!helped);$('#words-feedback').textContent=helped?`Jetzt stimmt es: ${answer}. Dieses Wort üben wir noch einmal.`:`Richtig! ${prompt} = ${answer}.`;}else{session.first=false;$('#words-feedback').textContent=result.accent?`Fast richtig. Achte auf die Akzente: ${answer}. Schreibe es nochmals.`:'Noch nicht. Vergleiche Artikel und Buchstaben und versuche es nochmals.';}});
    $('#words-hint').addEventListener('click',()=>{session.first=false;$('#words-feedback').textContent=`Anfang: ${Array.from(answer).slice(0,2).join('')} … · ${Array.from(answer).length} Zeichen mit Leerzeichen.`;$('#words-answer').focus();});
    $('#words-reveal').addEventListener('click',()=>{finish(false);$('#words-feedback').textContent=`${word.de} = ${word.foreign}. Lies es, sprich es und übe es nochmals.`;});
    $('#words-next').addEventListener('click',()=>{if(session.answered){session.position++;showWrite();}});
    $('#words-answer').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(session.answered)$('#words-next').click();else $('#words-check').click();}});
    $$('[data-accent]').forEach(b=>b.addEventListener('click',()=>{const e=$('#words-answer');if(e.disabled)return;const start=e.selectionStart??e.value.length,end=e.selectionEnd??start;e.value=e.value.slice(0,start)+b.dataset.accent+e.value.slice(end);e.focus();e.setSelectionRange(start+b.dataset.accent.length,start+b.dataset.accent.length);}));
  };
  const showCards=()=>{
    if(session.position>=session.queue.length){showFinish(true);return;}const w=session.queue[session.position];session.revealed=false;
    shell(`<section class="card">${roundHeader()}<div class="words-flash"><span class="words-picture" aria-hidden="true">${esc(w.emoji||'💬')}</span><h3>${esc(direction==='forward'?w.de:w.foreign)}</h3><div id="words-card-back" hidden><strong lang="${langTag}">${esc(direction==='forward'?w.foreign:w.de)}</strong></div>${audio()}<button class="btn" id="words-flip">Wort aufdecken</button></div><button class="btn btn--ghost" id="words-next">Nächste Karte</button><p class="small">Entdecken ist zum Kennenlernen. Richtig/Falsch wird erst beim Zuordnen oder Schreiben geprüft.</p></section>`);homeButton();bindAudio(w);$('#words-flip').addEventListener('click',()=>{session.revealed=!session.revealed;$('#words-card-back').hidden=!session.revealed;$('#words-flip').textContent=session.revealed?'Wort verdecken':'Wort aufdecken';});$('#words-next').addEventListener('click',()=>{session.position++;showCards();});
  };
  const showMatch=()=>{
    shell(`<section class="card">${roundHeader()}<h3>Welche Wörter gehören zusammen?</h3><p>Tippe auf ein deutsches Wort und auf seine Übersetzung.</p><div class="words-pairs"><div><h4>Deutsch</h4>${session.left.map(w=>`<button class="words-pair ${session.leftPick===w.id?'is-picked':''}" data-pair-left="${w.id}" ${session.matched.has(w.id)?'disabled':''}>${session.matched.has(w.id)?'✓ ':''}${esc(w.emoji||'')} ${esc(w.de)}</button>`).join('')}</div><div><h4>${name}</h4>${session.right.map(w=>`<button class="words-pair ${session.rightPick===w.id?'is-picked':''}" data-pair-right="${w.id}" lang="${langTag}" ${session.matched.has(w.id)?'disabled':''}>${session.matched.has(w.id)?'✓ ':''}${esc(w.foreign)}</button>`).join('')}</div></div><p id="words-feedback" role="status"></p>${session.matched.size===session.queue.length?'<button class="btn" id="words-match-finish">Runde abschliessen</button>':''}</section>`);homeButton();
    const pick=(side,id)=>{if(session.matched.has(id))return;session[side+'Pick']=id;let message='';if(session.leftPick&&session.rightPick){if(session.leftPick===session.rightPick){const w=session.queue.find(w=>w.id===id);session.matched.add(id);record(w,!session.failed.has(id),'match');session.position=session.matched.size;if(!session.failed.has(id))session.correct++;else if(!session.missed.some(w=>w.id===id))session.missed.push(w);message='Das passt!';}else{session.failed.add(session.leftPick);session.failed.add(session.rightPick);message='Diese beiden passen noch nicht. Schau nochmals genau hin.';}session.leftPick=null;session.rightPick=null;}showMatch();$('#words-feedback').textContent=message;};
    $$('[data-pair-left]').forEach(b=>b.addEventListener('click',()=>pick('left',b.dataset.pairLeft)));$$('[data-pair-right]').forEach(b=>b.addEventListener('click',()=>pick('right',b.dataset.pairRight)));$('#words-match-finish')?.addEventListener('click',()=>showFinish());
  };
  const showFinish=(cards=false)=>{
    speech?.cancel();shell(`<section class="card words-finish"><span class="words-picture" aria-hidden="true">${session.missed.length?'🌱':'🌟'}</span><h3>Runde geschafft</h3><p>${cards?`${session.queue.length} Wörter angeschaut. Probiere jetzt das Schreiben.`:`${session.correct} von ${session.queue.length} ohne Fehler oder Hilfe gelöst.`}</p>${session.missed.length?`<h4>Diese Wörter nehmen wir nochmals mit</h4><ul class="words-repeat-list">${session.missed.map(w=>`<li>${esc(w.emoji||'')} ${esc(w.de)} <strong lang="${langTag}">${esc(w.foreign)}</strong></li>`).join('')}</ul><button class="btn" id="words-repeat">Schwierige Wörter nochmals üben</button>`:'<p>Eine kurze Pause tut gut. Später nochmals aus dem Kopf üben.</p>'}<button class="btn btn--ghost" id="words-home">Zur Paketauswahl</button></section>`);homeButton();$('#words-repeat')?.addEventListener('click',()=>{const words=shuffled(session.missed);mode='write';direction='forward';session={queue:words,original:words,position:0,correct:0,missed:[],first:true,answered:false};showWrite();});
  };
  const refreshVoice=()=>{if(!root.isConnected)return;const v=voice();const b=$('#words-audio');if(b)b.disabled=!v;$$('[data-words-mode]').filter(b=>b.dataset.wordsMode==='listen').forEach(b=>b.disabled=!v);const p=$('#words-audio-info');if(p)p.innerHTML=voiceStatus();};
  speech?.addEventListener?.('voiceschanged',refreshVoice);
  const leave=()=>{speech?.cancel();speech?.removeEventListener?.('voiceschanged',refreshVoice);};
  if(typeof window!=='undefined')window.addEventListener('hashchange',leave,{once:true});
  showHome();
}
